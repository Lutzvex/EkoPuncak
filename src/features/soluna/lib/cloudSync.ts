import type { SolunaCloudSyncStatus, SolunaStore } from "../types/soluna";
import {
  hasMeaningfulSolunaProgress,
  loadSolunaStore,
  mergeSolunaStores,
  replaceSolunaStoreFromCloud,
  sanitizeSolunaStore,
} from "./storage";

const EKOPUNCAK_SB_AUTH_KEY = "ekopuncak-sb-auth";
const EKOPUNCAK_SESSION_KEY = "ekopuncak-session-v1";
const EKOPUNCAK_SESSION_ALIAS_KEY = "ekopuncak_session";
const DEFAULT_TABLE_NAME = "soluna_progress";
const REQUEST_TIMEOUT_MS = 7000;
const KEEPALIVE_MAX_BYTES = 60_000;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface EkoPuncakSupabaseGlobalConfig {
  SUPABASE_URL?: string;
  SUPABASE_REST_URL?: string;
  SUPABASE_ANON_KEY?: string;
  TABLES?: {
    solunaProgress?: string;
  };
}

interface MobileInjectedAuthSession {
  userId?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
}

interface EkoPuncakWindow extends Window {
  EK?: {
    SUPABASE_CONFIG?: EkoPuncakSupabaseGlobalConfig;
  };
  EkoPuncak?: {
    SUPABASE_CONFIG?: EkoPuncakSupabaseGlobalConfig;
  };
  __SOLUNA_MOBILE_AUTH__?: MobileInjectedAuthSession | null;
}

interface ResolvedSupabaseConfig {
  supabaseUrl: string;
  restUrl: string;
  anonKey: string;
  tableName: string;
}

interface ActiveAuthSession {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresAtSec: number;
}

interface CloudRowPayload {
  user_id?: string;
  progress_json?: unknown;
  updated_at?: string;
}

interface SolunaCloudSyncOutcome {
  status: SolunaCloudSyncStatus;
  lastSyncedAt: string | null;
  winner?: "local" | "cloud" | "equal";
  pushed?: boolean;
  reason?: string;
}

let cloudTableMissingForSession = false;

function getSupabaseConfig(): ResolvedSupabaseConfig | null {
  if (typeof window === "undefined") return null;

  const w = window as EkoPuncakWindow;
  const globalCfg =
    w.EK?.SUPABASE_CONFIG ?? w.EkoPuncak?.SUPABASE_CONFIG ?? null;

  const envUrl =
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env.VITE_SUPABASE_URL === "string"
      ? import.meta.env.VITE_SUPABASE_URL.trim()
      : "";
  const envAnonKey =
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env.VITE_SUPABASE_ANON_KEY === "string"
      ? import.meta.env.VITE_SUPABASE_ANON_KEY.trim()
      : "";

  const supabaseUrl = (globalCfg?.SUPABASE_URL || envUrl || "")
    .trim()
    .replace(/\/+$/, "");
  const anonKey = (globalCfg?.SUPABASE_ANON_KEY || envAnonKey || "").trim();

  if (!supabaseUrl || !anonKey || !/^https:\/\//i.test(supabaseUrl)) {
    return null;
  }

  const restUrl = (
    globalCfg?.SUPABASE_REST_URL || `${supabaseUrl}/rest/v1/`
  ).replace(/\/?$/, "/");
  const tableName =
    (globalCfg?.TABLES?.solunaProgress || DEFAULT_TABLE_NAME).trim() ||
    DEFAULT_TABLE_NAME;

  return { supabaseUrl, restUrl, anonKey, tableName };
}

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
    const jsonStr = atob(base64 + pad);
    const parsed: unknown = JSON.parse(jsonStr);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function isAuthenticatedUserJwt(token: string): {
  valid: boolean;
  sub: string;
  exp: number;
} {
  if (!token) return { valid: false, sub: "", exp: 0 };
  const payload = decodeJwtPayload(token);
  if (!payload) return { valid: false, sub: "", exp: 0 };
  const role = typeof payload.role === "string" ? payload.role : "";
  const sub = typeof payload.sub === "string" ? payload.sub.trim() : "";
  const exp = typeof payload.exp === "number" && Number.isFinite(payload.exp)
    ? payload.exp
    : 0;
  return {
    valid: role === "authenticated" && UUID_RE.test(sub),
    sub,
    exp,
  };
}

