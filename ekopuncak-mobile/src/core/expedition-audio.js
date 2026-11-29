/* ==========================================================================
   EkoPuncak Mobile — Mesin Audio Ekspedisi (expo-audio SDK 58 + expo-asset)
   File: ekopuncak-mobile/src/core/expedition-audio.js
   --------------------------------------------------------------------------
   - 6 SFX WAV bebas hak cipta (static require via manifest):
     correct, wrong, combo, step_pos, summit_fanfare, chest_unlock (volume 0.85)
   - 3 Zona BGM instrumental bebas hak cipta (volume 0.40, looping mulus):
     bgm_zone_1 (Lv.1-4), bgm_zone_2 (Lv.5-7), bgm_zone_3 (Lv.8-10 & Mars)
   - Menggunakan expo-audio SDK 58 dengan playsInSilentMode: true,
     interruptionMode: 'duckOthers', shouldRouteThroughEarpiece: false,
     setIsAudioActiveAsync(true), serta Asset.fromModule().downloadAsync()
     agar file WAV lokal selalu berbunyi nyata di Android & iOS.
   - Singleton module-level bgmPlayer agar musik tidak terputus saat pindah
     Peta 10 Level -> Peta Pos -> Kuis Pos.
   ========================================================================== */
import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync } from 'expo-audio';
import { Asset } from 'expo-asset';
import { EXPEDITION_BGM, EXPEDITION_SFX } from '../../assets/audio/manifest';

export const DEFAULT_BGM_VOLUME = 0.4;
export const DEFAULT_SFX_VOLUME = 0.85;

let audioModeReady = false;
let sfxEnabled = true;
let bgmEnabled = true;
let activeZone = null;
let bgmPlayer = null;
let bgmStatusSub = null;
let bgmRetryTimer = null;
let bgmRequestToken = 0;

const resolvedUriCache = new Map();
const sfxPlayers = {};
const sfxPendingSubs = {};

export function resolveBgmZone(zoneOrLevel = 1) {
  if (typeof zoneOrLevel === 'string' && EXPEDITION_BGM[zoneOrLevel]) return zoneOrLevel;
  const lv = Number(zoneOrLevel) || 1;
  if (lv <= 4) return 'bgm_zone_1';
  if (lv <= 7) return 'bgm_zone_2';
  return 'bgm_zone_3';
}

async function resolvePlayableSource(assetModule) {
  if (!assetModule) return null;
  if (resolvedUriCache.has(assetModule)) {
    return resolvedUriCache.get(assetModule);
  }
  try {
    const asset = Asset.fromModule(assetModule);
    if (!asset.downloaded || !asset.localUri) {
      await asset.downloadAsync();
    }
    const localUri = asset.localUri || asset.uri;
    if (localUri) {
      const sourceObj = { uri: localUri };
      resolvedUriCache.set(assetModule, sourceObj);
      return sourceObj;
    }
  } catch (err) {
    console.warn('[ExpeditionAudio] Gagal resolve asset lokal, fallback ke module ID:', err);
  }
  return assetModule;
}

export async function configureExpeditionAudioMode() {
  if (audioModeReady) return true;
  try {
    if (typeof setIsAudioActiveAsync === 'function') {
      await setIsAudioActiveAsync(true);
    }
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
      shouldPlayInBackground: false,
      interruptionMode: 'duckOthers',
      shouldRouteThroughEarpiece: false,
    });
    audioModeReady = true;
    return true;
  } catch (err) {
    audioModeReady = false;
    console.warn('[ExpeditionAudio] Gagal mengatur AudioMode:', err);
    return false;
  }
}

export function setAudioPreferences({ sfx, bgm } = {}) {
  if (typeof sfx === 'boolean') sfxEnabled = sfx;
  if (typeof bgm === 'boolean') {
    bgmEnabled = bgm;
    if (!bgmEnabled) {
      stopExpeditionBgm();
    }
  }
}

function triggerPlayerNow(player, volume) {
  try {
    player.volume = volume;
    player.muted = false;
    player.play();
  } catch (err) {
    console.warn('[ExpeditionAudio] Gagal memicu play():', err);
  }
}

export async function playSfx(name) {
  if (!sfxEnabled) return false;
  const assetModule = EXPEDITION_SFX[name];
  if (!assetModule) {
    console.warn(`[ExpeditionAudio] SFX tidak ditemukan di manifest: ${name}`);
    return false;
  }
  try {
    await configureExpeditionAudioMode();
    let player = sfxPlayers[name];
    if (!player) {
      const source = await resolvePlayableSource(assetModule);
      player = createAudioPlayer(source, {
        updateInterval: 200,
        downloadFirst: true,
        keepAudioSessionActive: true,
      });
      player.loop = false;
      player.volume = DEFAULT_SFX_VOLUME;
      sfxPlayers[name] = player;
    }

    if (sfxPendingSubs[name]) {
      try { sfxPendingSubs[name].remove?.(); } catch (e) {}
      sfxPendingSubs[name] = null;
    }

    player.volume = DEFAULT_SFX_VOLUME;
    player.muted = false;

    if (player.isLoaded) {
      try {
        await player.seekTo(0);
      } catch (seekErr) {
        console.warn(`[ExpeditionAudio] seekTo(0) SFX "${name}":`, seekErr);
      }
      triggerPlayerNow(player, DEFAULT_SFX_VOLUME);
    } else {
      triggerPlayerNow(player, DEFAULT_SFX_VOLUME);
      if (typeof player.addListener === 'function') {
        sfxPendingSubs[name] = player.addListener('playbackStatusUpdate', (status) => {
          if (status?.isLoaded && !status?.playing) {
            try {
              player.seekTo(0).catch(() => {});
              triggerPlayerNow(player, DEFAULT_SFX_VOLUME);
            } catch (e) {
              console.warn(`[ExpeditionAudio] Listener SFX "${name}" gagal:`, e);
            }
            try { sfxPendingSubs[name]?.remove?.(); } catch (e) {}
            sfxPendingSubs[name] = null;
          } else if (status?.playing) {
            try { sfxPendingSubs[name]?.remove?.(); } catch (e) {}
            sfxPendingSubs[name] = null;
          }
        });
      }
    }
    return true;
  } catch (err) {
    console.warn(`[ExpeditionAudio] Gagal memutar SFX "${name}":`, err);
    try {
      const stale = sfxPlayers[name];
      if (stale) {
        if (typeof stale.remove === 'function') stale.remove();
        else if (typeof stale.release === 'function') stale.release();
      }
    } catch (e) {}
    delete sfxPlayers[name];
    return false;
  }
}

