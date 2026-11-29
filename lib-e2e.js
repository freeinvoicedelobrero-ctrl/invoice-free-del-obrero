/* Invoice Free del Obrero — end-to-end encryption for shared links.
   Each link gets its own random key (AES-GCM 256). The key travels only inside the link, after the "#",
   and browsers never send that part to any server. The cloud stores only scrambled text ("e1:..."),
   so not even the database owner can read invoices, signatures or photos.
   Old links saved before this (plain text) keep working: anything without "e1:" is returned as is. */
var E2E = (function () {
  var te = new TextEncoder(), td = new TextDecoder();
  function fromB64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a }
  function toB64(a) { var s = ''; for (var i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s) }
  function fromB64u(s) { return fromB64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)) }
  function toB64u(a) { return toB64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  function key(k) { return crypto.subtle.importKey('raw', fromB64u(k), 'AES-GCM', false, ['encrypt', 'decrypt']) }
  function enc(k, bytes) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return key(k).then(function (ck) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, ck, bytes) })
      .then(function (ct) { var o = new Uint8Array(12 + ct.byteLength); o.set(iv); o.set(new Uint8Array(ct), 12); return toB64u(o) })
  }
  function dec(k, s) {
    var a = fromB64u(s);
    return key(k).then(function (ck) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12) }, ck, a.subarray(12)) })
      .then(function (p) { return new Uint8Array(p) })
  }
  function isKey(k) { return typeof k === 'string' && /^[A-Za-z0-9_-]{43}$/.test(k) }
  return {
    isKey: isKey,
    newKey: function () { return toB64u(crypto.getRandomValues(new Uint8Array(32))) },
    isEnc: function (t) { return typeof t === 'string' && t.indexOf('e1:') === 0 },
    encText: function (k, t) { return enc(k, te.encode(t)).then(function (s) { return 'e1:' + s }) },
    decText: function (k, t) {
      if (typeof t !== 'string' || t.indexOf('e1:') !== 0) return isKey(k) ? Promise.reject(new Error('notenc')) : Promise.resolve(t); /* a link with a key only accepts scrambled data, so a swapped plain copy is refused */
      if (!isKey(k)) return Promise.reject(new Error('nokey'));
      return dec(k, t.slice(3)).then(function (b) { return td.decode(b) })
    },
    /* photos: the picture bytes are encrypted (not the base64 text), so they stay about the same size */
    encPhoto: function (k, dataURL) {
      var m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataURL);
      if (!m) return Promise.reject(new Error('bad photo'));
      return enc(k, fromB64(m[2])).then(function (s) { return 'e1:' + m[1] + ':' + s })
    },
    decPhoto: function (k, t) {
      if (typeof t !== 'string' || t.indexOf('e1:') !== 0) return isKey(k) ? Promise.reject(new Error('notenc')) : Promise.resolve(t);
      var m = /^e1:(image\/(?:jpeg|png|webp)):([A-Za-z0-9_-]+)$/.exec(t);
      if (!m || !isKey(k)) return Promise.reject(new Error('nokey'));
      return dec(k, m[2]).then(function (b) { return 'data:' + m[1] + ';base64,' + toB64(b) })
    },
    /* reads a key from the part of the link after "#" (never sent to a server) */
    fromHash: function (name) { var m = location.hash.match(new RegExp('[#&]' + name + '=([A-Za-z0-9_-]{43})(?:&|$)')); return m ? m[1] : '' }
  };
})();