function readStoredAuthSession(): ActiveAuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const mobileAuth = (window as EkoPuncakWindow).__SOLUNA_MOBILE_AUTH__;
    if (mobileAuth && typeof mobileAuth === "object") {
      const accessToken =
        typeof mobileAuth.accessToken === "string"
          ? mobileAuth.accessToken.trim()
          : "";
      const refreshToken =
        typeof mobileAuth.refreshToken === "string"
          ? mobileAuth.refreshToken.trim()
          : "";
      const rawUserId =
        typeof mobileAuth.userId === "string" ? mobileAuth.userId.trim() : "";
      const jwtInfo = isAuthenticatedUserJwt(accessToken);
      const resolvedId = UUID_RE.test(rawUserId) ? rawUserId : jwtInfo.sub;
      if (UUID_RE.test(resolvedId) && (jwtInfo.valid || refreshToken)) {
        const expiresAtSec =
          typeof mobileAuth.expiresAt === "number" &&
          Number.isFinite(mobileAuth.expiresAt)
            ? mobileAuth.expiresAt
            : jwtInfo.exp;
        return {
          userId: resolvedId,
          accessToken,
          refreshToken,
          expiresAtSec,
        };
      }
    }
  } catch {
    // lanjut baca dari localStorage standar
  }

  try {
    const rawSb = window.localStorage.getItem(EKOPUNCAK_SB_AUTH_KEY);
    if (rawSb) {
      const parsed: unknown = JSON.parse(rawSb);
      if (parsed && typeof parsed === "object") {
        const rec = parsed as Record<string, unknown>;
        const container =
          rec.currentSession && typeof rec.currentSession === "object"
            ? (rec.currentSession as Record<string, unknown>)
            : rec;

        const accessToken =
          typeof container.access_token === "string"
            ? container.access_token.trim()
            : "";
        const refreshToken =
          typeof container.refresh_token === "string"
            ? container.refresh_token.trim()
            : "";
        const userObj =
          container.user && typeof container.user === "object"
            ? (container.user as Record<string, unknown>)
            : null;
        const userIdRaw =
          typeof userObj?.id === "string" ? userObj.id.trim() : "";

        const jwtInfo = isAuthenticatedUserJwt(accessToken);
        const resolvedId = UUID_RE.test(userIdRaw) ? userIdRaw : jwtInfo.sub;

        if (UUID_RE.test(resolvedId) && (jwtInfo.valid || refreshToken)) {
          const expiresAtRaw =
            typeof container.expires_at === "number" &&
            Number.isFinite(container.expires_at)
              ? container.expires_at
              : jwtInfo.exp;
          return {
            userId: resolvedId,
            accessToken,
            refreshToken,
            expiresAtSec: expiresAtRaw,
          };
        }
      }
    }
  } catch {
    // lanjut cek key fallback sesi EkoPuncak
  }

  for (const key of [EKOPUNCAK_SESSION_KEY, EKOPUNCAK_SESSION_ALIAS_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") continue;
      const rec = parsed as Record<string, unknown>;
      if (rec.mode === "demo" || rec.mode === "local") continue;

      const token =
        typeof rec.accessToken === "string" ? rec.accessToken.trim() : "";
      const jwtInfo = isAuthenticatedUserJwt(token);
      const userObj =
        rec.user && typeof rec.user === "object"
          ? (rec.user as Record<string, unknown>)
          : null;
      const rawId =
        typeof userObj?.id === "string"
          ? userObj.id.trim()
          : typeof rec.userId === "string"
            ? rec.userId.trim()
            : "";
      const resolvedId = UUID_RE.test(rawId) ? rawId : jwtInfo.sub;

      if (jwtInfo.valid && UUID_RE.test(resolvedId)) {
        return {
          userId: resolvedId,
          accessToken: token,
          refreshToken: "",
          expiresAtSec: jwtInfo.exp,
        };
      }
    } catch {
      continue;
    }
  }

  return null;
}

