/* eslint-disable @typescript-eslint/no-this-alias, @typescript-eslint/no-unused-vars */
/* Next'in paketinde olmayan işlevler. ES5 yazılır; yalnızca eski tarayıcı yükler. */
(function () {
  function ekle(o, ad, f) { if (o && !o[ad]) Object.defineProperty(o, ad, { value: f, writable: true, configurable: true }); }
  function at(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return n < 0 || n >= this.length ? undefined : this[n]; }
  ekle(Array.prototype, "at", at);
  ekle(String.prototype, "at", at);
  ekle(Array.prototype, "findLast", function (f, b) { for (var i = this.length - 1; i >= 0; i--) if (f.call(b, this[i], i, this)) return this[i]; });
  ekle(Array.prototype, "findLastIndex", function (f, b) { for (var i = this.length - 1; i >= 0; i--) if (f.call(b, this[i], i, this)) return i; return -1; });
  ekle(Array.prototype, "toSorted", function (f) { return this.slice().sort(f); });
  ekle(Array.prototype, "toReversed", function () { return this.slice().reverse(); });
  ekle(String.prototype, "replaceAll", function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === "function" ? b(a) : b); });
  ekle(Object, "hasOwn", function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  ekle(Promise, "withResolvers", function () { var r = {}; r.promise = new Promise(function (a, b) { r.resolve = a; r.reject = b; }); return r; });
  ekle(window, "queueMicrotask", function (f) { Promise.resolve().then(f); });
  ekle(window, "requestIdleCallback", function (f) { return setTimeout(function () { f({ didTimeout: false, timeRemaining: function () { return 10; } }); }, 50); });
  ekle(window, "cancelIdleCallback", function (n) { clearTimeout(n); });
  ekle(window, "structuredClone", function (o) { return o === undefined ? o : JSON.parse(JSON.stringify(o)); });
  function koy() { var p = document.createDocumentFragment(), i; for (i = 0; i < arguments.length; i++) p.appendChild(typeof arguments[i] === "string" ? document.createTextNode(arguments[i]) : arguments[i]); return p; }
  ekle(Element.prototype, "replaceChildren", function () { while (this.firstChild) this.removeChild(this.firstChild); this.appendChild(koy.apply(null, arguments)); });
  if (window.crypto && !crypto.randomUUID) {
    try {
      crypto.randomUUID = function () {
        var b = crypto.getRandomValues(new Uint8Array(16)), s = "", i;
        b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
        for (i = 0; i < 16; i++) s += (i === 4 || i === 6 || i === 8 || i === 10 ? "-" : "") + (b[i] + 256).toString(16).slice(1);
        return s;
      };
    } catch (e) { /* salt okunur */ }
  }
  // Safari 14 öncesi: medya sorgusu addEventListener bilmez
  if (window.MediaQueryList && !MediaQueryList.prototype.addEventListener && MediaQueryList.prototype.addListener) {
    MediaQueryList.prototype.addEventListener = function (_, f) { this.addListener(f); };
    MediaQueryList.prototype.removeEventListener = function (_, f) { this.removeListener(f); };
  }
  // Ölçüm isteyenler ilk ölçümü alır; sonrası pencere boyutu değişince
  if (!window.ResizeObserver) {
    window.ResizeObserver = function (f) {
      var l = [], ben = this;
      function bak() { if (l.length) f(l.map(function (e) { var r = e.getBoundingClientRect(); return { target: e, contentRect: r, borderBoxSize: [{ inlineSize: r.width, blockSize: r.height }], contentBoxSize: [{ inlineSize: r.width, blockSize: r.height }] }; }), ben); }
      this.observe = function (e) { l.push(e); setTimeout(bak, 0); window.addEventListener("resize", bak); };
      this.unobserve = function (e) { l = l.filter(function (x) { return x !== e; }); };
      this.disconnect = function () { l = []; window.removeEventListener("resize", bak); };
    };
  }
  // iOS 12.0–12.1: her şey görünür sayılır
  if (!window.IntersectionObserver) {
    window.IntersectionObserver = function (f) {
      var ben = this;
      this.observe = function (e) { setTimeout(function () { var r = e.getBoundingClientRect(); f([{ target: e, isIntersecting: true, intersectionRatio: 1, boundingClientRect: r, intersectionRect: r, rootBounds: null, time: 0 }], ben); }, 0); };
      this.unobserve = this.disconnect = function () {};
      this.takeRecords = function () { return []; };
    };
  }
})();
