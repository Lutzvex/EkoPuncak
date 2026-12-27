// Pure helpers & server-side RevenueCat webhook/sync integration.
// Lives under api/_lib/ so it is not counted toward Vercel's 12 serverless function limit.
// NEVER logs Authorization headers, webhook secrets, or RevenueCat API keys.

'use strict';

const crypto = require('node:crypto');
const { cleanEnv, callServiceRpc } = require('./monetization');

const DEFAULT_ENTITLEMENT_ID = 'ekopuncak_pro';
const REVENUECAT_API_BASE = 'https://api.revenuecat.com/v1';
const REVENUECAT_FETCH_TIMEOUT_MS = 8000;
const DAY_MS = 24 * 60 * 60 * 1000;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const RECURRING_GRANT_EVENTS = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'UNCANCELLATION',
  'SUBSCRIPTION_EXTENDED',
  'TEMPORARY_ENTITLEMENT_GRANT',
]);

const ALLOWED_AUDIT_EVENT_KEYS = Object.freeze([
  'id',
  'type',
  'app_user_id',
  'original_app_user_id',
  'aliases',
  'transferred_from',
  'transferred_to',
  'environment',
  'store',
  'product_id',
  'new_product_id',
  'entitlement_id',
  'entitlement_ids',
  'period_type',
  'purchased_at_ms',
  'expiration_at_ms',
  'grace_period_expiration_at_ms',
  'event_timestamp_ms',
  'cancel_reason',
  'expiration_reason',
  'currency',
  'price_in_purchased_currency',
  'transaction_id',
  'original_transaction_id',
]);

let rcTestOverrides = null;

function setTestOverrides(overrides) {
  rcTestOverrides = overrides && typeof overrides === 'object' ? { ...overrides } : null;
}

function clearTestOverrides() {
  rcTestOverrides = null;
}

function getRevenueCatEnv() {
  const webhookSecret = cleanEnv(process.env.REVENUECAT_WEBHOOK_SECRET);
  const secretApiKey = cleanEnv(process.env.REVENUECAT_SECRET_API_KEY);
  const entitlementId = cleanEnv(process.env.REVENUECAT_ENTITLEMENT_ID) || DEFAULT_ENTITLEMENT_ID;
  const allowSandboxRaw = cleanEnv(process.env.REVENUECAT_ALLOW_SANDBOX).toLowerCase();
  const allowSandbox = allowSandboxRaw !== 'false';
  return {
    webhookSecret,
    secretApiKey,
    entitlementId,
    allowSandbox,
  };
}

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

// Constant-time authorization header verification using SHA-256 + crypto.timingSafeEqual.
// Supports both exact "<secret>" and "Bearer <secret>". Fails closed if expectedSecret is empty.
function verifyWebhookAuthorization(authHeader, expectedSecret) {
  const cleanExpected = cleanEnv(expectedSecret);
  if (!cleanExpected) {
    return { ok: false, configured: false, reason: 'webhook_secret_not_configured' };
  }

  const rawHeader = String(authHeader || '').trim();
  if (!rawHeader) {
    return { ok: false, configured: true, reason: 'missing_authorization_header' };
  }

  const bearerMatch = rawHeader.match(/^Bearer\s+(.+)$/i);
  const candidateToken = (bearerMatch ? bearerMatch[1] : rawHeader).trim();
  if (!candidateToken) {
    return { ok: false, configured: true, reason: 'empty_authorization_token' };
  }

  const expectedDigest = sha256Buffer(cleanExpected);
  const candidateDigest = sha256Buffer(candidateToken);
  const match = crypto.timingSafeEqual(expectedDigest, candidateDigest);

  return {
    ok: Boolean(match),
    configured: true,
    reason: match ? 'authorized' : 'invalid_webhook_secret',
  };
}

function isValidUuid(candidate) {
  if (typeof candidate !== 'string') return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.startsWith('$RCAnonymousID:')) return false;
  return UUID_REGEX.test(trimmed);
}

