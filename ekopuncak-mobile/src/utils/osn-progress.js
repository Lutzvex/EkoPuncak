// Penyimpanan progres latihan OSN Ekonomi terisolasi per akun (user.id)
// Format key wajib: `${uid}:ekopuncak_osn_progress_v1`

export const OSN_PROGRESS_SUFFIX = 'ekopuncak_osn_progress_v1';

export function getOsnProgressKey(uid) {
  const cleanUid = String(uid || '').trim() || 'anon';
  return `${cleanUid}:${OSN_PROGRESS_SUFFIX}`;
}

export async function loadOsnProgressAsync(uid, storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { v: 1, attempts: {}, updatedAt: 0 };
  }
  try {
    const raw = await storage.getItem(getOsnProgressKey(uid));
    if (!raw) return { v: 1, attempts: {}, updatedAt: 0 };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.attempts && typeof parsed.attempts === 'object') {
      return {
        v: 1,
        attempts: parsed.attempts,
        updatedAt: Number(parsed.updatedAt) || 0,
      };
    }
  } catch (e) {}
  return { v: 1, attempts: {}, updatedAt: 0 };
}

export async function saveOsnProgressAsync(uid, progress, storage) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    const payload = {
      v: 1,
      attempts: (progress && progress.attempts && typeof progress.attempts === 'object') ? progress.attempts : {},
      updatedAt: Date.now(),
    };
    await storage.setItem(getOsnProgressKey(uid), JSON.stringify(payload));
  } catch (e) {}
}

export async function recordOsnAttemptAsync(uid, question, selectedIndex, storage) {
  if (!question || !question.id) return null;
  const idx = Number(selectedIndex);
  if (!Number.isInteger(idx) || idx < 0) return null;
  const current = await loadOsnProgressAsync(uid, storage);
  const entry = {
    selectedIndex: idx,
    isCorrect: idx === Number(question.answerIndex),
    level: question.level || '',
    year: Number(question.year) || 0,
    ts: Date.now(),
  };
  const nextAttempts = { ...current.attempts, [question.id]: entry };
  await saveOsnProgressAsync(uid, { v: 1, attempts: nextAttempts }, storage);
  return { entry, attempts: nextAttempts };
}

export async function clearOsnProgressAsync(uid, storage, onlyQuestionIds = null) {
  if (!storage) return { v: 1, attempts: {}, updatedAt: Date.now() };
  if (!Array.isArray(onlyQuestionIds)) {
    try {
      if (typeof storage.removeItem === 'function') {
        await storage.removeItem(getOsnProgressKey(uid));
      }
    } catch (e) {}
    return { v: 1, attempts: {}, updatedAt: Date.now() };
  }
  const current = await loadOsnProgressAsync(uid, storage);
  const nextAttempts = { ...current.attempts };
  onlyQuestionIds.forEach((qid) => {
    if (Object.prototype.hasOwnProperty.call(nextAttempts, qid)) {
      delete nextAttempts[qid];
    }
  });
  await saveOsnProgressAsync(uid, { v: 1, attempts: nextAttempts }, storage);
  return { v: 1, attempts: nextAttempts, updatedAt: Date.now() };
}

export async function clearOsnProgressOnSignOutAsync(prevUid, storage) {
  if (!storage) return;
  const keys = new Set([OSN_PROGRESS_SUFFIX, getOsnProgressKey('anon')]);
  if (prevUid) {
    keys.add(getOsnProgressKey(prevUid));
  }
  try {
    if (typeof storage.getAllKeys === 'function') {
      const allKeys = await storage.getAllKeys();
      if (Array.isArray(allKeys)) {
        allKeys.forEach((k) => {
          if (k === OSN_PROGRESS_SUFFIX || (typeof k === 'string' && k.endsWith(`:${OSN_PROGRESS_SUFFIX}`))) {
            keys.add(k);
          }
        });
      }
    }
  } catch (e) {}
  try {
    const arr = Array.from(keys);
    if (typeof storage.multiRemove === 'function' && arr.length) {
      await storage.multiRemove(arr);
    } else if (typeof storage.removeItem === 'function') {
      await Promise.all(arr.map((k) => storage.removeItem(k)));
    }
  } catch (e) {}
}
