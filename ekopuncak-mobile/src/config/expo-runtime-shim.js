/* ==========================================================================
   EkoPuncak Mobile — Expo SDK 58 Runtime Guard Shim
   File: ekopuncak-mobile/src/config/expo-runtime-shim.js
   --------------------------------------------------------------------------
   Menjamin `globalThis.expo` (`EventEmitter`, `NativeModule`, `SharedObject`,
   `SharedRef`, `modules`) selalu tersedia dengan fallback JS murni apabila
   dievaluasi sebelum JSI native runtime siap (`[runtime not ready]`).
   ========================================================================== */

class PureJsEventEmitter {
  constructor() {
    this.__listeners = new Map();
  }

  addListener(eventName, listener) {
    if (typeof listener !== 'function') {
      return { remove: () => {} };
    }
    if (!this.__listeners) this.__listeners = new Map();
    if (!this.__listeners.has(eventName)) {
      this.__listeners.set(eventName, new Set());
    }
    const set = this.__listeners.get(eventName);
    const prevCount = set.size;
    set.add(listener);
    if (prevCount === 0 && set.size === 1 && typeof this.startObserving === 'function') {
      try {
        this.startObserving(eventName);
      } catch (e) {}
    }
    return {
      remove: () => {
        this.removeListener(eventName, listener);
      },
    };
  }

  removeListener(eventName, listener) {
    const set = this.__listeners?.get(eventName);
    if (!set) return;
    const deleted = set.delete(listener);
    if (deleted && set.size === 0 && typeof this.stopObserving === 'function') {
      try {
        this.stopObserving(eventName);
      } catch (e) {}
    }
  }

  removeAllListeners(eventName) {
    if (!this.__listeners) return;
    if (eventName !== undefined) {
      const set = this.__listeners.get(eventName);
      const had = set ? set.size > 0 : false;
      set?.clear();
      if (had && typeof this.stopObserving === 'function') {
        try {
          this.stopObserving(eventName);
        } catch (e) {}
      }
    } else {
      this.__listeners.clear();
    }
  }

  removeListeners(_count) {}

  emit(eventName, ...args) {
    const set = this.__listeners?.get(eventName);
    if (!set) return;
    Array.from(set).forEach((fn) => {
      try {
        fn(...args);
      } catch (e) {}
    });
  }

  listenerCount(eventName) {
    return this.__listeners?.get(eventName)?.size ?? 0;
  }

  startObserving(_eventName) {}
  stopObserving(_eventName) {}
}

class PureJsNativeModule extends PureJsEventEmitter {}

class PureJsSharedObject extends PureJsEventEmitter {
  release() {}
}

class PureJsSharedRef extends PureJsSharedObject {
  constructor() {
    super();
    this.nativeRefType = 'unknown';
  }
}

function fallbackUuidV4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function ensureExpoGlobalReady() {
  if (typeof globalThis === 'undefined') return;
  if (!globalThis.expo || typeof globalThis.expo !== 'object') {
    globalThis.expo = {
      __isJsPolyfillFallback: true,
      EventEmitter: PureJsEventEmitter,
      NativeModule: PureJsNativeModule,
      SharedObject: PureJsSharedObject,
      SharedRef: PureJsSharedRef,
      modules: {},
      uuidv4: fallbackUuidV4,
      uuidv5: (name) => fallbackUuidV4(name),
    };
    return;
  }
  if (!globalThis.expo.EventEmitter) globalThis.expo.EventEmitter = PureJsEventEmitter;
  if (!globalThis.expo.NativeModule) globalThis.expo.NativeModule = PureJsNativeModule;
  if (!globalThis.expo.SharedObject) globalThis.expo.SharedObject = PureJsSharedObject;
  if (!globalThis.expo.SharedRef) globalThis.expo.SharedRef = PureJsSharedRef;
  if (!globalThis.expo.modules) globalThis.expo.modules = {};
  if (!globalThis.expo.uuidv4) globalThis.expo.uuidv4 = fallbackUuidV4;
}

ensureExpoGlobalReady();

export {
  PureJsEventEmitter as EventEmitter,
  PureJsNativeModule as NativeModule,
  PureJsSharedObject as SharedObject,
  PureJsSharedRef as SharedRef,
};