export const playExpeditionSfx = playSfx;

export function stopExpeditionBgm() {
  bgmRequestToken += 1;
  if (bgmRetryTimer) {
    clearTimeout(bgmRetryTimer);
    bgmRetryTimer = null;
  }
  if (bgmStatusSub) {
    try {
      bgmStatusSub.remove?.();
    } catch (e) {}
    bgmStatusSub = null;
  }
  if (bgmPlayer) {
    try {
      bgmPlayer.pause();
      if (typeof bgmPlayer.remove === 'function') bgmPlayer.remove();
      else if (typeof bgmPlayer.release === 'function') bgmPlayer.release();
    } catch (err) {
      console.warn('[ExpeditionAudio] Gagal menghentikan BGM:', err);
    }
    bgmPlayer = null;
  }
  activeZone = null;
}

export async function startExpeditionBgm(zoneOrLevel = 1) {
  const zone = resolveBgmZone(zoneOrLevel);
  if (!bgmEnabled) {
    stopExpeditionBgm();
    return false;
  }

  /* Singleton: jika zona yang sama sudah aktif, pastikan tetap mengalir mulus tanpa restart/unload! */
  if (activeZone === zone && bgmPlayer) {
    try {
      bgmPlayer.loop = true;
      bgmPlayer.volume = DEFAULT_BGM_VOLUME;
      bgmPlayer.muted = false;
      if (!bgmPlayer.playing) {
        bgmPlayer.play();
      }
      return true;
    } catch (err) {
      console.warn('[ExpeditionAudio] Gagal melanjutkan BGM singleton, memuat ulang:', err);
    }
  }

  stopExpeditionBgm();
  const myToken = ++bgmRequestToken;
  const assetModule = EXPEDITION_BGM[zone];
  if (!assetModule) {
    console.warn(`[ExpeditionAudio] Trek BGM tidak ditemukan di manifest: ${zone}`);
    return false;
  }

  try {
    await configureExpeditionAudioMode();
    if (!bgmEnabled || myToken !== bgmRequestToken) return false;

    const source = await resolvePlayableSource(assetModule);
    if (!bgmEnabled || myToken !== bgmRequestToken) return false;

    const player = createAudioPlayer(source, {
      updateInterval: 500,
      downloadFirst: true,
      keepAudioSessionActive: true,
    });
    player.loop = true;
    player.volume = DEFAULT_BGM_VOLUME;
    player.muted = false;

    bgmPlayer = player;
    activeZone = zone;

    triggerPlayerNow(player, DEFAULT_BGM_VOLUME);

    if (typeof player.addListener === 'function') {
      try {
        bgmStatusSub = player.addListener('playbackStatusUpdate', (status) => {
          if (activeZone !== zone || !bgmEnabled || bgmPlayer !== player || myToken !== bgmRequestToken) return;
          if (status?.isLoaded && !status?.playing) {
            player.loop = true;
            triggerPlayerNow(player, DEFAULT_BGM_VOLUME);
          }
          if (status?.playing && bgmStatusSub) {
            try { bgmStatusSub.remove?.(); } catch (e) {}
            bgmStatusSub = null;
          }
        });
      } catch (err) {
        console.warn('[ExpeditionAudio] Gagal pasang listener BGM:', err);
      }
    }

    bgmRetryTimer = setTimeout(() => {
      bgmRetryTimer = null;
      if (activeZone !== zone || !bgmEnabled || bgmPlayer !== player || myToken !== bgmRequestToken) return;
      try {
        player.loop = true;
        player.volume = DEFAULT_BGM_VOLUME;
        player.muted = false;
        if (!player.playing) player.play();
      } catch (err) {
        console.warn('[ExpeditionAudio] Retry play BGM gagal:', err);
      }
    }, 300);

    return true;
  } catch (err) {
    console.warn(`[ExpeditionAudio] Gagal memuat/memutar BGM "${zone}":`, err);
    if (myToken === bgmRequestToken) {
      activeZone = null;
      bgmPlayer = null;
    }
    return false;
  }
}

export async function ensureExpeditionBgm(zoneOrLevel = 1) {
  if (!bgmEnabled) return false;
  return startExpeditionBgm(zoneOrLevel);
}

export function getActiveBgmZone() {
  return activeZone;
}

export default {
  DEFAULT_BGM_VOLUME,
  DEFAULT_SFX_VOLUME,
  resolveBgmZone,
  configureExpeditionAudioMode,
  setAudioPreferences,
  playSfx,
  playExpeditionSfx,
  startExpeditionBgm,
  ensureExpeditionBgm,
  stopExpeditionBgm,
  getActiveBgmZone,
};