function persistRefreshedTokens(
  newSessionData: Record<string, unknown>,
  userId: string
): void {
  if (typeof window === "undefined") return;
  const newAccessToken =
    typeof newSessionData.access_token === "string"
      ? newSessionData.access_token.trim()
      : "";
  if (!newAccessToken) return;

  try {
    const rawSb = window.localStorage.getItem(EKOPUNCAK_SB_AUTH_KEY);
    if (rawSb) {
      const parsed = JSON.parse(rawSb) as Record<string, unknown>;
      const merged = {
        ...parsed,
        ...newSessionData,
      };
      window.localStorage.setItem(
        EKOPUNCAK_SB_AUTH_KEY,
        JSON.stringify(merged)
      );
    }
  } catch {
    // storage terkunci
  }

  for (const key of [EKOPUNCAK_SESSION_KEY, EKOPUNCAK_SESSION_ALIAS_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const recUser =
        parsed.user && typeof parsed.user === "object"
          ? (parsed.user as Record<string, unknown>)
          : null;
      const existingId =
        typeof recUser?.id === "string"
          ? recUser.id
          : typeof parsed.userId === "string"
            ? parsed.userId
            : "";
      if (existingId === userId) {
        parsed.accessToken = newAccessToken;
        window.localStorage.setItem(key, JSON.stringify(parsed));
      }
    } catch {
      continue;
    }
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  if (init.keepalive) {
    return fetch(url, init);
  }
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timerId);
  }
}

