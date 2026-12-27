// Consolidated monetization endpoint (Vercel Serverless Function):
// - GET /api/monetization or ?action=status (entitlement, pricing, AI quotas, ads policy)
// - POST /api/monetization?action=webhook (RevenueCat server-to-server webhook)
// - POST /api/monetization?action=sync (authenticated subscriber sync)
// - POST /api/monetization?action=claim-reward (authenticated Android rewarded ads)
// Kept in a single file to stay within the Vercel Hobby limit of 12 serverless functions.

'use strict';

const {
  getHeaderCaseInsensitive,
  applySecurityAndCorsHeaders,
  verifySupabaseJwt,
  getUserMonetizationStatus,
  validateClaimRewardRequest,
  mapClaimRewardRpcResult,
  claimAdRewardForUser,
} = require('./_lib/monetization');
const {
  getRevenueCatEnv,
  verifyWebhookAuthorization,
  mapRevenueCatEventToMutation,
  parseWebhookJsonBody,
  processRevenueCatWebhookMutation,
  syncUserWithRevenueCat,
} = require('./_lib/revenuecat');

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = Math.max(20, Number(process.env.MONETIZATION_RATE_LIMIT_PER_MIN) || 60);
const CLAIM_RATE_MAX_REQUESTS = Math.max(
  6,
  Number(process.env.MONETIZATION_CLAIM_RATE_LIMIT_PER_MIN) || 15
);
const MAX_JSON_BODY_BYTES = 256 * 1024;
const rateBuckets = new Map();

function checkRateLimit(identityKey, maxRequests = RATE_MAX_REQUESTS) {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, entry] of rateBuckets.entries()) {
      if (now - entry.lastAt > RATE_WINDOW_MS * 2) rateBuckets.delete(k);
    }
  }
  let bucket = rateBuckets.get(identityKey);
  if (!bucket) {
    bucket = { timestamps: [], lastAt: 0 };
    rateBuckets.set(identityKey, bucket);
  }
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  bucket.timestamps.push(now);
  bucket.lastAt = now;
  return { allowed: true, retryAfterSec: 0 };
}

function resolveAction(req) {
  if (req && req.query && typeof req.query.action === 'string') {
    return req.query.action.trim().toLowerCase();
  }
  const rawUrl = String((req && req.url) || '');
  if (rawUrl.includes('?')) {
    try {
      const parsed = new URL(rawUrl, 'http://localhost');
      return String(parsed.searchParams.get('action') || '').trim().toLowerCase();
    } catch (e) {}
  }
  return '';
}

function readJsonRequestBody(req) {
  if (!req) return Promise.resolve({ ok: false, error: 'Request tidak valid.' });
  if (req.body !== undefined) {
    if (typeof req.body === 'string' && Buffer.byteLength(req.body, 'utf8') > MAX_JSON_BODY_BYTES) {
      return Promise.resolve({ ok: false, tooLarge: true, error: 'Payload request terlalu besar.' });
    }
    if (Buffer.isBuffer(req.body) && req.body.length > MAX_JSON_BODY_BYTES) {
      return Promise.resolve({ ok: false, tooLarge: true, error: 'Payload request terlalu besar.' });
    }
    return Promise.resolve(parseWebhookJsonBody(req.body));
  }

  if (typeof req.on !== 'function') {
    return Promise.resolve({ ok: false, error: 'Body JSON wajib diisi.' });
  }

  return new Promise((resolve) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
      totalBytes += buf.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        finish({ ok: false, tooLarge: true, error: 'Payload request terlalu besar.' });
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      if (chunks.length === 0) {
        finish({ ok: false, error: 'Body JSON kosong.' });
        return;
      }
      finish(parseWebhookJsonBody(Buffer.concat(chunks)));
    });

    req.on('error', () => {
      finish({ ok: false, error: 'Gagal membaca body request.' });
    });
  });
}