function pickFirstValidUuid(candidates) {
  if (!Array.isArray(candidates)) return null;
  for (let i = 0; i < candidates.length; i += 1) {
    const val = candidates[i];
    if (isValidUuid(val)) {
      return val.trim().toLowerCase();
    }
  }
  return null;
}

// Extracts standard Supabase UUID from event.app_user_id -> original_app_user_id -> aliases.
// Safely ignores $RCAnonymousID:* values.
function extractSupabaseUserId(event) {
  if (!event || typeof event !== 'object') return null;
  const list = [event.app_user_id, event.original_app_user_id];
  if (Array.isArray(event.aliases)) {
    for (let i = 0; i < event.aliases.length; i += 1) {
      list.push(event.aliases[i]);
    }
  }
  return pickFirstValidUuid(list);
}

// Extracts source and destination Supabase UUIDs from a RevenueCat TRANSFER event.
function extractTransferUserIds(event) {
  if (!event || typeof event !== 'object') {
    return { transferFromUserId: null, transferToUserId: null };
  }
  const fromList = Array.isArray(event.transferred_from)
    ? event.transferred_from
    : event.transferred_from
      ? [event.transferred_from]
      : [];
  const toList = Array.isArray(event.transferred_to)
    ? event.transferred_to
    : event.transferred_to
      ? [event.transferred_to]
      : [];

  return {
    transferFromUserId: pickFirstValidUuid(fromList),
    transferToUserId: pickFirstValidUuid(toList),
  };
}

function parseFiniteMs(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : null;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      const asNum = Number(trimmed);
      return Number.isFinite(asNum) && asNum > 0 ? Math.floor(asNum) : null;
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
  }
  return null;
}

function msToIsoOrNull(ms) {
  const safe = parseFiniteMs(ms);
  return safe !== null ? new Date(safe).toISOString() : null;
}

// Infers billing_period matching the user_subscriptions CHECK constraint: 'annual' | 'monthly' | null.
function inferBillingPeriod(productId, purchasedAtMs = null, expirationAtMs = null) {
  const pid = String(productId || '').trim().toLowerCase();
  if (pid) {
    if (/(?:annual|yearly|year|tahunan|12m|1y|p1y)/.test(pid)) {
      return 'annual';
    }
    if (/(?:monthly|month|bulanan|1m|30d|p1m)/.test(pid)) {
      return 'monthly';
    }
  }

  const startMs = parseFiniteMs(purchasedAtMs);
  const expMs = parseFiniteMs(expirationAtMs);
  if (startMs !== null && expMs !== null && expMs > startMs) {
    const durationDays = (expMs - startMs) / DAY_MS;
    return durationDays >= 300 ? 'annual' : 'monthly';
  }

  return null;
}

function normalizeEnvironment(rawEnv) {
  const env = String(rawEnv || '').trim().toUpperCase();
  if (env === 'PRODUCTION' || env === 'SANDBOX') return env;
  return null;
}

function extractEntitlementIds(event) {
  if (!event || typeof event !== 'object') return [];
  const out = [];
  if (Array.isArray(event.entitlement_ids)) {
    for (let i = 0; i < event.entitlement_ids.length; i += 1) {
      const id = String(event.entitlement_ids[i] || '').trim();
      if (id && !out.includes(id)) out.push(id);
    }
  }
  const single = String(event.entitlement_id || '').trim();
  if (single && !out.includes(single)) {
    out.push(single);
  }
  return out;
}

// Allowlisted event payload for DB audit storage (strips any accidental secrets/headers).
function sanitizeRevenueCatEventForAudit(event) {
  if (!event || typeof event !== 'object') return null;
  const clean = {};
  for (let i = 0; i < ALLOWED_AUDIT_EVENT_KEYS.length; i += 1) {
    const key = ALLOWED_AUDIT_EVENT_KEYS[i];
    if (Object.prototype.hasOwnProperty.call(event, key) && event[key] !== undefined) {
      clean[key] = event[key];
    }
  }
  return clean;
}