async function refreshAuthSession(
  cfg: ResolvedSupabaseConfig,
  session: ActiveAuthSession
): Promise<ActiveAuthSession | null> {
  if (!session.refreshToken) return null;

  try {
    const res = await fetchWithTimeout(
      `${cfg.supabaseUrl}/auth/v1/token?grant_type=refresh_token`,
      {
        method: "POST",
        headers: {
          apikey: cfg.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    const nextToken =
      typeof data.access_token === "string" ? data.access_token.trim() : "";
    const nextRefresh =
      typeof data.refresh_token === "string"
        ? data.refresh_token.trim()
        : session.refreshToken;
    const jwtInfo = isAuthenticatedUserJwt(nextToken);
    if (!jwtInfo.valid) return null;

    persistRefreshedTokens(data, jwtInfo.sub);
    return {
      userId: jwtInfo.sub,
      accessToken: nextToken,
      refreshToken: nextRefresh,
      expiresAtSec:
        typeof data.expires_at === "number" && Number.isFinite(data.expires_at)
          ? data.expires_at
          : jwtInfo.exp,
    };
  } catch {
    return null;
  }
}

async function resolveUsableAuthSession(
  cfg: ResolvedSupabaseConfig,
  allowRefresh: boolean
): Promise<ActiveAuthSession | null> {
  const stored = readStoredAuthSession();
  if (!stored) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const needsRefresh =
    !stored.accessToken ||
    (stored.expiresAtSec > 0 && stored.expiresAtSec <= nowSec + 45);

  if (!needsRefresh) {
    return stored;
  }

  if (!allowRefresh) {
    return stored.accessToken && stored.expiresAtSec > nowSec ? stored : null;
  }

  return refreshAuthSession(cfg, stored);
}

function isTableMissingResponse(status: number, bodyText: string): boolean {
  if (status === 404) return true;
  return /PGRST205|42P01|schema cache|does not exist|relation .* not exist/i.test(
    bodyText
  );
}

function isBrowserOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function hasCloudSyncCapability(): boolean {
  if (cloudTableMissingForSession) return false;
  const cfg = getSupabaseConfig();
  if (!cfg) return false;
  return readStoredAuthSession() !== null;
}

export async function pushSolunaProgressToCloud(
  store: SolunaStore,
  options?: { keepalive?: boolean }
): Promise<SolunaCloudSyncOutcome> {
  if (cloudTableMissingForSession) {
    return { status: "local", lastSyncedAt: null, reason: "table_missing" };
  }

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { status: "local", lastSyncedAt: null, reason: "no_config" };
  }

  if (isBrowserOffline()) {
    return { status: "offline", lastSyncedAt: null, reason: "offline" };
  }

  const keepalive = Boolean(options?.keepalive);
  let session = await resolveUsableAuthSession(cfg, !keepalive);
  if (!session) {
    return { status: "local", lastSyncedAt: null, reason: "unauthenticated" };
  }

  // Skip push untuk state default kosong agar tidak menimpa progres cloud
  if (!hasMeaningfulSolunaProgress(store) && !store.updatedAt) {
    return {
      status: "synced",
      lastSyncedAt: new Date().toISOString(),
      pushed: false,
      reason: "pristine_default",
    };
  }

  const sanitizedStore = sanitizeSolunaStore(store);
  const updatedAtIso = sanitizedStore.updatedAt || new Date().toISOString();
  const payload = {
    user_id: session.userId,
    progress_json: {
      ...sanitizedStore,
      updatedAt: updatedAtIso,
    },
    updated_at: updatedAtIso,
  };
  const bodyJson = JSON.stringify(payload);
  const useKeepalive =
    keepalive && new TextEncoder().encode(bodyJson).byteLength <= KEEPALIVE_MAX_BYTES;

  const url = `${cfg.restUrl}${encodeURIComponent(cfg.tableName)}?on_conflict=user_id`;

  const sendUpsert = (accessToken: string) =>
    fetchWithTimeout(url, {
      method: "POST",
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: bodyJson,
      keepalive: useKeepalive,
    });

  try {
    let res = await sendUpsert(session.accessToken);

    if (res.status === 401 && !keepalive && session.refreshToken) {
      const refreshed = await refreshAuthSession(cfg, session);
      if (refreshed) {
        session = refreshed;
        res = await sendUpsert(session.accessToken);
      }
    }

    if (res.ok) {
      return {
        status: "synced",
        lastSyncedAt: new Date().toISOString(),
        pushed: true,
      };
    }

    const errText = await res.text().catch(() => "");
    if (isTableMissingResponse(res.status, errText)) {
      cloudTableMissingForSession = true;
      return { status: "local", lastSyncedAt: null, reason: "table_missing" };
    }
    if (res.status === 401 || res.status === 403) {
      return { status: "local", lastSyncedAt: null, reason: "unauthorized" };
    }

    return { status: "error", lastSyncedAt: null, reason: `http_${res.status}` };
  } catch {
    return {
      status: isBrowserOffline() ? "offline" : "error",
      lastSyncedAt: null,
      reason: "network_error",
    };
  }
}

export async function pullAndMergeSolunaCloud(): Promise<SolunaCloudSyncOutcome> {
  if (cloudTableMissingForSession) {
    return { status: "local", lastSyncedAt: null, reason: "table_missing" };
  }

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { status: "local", lastSyncedAt: null, reason: "no_config" };
  }

  if (isBrowserOffline()) {
    return readStoredAuthSession()
      ? { status: "offline", lastSyncedAt: null, reason: "offline" }
      : { status: "local", lastSyncedAt: null, reason: "guest_offline" };
  }

  let session = await resolveUsableAuthSession(cfg, true);
  if (!session) {
    return { status: "local", lastSyncedAt: null, reason: "unauthenticated" };
  }

  const url = `${cfg.restUrl}${encodeURIComponent(cfg.tableName)}?select=user_id,progress_json,updated_at&user_id=eq.${encodeURIComponent(session.userId)}&limit=1`;

  const sendSelect = (accessToken: string) =>
    fetchWithTimeout(url, {
      method: "GET",
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

  try {
    let res = await sendSelect(session.accessToken);

    if (res.status === 401 && session.refreshToken) {
      const refreshed = await refreshAuthSession(cfg, session);
      if (refreshed) {
        session = refreshed;
        res = await sendSelect(session.accessToken);
      }
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      if (isTableMissingResponse(res.status, errText)) {
        cloudTableMissingForSession = true;
        return { status: "local", lastSyncedAt: null, reason: "table_missing" };
      }
      if (res.status === 401 || res.status === 403) {
        return { status: "local", lastSyncedAt: null, reason: "unauthorized" };
      }
      return { status: "error", lastSyncedAt: null, reason: `http_${res.status}` };
    }

    const rows = (await res.json()) as CloudRowPayload[];
    const row = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    const cloudStore =
      row && row.progress_json && typeof row.progress_json === "object"
        ? sanitizeSolunaStore(row.progress_json)
        : null;

    const localStore = loadSolunaStore();
    const mergeResult = mergeSolunaStores(
      localStore,
      cloudStore,
      typeof row?.updated_at === "string" ? row.updated_at : undefined
    );

    if (mergeResult.winner === "cloud") {
      replaceSolunaStoreFromCloud(mergeResult.merged);
      return {
        status: "synced",
        lastSyncedAt: new Date().toISOString(),
        winner: "cloud",
        pushed: false,
      };
    }

    if (mergeResult.shouldPushToCloud) {
      const pushRes = await pushSolunaProgressToCloud(mergeResult.merged);
      return {
        ...pushRes,
        winner: mergeResult.winner,
      };
    }

    return {
      status: "synced",
      lastSyncedAt: new Date().toISOString(),
      winner: mergeResult.winner,
      pushed: false,
    };
  } catch {
    return {
      status: isBrowserOffline() ? "offline" : "error",
      lastSyncedAt: null,
      reason: "network_error",
    };
  }
}