async function handleRevenueCatWebhook(req, res) {
  const rcEnv = getRevenueCatEnv();
  const authHeader = getHeaderCaseInsensitive(req && req.headers, 'authorization');
  const authCheck = verifyWebhookAuthorization(authHeader, rcEnv.webhookSecret);

  if (!authCheck.configured) {
    console.warn('[Monetization Webhook] rejected reason=webhook_secret_not_configured');
    return res.status(503).json({
      ok: false,
      code: 'WEBHOOK_NOT_CONFIGURED',
      error: 'Secret webhook RevenueCat belum dikonfigurasi di server.',
    });
  }

  if (!authCheck.ok) {
    console.warn(`[Monetization Webhook] rejected reason=${authCheck.reason}`);
    return res.status(401).json({
      ok: false,
      code: 'UNAUTHORIZED_WEBHOOK',
      error: 'Otorisasi webhook RevenueCat tidak valid.',
    });
  }

  const parsedBody = await readJsonRequestBody(req);
  if (!parsedBody.ok) {
    if (parsedBody.tooLarge) {
      return res.status(413).json({
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        error: parsedBody.error,
      });
    }
    return res.status(400).json({
      ok: false,
      code: 'INVALID_WEBHOOK_PAYLOAD',
      error: parsedBody.error || 'Payload JSON webhook tidak valid.',
    });
  }

  const payload = parsedBody.body;
  const eventObj = payload && typeof payload.event === 'object' ? payload.event : null;
  const mutation = mapRevenueCatEventToMutation(eventObj);

  if (mutation.action === 'invalid') {
    return res.status(400).json({
      ok: false,
      code: 'INVALID_WEBHOOK_PAYLOAD',
      error: 'Payload webhook RevenueCat tidak valid (event.id dan event.type wajib diisi).',
    });
  }

  if (mutation.action === 'test_ok') {
    return res.status(200).json({
      ok: true,
      type: 'TEST',
      eventId: mutation.eventId,
      handled: true,
    });
  }

  const rpcRes = await processRevenueCatWebhookMutation(mutation);
  if (!rpcRes || !rpcRes.ok) {
    console.warn(
      `[Monetization Webhook] storage_failed eventType=${mutation.eventType} reason=${(rpcRes && rpcRes.reason) || 'unknown'}`
    );
    return res.status(503).json({
      ok: false,
      code: 'WEBHOOK_STORAGE_UNAVAILABLE',
      reason: (rpcRes && rpcRes.reason) || 'rpc_unavailable',
      error: 'Gagal menyimpan event webhook ke database. RevenueCat dapat mencoba ulang.',
    });
  }

  const data = rpcRes.data && typeof rpcRes.data === 'object' ? rpcRes.data : {};
  let reconciledViaApi = false;

  if (
    mutation.action === 'transfer' &&
    !data.duplicate &&
    rcEnv.secretApiKey &&
    (data.applied || data.reason === 'transfer_no_source_subscription')
  ) {
    try {
      const toSync = mutation.transferToUserId
        ? await syncUserWithRevenueCat(mutation.transferToUserId)
        : null;
      if (toSync && toSync.ok && toSync.applied) {
        reconciledViaApi = true;
      }
      if (
        mutation.transferFromUserId &&
        mutation.transferFromUserId !== mutation.transferToUserId
      ) {
        await syncUserWithRevenueCat(mutation.transferFromUserId);
      }
    } catch (reconcileErr) {
      console.warn('[Monetization Webhook] transfer_reconcile_skipped reason=api_error');
    }
  }

  const recoveredViaApi = Boolean(data.ignored && reconciledViaApi);
  const responseBody = {
    ok: true,
    eventId: mutation.eventId,
    eventType: mutation.eventType,
    duplicate: Boolean(data.duplicate),
    applied: Boolean(data.applied || recoveredViaApi),
    ignored: Boolean(data.ignored && !recoveredViaApi),
    reason: recoveredViaApi ? 'reconciled_via_revenuecat_api' : data.reason || null,
  };

  if (mutation.action === 'transfer') {
    responseBody.reconciledViaApi = reconciledViaApi;
  }

  return res.status(200).json(responseBody);
}