// Pure mapper from RevenueCat webhook event into an atomic DB mutation descriptor.
function mapRevenueCatEventToMutation(event, options = {}) {
  const envCfg = getRevenueCatEnv();
  const targetEntitlementId =
    cleanEnv(options.targetEntitlementId) || envCfg.entitlementId || DEFAULT_ENTITLEMENT_ID;
  const allowSandbox =
    typeof options.allowSandbox === 'boolean' ? options.allowSandbox : envCfg.allowSandbox;
  const nowMs = parseFiniteMs(options.nowMs) ?? Date.now();

  if (!event || typeof event !== 'object') {
    return { action: 'invalid', reason: 'missing_event_object' };
  }

  const eventId = String(event.id || '').trim();
  const eventType = String(event.type || '').trim().toUpperCase();
  if (!eventId || !eventType) {
    return { action: 'invalid', reason: 'missing_event_id_or_type' };
  }

  if (eventType === 'TEST') {
    return {
      action: 'test_ok',
      eventId,
      eventType: 'TEST',
    };
  }

  const environment = normalizeEnvironment(event.environment);
  const entitlementIds = extractEntitlementIds(event);
  const eventTimestampMs = parseFiniteMs(event.event_timestamp_ms) ?? nowMs;
  const purchasedAtMs = parseFiniteMs(event.purchased_at_ms);
  const expirationAtMs = parseFiniteMs(event.expiration_at_ms);
  const graceExpAtMs = parseFiniteMs(event.grace_period_expiration_at_ms);
  const productId = String(event.product_id || '').trim() || null;
  const appUserId = String(event.app_user_id || '').trim() || null;
  const sanitizedPayload = sanitizeRevenueCatEventForAudit(event);

  const base = {
    eventId,
    eventType,
    appUserId,
    environment,
    entitlementId: targetEntitlementId,
    entitlementIds,
    productId,
    eventTimestampMs,
    sanitizedPayload,
  };

  if (environment === 'SANDBOX' && !allowSandbox) {
    return {
      ...base,
      action: 'ignore',
      reason: 'sandbox_disabled',
      userId: extractSupabaseUserId(event),
    };
  }

  // TRANSFER event (moves active RevenueCat subscription atomically between 2 Supabase UUIDs)
  if (eventType === 'TRANSFER') {
    const { transferFromUserId, transferToUserId } = extractTransferUserIds(event);
    if (!transferToUserId) {
      return {
        ...base,
        action: 'ignore',
        reason: 'transfer_target_not_uuid',
        userId: null,
        transferFromUserId,
        transferToUserId: null,
      };
    }
    return {
      ...base,
      action: 'transfer',
      userId: transferToUserId,
      transferFromUserId,
      transferToUserId,
    };
  }

  const userId = extractSupabaseUserId(event);
  const hasMatchingEntitlement = entitlementIds.includes(targetEntitlementId);

  // Recurring grant events
  if (RECURRING_GRANT_EVENTS.has(eventType)) {
    if (!hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    if (expirationAtMs === null) {
      return { ...base, action: 'ignore', reason: 'missing_expiration_for_recurring', userId };
    }
    return {
      ...base,
      action: 'upsert',
      userId,
      status: 'active',
      willRenew: true,
      billingPeriod: inferBillingPeriod(productId, purchasedAtMs, expirationAtMs),
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(expirationAtMs),
    };
  }

  // One-time / lifetime non-renewing purchase
  if (eventType === 'NON_RENEWING_PURCHASE') {
    if (!hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    const billingPeriod =
      expirationAtMs !== null
        ? inferBillingPeriod(productId, purchasedAtMs, expirationAtMs)
        : 'lifetime';
    return {
      ...base,
      action: 'upsert',
      userId,
      status: 'active',
      willRenew: false,
      billingPeriod,
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(expirationAtMs),
    };
  }

  // CANCELLATION nuance:
  // - CUSTOMER_SUPPORT refund or already-expired -> immediate status='cancelled', willRenew=false
  // - Standard auto-renew cancellation (UNSUBSCRIBE, etc.) with future expiration -> keep active, willRenew=false
  if (eventType === 'CANCELLATION') {
    if (entitlementIds.length > 0 && !hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    const cancelReason = String(event.cancel_reason || '').trim().toUpperCase();
    const isImmediateRevoke =
      cancelReason === 'CUSTOMER_SUPPORT' ||
      (expirationAtMs !== null && expirationAtMs <= nowMs);

    if (isImmediateRevoke) {
      const effectiveExpMs =
        expirationAtMs !== null ? Math.min(expirationAtMs, nowMs) : nowMs;
      return {
        ...base,
        action: 'upsert',
        userId,
        status: 'cancelled',
        willRenew: false,
        billingPeriod: inferBillingPeriod(productId, purchasedAtMs, expirationAtMs),
        startedAt: msToIsoOrNull(purchasedAtMs),
        expiresAt: msToIsoOrNull(effectiveExpMs),
      };
    }

    if (expirationAtMs === null) {
      return { ...base, action: 'ignore', reason: 'missing_expiration_for_cancellation', userId };
    }

    return {
      ...base,
      action: 'upsert',
      userId,
      status: 'active',
      willRenew: false,
      billingPeriod: inferBillingPeriod(productId, purchasedAtMs, expirationAtMs),
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(expirationAtMs),
    };
  }

  // BILLING_ISSUE -> grace_period (must have expiration/grace date)
  if (eventType === 'BILLING_ISSUE') {
    if (entitlementIds.length > 0 && !hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    const effectiveGraceMs = graceExpAtMs ?? expirationAtMs;
    if (effectiveGraceMs === null) {
      return { ...base, action: 'ignore', reason: 'missing_expiration_for_billing_issue', userId };
    }
    return {
      ...base,
      action: 'upsert',
      userId,
      status: 'grace_period',
      willRenew: true,
      billingPeriod: inferBillingPeriod(productId, purchasedAtMs, expirationAtMs),
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(effectiveGraceMs),
    };
  }

  // EXPIRATION / SUBSCRIPTION_PAUSED -> expired
  if (eventType === 'EXPIRATION' || eventType === 'SUBSCRIPTION_PAUSED') {
    if (entitlementIds.length > 0 && !hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    return {
      ...base,
      action: 'upsert',
      userId,
      status: 'expired',
      willRenew: false,
      billingPeriod: inferBillingPeriod(productId, purchasedAtMs, expirationAtMs),
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(expirationAtMs ?? nowMs),
    };
  }

  // PRODUCT_CHANGE -> update product_id and billing_period, keep active if not yet expired
  if (eventType === 'PRODUCT_CHANGE') {
    if (entitlementIds.length > 0 && !hasMatchingEntitlement) {
      return { ...base, action: 'ignore', reason: 'entitlement_mismatch', userId };
    }
    const nextProductId = String(event.new_product_id || event.product_id || '').trim() || null;
    if (expirationAtMs === null) {
      return { ...base, action: 'ignore', reason: 'missing_expiration_for_product_change', userId };
    }
    const isStillActive = expirationAtMs > nowMs;
    return {
      ...base,
      productId: nextProductId,
      action: 'upsert',
      userId,
      status: isStillActive ? 'active' : 'expired',
      willRenew: isStillActive,
      billingPeriod: inferBillingPeriod(nextProductId, purchasedAtMs, expirationAtMs),
      startedAt: msToIsoOrNull(purchasedAtMs),
      expiresAt: msToIsoOrNull(expirationAtMs),
    };
  }

  return {
    ...base,
    action: 'ignore',
    reason: 'unsupported_event_type',
    userId,
  };
}

// Pure parser for RevenueCat REST API v1 GET /v1/subscribers/{app_user_id} payload.
function parseRevenueCatSubscriberResponse(
  subscriberPayload,
  entitlementId = DEFAULT_ENTITLEMENT_ID,
  nowMsInput = Date.now()
) {
  const targetEnt = cleanEnv(entitlementId) || DEFAULT_ENTITLEMENT_ID;
  const nowMs = parseFiniteMs(nowMsInput) ?? Date.now();
  const subRoot =
    subscriberPayload && typeof subscriberPayload === 'object'
      ? subscriberPayload.subscriber || subscriberPayload
      : null;

  if (!subRoot || typeof subRoot !== 'object') {
    return {
      found: false,
      entitlementId: targetEnt,
      status: 'inactive',
      willRenew: false,
      billingPeriod: null,
      productId: null,
      startedAt: null,
      expiresAt: null,
      environment: null,
    };
  }

  const entitlements =
    subRoot.entitlements && typeof subRoot.entitlements === 'object' ? subRoot.entitlements : {};
  const ent = entitlements[targetEnt];

  if (!ent || typeof ent !== 'object') {
    return {
      found: false,
      entitlementId: targetEnt,
      status: 'inactive',
      willRenew: false,
      billingPeriod: null,
      productId: null,
      startedAt: null,
      expiresAt: null,
      environment: null,
    };
  }

  const productId = String(ent.product_identifier || '').trim() || null;
  const subscriptions =
    subRoot.subscriptions && typeof subRoot.subscriptions === 'object' ? subRoot.subscriptions : {};
  const subMeta = productId && subscriptions[productId] ? subscriptions[productId] : null;

  const purchaseMs = parseFiniteMs(ent.purchase_date) ?? parseFiniteMs(subMeta && subMeta.purchase_date);
  const expiresMs = parseFiniteMs(ent.expires_date) ?? parseFiniteMs(subMeta && subMeta.expires_date);
  const graceMs =
    parseFiniteMs(ent.grace_period_expires_date) ??
    parseFiniteMs(subMeta && subMeta.grace_period_expires_date);
  const billingIssueMs = parseFiniteMs(subMeta && subMeta.billing_issues_detected_at);
  const unsubscribeMs = parseFiniteMs(subMeta && subMeta.unsubscribe_detected_at);
  const refundedMs = parseFiniteMs(subMeta && subMeta.refunded_at);

  const environment =
    subMeta && typeof subMeta.is_sandbox === 'boolean'
      ? subMeta.is_sandbox
        ? 'SANDBOX'
        : 'PRODUCTION'
      : null;

  let status = 'inactive';
  let willRenew = false;
  let effectiveExpiresMs = expiresMs;
  let billingPeriod = inferBillingPeriod(productId, purchaseMs, expiresMs);

  if (refundedMs !== null && (expiresMs === null || expiresMs <= nowMs)) {
    status = 'cancelled';
    willRenew = false;
    effectiveExpiresMs = expiresMs ?? refundedMs;
  } else if (
    billingIssueMs !== null &&
    ((graceMs !== null && graceMs > nowMs) || (expiresMs !== null && expiresMs > nowMs))
  ) {
    status = 'grace_period';
    willRenew = unsubscribeMs === null;
    effectiveExpiresMs = graceMs !== null && graceMs > nowMs ? graceMs : expiresMs;
  } else if (expiresMs === null) {
    // Non-renewing / lifetime entitlement
    status = 'active';
    willRenew = false;
    billingPeriod = 'lifetime';
    effectiveExpiresMs = null;
  } else if (expiresMs > nowMs) {
    status = 'active';
    willRenew = unsubscribeMs === null;
    effectiveExpiresMs = expiresMs;
  } else {
    status = 'expired';
    willRenew = false;
    effectiveExpiresMs = expiresMs;
  }

  return {
    found: true,
    entitlementId: targetEnt,
    status,
    willRenew,
    billingPeriod,
    productId,
    startedAt: msToIsoOrNull(purchaseMs),
    expiresAt: msToIsoOrNull(effectiveExpiresMs),
    environment,
  };
}

// Safely parses req.body whether Vercel passed a parsed object, JSON string, or Buffer.
function parseWebhookJsonBody(rawBody) {
  if (rawBody === null || rawBody === undefined) {
    return { ok: false, error: 'Body JSON wajib diisi.' };
  }
  if (Buffer.isBuffer(rawBody)) {
    try {
      const parsed = JSON.parse(rawBody.toString('utf8'));
      return parsed && typeof parsed === 'object'
        ? { ok: true, body: parsed }
        : { ok: false, error: 'Payload JSON harus berupa objek.' };
    } catch (e) {
      return { ok: false, error: 'Format JSON tidak valid.' };
    }
  }
  if (typeof rawBody === 'string') {
    const trimmed = rawBody.trim();
    if (!trimmed) return { ok: false, error: 'Body JSON kosong.' };
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object'
        ? { ok: true, body: parsed }
        : { ok: false, error: 'Payload JSON harus berupa objek.' };
    } catch (e) {
      return { ok: false, error: 'Format JSON tidak valid.' };
    }
  }
  if (typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return { ok: true, body: rawBody };
  }
  return { ok: false, error: 'Payload JSON tidak didukung.' };
}

// Calls RevenueCat REST API v1 to fetch current subscriber state (8s timeout).
async function fetchRevenueCatSubscriber(userId, opts = {}) {
  const envCfg = getRevenueCatEnv();
  const secretApiKey = cleanEnv(opts.secretApiKey) || envCfg.secretApiKey;
  if (!secretApiKey) {
    return { ok: false, configured: false, reason: 'missing_revenuecat_secret_api_key' };
  }
  if (!userId) {
    return { ok: false, configured: true, reason: 'missing_user_id' };
  }

  const fetchImpl =
    (opts && opts.fetchImpl) ||
    (rcTestOverrides && rcTestOverrides.fetchImpl) ||
    fetch;
  const timeoutMs = Number(opts.timeoutMs) || REVENUECAT_FETCH_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${REVENUECAT_API_BASE}/subscribers/${encodeURIComponent(String(userId))}`;
    const res = await fetchImpl(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretApiKey}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!res || !res.ok) {
      const httpStatus = Number(res && res.status) || 502;
      return {
        ok: false,
        configured: true,
        httpStatus,
        reason: `revenuecat_http_${httpStatus}`,
      };
    }

    const data =
      typeof res.json === 'function'
        ? await res.json().catch(() => null)
        : typeof res.text === 'function'
          ? JSON.parse((await res.text().catch(() => '')) || 'null')
          : null;

    if (!data || typeof data !== 'object') {
      return { ok: false, configured: true, reason: 'revenuecat_invalid_json' };
    }

    return { ok: true, configured: true, data };
  } catch (err) {
    const isAbort = Boolean(err && err.name === 'AbortError');
    return {
      ok: false,
      configured: true,
      reason: isAbort ? 'revenuecat_timeout' : 'revenuecat_network_error',
    };
  } finally {
    clearTimeout(timer);
  }
}

// Executes atomic webhook processing RPC via Supabase service_role.
async function processRevenueCatWebhookMutation(mutation, opts = {}) {
  const params = {
    p_event_id: mutation.eventId,
    p_event_type: mutation.eventType,
    p_app_user_id: mutation.appUserId || null,
    p_user_id: mutation.userId || null,
    p_transfer_from_user_id: mutation.transferFromUserId || null,
    p_transfer_to_user_id: mutation.transferToUserId || null,
    p_environment: mutation.environment || null,
    p_entitlement_id: mutation.entitlementId || DEFAULT_ENTITLEMENT_ID,
    p_entitlement_ids: Array.isArray(mutation.entitlementIds) ? mutation.entitlementIds : null,
    p_product_id: mutation.productId || null,
    p_billing_period: mutation.billingPeriod || null,
    p_status: mutation.status || null,
    p_started_at: mutation.startedAt || null,
    p_expires_at: mutation.expiresAt || null,
    p_will_renew: Boolean(mutation.willRenew),
    p_event_timestamp_ms: mutation.eventTimestampMs || Date.now(),
    p_action: mutation.action,
    p_ignore_reason: mutation.reason || null,
    p_payload: mutation.sanitizedPayload || null,
  };

  return callServiceRpc('process_revenuecat_webhook_event', params, opts);
}

// Syncs a single authenticated user from RevenueCat REST API v1 into Supabase user_subscriptions.
async function syncUserWithRevenueCat(userId, opts = {}) {
  const envCfg = getRevenueCatEnv();
  const entitlementId = cleanEnv(opts.entitlementId) || envCfg.entitlementId || DEFAULT_ENTITLEMENT_ID;
  const allowSandbox =
    typeof opts.allowSandbox === 'boolean' ? opts.allowSandbox : envCfg.allowSandbox;
  const nowMs = parseFiniteMs(opts.nowMs) ?? Date.now();

  const rcRes = await fetchRevenueCatSubscriber(userId, opts);
  if (!rcRes.ok) {
    return {
      ok: false,
      syncedFromRevenueCat: false,
      reason: rcRes.reason || 'revenuecat_sync_failed',
    };
  }

  const parsed = parseRevenueCatSubscriberResponse(rcRes.data, entitlementId, nowMs);
  if (parsed.environment === 'SANDBOX' && !allowSandbox) {
    return {
      ok: true,
      syncedFromRevenueCat: true,
      applied: false,
      reason: 'sandbox_disabled',
      parsed,
    };
  }

  const rpcRes = await callServiceRpc(
    'sync_revenuecat_subscriber_state',
    {
      p_user_id: userId,
      p_entitlement_id: parsed.entitlementId,
      p_status: parsed.status,
      p_billing_period: parsed.billingPeriod,
      p_product_id: parsed.productId,
      p_revenuecat_app_user_id: String(userId),
      p_started_at: parsed.startedAt,
      p_expires_at: parsed.expiresAt,
      p_will_renew: Boolean(parsed.willRenew),
      p_environment: parsed.environment,
      p_synced_at_ms: nowMs,
    },
    opts
  );

  if (!rpcRes.ok) {
    return {
      ok: false,
      syncedFromRevenueCat: false,
      reason: rpcRes.reason || 'sync_rpc_failed',
      parsed,
    };
  }

  return {
    ok: true,
    syncedFromRevenueCat: true,
    applied: Boolean(rpcRes.data && rpcRes.data.applied),
    reason: (rpcRes.data && rpcRes.data.reason) || null,
    parsed,
  };
}

module.exports = {
  DEFAULT_ENTITLEMENT_ID,
  REVENUECAT_API_BASE,
  REVENUECAT_FETCH_TIMEOUT_MS,
  getRevenueCatEnv,
  verifyWebhookAuthorization,
  isValidUuid,
  extractSupabaseUserId,
  extractTransferUserIds,
  inferBillingPeriod,
  sanitizeRevenueCatEventForAudit,
  mapRevenueCatEventToMutation,
  parseRevenueCatSubscriberResponse,
  parseWebhookJsonBody,
  fetchRevenueCatSubscriber,
  processRevenueCatWebhookMutation,
  syncUserWithRevenueCat,
  _setTestOverrides: setTestOverrides,
  _clearTestOverrides: clearTestOverrides,
};
