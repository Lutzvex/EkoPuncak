// Safe runtime loader for expo-speech-recognition.
// Uses lazy try/catch require so Expo Go never crashes when the native module is absent.

let cachedResolved = false;
let cachedModule = null;

export function getSpeechRecognitionModule() {
  if (cachedResolved) return cachedModule;
  cachedResolved = true;
  try {
    // eslint-disable-next-line global-require
    const pkg = require('expo-speech-recognition');
    const mod = pkg && pkg.ExpoSpeechRecognitionModule ? pkg.ExpoSpeechRecognitionModule : null;
    if (
      mod &&
      typeof mod.start === 'function' &&
      typeof mod.stop === 'function' &&
      typeof mod.addListener === 'function' &&
      typeof mod.requestPermissionsAsync === 'function'
    ) {
      let available = true;
      if (typeof mod.isRecognitionAvailable === 'function') {
        try {
          available = Boolean(mod.isRecognitionAvailable());
        } catch (e) {
          available = false;
        }
      }
      cachedModule = available ? mod : null;
      return cachedModule;
    }
  } catch (e) {
    cachedModule = null;
  }
  return cachedModule;
}

export function isLiveSpeechRecognitionAvailable() {
  return Boolean(getSpeechRecognitionModule());
}
