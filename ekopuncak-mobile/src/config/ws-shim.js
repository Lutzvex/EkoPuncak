// Pure React Native WebSocket Shim (`ws` -> `globalThis.WebSocket`)

const NativeWebSocket =
  typeof globalThis !== 'undefined' && typeof globalThis.WebSocket !== 'undefined'
    ? globalThis.WebSocket
    : typeof WebSocket !== 'undefined'
      ? WebSocket
      : class FallbackWebSocket {};

module.exports = NativeWebSocket;
module.exports.WebSocket = NativeWebSocket;
module.exports.default = NativeWebSocket;
