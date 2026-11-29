/* ==========================================================================
   EkoPuncak Mobile — Pure React Native WebSocket Shim (`ws` -> `globalThis.WebSocket`)
   File: ekopuncak-mobile/src/config/ws-shim.js
   --------------------------------------------------------------------------
   Dipetakan oleh `config.resolver.resolveRequest` di `metro.config.js` khusus
   untuk modul `'ws'` tanpa mematikan `unstable_enablePackageExports` di SDK 58.
   ========================================================================== */

const NativeWebSocket =
  typeof globalThis !== 'undefined' && typeof globalThis.WebSocket !== 'undefined'
    ? globalThis.WebSocket
    : typeof WebSocket !== 'undefined'
      ? WebSocket
      : class FallbackWebSocket {};

module.exports = NativeWebSocket;
module.exports.WebSocket = NativeWebSocket;
module.exports.default = NativeWebSocket;