async function handleRevenueCatSync(req, res) {
  const auth = await verifySupabaseJwt(req && req.headers);
  if (!auth || !auth.ok || !auth.userId) {
    const statusCode = auth && auth.status === 503 ? 503 : 401;
    return res.status(statusCode).json({
      ok: false,
      code: statusCode === 503 ? 'AUTH_SERVICE_UNAVAILABLE' : 'AUTH_REQUIRED',
      error:
        statusCode === 503
          ? 'Layanan verifikasi sesi sedang sibuk. Coba beberapa saat lagi.'
          : 'Sesi login diperlukan untuk menyinkronkan status langganan.',
    });
  }

  const rl = checkRateLimit(`sync:${auth.userId}`);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      error: `Terlalu banyak permintaan sinkronisasi langganan. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      retryAfterSec: rl.retryAfterSec,
    });
  }

  let syncRes = {
    ok: false,
    syncedFromRevenueCat: false,
    applied: false,
    reason: 'sync_not_attempted',
  };

  try {
    syncRes = await syncUserWithRevenueCat(auth.userId);
  } catch (err) {
    syncRes = {
      ok: false,
      syncedFromRevenueCat: false,
      applied: false,
      reason: 'sync_unexpected_error',
    };
  }

  const statusPayload = await getUserMonetizationStatus(auth.userId);
  return res.status(200).json({
    ...statusPayload,
    syncedFromRevenueCat: Boolean(syncRes && syncRes.syncedFromRevenueCat),
    syncApplied: Boolean(syncRes && syncRes.applied),
    syncReason: (syncRes && syncRes.reason) || null,
  });
}

async function handleClaimReward(req, res) {
  const auth = await verifySupabaseJwt(req && req.headers);
  if (!auth || !auth.ok || !auth.userId) {
    const statusCode = auth && auth.status === 503 ? 503 : 401;
    return res.status(statusCode).json({
      ok: false,
      code: statusCode === 503 ? 'AUTH_SERVICE_UNAVAILABLE' : 'AUTH_REQUIRED',
      error:
        statusCode === 503
          ? 'Layanan verifikasi sesi sedang sibuk. Coba beberapa saat lagi.'
          : 'Sesi login diperlukan untuk mengklaim hadiah iklan.',
    });
  }

  const rl = checkRateLimit(`claim:${auth.userId}`, CLAIM_RATE_MAX_REQUESTS);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSeconds: rl.retryAfterSec,
      error: `Terlalu banyak permintaan klaim hadiah. Coba lagi dalam ${rl.retryAfterSec} detik.`,
    });
  }

  const parsedBody = await readJsonRequestBody(req);
  if (!parsedBody.ok) {
    if (parsedBody.tooLarge) {
      return res.status(413).json({
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        error: parsedBody.error,
      });
    }
    return res.status(400).json({
      ok: false,
      code: 'INVALID_PAYLOAD',
      error: parsedBody.error || 'Format JSON permintaan klaim hadiah tidak valid.',
    });
  }

  const validation = validateClaimRewardRequest(parsedBody.body);
  if (!validation.ok) {
    return res.status(validation.status).json({
      ok: false,
      code: validation.code,
      error: validation.error,
    });
  }

  const rpcRes = await claimAdRewardForUser(auth.userId, validation.data);
  if (!rpcRes || !rpcRes.ok) {
    console.warn(
      `[Monetization ClaimReward] storage_failed rewardType=${validation.data.rewardType} reason=${(rpcRes && rpcRes.reason) || 'unknown'}`
    );
    return res.status(503).json({
      ok: false,
      code: 'REWARD_STORAGE_UNAVAILABLE',
      reason: (rpcRes && rpcRes.reason) || 'rpc_unavailable',
      error: 'Layanan pencairan hadiah sedang tidak tersedia. Coba beberapa saat lagi.',
    });
  }

  const rpcData = rpcRes.data;
  let statusSnapshot = null;
  if (rpcData && rpcData.ok === true) {
    statusSnapshot = await getUserMonetizationStatus(auth.userId);
  }

  const mapped = mapClaimRewardRpcResult(rpcData, statusSnapshot);
  if (mapped.retryAfterSeconds) {
    res.setHeader('Retry-After', String(mapped.retryAfterSeconds));
  }
  return res.status(mapped.status).json(mapped.body);
}

async function handler(req, res) {
  const { originAllowed, hasOrigin } = applySecurityAndCorsHeaders(req, res, 'GET, POST, OPTIONS');

  if (hasOrigin && !originAllowed) {
    return res.status(403).json({
      ok: false,
      error: 'Origin tidak diizinkan untuk mengakses layanan monetisasi.',
    });
  }

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(204).end();
  }

  const action = resolveAction(req);

  if (req.method === 'POST') {
    if (action === 'webhook') {
      return handleRevenueCatWebhook(req, res);
    }
    if (action === 'sync') {
      return handleRevenueCatSync(req, res);
    }
    if (action === 'claim-reward') {
      return handleClaimReward(req, res);
    }
    return res.status(400).json({
      ok: false,
      code: 'INVALID_ACTION',
      error:
        'Parameter action POST tidak dikenal. Gunakan action=webhook, action=sync, atau action=claim-reward.',
    });
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({
      ok: false,
      error: 'Metode tidak diizinkan. Gunakan GET atau POST.',
    });
  }

  if (action && action !== 'status') {
    return res.status(400).json({
      ok: false,
      code: 'INVALID_ACTION',
      error: 'Parameter action tidak dikenal. Gunakan action=status atau kosongkan.',
    });
  }

  const auth = await verifySupabaseJwt(req && req.headers);
  if (!auth || !auth.ok || !auth.userId) {
    const statusCode = auth && auth.status === 503 ? 503 : 401;
    return res.status(statusCode).json({
      ok: false,
      code: statusCode === 503 ? 'AUTH_SERVICE_UNAVAILABLE' : 'AUTH_REQUIRED',
      error:
        statusCode === 503
          ? 'Layanan verifikasi sesi sedang sibuk. Coba beberapa saat lagi.'
          : 'Sesi login diperlukan untuk melihat status paket dan kuota AI.',
    });
  }

  const rl = checkRateLimit(`u:${auth.userId}`);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      error: `Terlalu banyak permintaan status paket. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      retryAfterSec: rl.retryAfterSec,
    });
  }

  const payload = await getUserMonetizationStatus(auth.userId);
  return res.status(200).json(payload);
}

handler._resetRateLimitsForTest = () => rateBuckets.clear();

module.exports = handler;
