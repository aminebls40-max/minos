var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/shared/http.js
var require_http = __commonJS({
  "src/shared/http.js"(exports2, module2) {
    var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
    var B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    function encodeNonAscii(url) {
      return String(url == null ? "" : url).replace(/[^\x21-\x7e]+/g, function(run) {
        try {
          return encodeURIComponent(run);
        } catch (_) {
          return "";
        }
      });
    }
    function encodeBase64Url(str) {
      const s = String(str == null ? "" : str);
      const utf8 = encodeURIComponent(s).replace(/%([0-9A-F]{2})/gi, function(_, hex) {
        return String.fromCharCode(parseInt(hex, 16));
      });
      let out = "";
      for (let i = 0; i < utf8.length; i += 3) {
        const b0 = utf8.charCodeAt(i);
        const has1 = i + 1 < utf8.length;
        const has2 = i + 2 < utf8.length;
        const b1 = has1 ? utf8.charCodeAt(i + 1) : 0;
        const b2 = has2 ? utf8.charCodeAt(i + 2) : 0;
        const n = b0 << 16 | b1 << 8 | b2;
        out += B64_ALPHABET[n >> 18 & 63];
        out += B64_ALPHABET[n >> 12 & 63];
        out += has1 ? B64_ALPHABET[n >> 6 & 63] : "";
        out += has2 ? B64_ALPHABET[n & 63] : "";
      }
      return out.replace(/\+/g, "-").replace(/\//g, "_");
    }
    function decodeBase64Utf8(b64) {
      const clean = String(b64 == null ? "" : b64).trim().replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
      if (!clean) return "";
      const bytes = [];
      let buffer = 0;
      let bits = 0;
      for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        if (ch === "=") break;
        const val = B64_ALPHABET.indexOf(ch);
        if (val === -1) continue;
        buffer = buffer << 6 | val;
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          bytes.push(buffer >> bits & 255);
        }
      }
      let pct = "";
      for (let j = 0; j < bytes.length; j++) {
        const hex = bytes[j].toString(16);
        pct += "%" + (hex.length < 2 ? "0" + hex : hex);
      }
      try {
        return decodeURIComponent(pct);
      } catch (_) {
        let raw = "";
        for (let k = 0; k < bytes.length; k++) raw += String.fromCharCode(bytes[k]);
        return raw;
      }
    }
    function normalizeUrlPath(rawPath) {
      const str = String(rawPath || "/");
      const parts = str.split("/");
      const stack = [];
      const hasTrailingSlash = str.length > 1 && str.charAt(str.length - 1) === "/";
      let endedOnDot = false;
      for (let i = 0; i < parts.length; i++) {
        const seg = parts[i];
        if (!seg || seg === ".") {
          if (seg === ".") endedOnDot = true;
          continue;
        }
        endedOnDot = false;
        if (seg === "..") {
          stack.pop();
          endedOnDot = true;
        } else {
          stack.push(seg);
        }
      }
      return "/" + stack.join("/") + (stack.length > 0 && (hasTrailingSlash || endedOnDot) ? "/" : "");
    }
    function splitPathAndSuffix(input) {
      const qIdx = input.indexOf("?");
      const hIdx = input.indexOf("#");
      let cut = -1;
      if (qIdx !== -1 && hIdx !== -1) cut = Math.min(qIdx, hIdx);
      else if (qIdx !== -1) cut = qIdx;
      else if (hIdx !== -1) cut = hIdx;
      return cut === -1 ? { path: input, suffix: "" } : { path: input.slice(0, cut), suffix: input.slice(cut) };
    }
    function resolveUrlAgainstBase(hrefStr, baseStr) {
      if (/^https?:\/\//i.test(hrefStr)) return hrefStr;
      const bRaw = String(baseStr == null ? "" : baseStr).trim();
      const mBase = /^(https?:)\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?/i.exec(bRaw);
      if (!mBase) return "";
      const baseProto = mBase[1].toLowerCase();
      const baseOrigin = baseProto + "//" + mBase[2];
      const basePath = mBase[3] ? mBase[3].charAt(0) === "/" ? mBase[3] : "/" + mBase[3] : "/";
      const baseQuery = mBase[4] !== void 0 ? "?" + mBase[4] : "";
      if (hrefStr.slice(0, 2) === "//") {
        return baseProto + hrefStr;
      }
      if (hrefStr.charAt(0) === "?") {
        return baseOrigin + normalizeUrlPath(basePath) + hrefStr;
      }
      if (hrefStr.charAt(0) === "#") {
        return baseOrigin + normalizeUrlPath(basePath) + baseQuery + hrefStr;
      }
      if (hrefStr.charAt(0) === "/") {
        const sp2 = splitPathAndSuffix(hrefStr);
        return baseOrigin + normalizeUrlPath(sp2.path) + sp2.suffix;
      }
      const dir = basePath.slice(0, basePath.lastIndexOf("/") + 1);
      const sp = splitPathAndSuffix(hrefStr);
      return baseOrigin + normalizeUrlPath(dir + sp.path) + sp.suffix;
    }
    function absoluteUrl(href, base) {
      const s = String(href == null ? "" : href).trim();
      if (!s || /^(?:javascript|mailto|data|blob|about):/i.test(s)) return "";
      try {
        const resolved = resolveUrlAgainstBase(s, base);
        if (!resolved) return "";
        const u = new URL(encodeNonAscii(resolved));
        if (!u.host || u.protocol !== "http:" && u.protocol !== "https:" || u.username || u.password) return "";
        return u.href;
      } catch (_) {
        return "";
      }
    }
    function originOf(url) {
      try {
        const u = new URL(encodeNonAscii(url));
        if (!u.host || u.protocol !== "http:" && u.protocol !== "https:") return "";
        return u.origin;
      } catch (_) {
        return "";
      }
    }
    var KNOWN_GET_HEADERS = [
      "set-cookie",
      "location",
      "content-type",
      "content-length",
      "etag",
      "t",
      "x-user",
      "retry-after"
    ];
    function extractHeadersMap(headersObj) {
      const out = {};
      if (!headersObj) return out;
      function put(k, v) {
        const lk = String(k).toLowerCase();
        const sv = Array.isArray(v) ? v.join(lk === "set-cookie" ? "\n" : ", ") : String(v);
        out[lk] = out[lk] ? lk === "set-cookie" ? out[lk] + "\n" + sv : out[lk] + ", " + sv : sv;
      }
      try {
        if (typeof headersObj.getSetCookie === "function") {
          const cookies = headersObj.getSetCookie();
          if (Array.isArray(cookies) && cookies.length) out["set-cookie"] = cookies.join("\n");
        }
        if (typeof headersObj.forEach === "function") {
          headersObj.forEach(function(v, k) {
            if (String(k).toLowerCase() === "set-cookie" && out["set-cookie"]) return;
            put(k, v);
          });
        } else if (typeof headersObj.entries === "function") {
          const it = headersObj.entries();
          let step = it.next();
          while (!step.done) {
            const pair = step.value;
            if (pair && pair.length >= 2 && !(String(pair[0]).toLowerCase() === "set-cookie" && out["set-cookie"])) {
              put(pair[0], pair[1]);
            }
            step = it.next();
          }
        } else if (typeof headersObj === "object") {
          const keys = Object.keys(headersObj);
          for (let i = 0; i < keys.length; i++) {
            const val = headersObj[keys[i]];
            if (val != null && typeof val !== "function") put(keys[i], val);
          }
        }
        if (typeof headersObj.get === "function") {
          for (let p = 0; p < KNOWN_GET_HEADERS.length; p++) {
            const hk = KNOWN_GET_HEADERS[p];
            if (out[hk] === void 0) {
              const gv = headersObj.get(hk);
              if (gv != null && gv !== "") put(hk, gv);
            }
          }
          Object.defineProperty(out, "get", {
            value: function(name) {
              const lk = String(name == null ? "" : name).toLowerCase();
              if (out[lk] !== void 0) return out[lk];
              const raw = headersObj.get(lk) || headersObj.get(name);
              if (raw == null) return null;
              return Array.isArray(raw) ? raw.join(lk === "set-cookie" ? "\n" : ", ") : String(raw);
            },
            enumerable: false
          });
        }
      } catch (_) {
      }
      return out;
    }
    var DEFAULT_HTTP_CACHE_OWNER = {};
    var httpCacheByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var HTTP_CACHE_MAX_ENTRIES = 48;
    var HTTP_CACHE_MAX_BODY_CHARS = 18e4;
    var HTTP_DEFAULT_TTL_MS = 5 * 60 * 1e3;
    var HTTP_METADATA_TTL_MS = 30 * 60 * 1e3;
    var NON_CACHEABLE_GET_RE = /(?:\/play\.php\b|\/embed\.php\b|\/Server\.php\b|\/v2\/src\b|\/player-gateway\.php\b|\/vids\.php\b|\/albaplayer\/|\/embed-[a-z0-9]+|\/e\/[a-z0-9]+|\/see\/?(?:[?#]|$)|\/servers\/?(?:[?#]|$)|\/download\/?(?:[?#]|$)|\/subject\/play\b|\/play-info\/|\/transcoddedFiles\/|\/api\/channel\/|\/channel\/\d+|\.(?:m3u8|mp4|mkv|ts|vtt|srt)(?:[?#]|$))/i;
    var LONG_METADATA_HOST_RE = /^https:\/\/(?:(?:v3-cinemeta|cinemeta-live)\.strem\.io|query\.wikidata\.org|arabcinemeta\.osamayousry\.com)\//i;
    function getHttpCacheState(fetchFn) {
      if (!httpCacheByOwner) return null;
      const key = typeof fetchFn === "function" ? fetchFn : DEFAULT_HTTP_CACHE_OWNER;
      let st = httpCacheByOwner.get(key);
      if (!st) {
        st = { entries: {}, keys: [], inFlight: {} };
        httpCacheByOwner.set(key, st);
      }
      return st;
    }
    function hasVolatileAuthHeaders(reqHeaders) {
      if (!reqHeaders) return false;
      return Boolean(
        reqHeaders.Range || reqHeaders.range || reqHeaders.Cookie || reqHeaders.cookie || reqHeaders.Authorization || reqHeaders.authorization || reqHeaders["x-tr-signature"] || reqHeaders["X-Client-Token"] || reqHeaders["X-Goog-Firebase-Installations-Auth"]
      );
    }
    function httpRequest(url, opts) {
      const options = opts || {};
      const target = encodeNonAscii(url);
      const fetchFn = options.fetcher || (typeof fetch === "function" ? fetch : null);
      if (!target || !fetchFn) {
        return Promise.resolve({ ok: false, status: 0, url: target, text: "", headers: {}, error: "No fetch available" });
      }
      const method = String(options.method || "GET").toUpperCase();
      const reqHeaders = Object.assign(
        {
          "User-Agent": UA,
          "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
          "Accept-Language": "ar,en;q=0.8"
        },
        options.headers || {}
      );
      if (reqHeaders.Referer) reqHeaders.Referer = encodeNonAscii(reqHeaders.Referer);
      const canCoalesceGet = method === "GET" && !options.body && options.cache !== false && !hasVolatileAuthHeaders(reqHeaders);
      const useTtlCache = canCoalesceGet && (Number(options.cacheTtlMs) > 0 || !options.fetcher || Boolean(fetchFn && fetchFn._enableHttpCache)) && !NON_CACHEABLE_GET_RE.test(target);
      const cacheState = canCoalesceGet ? getHttpCacheState(fetchFn) : null;
      const cacheKey = canCoalesceGet ? target + "\n" + (reqHeaders.Referer || "") + "\n" + (reqHeaders.Accept || "") + "\n" + (reqHeaders["X-Algolia-API-Key"] || "") : "";
      if (cacheState && cacheKey) {
        if (useTtlCache) {
          const hit = cacheState.entries[cacheKey];
          if (hit) {
            if (hit.exp > Date.now()) {
              return Promise.resolve(hit.res);
            }
            delete cacheState.entries[cacheKey];
          }
        }
        if (cacheState.inFlight[cacheKey]) {
          return cacheState.inFlight[cacheKey];
        }
      }
      const timeoutMs = options.timeoutMs || 8e3;
      const doFetch = Promise.resolve().then(function() {
        return fetchFn(target, {
          method,
          body: options.body,
          redirect: "follow",
          headers: reqHeaders
        });
      }).then(function(res) {
        const status = Number(res.status || 0);
        const ok = Boolean(res.ok || status >= 200 && status < 300);
        const finalUrl = res.url || target;
        const headers = extractHeadersMap(res.headers);
        return Promise.resolve(res.text()).then(function(body) {
          return { ok, status, url: finalUrl, text: String(body == null ? "" : body), headers };
        });
      });
      let raced = doFetch;
      if (typeof setTimeout === "function") {
        let timerId = null;
        const clearTimer = function() {
          if (typeof clearTimeout === "function" && timerId) {
            clearTimeout(timerId);
            timerId = null;
          }
        };
        const timeoutPromise = new Promise(function(resolve) {
          timerId = setTimeout(function() {
            timerId = null;
            resolve({ ok: false, status: 0, url: target, text: "", headers: {}, error: "Timeout" });
          }, timeoutMs);
        });
        raced = Promise.race([
          doFetch.then(
            function(r) {
              clearTimer();
              return r;
            },
            function(err) {
              clearTimer();
              throw err;
            }
          ),
          timeoutPromise
        ]);
      }
      const finalPromise = raced.catch(function(err) {
        return { ok: false, status: 0, url: target, text: "", headers: {}, error: err && err.message ? err.message : "Network error" };
      }).then(function(result) {
        if (cacheState && cacheKey) {
          delete cacheState.inFlight[cacheKey];
          if (useTtlCache && result && result.ok && result.status === 200 && result.text && result.text.length > 2 && result.text.length <= HTTP_CACHE_MAX_BODY_CHARS) {
            const fetcherTtl = fetchFn && Number(fetchFn._httpCacheTtlMs) > 0 ? Number(fetchFn._httpCacheTtlMs) : HTTP_DEFAULT_TTL_MS;
            const ttl = Number(options.cacheTtlMs) > 0 ? Number(options.cacheTtlMs) : LONG_METADATA_HOST_RE.test(target) ? HTTP_METADATA_TTL_MS : fetcherTtl;
            const nowTs = Date.now();
            if (cacheState.keys.length >= HTTP_CACHE_MAX_ENTRIES) {
              const aliveKeys = [];
              for (let ki = 0; ki < cacheState.keys.length; ki++) {
                const kItem = cacheState.keys[ki];
                const kEntry = cacheState.entries[kItem];
                if (kEntry && kEntry.exp > nowTs) {
                  aliveKeys.push(kItem);
                } else if (kEntry) {
                  delete cacheState.entries[kItem];
                }
              }
              cacheState.keys = aliveKeys;
            }
            if (!cacheState.entries[cacheKey]) {
              while (cacheState.keys.length >= HTTP_CACHE_MAX_ENTRIES) {
                const oldest = cacheState.keys.shift();
                if (oldest) delete cacheState.entries[oldest];
              }
              cacheState.keys.push(cacheKey);
            }
            cacheState.entries[cacheKey] = { exp: nowTs + ttl, res: result };
          }
        }
        return result;
      });
      if (cacheState && cacheKey) {
        cacheState.inFlight[cacheKey] = finalPromise;
      }
      return finalPromise;
    }
    var LOGO_OR_PLACEHOLDER_IMAGE_RE = /^(?:data:|about:|javascript:|blob:)|(?:^|[/_.-])(?:placeholder|placehold|nothumb|no-image|no_image|blank|echo-lz|1x1|pixel|spacer|custom-logo|dimatoonlogo\d*|3arbflix|lgo222|fb-group-(?:mobile|desktop))\.(?:gif|png|jpe?g|webp|svg)(?:$|[?#])|placehold\.co\//i;
    function cleanImageUrl(rawUrl, baseUrl) {
      let s = String(rawUrl == null ? "" : rawUrl).replace(/\\\//g, "/").replace(/&amp;/gi, "&").trim();
      if (!s) return "";
      if (s.charAt(0) === '"' && s.charAt(s.length - 1) === '"' || s.charAt(0) === "'" && s.charAt(s.length - 1) === "'") {
        s = s.slice(1, -1).trim();
      }
      if (!s || LOGO_OR_PLACEHOLDER_IMAGE_RE.test(s)) return "";
      if (/\s+\d+(?:\.\d+)?[wx](?:\s*,|$)/i.test(s)) {
        s = s.split(/\s+\d+(?:\.\d+)?[wx](?:\s*,|$)/i)[0].trim().split(/\s+/).pop();
      }
      const abs = absoluteUrl(s, baseUrl);
      if (!abs || LOGO_OR_PLACEHOLDER_IMAGE_RE.test(abs)) return "";
      return abs;
    }
    function inferPosterShape(posterUrl, fallbackShape) {
      const def = fallbackShape || "poster";
      const s = String(posterUrl == null ? "" : posterUrl).trim();
      if (!s) return def;
      if (/\/t\/p\/(?:w92|w154|w185|w342|w500|w600_and_h900[^/]*)\//i.test(s)) {
        return "poster";
      }
      if (/\/t\/p\/(?:w300|w780|w1280|w533_and_h300[^/]*|w1066_and_h600[^/]*|w1920_and_h800[^/]*)\//i.test(s)) {
        return "landscape";
      }
      const dimRe = /(?:^|[/._-])(\d{3,4})x(\d{3,4})(?=[/._?#&-]|$)/gi;
      let m;
      let lastW = 0;
      let lastH = 0;
      while (m = dimRe.exec(s)) {
        const w = parseInt(m[1], 10);
        const h = parseInt(m[2], 10);
        if (w >= 120 && w <= 4096 && h >= 120 && h <= 4096) {
          lastW = w;
          lastH = h;
        }
      }
      if (lastW > 0 && lastH > 0) {
        if (lastW > lastH * 1.12) return "landscape";
        if (lastH > lastW * 1.12) return "poster";
        return "square";
      }
      if (/\/uploads\/thumbs\/[^/?#]+/i.test(s) || /(?:[-_](?:genis|cover|wide|backdrop))\.(?:jpe?g|webp|png)(?:[?#]|$)/i.test(s)) {
        return "landscape";
      }
      if (/(?:[-_]poster(?:[-_][a-z0-9]+)?)\.(?:jpe?g|webp|png)(?:[?#]|$)/i.test(s)) {
        return "poster";
      }
      return def;
    }
    function applyPosterShape(meta, fallbackShape) {
      if (!meta || typeof meta !== "object") return meta;
      const shape = inferPosterShape(meta.poster, fallbackShape || meta.posterShape || "poster");
      if (shape === "landscape") {
        meta.posterShape = "landscape";
        if (meta.poster) {
          if (!meta.landscapePoster) meta.landscapePoster = meta.poster;
          if (!meta.background) meta.background = meta.poster;
        }
      } else if (shape === "square") {
        meta.posterShape = "square";
      }
      return meta;
    }
    function extractCandidateFromImgNode($img, scopeCls, baseUrl) {
      if (!$img || !$img.length) return "";
      const cls = String($img.attr("class") || "") + " " + String(scopeCls || "");
      if (/\bcustom-logo\b/i.test(cls)) return "";
      const candidates = [
        $img.attr("data-echo"),
        $img.attr("data-image"),
        $img.attr("data-src"),
        $img.attr("data-lazy-src"),
        $img.attr("data-original"),
        $img.attr("data-srcset"),
        $img.attr("src"),
        $img.attr("srcset")
      ];
      for (let j = 0; j < candidates.length; j++) {
        const cleaned = cleanImageUrl(candidates[j], baseUrl);
        if (cleaned) return cleaned;
      }
      return "";
    }
    function extractImageFromNode($scope, baseUrl) {
      if (!$scope || !$scope.length) return "";
      const scopeCls = String($scope.attr("class") || "");
      const imgs = $scope.find("img");
      if (imgs && imgs.length) {
        for (let i = 0; i < imgs.length; i++) {
          const hit = extractCandidateFromImgNode(imgs.eq(i), scopeCls, baseUrl);
          if (hit) return hit;
        }
      } else if (!$scope.attr("href")) {
        const directHit = extractCandidateFromImgNode($scope, scopeCls, baseUrl);
        if (directHit) return directHit;
      }
      let styleAttr = String($scope.attr("style") || "");
      if (!/url\(/i.test(styleAttr)) {
        const styled = $scope.find('[style*="background"]').first();
        styleAttr = String((styled && styled.length ? styled.attr("style") : "") || "");
      }
      const bgMatch = styleAttr.match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
      if (bgMatch && bgMatch[1]) {
        const bgClean = cleanImageUrl(bgMatch[1], baseUrl);
        if (bgClean) return bgClean;
      }
      return "";
    }
    function sanitizeCustomMirrorOrigin(rawVal) {
      const s = String(rawVal == null ? "" : rawVal).trim().replace(/\/+$/, "");
      if (!s) return "";
      const withProto = /^https?:\/\//i.test(s) ? s : "https://" + s;
      const m = withProto.match(/^(https:\/\/)([a-z0-9.-]+\.[a-z]{2,})(:\d{1,5})?(?:\/.*)?$/i);
      if (!m) return "";
      const host = m[2].toLowerCase();
      if (host === "localhost" || /\.local$/i.test(host) || /^(?:127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host)) {
        return "";
      }
      return m[1].toLowerCase() + host + (m[3] || "");
    }
    function getScraperCustomOrigin() {
      try {
        const cfg = typeof globalThis !== "undefined" && globalThis && globalThis.SCRAPER_SETTINGS;
        if (cfg && typeof cfg === "object" && cfg.customDomain) {
          return sanitizeCustomMirrorOrigin(cfg.customDomain);
        }
      } catch (_) {
      }
      return "";
    }
    function prependCustomOrigin(bases) {
      const rawList = Array.isArray(bases) ? bases : [bases];
      const custom = getScraperCustomOrigin();
      if (!custom) return rawList;
      const merged = [custom];
      for (let i = 0; i < rawList.length; i++) {
        if (rawList[i] && rawList[i] !== custom) merged.push(rawList[i]);
      }
      return merged;
    }
    var DEFAULT_MIRROR_OWNER = {};
    var mirrorCacheByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var MIRROR_TTL_MS = 5 * 60 * 1e3;
    function getMirrorOwnerMap(fetcher) {
      if (!mirrorCacheByOwner) return null;
      const key = typeof fetcher === "function" ? fetcher : DEFAULT_MIRROR_OWNER;
      let map = mirrorCacheByOwner.get(key);
      if (!map) {
        map = {};
        mirrorCacheByOwner.set(key, map);
      }
      return map;
    }
    function orderBasesWithHealthyFirst(bases, fetcher) {
      const cleanList = [];
      for (let i = 0; i < bases.length; i++) {
        const b = String(bases[i] || "").replace(/\/+$/, "");
        if (b && cleanList.indexOf(b) === -1) cleanList.push(b);
      }
      if (cleanList.length <= 1) return { groupKey: cleanList[0] || "", ordered: cleanList, map: null };
      const groupKey = cleanList.join("|");
      const map = getMirrorOwnerMap(fetcher);
      const hit = map && map[groupKey];
      if (hit && hit.exp > Date.now() && cleanList.indexOf(hit.base) > 0) {
        const reordered = [hit.base];
        for (let j = 0; j < cleanList.length; j++) {
          if (cleanList[j] !== hit.base) reordered.push(cleanList[j]);
        }
        return { groupKey, ordered: reordered, map };
      }
      return { groupKey, ordered: cleanList, map };
    }
    function fetchFirstReachable(bases, path, opts) {
      const rawList = prependCustomOrigin(Array.isArray(bases) ? bases : [bases]);
      const fetcher = opts && opts.fetcher;
      const validate = opts && typeof opts.validate === "function" ? opts.validate : null;
      const plan = orderBasesWithHealthyFirst(rawList, fetcher);
      const list = plan.ordered;
      const rel = String(path || "/");
      let idx = 0;
      function next() {
        if (idx >= list.length) return Promise.resolve(null);
        const base = list[idx++];
        const full = base + (rel.charAt(0) === "/" ? rel : "/" + rel);
        const mergedOpts = Object.assign({}, opts || {});
        delete mergedOpts.validate;
        mergedOpts.headers = Object.assign({ Referer: base + "/" }, opts && opts.headers || {});
        return httpRequest(full, mergedOpts).then(function(res) {
          if (res.ok && res.text && res.text.length > 20 && (!validate || validate(res))) {
            const activeOrigin = originOf(res.url) || base;
            if (plan.map && plan.groupKey) {
              plan.map[plan.groupKey] = { base, exp: Date.now() + MIRROR_TTL_MS };
            }
            return { ok: true, status: res.status, url: res.url, text: res.text, base: activeOrigin };
          }
          return next();
        });
      }
      return next();
    }
    module2.exports = {
      UA,
      encodeNonAscii,
      encodeBase64Url,
      decodeBase64Utf8,
      absoluteUrl,
      cleanImageUrl,
      inferPosterShape,
      applyPosterShape,
      extractImageFromNode,
      sanitizeCustomMirrorOrigin,
      getScraperCustomOrigin,
      prependCustomOrigin,
      originOf,
      httpRequest,
      fetchFirstReachable
    };
  }
});

// src/shared/arabic.js
var require_arabic = __commonJS({
  "src/shared/arabic.js"(exports2, module2) {
    var ORDINAL_MAP = [
      ["\u0627\u0644\u062A\u0627\u0633\u0639 \u0639\u0634\u0631", 19],
      ["\u0627\u0644\u062B\u0627\u0645\u0646 \u0639\u0634\u0631", 18],
      ["\u0627\u0644\u0633\u0627\u0628\u0639 \u0639\u0634\u0631", 17],
      ["\u0627\u0644\u0633\u0627\u062F\u0633 \u0639\u0634\u0631", 16],
      ["\u0627\u0644\u062E\u0627\u0645\u0633 \u0639\u0634\u0631", 15],
      ["\u0627\u0644\u0631\u0627\u0628\u0639 \u0639\u0634\u0631", 14],
      ["\u0627\u0644\u062B\u0627\u0644\u062B \u0639\u0634\u0631", 13],
      ["\u0627\u0644\u062B\u0627\u0646\u064A \u0639\u0634\u0631", 12],
      ["\u0627\u0644\u062D\u0627\u062F\u064A \u0639\u0634\u0631", 11],
      ["\u0627\u0644\u0639\u0627\u0634\u0631", 10],
      ["\u0627\u0644\u062A\u0627\u0633\u0639", 9],
      ["\u0627\u0644\u062B\u0627\u0645\u0646", 8],
      ["\u0627\u0644\u0633\u0627\u0628\u0639", 7],
      ["\u0627\u0644\u0633\u0627\u062F\u0633", 6],
      ["\u0627\u0644\u062E\u0627\u0645\u0633", 5],
      ["\u0627\u0644\u0631\u0627\u0628\u0639", 4],
      ["\u0627\u0644\u062B\u0627\u0644\u062B", 3],
      ["\u0627\u0644\u062B\u0627\u0646\u064A", 2],
      ["\u0627\u0644\u0623\u0648\u0644", 1],
      ["\u0627\u0644\u0627\u0648\u0644", 1]
    ];
    var NOISE_WORDS = [
      "\u0645\u0634\u0627\u0647\u062F\u0647",
      "\u0645\u0634\u0627\u0647\u062F\u0629",
      "\u062A\u062D\u0645\u064A\u0644",
      "\u0627\u0648\u0646 \u0644\u0627\u064A\u0646",
      "\u0627\u0648\u0646\u0644\u0627\u064A\u0646",
      "\u0641\u064A\u0644\u0645",
      "\u0645\u0633\u0644\u0633\u0644",
      "\u0627\u0646\u0645\u064A",
      "\u0643\u0631\u062A\u0648\u0646",
      "\u0628\u0631\u0646\u0627\u0645\u062C",
      "\u0645\u062A\u0631\u062C\u0645",
      "\u0645\u062A\u0631\u062C\u0645\u0629",
      "\u0645\u062A\u0631\u062C\u0645\u0647",
      "\u0645\u062F\u0628\u0644\u062C",
      "\u0645\u062F\u0628\u0644\u062C\u0629",
      "\u0645\u062F\u0628\u0644\u062C\u0647",
      "\u0643\u0627\u0645\u0644",
      "\u0643\u0627\u0645\u0644\u0629",
      "\u0643\u0627\u0645\u0644\u0647",
      "\u0628\u062C\u0648\u062F\u0647",
      "\u0628\u062C\u0648\u062F\u0629",
      "\u0639\u0627\u0644\u064A\u0647",
      "\u0639\u0627\u0644\u064A\u0629",
      "\u0628\u0644\u0648\u0631\u0627\u064A",
      "hd",
      "web-dl",
      "webdl",
      "bluray",
      "brrip",
      "1080p",
      "720p",
      "480p"
    ];
    function toLatinDigits(s) {
      return String(s == null ? "" : s).replace(/[\u0660-\u0669]/g, function(d) {
        return String(d.charCodeAt(0) - 1632);
      }).replace(/[\u06f0-\u06f9]/g, function(d) {
        return String(d.charCodeAt(0) - 1776);
      });
    }
    function unescapeHtml(s) {
      return String(s == null ? "" : s).replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&nbsp;/gi, " ").replace(/&#(\d+);/g, function(_, n) {
        return String.fromCharCode(Number(n));
      }).replace(/&#x([0-9a-f]+);/gi, function(_, n) {
        return String.fromCharCode(parseInt(n, 16));
      }).replace(/&amp;/gi, "&");
    }
    function normalizeText(s) {
      let t = toLatinDigits(unescapeHtml(s));
      try {
        t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      } catch (_) {
      }
      return t.replace(/[\u064b-\u065f\u0670\u0640]/g, "").replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647").toLowerCase().replace(/\s+/g, " ").trim();
    }
    function escapeRegex(s) {
      return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    var PRECOMPILED_ORDINALS = ORDINAL_MAP.map(function(entry) {
      const pat = escapeRegex(normalizeText(entry[0])).replace(/\s+/g, "[\\s._-]+");
      return {
        pat,
        num: entry[1],
        re: new RegExp("(?:\u0627\u0644\u0645\u0648\u0633\u0645|\u0627\u0644\u062C\u0632\u0621|\u0645\u0648\u0633\u0645|\u062C\u0632\u0621)[\\s._-]+" + pat + "(?![\\u0600-\\u06ff])")
      };
    });
    var ORDINAL_STRIP_RE = new RegExp(
      "(?:\u0627\u0644\u0645\u0648\u0633\u0645|\u0627\u0644\u062C\u0632\u0621|\u0645\u0648\u0633\u0645|\u062C\u0632\u0621)[\\s._-]+(?:" + PRECOMPILED_ORDINALS.map(function(o) {
        return o.pat;
      }).join("|") + ")(?![\\u0600-\\u06ff])",
      "g"
    );
    var NOISE_PATTERNS = NOISE_WORDS.map(function(w) {
      return escapeRegex(normalizeText(w)).replace(/\s+/g, "[\\s._-]+");
    }).sort(function(a, b) {
      return b.length - a.length;
    });
    var NOISE_STRIP_RE = new RegExp(
      "(^|[^a-z0-9\\u0600-\\u06ff])(?:" + NOISE_PATTERNS.join("|") + ")(?=[^a-z0-9\\u0600-\\u06ff]|$)",
      "g"
    );
    var SEASON_HINT_RE = /(?:الموسم|الجزء|موسم|جزء)/;
    var TARGET_KEYS_CACHE = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    function getTargetCompactKeys(tmdbMeta) {
      const titles = tmdbMeta && Array.isArray(tmdbMeta.allTitles) ? tmdbMeta.allTitles : [];
      if (!titles.length) return [];
      if (TARGET_KEYS_CACHE) {
        const cached = TARGET_KEYS_CACHE.get(titles);
        if (cached && cached.len === titles.length) return cached.keys;
      }
      const keys = [];
      for (let i = 0; i < titles.length; i++) {
        const tk = compactKey(titles[i]);
        if (tk) keys.push(tk);
      }
      if (TARGET_KEYS_CACHE) {
        TARGET_KEYS_CACHE.set(titles, { len: titles.length, keys });
      }
      return keys;
    }
    function stripNoise(s) {
      let t = normalizeText(s);
      if (!t) return "";
      if (SEASON_HINT_RE.test(t)) {
        t = t.replace(ORDINAL_STRIP_RE, " ");
        t = t.replace(/(?:الموسم|الجزء|موسم|جزء)[\s._-]*\d+(?=[^0-9]|$)/g, " ");
      }
      t = t.replace(/(?:الحلقه|حلقه)[\s._-]*(?:رقم[\s._-]*)?\d+(?=[^0-9]|$)/g, " ");
      t = t.replace(/(?:^|[^a-z0-9])s\d{1,2}(?:[\s._-]*e\d{1,4})?(?=[^a-z0-9]|$)/gi, " ");
      t = t.replace(/(?:^|[^a-z0-9])(?:ep|episode)[\s._-]*\d{1,4}(?=[^a-z0-9]|$)/gi, " ");
      for (let pass = 0; pass < 4; pass++) {
        const next = t.replace(NOISE_STRIP_RE, "$1 ");
        if (next === t) break;
        t = next;
      }
      t = t.replace(/\s+/g, " ").trim();
      const withoutYears = t.replace(/\b(19\d{2}|20\d{2})\b/g, " ").replace(/\s+/g, " ").trim();
      if (withoutYears) {
        return withoutYears;
      }
      const yearTokens = t.match(/\b(19\d{2}|20\d{2})\b/g);
      if (yearTokens && yearTokens.length >= 2) {
        return yearTokens.slice(0, -1).join(" ");
      }
      return t;
    }
    function compactKey(s) {
      return stripNoise(s).replace(/[^a-z0-9\u0600-\u06ff]+/g, "");
    }
    function extractSeasonNumber(s) {
      const norm = normalizeText(s);
      if (!norm) return null;
      const sxx = norm.match(/(?:^|[^a-z0-9])s0?(\d{1,2})(?:[\s._-]*e\d{1,4}|(?=[^a-z0-9]|$))/i) || norm.match(/(?:^|[^a-z0-9])season[\s._-]*0?(\d{1,2})(?=[^a-z0-9]|$)/i);
      if (sxx) return Number(sxx[1]);
      if (!SEASON_HINT_RE.test(norm)) return null;
      const arNum = norm.match(/(?:الموسم|الجزء|موسم|جزء)[\s._-]*0?(\d{1,2})(?=[^0-9]|$)/);
      if (arNum) return Number(arNum[1]);
      for (let i = 0; i < PRECOMPILED_ORDINALS.length; i++) {
        if (PRECOMPILED_ORDINALS[i].re.test(norm)) return PRECOMPILED_ORDINALS[i].num;
      }
      return null;
    }
    function extractEpisodeNumber(s) {
      const norm = normalizeText(s);
      if (!norm) return null;
      const sxe = norm.match(/(?:^|[^a-z0-9])s\d{1,2}[\s._-]*e0*(\d{1,4})(?=[^a-z0-9]|$)/i) || norm.match(/(?:^|[^a-z0-9])(?:ep|episode)[\s._-]*0*(\d{1,4})(?=[^a-z0-9]|$)/i);
      if (sxe) return Number(sxe[1]);
      const arEp = norm.match(/(?:الحلقه|حلقه)[\s._-]*(?:رقم[\s._-]*)?0*(\d{1,4})(?=[^0-9]|$)/);
      if (arEp) return Number(arEp[1]);
      return null;
    }
    function extractYear(s) {
      const norm = toLatinDigits(s);
      const matches = norm.match(/\b(19\d{2}|20\d{2})\b/g);
      return matches && matches.length ? Number(matches[matches.length - 1]) : null;
    }
    function isYearExactTitle(yearVal, tmdbMeta) {
      if (!yearVal || !tmdbMeta || !Array.isArray(tmdbMeta.allTitles)) return false;
      const yStr = String(yearVal);
      for (let i = 0; i < tmdbMeta.allTitles.length; i++) {
        if (normalizeText(tmdbMeta.allTitles[i]) === yStr) return true;
      }
      return false;
    }
    function scoreCompactKeyAgainstTargets(candKey, targetKeys) {
      if (!candKey || !targetKeys || !targetKeys.length) return 0;
      let best = 0;
      for (let i = 0; i < targetKeys.length; i++) {
        const tk = targetKeys[i];
        if (!tk) continue;
        if (candKey === tk) {
          if (best < 100) best = 100;
        } else if (tk.length >= 4 && candKey.indexOf(tk) !== -1) {
          const ratio = tk.length / candKey.length;
          if (ratio >= 0.45) {
            const sc = Math.round(65 + ratio * 25);
            if (sc > best) best = sc;
          }
        } else if (candKey.length >= 4 && tk.indexOf(candKey) !== -1) {
          const ratio2 = candKey.length / tk.length;
          if (ratio2 >= 0.6) {
            const sc2 = Math.round(60 + ratio2 * 20);
            if (sc2 > best) best = sc2;
          }
        }
      }
      return best;
    }
    function scoreCandidate(candidateTitle, tmdbMeta, opts) {
      const options = opts || {};
      const rawCand = String(candidateTitle || "");
      if (!rawCand.trim() || !tmdbMeta) return 0;
      if (options.mediaType === "movie") {
        if (extractEpisodeNumber(rawCand) !== null) return 0;
        const candYear2 = options.candidateYear || extractYear(rawCand);
        if (tmdbMeta.year && candYear2 && !isYearExactTitle(candYear2, tmdbMeta) && Math.abs(Number(candYear2) - Number(tmdbMeta.year)) > 1) {
          return 0;
        }
      }
      if (options.mediaType === "tv" && options.season) {
        const candSeason = extractSeasonNumber(rawCand);
        if (candSeason !== null && candSeason !== Number(options.season)) {
          return 0;
        }
      }
      const candKey = options.candKey || compactKey(rawCand);
      if (!candKey) return 0;
      const targetKeys = options.targetKeys || getTargetCompactKeys(tmdbMeta);
      let best = scoreCompactKeyAgainstTargets(candKey, targetKeys);
      if (best === 0) return 0;
      const candYear = options.candidateYear || extractYear(rawCand);
      if (tmdbMeta.year && candYear) {
        if (Number(candYear) === Number(tmdbMeta.year)) best += 15;
        else if (Math.abs(Number(candYear) - Number(tmdbMeta.year)) === 1) best += 5;
      }
      return best;
    }
    module2.exports = {
      toLatinDigits,
      unescapeHtml,
      normalizeText,
      stripNoise,
      compactKey,
      getTargetCompactKeys,
      scoreCompactKeyAgainstTargets,
      extractSeasonNumber,
      extractEpisodeNumber,
      extractYear,
      scoreCandidate
    };
  }
});

// src/shared/cinemeta.js
var require_cinemeta = __commonJS({
  "src/shared/cinemeta.js"(exports2, module2) {
    var { compactKey } = require_arabic();
    var { httpRequest } = require_http();
    var CINEMETA_BASES = [
      "https://v3-cinemeta.strem.io",
      "https://cinemeta-live.strem.io"
    ];
    var ARABCINEMETA_BASE = "https://arabcinemeta.osamayousry.com";
    var WIKIDATA_SPARQL = "https://query.wikidata.org/sparql";
    var WIKIDATA_UA = "AKOArabicAddon/1.3 (+https://akotv.sweenyxq.me)";
    var META_CACHE_TTL_MS = 15 * 60 * 1e3;
    var META_CACHE_MAX = 256;
    var DEFAULT_META_OWNER = {};
    var metaStateByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    function getMetaCacheState(fetcher) {
      if (!metaStateByOwner) return null;
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_META_OWNER;
      let state = metaStateByOwner.get(owner);
      if (!state) {
        state = { entries: {}, keys: [], inFlight: {}, wikidataCooldownUntil: 0 };
        metaStateByOwner.set(owner, state);
      }
      return state;
    }
    function isArabicText(s) {
      return /[\u0600-\u06ff]/.test(String(s || ""));
    }
    function pushUnique(target, seen, value) {
      const v = String(value == null ? "" : value).trim();
      const k = compactKey(v);
      if (!v || !k || seen[k]) return;
      seen[k] = true;
      target.push(v);
    }
    function extractPosterPath(posterUrl) {
      const s = String(posterUrl == null ? "" : posterUrl);
      const m = s.match(/\/t\/p\/[^/]+(\/[^/?#]+\.(?:jpg|jpeg|png|webp))/i);
      return m ? m[1] : null;
    }
    function fetchCinemetaJson(imdbId, normType, fetcher, timeoutMs) {
      const stremioType = normType === "tv" ? "series" : "movie";
      const relPath = "/meta/" + stremioType + "/" + imdbId + ".json";
      const visitedBases = {};
      let idx = 0;
      function tryNext() {
        while (idx < CINEMETA_BASES.length && visitedBases[CINEMETA_BASES[idx]]) {
          idx++;
        }
        if (idx >= CINEMETA_BASES.length) return Promise.resolve(null);
        const base = CINEMETA_BASES[idx++];
        visitedBases[base] = true;
        const url = base + relPath;
        return httpRequest(url, { fetcher, timeoutMs: timeoutMs || 4500 }).then(function(res) {
          if (res && res.url) {
            for (let b = 0; b < CINEMETA_BASES.length; b++) {
              if (String(res.url).indexOf(CINEMETA_BASES[b]) === 0) {
                visitedBases[CINEMETA_BASES[b]] = true;
              }
            }
          }
          if (res.ok && res.text) {
            try {
              const parsed = JSON.parse(res.text);
              if (parsed && parsed.meta && typeof parsed.meta === "object") {
                return parsed.meta;
              }
            } catch (_) {
            }
          }
          return tryNext();
        });
      }
      return tryNext();
    }
    function fetchImdbSuggestionMeta(imdbId, fetcher) {
      const url = "https://v3.sg.media-imdb.com/suggestion/t/" + imdbId + ".json";
      return httpRequest(url, { fetcher, timeoutMs: 2200 }).then(function(res) {
        if (!res || !res.ok || !res.text) return null;
        try {
          const parsed = JSON.parse(res.text);
          const items = parsed && Array.isArray(parsed.d) ? parsed.d : [];
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it || !it.l) continue;
            if (String(it.id || "").toLowerCase() === imdbId) {
              return {
                id: imdbId,
                name: String(it.l).trim(),
                year: it.y ? Number(it.y) : null
              };
            }
          }
        } catch (_) {
        }
        return null;
      });
    }
    function fetchArabCinemetaJson(itemId, normType, fetcher) {
      const stremioType = normType === "tv" ? "series" : "movie";
      const url = ARABCINEMETA_BASE + "/meta/" + stremioType + "/" + itemId + ".json";
      return httpRequest(url, { fetcher, timeoutMs: 4500 }).then(function(res) {
        if (res.ok && res.text) {
          try {
            const parsed = JSON.parse(res.text);
            if (parsed && parsed.meta && typeof parsed.meta === "object") {
              return parsed.meta;
            }
          } catch (_) {
          }
        }
        return null;
      });
    }
    function extractImdbFromArabMeta(arabMeta) {
      if (!arabMeta || typeof arabMeta !== "object") return "";
      const direct = String(arabMeta.imdb_id || arabMeta.imdbId || "").trim();
      if (/^tt\d{5,12}$/i.test(direct)) return direct.toLowerCase();
      if (Array.isArray(arabMeta.links)) {
        for (let i = 0; i < arabMeta.links.length; i++) {
          const link = arabMeta.links[i];
          const linkUrl = link && link.url ? String(link.url) : "";
          const m = linkUrl.match(/\b(tt\d{5,12})\b/i);
          if (m) return m[1].toLowerCase();
        }
      }
      return "";
    }
    function runSparqlQuery(sparql, fetcher) {
      const state = getMetaCacheState(fetcher);
      if (state && state.wikidataCooldownUntil > Date.now()) {
        return Promise.resolve([]);
      }
      const url = WIKIDATA_SPARQL + "?format=json&query=" + encodeURIComponent(sparql);
      return httpRequest(url, {
        fetcher,
        timeoutMs: 1200,
        headers: {
          "User-Agent": WIKIDATA_UA,
          Accept: "application/sparql-results+json"
        }
      }).then(function(res) {
        if (res && (res.status === 429 || res.status === 503) && state) {
          state.wikidataCooldownUntil = Date.now() + 10 * 60 * 1e3;
          return [];
        }
        if (!res.ok || !res.text) return [];
        try {
          const parsed = JSON.parse(res.text);
          if (parsed && parsed.results && Array.isArray(parsed.results.bindings)) {
            return parsed.results.bindings;
          }
        } catch (_) {
        }
        return [];
      });
    }
    function fetchWikidataByImdb(imdbId, fetcher) {
      const sparql = 'SELECT ?arLabel ?enLabel WHERE { ?item wdt:P345 "' + imdbId + '". OPTIONAL { ?item rdfs:label ?arLabel FILTER(LANG(?arLabel)="ar") } OPTIONAL { ?item rdfs:label ?enLabel FILTER(LANG(?enLabel)="en") } } LIMIT 3';
      return runSparqlQuery(sparql, fetcher);
    }
    function fetchWikidataByTmdb(tmdbId, normType, fetcher) {
      const prop = normType === "tv" ? "P4983" : "P4947";
      const sparql = "SELECT ?imdb ?arLabel ?enLabel WHERE { ?item wdt:" + prop + ' "' + tmdbId + '". OPTIONAL { ?item wdt:P345 ?imdb. } OPTIONAL { ?item rdfs:label ?arLabel FILTER(LANG(?arLabel)="ar") } OPTIONAL { ?item rdfs:label ?enLabel FILTER(LANG(?enLabel)="en") } } LIMIT 3';
      return runSparqlQuery(sparql, fetcher);
    }
    function assembleMetadata(canonicalId, normType, cmMeta, wdBindings, arabMeta) {
      if (!cmMeta && !arabMeta && (!wdBindings || !wdBindings.length)) return null;
      const enTitles = [];
      const arTitles = [];
      const allTitles = [];
      const seenEn = {};
      const seenAr = {};
      const seenAll = {};
      function addTitle(val, forceLang) {
        if (!val) return;
        if (forceLang === "ar" || isArabicText(val)) pushUnique(arTitles, seenAr, val);
        else pushUnique(enTitles, seenEn, val);
        pushUnique(allTitles, seenAll, val);
      }
      if (Array.isArray(wdBindings)) {
        for (let i = 0; i < wdBindings.length; i++) {
          const b = wdBindings[i] || {};
          if (b.arLabel && b.arLabel.value) addTitle(b.arLabel.value, "ar");
          if (b.enLabel && b.enLabel.value) addTitle(b.enLabel.value, "en");
        }
      }
      let primary = "";
      let year = null;
      let posterPath = null;
      let isAnimation = false;
      if (cmMeta) {
        primary = String(cmMeta.name || "").trim();
        addTitle(primary);
        if (Array.isArray(cmMeta.aliases)) {
          for (let j = 0; j < cmMeta.aliases.length; j++) {
            addTitle(cmMeta.aliases[j]);
          }
        }
        const yearRaw = String(cmMeta.year || cmMeta.releaseInfo || "");
        const yearMatch = yearRaw.match(/\b(19\d{2}|20\d{2})\b/);
        year = yearMatch ? Number(yearMatch[1]) : null;
        posterPath = extractPosterPath(cmMeta.poster);
        const genres = Array.isArray(cmMeta.genres) ? cmMeta.genres : Array.isArray(cmMeta.genre) ? cmMeta.genre : [];
        for (let g = 0; g < genres.length; g++) {
          if (/animation|anime|cartoon/i.test(String(genres[g] || ""))) {
            isAnimation = true;
            break;
          }
        }
      }
      if (arabMeta) {
        const arabName = String(arabMeta.name || "").trim();
        if (!primary && arabName) primary = arabName;
        addTitle(arabName);
        if (arabMeta.originalTitle) {
          addTitle(String(arabMeta.originalTitle).trim());
        }
        if (Array.isArray(arabMeta.aliases)) {
          for (let k = 0; k < arabMeta.aliases.length; k++) {
            addTitle(arabMeta.aliases[k]);
          }
        }
        if (!year) {
          const arabYearRaw = String(arabMeta.year || arabMeta.releaseInfo || arabMeta.released || "");
          const arabYearMatch = arabYearRaw.match(/\b(19\d{2}|20\d{2})\b/);
          if (arabYearMatch) year = Number(arabYearMatch[1]);
        }
        if (!posterPath) {
          posterPath = extractPosterPath(arabMeta.poster) || extractPosterPath(arabMeta.background);
        }
        if (!isAnimation) {
          const arabGenres = Array.isArray(arabMeta.genres) ? arabMeta.genres : Array.isArray(arabMeta.genre) ? arabMeta.genre : [];
          for (let ag = 0; ag < arabGenres.length; ag++) {
            if (/animation|anime|cartoon|انيميشن|أنيميشن|كرتون|انمي|أنمي/i.test(String(arabGenres[ag] || ""))) {
              isAnimation = true;
              break;
            }
          }
        }
      }
      if (!allTitles.length) return null;
      return {
        id: canonicalId,
        mediaType: normType,
        primaryTitle: primary || enTitles[0] || arTitles[0] || allTitles[0] || "",
        enTitles,
        arTitles,
        allTitles,
        year,
        posterPath,
        isAnimation,
        seasons: []
      };
    }
    function computeCinemetaMetadataUncached(idStr, normType, fetcher) {
      if (/^tt\d{5,12}$/i.test(idStr)) {
        const imdbId = idStr.toLowerCase();
        return Promise.all([
          fetchCinemetaJson(imdbId, normType, fetcher),
          fetchWikidataByImdb(imdbId, fetcher),
          fetchArabCinemetaJson(imdbId, normType, fetcher)
        ]).then(function(triple) {
          const assembled = assembleMetadata(imdbId, normType, triple[0], triple[1], triple[2]);
          if (assembled) return assembled;
          return fetchImdbSuggestionMeta(imdbId, fetcher).then(function(suggestMeta) {
            return suggestMeta ? assembleMetadata(imdbId, normType, suggestMeta, null, null) : null;
          });
        });
      }
      const tmdbMatch = idStr.match(/^(?:tmdb:)?(\d+)$/i);
      if (tmdbMatch) {
        const tmdbNum = tmdbMatch[1];
        const arabId = "tmdb:" + tmdbNum;
        return Promise.all([
          fetchWikidataByTmdb(tmdbNum, normType, fetcher),
          fetchArabCinemetaJson(arabId, normType, fetcher)
        ]).then(function(pair) {
          const bindings = pair[0];
          const arabMeta = pair[1];
          let imdbId = "";
          for (let i = 0; i < bindings.length; i++) {
            if (bindings[i] && bindings[i].imdb && /^tt\d{5,12}$/i.test(bindings[i].imdb.value)) {
              imdbId = bindings[i].imdb.value.toLowerCase();
              break;
            }
          }
          if (!imdbId) {
            imdbId = extractImdbFromArabMeta(arabMeta);
          }
          if (!imdbId) {
            const fallbackId = /^tmdb:/i.test(idStr) ? arabId : arabMeta && arabMeta.id ? String(arabMeta.id) : tmdbNum;
            return assembleMetadata(fallbackId, normType, null, bindings, arabMeta);
          }
          return fetchCinemetaJson(imdbId, normType, fetcher, arabMeta ? 2500 : 4500).then(function(cmMeta) {
            const assembled = assembleMetadata(imdbId, normType, cmMeta, bindings, arabMeta);
            if (assembled) return assembled;
            return fetchImdbSuggestionMeta(imdbId, fetcher).then(function(suggestMeta) {
              return suggestMeta ? assembleMetadata(imdbId, normType, suggestMeta, bindings, arabMeta) : null;
            });
          });
        });
      }
      return Promise.resolve(null);
    }
    function fetchCinemetaMetadata(rawId, mediaType, fetcher) {
      const idStr = String(rawId == null ? "" : rawId).trim();
      if (!idStr) return Promise.resolve(null);
      const normType = mediaType === "tv" || mediaType === "series" ? "tv" : "movie";
      const cacheKey = normType + ":" + idStr.toLowerCase();
      const state = getMetaCacheState(fetcher);
      if (state) {
        const now = Date.now();
        const hit = state.entries[cacheKey];
        if (hit && hit.exp > now) {
          return Promise.resolve(hit.val);
        }
        if (state.inFlight[cacheKey]) {
          return state.inFlight[cacheKey];
        }
      }
      const work = computeCinemetaMetadataUncached(idStr, normType, fetcher).then(
        function(result) {
          if (state) {
            delete state.inFlight[cacheKey];
            if (result) {
              if (!state.entries[cacheKey]) {
                if (state.keys.length >= META_CACHE_MAX) {
                  const oldest = state.keys.shift();
                  if (oldest) delete state.entries[oldest];
                }
                state.keys.push(cacheKey);
              }
              state.entries[cacheKey] = { val: result, exp: Date.now() + META_CACHE_TTL_MS };
            }
          }
          return result;
        },
        function(err) {
          if (state) delete state.inFlight[cacheKey];
          throw err;
        }
      );
      if (state) {
        state.inFlight[cacheKey] = work;
      }
      return work;
    }
    module2.exports = {
      CINEMETA_BASES,
      ARABCINEMETA_BASE,
      fetchCinemetaMetadata
    };
  }
});

// src/shared/ids.js
var require_ids = __commonJS({
  "src/shared/ids.js"(exports2, module2) {
    var VALID_SITES = [
      "arabseed",
      "arabfleex",
      "dimatoon",
      "topcinema",
      "shooflive",
      "esheeeq",
      "shoofvod",
      "vidiplay",
      "krmzy",
      "stardima",
      "txcima",
      "qfilm",
      "cinemana",
      "ceebuzz",
      "moviebox",
      "animewitcher",
      "yacinetv",
      "carateen",
      "akwam"
    ];
    var VALID_KINDS = ["movie", "series", "ep"];
    var SAFE_SLUG_RE = /^[a-zA-Z0-9_%.-]+$/;
    function normalizeSlug(slug) {
      if (typeof slug !== "string" || !slug || slug.length > 512) return "";
      let candidate = slug;
      for (let pass = 0; pass < 2 && /%25[0-9a-fA-F]{2}/.test(candidate); pass++) {
        const unwrapped = candidate.replace(/%25([0-9a-fA-F]{2})/g, "%$1");
        try {
          decodeURIComponent(unwrapped);
          candidate = unwrapped;
        } catch (_) {
          break;
        }
      }
      if (candidate.indexOf("..") !== -1 || /[\x00-\x20\x7f/\\:~?#]/.test(candidate)) return "";
      const encoded = candidate.replace(/[^\x00-\x7f]+/g, function(run) {
        try {
          return encodeURIComponent(run);
        } catch (_) {
          return "\0";
        }
      });
      if (!encoded || encoded.length > 512 || encoded.indexOf("..") !== -1 || !SAFE_SLUG_RE.test(encoded)) {
        return "";
      }
      try {
        const decoded = decodeURIComponent(encoded);
        if (!decoded || decoded.indexOf("..") !== -1 || decoded.indexOf("/") !== -1 || decoded.indexOf("\\") !== -1) {
          return "";
        }
      } catch (_) {
        return "";
      }
      return encoded;
    }
    function isSafeSlug(slug) {
      return Boolean(normalizeSlug(slug));
    }
    function toCustomId(site2, kind, slug) {
      const cleanSlug = normalizeSlug(slug);
      if (VALID_SITES.indexOf(site2) === -1 || VALID_KINDS.indexOf(kind) === -1 || !cleanSlug) {
        throw new Error("Invalid ID");
      }
      return site2 + ":" + kind + "~" + cleanSlug;
    }
    function fromCustomId(rawId, expectedSite) {
      if (typeof rawId !== "string") throw new Error("Invalid ID");
      const m = rawId.match(/^([a-z0-9]+):([a-z]+)~([^:~]+)$/);
      if (!m) throw new Error("Invalid ID");
      const site2 = m[1];
      const kind = m[2];
      const cleanSlug = normalizeSlug(m[3]);
      if (VALID_SITES.indexOf(site2) === -1 || VALID_KINDS.indexOf(kind) === -1 || !cleanSlug) {
        throw new Error("Invalid ID");
      }
      if (expectedSite && site2 !== expectedSite) {
        throw new Error("Invalid ID");
      }
      return { site: site2, kind, slug: cleanSlug };
    }
    function normalizeMediaType(mediaType) {
      return mediaType === "tv" || mediaType === "series" ? "tv" : "movie";
    }
    function toPositiveInt(v, fallback) {
      const n = parseInt(String(v == null ? "" : v), 10);
      return n > 0 ? n : fallback;
    }
    function toSeasonInt(v, fallback) {
      if (v === 0 || v === "0") return 0;
      return toPositiveInt(v, fallback);
    }
    function parseProviderInput(rawId, mediaType, season, episode, expectedSite) {
      if (rawId == null) return { kind: "ignore" };
      const s = String(rawId).trim();
      if (!s) return { kind: "ignore" };
      const normType = normalizeMediaType(mediaType);
      const defSeason = toPositiveInt(season, 1);
      const defEpisode = toPositiveInt(episode, 1);
      if (/^\d+$/.test(s)) {
        return { kind: "tmdb", tmdbId: s, mediaType: normType, season: defSeason, episode: defEpisode };
      }
      const tmdbMatch = s.match(/^tmdb:(\d+)(?::(\d+):(\d+))?$/i);
      if (tmdbMatch) {
        return {
          kind: "tmdb",
          tmdbId: tmdbMatch[1],
          mediaType: tmdbMatch[2] ? "tv" : normType,
          season: toPositiveInt(tmdbMatch[2] || season, 1),
          episode: toPositiveInt(tmdbMatch[3] || episode, 1)
        };
      }
      const imdbMatch = s.match(/^(tt\d{5,12})(?::(\d+):(\d+))?$/i);
      if (imdbMatch) {
        return {
          kind: "tmdb",
          tmdbId: imdbMatch[1].toLowerCase(),
          mediaType: imdbMatch[2] ? "tv" : normType,
          season: toPositiveInt(imdbMatch[2] || season, 1),
          episode: toPositiveInt(imdbMatch[3] || episode, 1)
        };
      }
      const colonIdx = s.indexOf(":");
      if (colonIdx === -1) return { kind: "ignore" };
      const prefix = s.slice(0, colonIdx);
      if (expectedSite && prefix !== expectedSite) {
        return { kind: "ignore" };
      }
      let baseId = s;
      let parsedSeason = season;
      let parsedEpisode = episode;
      const epTail = s.match(/^([a-z0-9]+:[a-z]+~[^:~]+):(\d+):(\d+)$/);
      if (epTail) {
        baseId = epTail[1];
        parsedSeason = parsedSeason != null ? parsedSeason : Number(epTail[2]);
        parsedEpisode = parsedEpisode != null ? parsedEpisode : Number(epTail[3]);
      }
      try {
        const parsed = fromCustomId(baseId, expectedSite);
        return {
          kind: "custom",
          site: parsed.site,
          subKind: parsed.kind,
          slug: parsed.slug,
          mediaType: parsed.kind === "movie" ? "movie" : "tv",
          season: toSeasonInt(parsedSeason, 1),
          episode: toPositiveInt(parsedEpisode, 1)
        };
      } catch (_) {
        return { kind: "ignore" };
      }
    }
    module2.exports = {
      VALID_SITES,
      isSafeSlug,
      toCustomId,
      fromCustomId,
      normalizeMediaType,
      parseProviderInput
    };
  }
});

// src/shared/streams.js
var require_streams = __commonJS({
  "src/shared/streams.js"(exports2, module2) {
    var { UA, absoluteUrl, originOf, encodeNonAscii } = require_http();
    function isDirectMp4(url) {
      const s = String(url == null ? "" : url).trim();
      if (!s) return false;
      try {
        const u = new URL(encodeNonAscii(s));
        if (u.protocol !== "http:" && u.protocol !== "https:") return false;
        if (/\/blank\.mp4$/i.test(u.pathname)) return false;
        if (/\.mp4$/i.test(u.pathname)) return true;
        if (/(?:^|\.)pixeldrain\.com$/i.test(u.hostname) && /^\/api\/file\/[A-Za-z0-9_-]{4,32}$/.test(u.pathname)) {
          return true;
        }
        return false;
      } catch (_) {
        return false;
      }
    }
    function isHlsM3u8(url) {
      const s = String(url == null ? "" : url).trim();
      if (!s) return false;
      try {
        const u = new URL(encodeNonAscii(s));
        if (u.protocol !== "http:" && u.protocol !== "https:") return false;
        return /\.m3u8$/i.test(u.pathname);
      } catch (_) {
        return false;
      }
    }
    function isIpLockedStreamUrl(url) {
      const s = String(url == null ? "" : url);
      return /[?&](?:asn=\d+|srcip=|i=0\.4(?:[^0-9]|$))/i.test(s);
    }
    function normalizeQuality(q, fallbackUrl) {
      const label = String(q == null ? "" : q);
      let urlPart = String(fallbackUrl == null ? "" : fallbackUrl);
      if (urlPart) {
        try {
          const u = new URL(encodeNonAscii(urlPart));
          urlPart = u.pathname + u.search;
        } catch (_) {
        }
      }
      const sources = [label, urlPart];
      for (let i = 0; i < sources.length; i++) {
        const s = sources[i];
        if (!s) continue;
        const explicitP = s.match(/(?:^|[^0-9])(2160|1440|1080|720|480|360|320|240)p(?:[^a-z0-9]|$)/i);
        if (explicitP) return explicitP[1] + "p";
      }
      for (let i = 0; i < sources.length; i++) {
        const s = sources[i];
        if (!s) continue;
        const bare = s.match(/(?:^|[^a-z0-9])(2160|1440|1080|720|480|360|320|240)(?:[^a-z0-9]|$)/i);
        if (bare) return bare[1] + "p";
      }
      return "Auto";
    }
    function qualityRank(q) {
      const m = String(q || "").match(/^(\d{3,4})p$/i);
      return m ? Number(m[1]) : 0;
    }
    function formatBytes(bytes) {
      const n = Number(bytes);
      if (!Number.isFinite(n) || n <= 0) return "";
      if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
      if (n >= 1048576) return Math.round(n / 1048576) + " MB";
      return Math.max(1, Math.round(n / 1024)) + " KB";
    }
    function extractHostFamily(cleanUrl) {
      try {
        const host = new URL(encodeNonAscii(cleanUrl)).hostname.toLowerCase();
        const parts = host.split(".").filter(Boolean);
        if (parts.length <= 2) return parts.join(".");
        const sld = parts[parts.length - 2];
        const tld = parts[parts.length - 1];
        if (/^(?:co|com|net|org|gov|edu|ac)$/i.test(sld) && tld.length === 2 && parts.length >= 3) {
          return parts[parts.length - 3] + "." + sld + "." + tld;
        }
        return sld + "." + tld;
      } catch (_) {
        return "stream";
      }
    }
    function slugifyAsciiOrHex(raw) {
      const s = String(raw == null ? "" : raw).trim().toLowerCase();
      if (!s) return "";
      const ascii = s.replace(/['"()[\]{}]/g, "").replace(/[^a-z0-9\u0600-\u06ff]+/g, "-").replace(/^-+|-+$/g, "");
      if (!ascii) return "";
      if (/^[a-z0-9-]+$/.test(ascii)) return ascii.slice(0, 56);
      let h = 2166136261;
      for (let i = 0; i < ascii.length; i++) {
        h ^= ascii.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      const latinPart = ascii.replace(/[^a-z0-9-]+/g, "").replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
      return (latinPart ? latinPart + "-" : "ar-") + h.toString(16);
    }
    function buildDeterministicFilename(providerId, cleanUrl, itemTitle, quality, type) {
      const prov = String(providerId || "arabic").toLowerCase().replace(/[^a-z0-9]+/g, "") || "arabic";
      const hostKey = extractHostFamily(cleanUrl);
      let itemSlug = slugifyAsciiOrHex(itemTitle);
      if (!itemSlug) {
        try {
          const p = new URL(encodeNonAscii(cleanUrl)).pathname.split("/").pop() || "";
          itemSlug = slugifyAsciiOrHex(p.replace(/\.(?:mp4|m3u8)$/i, ""));
        } catch (_) {
        }
      }
      const qSlug = String(quality || "auto").toLowerCase().replace(/[^a-z0-9]+/g, "") || "auto";
      const ext = type === "mp4" ? "mp4" : "m3u8";
      return "ako-" + prov + "-" + hostKey + (itemSlug ? "-" + itemSlug : "") + "-" + qSlug + "." + ext;
    }
    function detectArabicAudioBadge(itemTitle, language, providerId) {
      const combined = String(itemTitle || "") + " " + String(language || "");
      if (/مدبلج|\bdub(?:bed)?\b/i.test(combined)) return "\u0645\u062F\u0628\u0644\u062C \u0639\u0631\u0628\u064A";
      if (/مترجم|\bsub(?:bed|titled)?\b/i.test(combined)) return "\u0645\u062A\u0631\u062C\u0645 \u0639\u0631\u0628\u064A";
      if (providerId === "yacinetv") return "\u0628\u062B \u0645\u0628\u0627\u0634\u0631";
      if (providerId === "carateen" || providerId === "stardima" || providerId === "dimatoon") return "\u0645\u062F\u0628\u0644\u062C / \u0639\u0631\u0628\u064A";
      if (providerId === "animewitcher" || providerId === "topcinema") return "\u0645\u062A\u0631\u062C\u0645 \u0639\u0631\u0628\u064A";
      return "\u0639\u0631\u0628\u064A / Arabic";
    }
    function buildStream(opts) {
      const options = opts || {};
      const cleanUrl = absoluteUrl(options.url);
      if (!cleanUrl) return null;
      let type = null;
      if (isDirectMp4(cleanUrl)) type = "mp4";
      else if (isHlsM3u8(cleanUrl)) type = "hls";
      else return null;
      const providerId = options.providerId || "arabic";
      const quality = normalizeQuality(options.quality, cleanUrl);
      const tag = type === "mp4" ? "[MP4]" : "[HLS]";
      const label = options.providerLabel || providerId || "Arabic";
      const name = label + " \u2022 " + quality + " " + tag;
      const detailParts = [];
      if (options.itemTitle) detailParts.push(String(options.itemTitle).trim());
      detailParts.push(quality);
      detailParts.push(type === "mp4" ? "Direct MP4" : "HLS Stream");
      const title = detailParts.join(" \u2022 ");
      const audioBadge = detectArabicAudioBadge(options.itemTitle, options.language, providerId);
      const hostFamily = extractHostFamily(cleanUrl);
      const descLine1 = options.itemTitle ? String(options.itemTitle).trim() : label;
      const descLine2 = [
        quality,
        type === "mp4" ? "Direct MP4" : "HLS Stream",
        audioBadge,
        hostFamily
      ].filter(Boolean).join(" \u2022 ");
      const description = descLine1 + "\n" + descLine2;
      const filename = options.filename || buildDeterministicFilename(providerId, cleanUrl, options.itemTitle, quality, type);
      const ref = options.referer ? encodeNonAscii(options.referer) : "";
      const orig = ref ? originOf(ref) : originOf(cleanUrl);
      const headers = {
        "User-Agent": options.userAgent || UA
      };
      if (ref) headers.Referer = ref;
      if (orig) headers.Origin = orig;
      const rawLang = String(options.language == null ? "" : options.language).trim();
      const langLabel = !rawLang || /^arabic$/i.test(rawLang) ? audioBadge : rawLang;
      const out = {
        name,
        title,
        description,
        filename,
        provider: providerId,
        url: cleanUrl,
        quality,
        type,
        language: langLabel,
        headers
      };
      if (options.preferred) out.preferred = true;
      return out;
    }
    function readActiveScraperSettings() {
      try {
        const cfg = typeof globalThis !== "undefined" && globalThis && globalThis.SCRAPER_SETTINGS;
        if (cfg && typeof cfg === "object") return cfg;
      } catch (_) {
      }
      return null;
    }
    function streamAudioMatchScore(stream, audioPref) {
      if (!audioPref || audioPref === "all") return 0;
      const blob = String(stream.title || "") + " " + String(stream.description || "") + " " + String(stream.language || "");
      const isDub = /مدبلج|\bdub(?:bed)?\b/i.test(blob);
      const isSub = /مترجم|\bsub(?:bed|titled)?\b/i.test(blob);
      if (audioPref === "dubbed") return isDub ? 2 : isSub ? 0 : 1;
      if (audioPref === "subbed") return isSub ? 2 : isDub ? 0 : 1;
      return 0;
    }
    function finalizeStreams(streams) {
      if (!Array.isArray(streams)) return [];
      const seen = {};
      let valid = [];
      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        if (!s || !s.url) continue;
        if (seen[s.url]) continue;
        seen[s.url] = true;
        valid.push(s);
      }
      const settings = readActiveScraperSettings();
      const maxQ = settings && settings.maxQuality && settings.maxQuality !== "auto" ? Number(settings.maxQuality) : 0;
      if (maxQ > 0 && valid.length > 1) {
        const capped = valid.filter(function(s) {
          const r = qualityRank(s.quality);
          return r === 0 || r <= maxQ;
        });
        if (capped.length > 0) valid = capped;
      }
      const preferMp4 = !settings || settings.preferMp4 === void 0 || settings.preferMp4 === true || settings.preferMp4 === "true";
      const audioPref = settings && typeof settings.audioPref === "string" ? settings.audioPref : "all";
      valid.sort(function(a, b) {
        if (audioPref && audioPref !== "all") {
          const ad = streamAudioMatchScore(b, audioPref) - streamAudioMatchScore(a, audioPref);
          if (ad !== 0) return ad;
        }
        if (a.type !== b.type) {
          if (preferMp4) return a.type === "mp4" ? -1 : 1;
          return a.type === "hls" ? -1 : 1;
        }
        const prefDiff = (b.preferred ? 1 : 0) - (a.preferred ? 1 : 0);
        if (prefDiff !== 0) return prefDiff;
        return qualityRank(b.quality) - qualityRank(a.quality);
      });
      return valid;
    }
    module2.exports = {
      isDirectMp4,
      isHlsM3u8,
      isIpLockedStreamUrl,
      normalizeQuality,
      qualityRank,
      formatBytes,
      buildDeterministicFilename,
      buildStream,
      finalizeStreams
    };
  }
});

// src/shared/paginate.js
var require_paginate = __commonJS({
  "src/shared/paginate.js"(exports2, module2) {
    var DEFAULT_PAGINATE_OWNER = {};
    var paginateStateByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var MAX_CACHED_CATALOGS = 24;
    var MAX_BUFFERED_ITEMS = 240;
    var MAX_SEEN_IDS = 1500;
    var DEFAULT_TTL_MS = 5 * 60 * 1e3;
    function getOwnerBucket(fetcher) {
      if (!paginateStateByOwner) return null;
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_PAGINATE_OWNER;
      let bucket = paginateStateByOwner.get(owner);
      if (!bucket) {
        bucket = {
          streams: {},
          keys: [],
          pageSizes: {}
        };
        paginateStateByOwner.set(owner, bucket);
      }
      return bucket;
    }
    function touchStreamKey(bucket, key) {
      const idx = bucket.keys.indexOf(key);
      if (idx !== -1) bucket.keys.splice(idx, 1);
      bucket.keys.push(key);
      while (bucket.keys.length > MAX_CACHED_CATALOGS) {
        const oldest = bucket.keys.shift();
        if (oldest) delete bucket.streams[oldest];
      }
    }
    function itemKeyOf(item) {
      if (!item || typeof item !== "object") return "";
      return String(item.id || item.slug || item.name || "");
    }
    function normalizePageResult(raw) {
      if (Array.isArray(raw)) {
        return { items: raw, hasMore: void 0 };
      }
      if (raw && typeof raw === "object" && Array.isArray(raw.items)) {
        return {
          items: raw.items,
          hasMore: raw.hasMore === false ? false : raw.hasMore === true ? true : void 0
        };
      }
      return { items: [], hasMore: false };
    }
    function slicePool(items, skip, limit) {
      const list = Array.isArray(items) ? items : [];
      const start = Math.max(0, parseInt(String(skip || "0"), 10) || 0);
      const maxItems = Math.max(1, parseInt(String(limit || "24"), 10) || 24);
      const out = [];
      let skipped = 0;
      for (let i = 0; i < list.length; i++) {
        const entry = list[i];
        if (!entry) continue;
        if (skipped < start) {
          skipped++;
          continue;
        }
        out.push(entry);
        if (out.length >= maxItems) break;
      }
      return out;
    }
    function paginateCatalog(opts) {
      const options = opts || {};
      const fetcher = options.fetcher;
      const cacheKey = String(options.cacheKey || "");
      const skip = Math.max(0, parseInt(String(options.skip || "0"), 10) || 0);
      const limit = Math.max(1, parseInt(String(options.limit || "24"), 10) || 24);
      const firstPage = options.firstPage != null ? Number(options.firstPage) : 1;
      const estimatedPageSize = Math.max(1, parseInt(String(options.estimatedPageSize || "24"), 10) || 24);
      const maxPagesPerCall = Math.max(1, parseInt(String(options.maxPagesPerCall || "5"), 10) || 5);
      const ttlMs = Math.max(1e3, parseInt(String(options.ttlMs || DEFAULT_TTL_MS), 10) || DEFAULT_TTL_MS);
      const fetchPage = options.fetchPage;
      if (typeof fetchPage !== "function") {
        return Promise.resolve([]);
      }
      const now = Date.now();
      const bucket = cacheKey ? getOwnerBucket(fetcher) : null;
      if (bucket && bucket.keys.length > 12) {
        const alive = [];
        for (let bi = 0; bi < bucket.keys.length; bi++) {
          const bk = bucket.keys[bi];
          const bs = bucket.streams[bk];
          if (bs && now - bs.at <= DEFAULT_TTL_MS) {
            alive.push(bk);
          } else if (bs) {
            delete bucket.streams[bk];
          }
        }
        bucket.keys = alive;
      }
      let state = bucket && bucket.streams[cacheKey] ? bucket.streams[cacheKey] : null;
      if (state && now - state.at > ttlMs) {
        if (bucket) delete bucket.streams[cacheKey];
        state = null;
      }
      if (state && skip > 0 && state.done && skip >= state.baseOffset + state.items.length) {
        touchStreamKey(bucket, cacheKey);
        return Promise.resolve([]);
      }
      const canReuseState = Boolean(
        state && skip > 0 && skip >= state.baseOffset && skip <= state.baseOffset + state.items.length
      );
      if (!canReuseState) {
        const knownPageSize = bucket && bucket.pageSizes[cacheKey] || estimatedPageSize;
        let startPage = firstPage;
        let baseOffset = 0;
        if (skip > 0) {
          const pageDelta = Math.floor(skip / knownPageSize);
          startPage = firstPage + pageDelta;
          baseOffset = pageDelta * knownPageSize;
        }
        state = {
          at: now,
          baseOffset,
          items: [],
          seenIds: {},
          seenCount: 0,
          nextPage: startPage,
          done: false,
          firstPageSig: "",
          lastPageSig: "",
          consecutiveZeroNew: 0
        };
        if (bucket) {
          bucket.streams[cacheKey] = state;
          touchStreamKey(bucket, cacheKey);
        }
      } else if (bucket) {
        touchStreamKey(bucket, cacheKey);
      }
      const targetEnd = skip + limit;
      let pagesFetched = 0;
      function step() {
        const haveEnd = state.baseOffset + state.items.length;
        if (haveEnd >= targetEnd || state.done || pagesFetched >= maxPagesPerCall) {
          if (state.items.length > MAX_BUFFERED_ITEMS && skip - state.baseOffset > 200) {
            const dropCount = skip - state.baseOffset - 120;
            if (dropCount > 0) {
              state.items.splice(0, dropCount);
              state.baseOffset += dropCount;
            }
          }
          const localStart = Math.max(0, skip - state.baseOffset);
          return Promise.resolve(state.items.slice(localStart, localStart + limit));
        }
        const pageToFetch = state.nextPage;
        pagesFetched++;
        return Promise.resolve().then(function() {
          return fetchPage(pageToFetch);
        }).then(function(rawResult) {
          const normalized = normalizePageResult(rawResult);
          const rawItems = normalized.items;
          if (!rawItems.length) {
            state.done = true;
            return step();
          }
          let addedCount = 0;
          const allKeys = [];
          for (let i = 0; i < rawItems.length; i++) {
            const entry = rawItems[i];
            if (!entry) continue;
            const k = itemKeyOf(entry);
            if (!k) continue;
            allKeys.push(k);
            if (state.seenIds[k]) continue;
            if (state.seenCount < MAX_SEEN_IDS) {
              state.seenIds[k] = true;
              state.seenCount++;
            }
            state.items.push(entry);
            addedCount++;
          }
          const headKeys = allKeys.slice(0, 6);
          const tailKeys = allKeys.length > 6 ? allKeys.slice(-6) : [];
          const pageSig = rawItems.length + ":" + headKeys.join("|") + "||" + tailKeys.join("|");
          if (pageToFetch === firstPage && addedCount > 0 && bucket) {
            bucket.pageSizes[cacheKey] = addedCount;
          }
          const repeatedPage = Boolean(
            state.lastPageSig && pageSig === state.lastPageSig || state.firstPageSig && pageSig === state.firstPageSig
          );
          if (!state.firstPageSig && allKeys.length > 0) {
            state.firstPageSig = pageSig;
          }
          state.nextPage = pageToFetch + 1;
          state.at = Date.now();
          if (addedCount > 0) {
            state.consecutiveZeroNew = 0;
          } else {
            state.consecutiveZeroNew = (state.consecutiveZeroNew || 0) + 1;
          }
          if (repeatedPage || normalized.hasMore === false || state.consecutiveZeroNew >= 4) {
            state.done = true;
          } else {
            state.lastPageSig = pageSig;
          }
          return step();
        }).catch(function() {
          state.done = true;
          return step();
        });
      }
      return step();
    }
    module2.exports = {
      paginateCatalog,
      slicePool
    };
  }
});

// src/sites/moviebox.js
var require_moviebox = __commonJS({
  "src/sites/moviebox.js"(exports2, module2) {
    var { httpRequest, absoluteUrl, applyPosterShape, inferPosterShape, decodeBase64Utf8 } = require_http();
    var { fetchCinemetaMetadata } = require_cinemeta();
    var { compactKey, scoreCandidate, extractYear } = require_arabic();
    var { parseProviderInput, fromCustomId, toCustomId } = require_ids();
    var { buildStream, finalizeStreams, formatBytes } = require_streams();
    var { paginateCatalog } = require_paginate();
    var SITE_ID = "moviebox";
    var API = "https://apigateway.tmctool.com";
    var WEB = "https://moviebox01.com";
    var GUEST_API = "https://apig.inmoviebox.com";
    var MOBILE_API = "https://apig.inmoviebox.com";
    var SECRET = typeof process !== "undefined" && process && process.env && process.env.MOVIEBOX_GATEWAY_SECRET || "76iRl07s0xSN9jqmEWAt79EBJZulIQIsV64FZr2O";
    var V4_SUBJECT_DETAIL = "/subject/detail";
    var V4_RESOURCES_SEASON = "/subject/resource/season";
    var V4_STREAMS = "/video/detail/streams";
    var V4_DOWNLOAD_LIST = "/download/list";
    var V4_DEFAULT_SOURCE = "https://h5.aoneroom.com/share/index";
    var H5_API = "https://h5-api.aoneroom.com";
    var UA = "com.community.oneroom/50020131 (Linux; U; Android 14; ar_IQ; Pixel 8; Build/UD1A.230803.041; Cronet/145.0.7582.0)";
    var MOBILE_INFO = JSON.stringify({
      package_name: "com.community.mbox.ar",
      version_name: "4.0.03.0922.03",
      version_code: 50020131,
      os: "android",
      os_version: "14",
      device_id: "0123456789abcdef0123456789abcdef",
      install_store: "official",
      gaid: "1b2212c1-dadf-43c3-a0c8-bd6ce48ae22d",
      brand: "google",
      model: "SM-S918B",
      system_language: "ar",
      net: "NETWORK_WIFI",
      region: "SA",
      timezone: "Asia/Riyadh",
      sp_code: ""
    });
    var BASES = [H5_API, WEB];
    var H5_JWT_TTL_MS = 30 * 60 * 1e3;
    var H5_BOARD_TTL_MS = 3 * 60 * 1e3;
    var DEFAULT_MB_OWNER = {};
    var mbStateByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var fallbackMbState = {
      guestToken: null,
      guestTokenAt: 0,
      h5Jwt: "",
      h5JwtAt: 0,
      h5InFlight: null,
      boardCache: null,
      boardAt: 0,
      boardInFlight: null,
      filterCache: {}
    };
    function getMbState(fetcher) {
      if (!mbStateByOwner) return fallbackMbState;
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_MB_OWNER;
      let st = mbStateByOwner.get(owner);
      if (!st) {
        st = {
          guestToken: null,
          guestTokenAt: 0,
          h5Jwt: "",
          h5JwtAt: 0,
          h5InFlight: null,
          boardCache: null,
          boardAt: 0,
          boardInFlight: null,
          filterCache: {}
        };
        mbStateByOwner.set(owner, st);
      }
      return st;
    }
    function utf8(value) {
      const text = String(value == null ? "" : value);
      const bytes = [];
      for (let i = 0; i < text.length; i++) {
        let code = text.charCodeAt(i);
        if (code >= 55296 && code <= 56319 && i + 1 < text.length) {
          const next = text.charCodeAt(++i);
          code = 65536 + (code - 55296 << 10) + next - 56320;
        }
        if (code < 128) bytes.push(code);
        else if (code < 2048) bytes.push(192 | code >> 6, 128 | code & 63);
        else if (code < 65536) bytes.push(224 | code >> 12, 128 | code >> 6 & 63, 128 | code & 63);
        else bytes.push(240 | code >> 18, 128 | code >> 12 & 63, 128 | code >> 6 & 63, 128 | code & 63);
      }
      return bytes;
    }
    function md5(value) {
      const data = Array.isArray(value) ? value.slice() : utf8(value);
      const bitLength = data.length * 8;
      data.push(128);
      while (data.length % 64 !== 56) data.push(0);
      for (let i = 0; i < 8; i++) data.push(bitLength >>> i * 8 & 255);
      let a = 1732584193, b = 4023233417, c = 2562383102, d = 271733878;
      const rol = (x, n) => x << n | x >>> 32 - n;
      const add = (x, y) => x + y >>> 0;
      const k = [];
      for (let i = 0; i < 64; i++) k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
      const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
      for (let offset = 0; offset < data.length; offset += 64) {
        const words = [];
        for (let i = 0; i < 16; i++) words[i] = data[offset + i * 4] | data[offset + i * 4 + 1] << 8 | data[offset + i * 4 + 2] << 16 | data[offset + i * 4 + 3] << 24;
        let aa = a, bb = b, cc = c, dd = d;
        for (let i = 0; i < 64; i++) {
          let f, g;
          if (i < 16) {
            f = bb & cc | ~bb & dd;
            g = i;
          } else if (i < 32) {
            f = dd & bb | ~dd & cc;
            g = (5 * i + 1) % 16;
          } else if (i < 48) {
            f = bb ^ cc ^ dd;
            g = (3 * i + 5) % 16;
          } else {
            f = cc ^ (bb | ~dd);
            g = 7 * i % 16;
          }
          const s = shifts[i % 4 + (i < 16 ? 0 : i < 32 ? 4 : i < 48 ? 8 : 12)];
          const next = add(bb, rol(add(add(aa, f), add(k[i], words[g])), s));
          aa = dd;
          dd = cc;
          cc = bb;
          bb = next;
        }
        a = add(a, aa);
        b = add(b, bb);
        c = add(c, cc);
        d = add(d, dd);
      }
      return [a, b, c, d].map((word) => Array.from({ length: 4 }, (_, i) => (word >>> i * 8 & 255).toString(16).padStart(2, "0")).join("")).join("");
    }
    function hmacMd5(key, message) {
      let keyBytes = utf8(key);
      if (keyBytes.length > 64) keyBytes = utf8(md5(key));
      keyBytes = keyBytes.concat(Array(64 - keyBytes.length).fill(0));
      const inner = keyBytes.map((byte) => byte ^ 54);
      const outer = keyBytes.map((byte) => byte ^ 92);
      const innerHash = md5(inner.concat(utf8(message)));
      const digest = [];
      for (let i = 0; i < innerHash.length; i += 2) digest.push(parseInt(innerHash.slice(i, i + 2), 16));
      const outerHash = md5(outer.concat(digest));
      const bytes = [];
      for (let i = 0; i < outerHash.length; i += 2) bytes.push(parseInt(outerHash.slice(i, i + 2), 16));
      let result = "";
      for (let i = 0; i < bytes.length; i += 3) {
        const n = bytes[i] << 16 | (bytes[i + 1] || 0) << 8 | (bytes[i + 2] || 0);
        result += "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[n >>> 18 & 63];
        result += "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[n >>> 12 & 63];
        result += i + 1 < bytes.length ? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[n >>> 6 & 63] : "=";
        result += i + 2 < bytes.length ? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"[n & 63] : "=";
      }
      return result;
    }
    function decodeQueryComponent(raw) {
      try {
        return decodeURIComponent(String(raw || "").replace(/\+/g, "%20"));
      } catch (_) {
        return String(raw || "");
      }
    }
    function canonicalPathAndQuery(url) {
      const parsed = new URL(url);
      const rawSearch = String(parsed.search || "").replace(/^\?/, "");
      if (!rawSearch) return parsed.pathname;
      const parts = rawSearch.split("&");
      const byName = /* @__PURE__ */ Object.create(null);
      const names = [];
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part) continue;
        const eq = part.indexOf("=");
        const key = decodeQueryComponent(eq === -1 ? part : part.slice(0, eq));
        const val = decodeQueryComponent(eq === -1 ? "" : part.slice(eq + 1));
        if (!byName[key]) {
          byName[key] = [];
          names.push(key);
        }
        byName[key].push(val);
      }
      names.sort();
      const query = names.map((name) => byName[name].map((value) => `${name}=${value}`).join("&")).join("&");
      return parsed.pathname + (query ? `?${query}` : "");
    }
    function signature(method, url, body, timestamp) {
      const canonicalUrl = canonicalPathAndQuery(url);
      const bytes = body == null ? null : utf8(body);
      const canonical = [
        String(method).toUpperCase(),
        "application/json",
        "application/json",
        bytes ? String(bytes.length) : "",
        String(timestamp),
        bytes ? md5(bytes.slice(0, 102400)) : "",
        canonicalUrl
      ].join("\n");
      return `${timestamp}|2|${hmacMd5(SECRET, canonical)}`;
    }
    function clientToken(timestamp) {
      return `${timestamp},${md5(String(timestamp).split("").reverse().join(""))}`;
    }
    function apiHeaders(url, method, body, token) {
      const now = Date.now();
      const headers = {
        "User-Agent": UA,
        Accept: "application/json",
        "Content-Type": "application/json",
        Connection: "keep-alive",
        "x-client-token": clientToken(now),
        "x-tr-signature": signature(method, url, body, now),
        "x-client-info": MOBILE_INFO,
        "X-Client-Info": MOBILE_INFO,
        "x-client-status": "0",
        appid: "4U01pxRu278GqCZKY9",
        region: "SA",
        lang: "ar",
        os: "android",
        "x-tr-region": "SA",
        "x-tr-devtype": "android",
        "x-sign-version": "2.0",
        "x-play-mode": "2",
        "X-M-Version": "4.0.03.0922.03"
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      return headers;
    }
    function gatewayHeaders(url, method, body) {
      const now = Date.now();
      const path = canonicalPathAndQuery(url);
      const bytes = body == null ? null : utf8(body);
      const headers = {
        "User-Agent": UA,
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-client-info": MOBILE_INFO,
        "x-client-status": "0",
        "x-client-token": clientToken(now)
      };
      if (SECRET) {
        const canonical = [
          String(method).toUpperCase(),
          headers.Accept,
          headers["Content-Type"],
          bytes ? String(bytes.length) : "",
          String(now),
          bytes ? md5(bytes.slice(0, 102400)) : "",
          path
        ].join("\n");
        headers["x-tr-signature"] = `${now}|2|${hmacMd5(SECRET, canonical)}`;
      }
      return headers;
    }
    function parseHeader(headers, name) {
      if (!headers) return "";
      if (typeof headers.get === "function") return headers.get(name) || headers.get(name.toLowerCase()) || "";
      if (typeof headers.forEach === "function") {
        let value = "";
        headers.forEach((v, k) => {
          if (String(k).toLowerCase() === name.toLowerCase()) value = v;
        });
        return value;
      }
      return headers[name] || headers[name.toLowerCase()] || "";
    }
    function jsonResult(response) {
      if (!response || !response.text) return null;
      try {
        const parsed = JSON.parse(response.text);
        if (parsed && typeof parsed === "object") return parsed;
      } catch (_) {
        return null;
      }
      return null;
    }
    function rawJson(response) {
      if (!response || !response.text) return null;
      try {
        return JSON.parse(response.text);
      } catch (_) {
        return null;
      }
    }
    function dataOf(root) {
      let value = root && root.data && typeof root.data === "object" ? root.data : root;
      if (value && value.data && typeof value.data === "object") value = value.data;
      return value;
    }
    function arrayAt(value, ...keys) {
      let current = value;
      for (const key of keys) current = current && current[key];
      return Array.isArray(current) ? current : [];
    }
    async function getGuestToken(fetcher) {
      const st = getMbState(fetcher);
      if (st.guestToken && Date.now() - st.guestTokenAt < 36e5) return st.guestToken;
      const url = `${GUEST_API}/wefeed-mobile-bff/tab/ranking-list?categoryType=4516404531735022304&host=apig.inmoviebox.com&page=1&perPage=1&tabId=0`;
      const response = await httpRequest(url, {
        fetcher,
        headers: Object.assign(apiHeaders(url, "GET", null), {
          Referer: `${WEB}/ar/`,
          Origin: WEB,
          "Accept-Language": "ar-IQ,ar;q=0.9,en;q=0.7"
        }),
        timeoutMs: 6e3
      });
      const raw = parseHeader(response.headers, "x-user");
      try {
        const parsed = JSON.parse(raw || "");
        if (parsed && parsed.token) {
          st.guestToken = String(parsed.token);
          st.guestTokenAt = Date.now();
          return st.guestToken;
        }
      } catch (_) {
      }
      if (response && response.text) {
        try {
          const body = JSON.parse(response.text);
          const token = body && body.data && body.data.token || body && body.token;
          if (token) {
            st.guestToken = String(token);
            st.guestTokenAt = Date.now();
            return st.guestToken;
          }
        } catch (_) {
        }
      }
      return "";
    }
    async function getH5Jwt(fetcher) {
      const st = getMbState(fetcher);
      const now = Date.now();
      if (st.h5Jwt && now - st.h5JwtAt < H5_JWT_TTL_MS) return st.h5Jwt;
      if (st.h5InFlight) return st.h5InFlight;
      const work = httpRequest(`${H5_API}/wefeed-h5api-bff/app/get-latest-app-pkgs?app_name=moviebox`, {
        fetcher,
        timeoutMs: 5500,
        headers: {
          Accept: "application/json",
          "x-request-lang": "ar",
          "x-client-info": '{"timezone":"Asia/Riyadh"}'
        }
      }).then((res) => {
        st.h5InFlight = null;
        const sc = parseHeader(res && res.headers, "set-cookie");
        const m = String(sc || "").match(/(?:^|[;\s,\n])(?:token|account)=([^;\s,]+)/i);
        if (m && m[1]) {
          st.h5Jwt = m[1];
          st.h5JwtAt = Date.now();
          return st.h5Jwt;
        }
        return "";
      }).catch(() => {
        st.h5InFlight = null;
        return "";
      });
      st.h5InFlight = work;
      return work;
    }
    async function h5Request(path, options, fetcher) {
      const opts = options || {};
      const st = getMbState(fetcher);
      const jwt = opts.requireJwt ? await getH5Jwt(fetcher) : "";
      const url = path.startsWith("http") ? path : H5_API + path;
      const body = opts.body == null ? void 0 : JSON.stringify(opts.body);
      function isAuthFailure(res, parsed) {
        if (!res) return false;
        if (res.status === 401 || res.status === 403) return true;
        if (!parsed) return false;
        const code = Number(parsed.code);
        if (code === 401 || code === 403) return true;
        return code === 400 && /token|login|auth/i.test(String(parsed.message || ""));
      }
      async function sendOnce(activeJwt) {
        const headers = Object.assign({
          Accept: "application/json",
          "x-request-lang": "ar",
          "Accept-Language": "ar-IQ,ar-SA;q=0.95,ar;q=0.9,en;q=0.7",
          "x-client-info": '{"timezone":"Asia/Baghdad"}',
          Origin: WEB,
          Referer: opts.referer || `${WEB}/`
        }, opts.headers || {});
        if (body !== void 0) {
          headers["Content-Type"] = "application/json";
        }
        if (activeJwt) {
          headers.Cookie = `account=${activeJwt}; token=${activeJwt}`;
          headers.Authorization = `Bearer ${activeJwt}`;
        }
        const response = await httpRequest(url, {
          fetcher,
          method: opts.method || "GET",
          body,
          headers,
          timeoutMs: opts.timeoutMs || 8e3
        });
        return { response, parsed: jsonResult(response) };
      }
      const first = await sendOnce(jwt);
      if (isAuthFailure(first.response, first.parsed)) {
        if (jwt) {
          st.h5Jwt = "";
          st.h5JwtAt = 0;
        }
        const retryJwt = await getH5Jwt(fetcher);
        if (retryJwt && retryJwt !== jwt) {
          const second = await sendOnce(retryJwt);
          return second.parsed;
        }
      }
      return first.parsed;
    }
    async function mobileRequest(path, options, fetcher) {
      const opts = options || {};
      const st = getMbState(fetcher);
      const url = path.startsWith("http") ? path : MOBILE_API + path;
      const body = opts.body == null ? null : JSON.stringify(opts.body);
      const response = await httpRequest(url, {
        fetcher,
        method: opts.method || "GET",
        body,
        headers: Object.assign(apiHeaders(url, opts.method || "GET", body, st.guestToken), {
          Referer: `${WEB}/`,
          Origin: WEB,
          "Accept-Language": "ar-SA,ar;q=0.9,en;q=0.7"
        }, opts.headers || {}),
        timeoutMs: opts.timeoutMs || 1e4
      });
      return rawJson(response);
    }
    async function directPythonParityPlay(subjectId, season, episode, fetcher) {
      const query = `?ep=${episode}&host=apig.inmoviebox.com&isVip=true&se=${season}&subjectId=${encodeURIComponent(subjectId)}&vipLevel=1`;
      return mobileRequest(`/wefeed-mobile-bff/subject-api/play-info/v2${query}`, {}, fetcher);
    }
    function parsePageSubjects(text) {
      const source = String(text || "").replace(/\\"/g, '"').replace(/\\u002F/g, "/").replace(/\\u0026/g, "&");
      const objects = [];
      const idRe = /(?:subjectId|subject_id|subject_id_str|subjectid)[\"']?\s*[:=]\s*[\"']?(\d{6,})/gi;
      let match;
      while (match = idRe.exec(source)) {
        const window = source.slice(Math.max(0, match.index - 2500), match.index + 2500);
        const title = window.match(/(?:title|name|postTitle)[\"']?\s*[:=]\s*[\"']([^\"']+)/i);
        const slug = window.match(/(?:detailPath|detail_path|slug)["']?\s*[:=]\s*["']([^"']+)/i);
        objects.push({ subjectId: match[1], title: title ? title[1] : slug ? slug[1] : match[1], detailPath: slug && slug[1] });
      }
      const nuxt = source.match(/<script[^>]+id=["']__NUXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
      if (nuxt) {
        try {
          const data = JSON.parse(nuxt[1]);
          const flat = Array.isArray(data) ? data : [];
          for (let i = 0; i < flat.length; i++) {
            const item = flat[i];
            if (!item || typeof item !== "object" || item.subjectId === void 0) continue;
            const id = flat[item.subjectId];
            const title = flat[item.title] || flat[item.postTitle];
            const slug = flat[item.detailPath];
            if (typeof id === "string" && title) objects.push({ subjectId: id, title: String(title), detailPath: slug && String(slug) });
          }
        } catch (_) {
        }
      }
      const links = /\/(?:ar\/)?(?:detail|movies)\/([A-Za-z0-9_-]+)/gi;
      while (match = links.exec(source)) {
        const window = source.slice(Math.max(0, match.index - 1200), match.index + 1800);
        const id = window.match(/(?:subjectId|subject_id)["']?\s*[:=]\s*["']?(\d{6,})/i);
        const title = window.match(/(?:title|name|postTitle)["']?\s*[:=]\s*["']([^"']+)/i);
        if (id) objects.push({ subjectId: id[1], title: title ? title[1] : match[1], detailPath: match[1] });
      }
      const cards = /href=["']\/ar\/detail\/([^"']+)["'][^>]*>([\s\S]{0,1200})<\/a>/gi;
      while (match = cards.exec(source)) {
        const title = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (title) objects.push({ subjectId: match[1], title, detailPath: match[1] });
      }
      const seen = /* @__PURE__ */ new Set();
      return objects.filter((item) => !seen.has(item.subjectId) && seen.add(item.subjectId));
    }
    async function homepageSubjects(fetcher) {
      const response = await httpRequest(`${WEB}/ar/`, {
        fetcher,
        headers: {
          Accept: "text/html,application/xhtml+xml",
          Referer: `${WEB}/ar/`,
          "Accept-Language": "ar-IQ,ar;q=0.9,en;q=0.7"
        },
        timeoutMs: 12e3
      });
      const parsed = parsePageSubjects(response.text);
      if (parsed.length) return parsed;
      const links = [];
      const re = /href=["']\/ar\/detail\/([^"']+)["'][^>]*>([\s\S]{0,400})<\/a>/gi;
      let match;
      while (match = re.exec(response.text)) {
        const title = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (title) links.push({ detailPath: match[1], title });
      }
      return links;
    }
    async function publicRequest(path, options, fetcher) {
      const opts = options || {};
      const url = path.startsWith("http") ? path : API + path;
      const body = opts.body == null ? null : JSON.stringify(opts.body);
      const response = await httpRequest(url, {
        fetcher,
        method: opts.method || "GET",
        body,
        headers: apiHeaders(url, opts.method || "GET", body),
        timeoutMs: opts.timeoutMs || 1e4
      });
      return jsonResult(response);
    }
    async function v4Request(path, options, fetcher) {
      const opts = options || {};
      const url = path.startsWith("http") ? path : API + path;
      const body = opts.body == null ? null : JSON.stringify(opts.body);
      const response = await httpRequest(url, {
        fetcher,
        method: opts.method || "GET",
        body,
        headers: Object.assign(gatewayHeaders(url, opts.method || "GET", body), opts.headers || {}),
        timeoutMs: opts.timeoutMs || 12e3
      });
      return jsonResult(response);
    }
    function parseMbCustomSlug(rawSlug) {
      const clean = String(rawSlug || "").trim();
      const splitIdx = clean.indexOf("--");
      if (splitIdx > 0) {
        const dp = clean.slice(0, splitIdx);
        const sid = clean.slice(splitIdx + 2);
        if (/^\d{8,}$/.test(sid)) {
          return { detailPath: dp, subjectId: sid };
        }
      }
      if (/^\d{8,}$/.test(clean)) {
        return { detailPath: "", subjectId: clean };
      }
      return { detailPath: clean, subjectId: "" };
    }
    function encodeMbCustomSlug(subject) {
      const sid = String(subject && (subject.subjectId || subject.id) || "").trim();
      const dp = detailPathOf(subject);
      if (dp && /^[A-Za-z0-9_-]+$/.test(dp) && /^\d{8,}$/.test(sid)) {
        return `${dp}--${sid}`;
      }
      return sid || dp;
    }
    function typeFromSubject(subject) {
      const rawType = subject && (subject.subjectType != null ? subject.subjectType : subject.type);
      if (rawType != null && rawType !== "") {
        const value = Number(rawType);
        if (value === 1) return "movie";
        if (value === 2 || value === 3 || value === 4 || value === 7) return "series";
        if (value === 5 || value === 6) return "";
      }
      return /series|tv|مسلسل/i.test(String(subject && (subject.typeName || subject.title || subject.name || ""))) ? "series" : "movie";
    }
    var ADULT_SUBJECT_RE = /(?:f\*ck|x-rated|\bporn\b|\bhentai\b|\berotic\b|\b18\+|\+18|\bxxx\b|sex\s+tape|للكبار\s*فقط)/i;
    var NON_ARAB_DUB_RE = /\[(?:hindi|tamil|telugu|malayalam|kannada|bengali|urdu|marathi|punjabi|tagalog|filipino|indonesian|thai|vietnamese|english|french|spanish|portuguese|russian|turkish)\]/i;
    var REGIONAL_DUB_RE = /\[(?:hindi|tamil|telugu|malayalam|kannada|bengali|urdu|marathi|punjabi|tagalog|filipino|indonesian|thai|vietnamese|english|french|spanish|portuguese|russian|turkish|cam)\]/i;
    var ARABIC_SHELF_TITLE_RE = /\barabic\b|\bramadan\b|\bkurdish\b|\biraq|\begypt|\bgulf|\bkhaleej|ترجمة\s*عربية|مدبلج|عرب|رمضان|كردي/i;
    var NON_ARAB_BOARD_BANNER_RE = /\b(?:banner\s+africa|nollywood|in\s+banner|bollywood|south\s+indian)\b/i;
    function isAdultSubject(subject) {
      const text = `${titleOf(subject)} ${detailPathOf(subject)} ${String(subject && subject.genre || "")}`;
      return ADULT_SUBJECT_RE.test(text);
    }
    function cleanDetailPathTitle(detailPath) {
      return String(detailPath || "").replace(/-[A-Za-z0-9]{10,12}$/, "").replace(/-(?:hindi|tamil|telugu|arabic|cam)(?=-|$)/gi, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();
    }
    function detailPathOf(subject) {
      return String(subject && (subject.detailPath || subject.detailUrl || "")).trim();
    }
    function titleOf(subject) {
      return String(subject && (subject.title || subject.name || subject.postTitle || "")).trim();
    }
    function posterOf(subject) {
      const cover = subject && subject.cover;
      return absoluteUrl(typeof cover === "string" ? cover : cover && (cover.url || cover.src) || subject && (subject.poster || subject.coverUrl || ""));
    }
    function isLandscapeCover(subject) {
      const cover = subject && subject.cover;
      if (cover && typeof cover === "object") {
        const w = Number(cover.width || 0);
        const h = Number(cover.height || 0);
        if (w > 0 && h > 0) return w > h * 1.12;
      }
      return inferPosterShape(posterOf(subject), "poster") === "landscape";
    }
    function candidateSubjects(root) {
      const data = dataOf(root);
      const values = [];
      const walk = (value, depth) => {
        if (!value || depth > 5) return;
        if (Array.isArray(value)) {
          value.forEach((item) => walk(item, depth + 1));
        } else if (typeof value === "object") {
          if ((value.subjectId || value.id) && titleOf(value)) values.push(value);
          Object.keys(value).forEach((key) => {
            if (/subject|result|item|data|list|content/i.test(key)) walk(value[key], depth + 1);
          });
        }
      };
      walk(root, 0);
      if (!values.length && data && typeof data === "object") {
        const fallbackList = data.results || data.items || data.subjects || data.list;
        if (Array.isArray(fallbackList)) {
          for (const item of fallbackList) {
            if (item && (item.subjectId || item.id)) values.push(item);
          }
        }
      }
      const seen = /* @__PURE__ */ new Set();
      return values.filter((subject) => {
        const id = String(subject.subjectId || subject.id || subject.detailPath || "");
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    }
    async function h5Search(query, subjectType, perPage, fetcher, page) {
      const kw = String(query || "").trim();
      const pageNum = Math.max(1, Number(page) || 1);
      if (!kw) return { ok: true, items: [], hasMore: false };
      const root = await h5Request("/wefeed-h5api-bff/subject/search", {
        method: "POST",
        requireJwt: true,
        body: {
          keyword: kw,
          page: pageNum,
          perPage: perPage || 20,
          subjectType: subjectType || 0
        }
      }, fetcher);
      const d = dataOf(root);
      if (root && Number(root.code) === 0 && d && Array.isArray(d.items)) {
        const hasMore = d.pager && typeof d.pager.hasMore === "boolean" ? d.pager.hasMore : void 0;
        return { ok: true, items: d.items, hasMore };
      }
      const candidates = candidateSubjects(root);
      if (candidates.length) return { ok: true, items: candidates };
      if (pageNum > 1) return { ok: true, items: [], hasMore: false };
      const evRoot = await h5Request(
        `/wefeed-h5api-bff/subject/everyone-search?keyword=${encodeURIComponent(kw)}&page=1&perPage=24`,
        {},
        fetcher
      );
      const evData = dataOf(evRoot);
      if (evRoot && Number(evRoot.code) === 0 && evData) {
        const hot = Array.isArray(evData.hot) ? evData.hot : [];
        const ev = Array.isArray(evData.everyoneSearch) ? evData.everyoneSearch : [];
        const combined = hot.concat(ev).filter((item) => item && (item.subjectId || item.id));
        if (combined.length) return { ok: true, items: combined, hasMore: false };
      }
      return { ok: false, items: [], hasMore: false };
    }
    async function h5TabOperating(fetcher) {
      const st = getMbState(fetcher);
      const now = Date.now();
      if (st.boardCache && now - st.boardAt < H5_BOARD_TTL_MS) return st.boardCache;
      if (st.boardInFlight) return st.boardInFlight;
      const work = h5Request("/wefeed-h5api-bff/tab-operating?page=1&tabId=0", { timeoutMs: 8500 }, fetcher).then((root) => {
        st.boardInFlight = null;
        const d = dataOf(root);
        const list = d && Array.isArray(d.operatingList) ? d.operatingList : [];
        if (list.length) {
          st.boardCache = list;
          st.boardAt = Date.now();
        }
        return list;
      }).catch(() => {
        st.boardInFlight = null;
        return [];
      });
      st.boardInFlight = work;
      return work;
    }
    function allOperatingSubjects(operatingList) {
      const out = [];
      if (!Array.isArray(operatingList)) return out;
      for (let i = 0; i < operatingList.length; i++) {
        const subs = Array.isArray(operatingList[i] && operatingList[i].subjects) ? operatingList[i].subjects : [];
        for (let j = 0; j < subs.length; j++) {
          if (subs[j] && (subs[j].subjectId || subs[j].id)) out.push(subs[j]);
        }
      }
      return out;
    }
    function extractArabicBoardSubjects(operatingList, wantType) {
      if (!Array.isArray(operatingList) || !operatingList.length) return [];
      let arabicShelfCount = 0;
      let hasNonArabBanner = false;
      for (let i = 0; i < operatingList.length; i++) {
        const gTitle = String(operatingList[i] && operatingList[i].title || "").replace(/_/g, " ");
        if (ARABIC_SHELF_TITLE_RE.test(gTitle)) arabicShelfCount++;
        if (NON_ARAB_BOARD_BANNER_RE.test(gTitle)) hasNonArabBanner = true;
      }
      const isIraqiOrArabBoard = arabicShelfCount >= 1 && !hasNonArabBanner;
      const primary = [];
      const secondary = [];
      for (let g = 0; g < operatingList.length; g++) {
        const group = operatingList[g];
        const gTitle = String(group && group.title || "").replace(/_/g, " ");
        const items = Array.isArray(group && group.subjects) ? group.subjects : [];
        if (!items.length) continue;
        const isArabicGroup = ARABIC_SHELF_TITLE_RE.test(gTitle);
        if (!isArabicGroup && !isIraqiOrArabBoard) continue;
        for (let j = 0; j < items.length; j++) {
          const subj = items[j];
          if (!subj || typeFromSubject(subj) !== wantType) continue;
          if (NON_ARAB_DUB_RE.test(titleOf(subj))) continue;
          if (isArabicGroup) primary.push(subj);
          else secondary.push(subj);
        }
      }
      return primary.concat(secondary);
    }
    var ARAB_COUNTRY_BUCKETS = {
      all: ["Egypt", "Saudi Arabia", "Iraq", "Lebanon", "Syria", "Kuwait", "United Arab Emirates"],
      iraq_gulf: ["Iraq", "Saudi Arabia", "Kuwait", "United Arab Emirates"],
      egypt: ["Egypt"],
      levant: ["Lebanon", "Syria", "Jordan"],
      maghreb: ["Morocco", "Tunisia"]
    };
    function resolveArabCountryBucket(rawGenre) {
      const g = String(rawGenre || "").trim().toLowerCase();
      if (!g || g === "arabic" || g.indexOf("arabic (all)") === 0) return "all";
      if (g.indexOf("iraq") !== -1 || g.indexOf("gulf") !== -1 || g.indexOf("khaleej") !== -1) return "iraq_gulf";
      if (g.indexOf("egypt") !== -1) return "egypt";
      if (g.indexOf("levant") !== -1 || g.indexOf("syria") !== -1 || g.indexOf("leban") !== -1) return "levant";
      if (g.indexOf("maghreb") !== -1 || g.indexOf("morocc") !== -1 || g.indexOf("tunis") !== -1) return "maghreb";
      if (g.indexOf("global") !== -1 || g.indexOf("trending") !== -1) return "trending";
      return "all";
    }
    async function h5FilterCountry(channelId, country, page, sort, perPage, fetcher) {
      const st = getMbState(fetcher);
      const cacheKey = `${channelId}:${country}:${page}:${sort}:${perPage}`;
      const hit = st.filterCache[cacheKey];
      if (hit && Date.now() - hit.at < H5_BOARD_TTL_MS) return hit.items;
      const root = await h5Request("/wefeed-h5api-bff/subject/filter", {
        method: "POST",
        timeoutMs: 7500,
        body: {
          page,
          perPage,
          channelId,
          country,
          sort
        }
      }, fetcher);
      const d = dataOf(root);
      const items = d && Array.isArray(d.items) ? d.items : [];
      if (items.length) {
        if (Object.keys(st.filterCache).length >= 32) st.filterCache = {};
        st.filterCache[cacheKey] = { at: Date.now(), items };
      }
      return items;
    }
    async function fetchArabFilteredSubjects(wantType, bucketKey, pageNum, fetcher) {
      const countries = ARAB_COUNTRY_BUCKETS[bucketKey] || ARAB_COUNTRY_BUCKETS.all;
      const channelId = wantType === "series" ? 2 : 1;
      const perCountry = countries.length === 1 ? 28 : 12;
      const tasks = countries.map(
        (country) => h5FilterCountry(channelId, country, pageNum, "Latest", perCountry, fetcher)
      );
      if (countries.length <= 2 && pageNum === 1) {
        tasks.push(h5FilterCountry(channelId, countries[0], 1, "ForYou", 18, fetcher));
      }
      const lists = await Promise.all(tasks);
      const interleaved = [];
      let maxLen = 0;
      for (let i = 0; i < lists.length; i++) {
        if (lists[i].length > maxLen) maxLen = lists[i].length;
      }
      for (let idx = 0; idx < maxLen; idx++) {
        for (let c = 0; c < lists.length; c++) {
          const item = lists[c][idx];
          if (item && !NON_ARAB_DUB_RE.test(titleOf(item))) {
            interleaved.push(item);
          }
        }
      }
      return interleaved;
    }
    async function search(query, fetcher, subjectType, page) {
      const pageNum = Math.max(1, Number(page) || 1);
      const h5Res = await h5Search(query, subjectType || 0, 24, fetcher, pageNum);
      if (h5Res.ok) return h5Res.items;
      if (pageNum > 1) return [];
      await getGuestToken(fetcher);
      let subjects = candidateSubjects(await mobileRequest("/wefeed-mobile-bff/subject-api/search", {
        method: "POST",
        body: { page: pageNum, perPage: 20, keyword: String(query || "").trim(), subjectType: 0, resultMode: 1 }
      }, fetcher));
      if (subjects.length) return subjects;
      const root = await publicRequest("/wefeed-mobile-bff/subject-api/search/v2", {
        method: "POST",
        body: { page: pageNum, perPage: 20, keyword: String(query || "").trim() }
      }, fetcher);
      subjects = candidateSubjects(root);
      if (!subjects.length && root && root.data && root.data.results && Array.isArray(root.data.results.subjects)) {
        subjects = root.data.results.subjects;
      }
      if (subjects.length) return subjects;
      const fallback = await publicRequest("/wefeed-mobile-bff/subject-api/list", {
        method: "POST",
        body: { page: pageNum, perPage: 20, keyword: String(query || "").trim() }
      }, fetcher);
      subjects = candidateSubjects(fallback);
      if (subjects.length) return subjects;
      return homepageSubjects(fetcher);
    }
    async function getSubject(subjectId, fetcher) {
      const root = await mobileRequest(`/wefeed-mobile-bff/subject-api/get?subjectId=${encodeURIComponent(subjectId)}`, {}, fetcher) || await v4Request(`${V4_SUBJECT_DETAIL}?subjectId=${encodeURIComponent(subjectId)}&lang=ar`, {}, fetcher) || await publicRequest(`/subject-api/get?subjectId=${encodeURIComponent(subjectId)}`, {}, fetcher);
      const data = dataOf(root);
      return data && data.subject ? data.subject : data;
    }
    async function getWebSubject(slug, fetcher) {
      const response = await httpRequest(`${WEB}/ar/detail/${encodeURIComponent(slug)}`, {
        fetcher,
        headers: { Accept: "text/html,application/xhtml+xml", "Accept-Language": "ar-IQ,ar;q=0.9,en;q=0.7" },
        timeoutMs: 12e3
      });
      const subjects = parsePageSubjects(response.text);
      return subjects.find((item) => item.detailPath === slug) || subjects.find((item) => item.title) || null;
    }
    async function getH5DetailBundle(slug, fetcher) {
      if (!slug || !/^[A-Za-z0-9_-]+$/.test(slug)) return null;
      const root = await h5Request(`/wefeed-h5api-bff/detail?detailPath=${encodeURIComponent(slug)}`, {}, fetcher);
      const d = dataOf(root);
      if (!d || typeof d !== "object") return null;
      const subject = d.subject && typeof d.subject === "object" ? d.subject : d.subjectId || d.id ? d : null;
      if (!subject) return null;
      return { subject, resource: d.resource || null };
    }
    async function playWebSubject(slug, fetcher) {
      const response = await httpRequest(`${WEB}/ar/detail/${encodeURIComponent(slug)}`, {
        fetcher,
        headers: { Accept: "text/html,application/xhtml+xml", "Accept-Language": "ar-IQ,ar;q=0.9,en;q=0.7" },
        timeoutMs: 12e3
      });
      const text = response.text || "";
      const urls = [];
      const re = /https?:\/\/[^"'\\\s]+(?:\.m3u8|\.mp4|\.mpd)[^"'\\\s]*/gi;
      let match;
      while (match = re.exec(text)) urls.push(match[0].replace(/\\u002F/g, "/"));
      return [...new Set(urls)];
    }
    function normalizeCandidate(subject, type, meta) {
      if (!subject || isAdultSubject(subject)) return null;
      if (subject.hasResource === false) return null;
      const subjectType = typeFromSubject(subject);
      if (subjectType !== type) return null;
      const title = titleOf(subject);
      const dp = detailPathOf(subject);
      const relYear = extractYear(String(subject.releaseDate || "")) || extractYear(title);
      const opts = { mediaType: type === "series" ? "tv" : "movie", candidateYear: relYear };
      let score = scoreCandidate(title, meta, opts);
      const dpTitle = cleanDetailPathTitle(dp);
      if (dpTitle) {
        const dpScore = scoreCandidate(dpTitle, meta, opts);
        if (dpScore > score) score = dpScore;
      }
      if (score < 60) return null;
      if (/arab|عرب/i.test(title)) score += 15;
      else if (REGIONAL_DUB_RE.test(title)) score -= 18;
      const id = String(subject.subjectId || subject.id || dp || "");
      if (!id) return null;
      return { subject, score, id, title, detailPath: dp };
    }
    async function findSubject(tmdbId, type, fetcher) {
      const meta = await fetchCinemetaMetadata(tmdbId, type === "series" ? "tv" : "movie", fetcher);
      if (!meta) return null;
      const queries = [...new Set([meta.primaryTitle, ...meta.enTitles || [], ...meta.arTitles || []].filter(Boolean))];
      const wantSubjectType = type === "series" ? 2 : 1;
      let best = null;
      for (const query of queries.slice(0, 4)) {
        const subjects = await search(query, fetcher, wantSubjectType);
        for (const subject of subjects) {
          const candidate = normalizeCandidate(subject, type, meta);
          if (candidate && (!best || candidate.score > best.score)) best = __spreadProps(__spreadValues({}, candidate), { meta, type });
        }
        if (best && best.score >= 100) break;
      }
      if (!best || best.score < 85) {
        const hasArabicAlias = Array.isArray(meta.arTitles) && meta.arTitles.length > 0;
        const [boardGroups, arabPool] = await Promise.all([
          h5TabOperating(fetcher),
          hasArabicAlias ? fetchArabFilteredSubjects(type, "all", 1, fetcher) : Promise.resolve([])
        ]);
        const fallbackPool = allOperatingSubjects(boardGroups).concat(arabPool);
        for (let i = 0; i < fallbackPool.length; i++) {
          const candidate = normalizeCandidate(fallbackPool[i], type, meta);
          if (candidate && (!best || candidate.score > best.score)) best = __spreadProps(__spreadValues({}, candidate), { meta, type });
        }
      }
      return best;
    }
    function dubEntries(subject) {
      return Array.isArray(subject && subject.dubs) ? subject.dubs : [];
    }
    async function detailForSubject(subjectId, fetcher) {
      const detail = await getSubject(subjectId, fetcher);
      const subject = detail && detail.subject ? detail.subject : detail;
      if (!subject) return null;
      return subject;
    }
    function chooseArabicDub(subject) {
      const dubs = dubEntries(subject);
      return dubs.find((dub) => /arab|عرب|ara/i.test(`${dub.lanName || ""} ${dub.language || ""} ${dub.lan || ""}`)) || null;
    }
    async function resolveSubject(input, fetcher) {
      if (input.kind === "custom") {
        const rawSlug = input.subKind === "ep" ? input.slug.replace(/\.[^.]+$/, "") : input.slug;
        const slugInfo = parseMbCustomSlug(rawSlug);
        const expectedType = input.subKind === "series" || input.subKind === "ep" ? "series" : "movie";
        if (slugInfo.detailPath && slugInfo.subjectId) {
          const bundle = await getH5DetailBundle(slugInfo.detailPath, fetcher);
          return {
            subject: bundle && bundle.subject || { subjectId: slugInfo.subjectId, detailPath: slugInfo.detailPath, subjectType: expectedType === "series" ? 2 : 1, title: cleanDetailPathTitle(slugInfo.detailPath) || "MovieBox" },
            resource: bundle && bundle.resource,
            subjectId: slugInfo.subjectId,
            type: expectedType
          };
        }
        if (slugInfo.subjectId) {
          const direct = await detailForSubject(slugInfo.subjectId, fetcher);
          return {
            subject: direct || { subjectId: slugInfo.subjectId, subjectType: expectedType === "series" ? 2 : 1, title: "MovieBox" },
            subjectId: slugInfo.subjectId,
            type: expectedType
          };
        }
        const h5Bundle = slugInfo.detailPath ? await getH5DetailBundle(slugInfo.detailPath, fetcher) : null;
        let subject2 = h5Bundle && h5Bundle.subject || (slugInfo.detailPath ? await getWebSubject(slugInfo.detailPath, fetcher) : null);
        if (subject2 && (subject2.subjectId || subject2.id)) {
          const apiId = String(subject2.subjectId || subject2.id);
          return {
            subject: subject2,
            resource: h5Bundle && h5Bundle.resource,
            subjectId: apiId,
            type: expectedType
          };
        }
        subject2 = await detailForSubject(slugInfo.detailPath, fetcher);
        return {
          subject: subject2 || {
            subjectId: slugInfo.detailPath,
            subjectType: expectedType === "series" ? 2 : 1,
            title: "MovieBox"
          },
          subjectId: slugInfo.detailPath,
          type: expectedType
        };
      }
      const targetType = input.mediaType === "tv" ? "series" : "movie";
      const found = await findSubject(input.tmdbId, targetType, fetcher);
      if (!found) return null;
      let detail = null;
      let resource = null;
      if (found.detailPath) {
        const bundle = await getH5DetailBundle(found.detailPath, fetcher);
        if (bundle) {
          detail = bundle.subject;
          resource = bundle.resource;
        }
      }
      if (!detail) {
        detail = await detailForSubject(found.id, fetcher) || found.subject;
      }
      if (!detail) return null;
      const arDub = chooseArabicDub(detail);
      const id = arDub && String(arDub.subjectId || "") || found.id;
      let subject = detail;
      if (id !== found.id) {
        const dubDp = arDub && String(arDub.detailPath || "").trim();
        const dubBundle = dubDp ? await getH5DetailBundle(dubDp, fetcher) : null;
        if (dubBundle && dubBundle.subject) {
          subject = dubBundle.subject;
          resource = dubBundle.resource || resource;
        } else {
          subject = await detailForSubject(id, fetcher) || detail;
        }
      }
      return { subject, resource, subjectId: id, type: targetType, meta: found.meta };
    }
    function expandResourceSeasons(resource, subjectId, targetSeason) {
      const seasons = resource && Array.isArray(resource.seasons) ? resource.seasons : [];
      if (!seasons.length) return [];
      const episodes = [];
      for (let i = 0; i < seasons.length; i++) {
        const sObj = seasons[i];
        if (!sObj) continue;
        const seNum = Number(sObj.se || i + 1) || 1;
        if (targetSeason != null && seNum !== Number(targetSeason)) continue;
        let maxEp = Number(sObj.maxEp || 0);
        if (!maxEp && Array.isArray(sObj.resolutions)) {
          for (let r = 0; r < sObj.resolutions.length; r++) {
            const n = Number(sObj.resolutions[r] && sObj.resolutions[r].epNum);
            if (n > maxEp) maxEp = n;
          }
        }
        const cappedMax = Math.min(maxEp, 500);
        for (let ep = 1; ep <= cappedMax; ep++) {
          episodes.push({
            id: String(subjectId),
            season: seNum,
            episode: ep,
            title: `\u0627\u0644\u062D\u0644\u0642\u0629 ${ep}`
          });
        }
      }
      return episodes;
    }
    function episodesFromSeason(root, season) {
      const data = dataOf(root);
      const values = [];
      const walk = (value) => {
        var _a, _b, _c, _d;
        if (!value) return;
        if (Array.isArray(value)) return value.forEach(walk);
        if (typeof value === "object") {
          const ep = Number((_b = (_a = value.ep) != null ? _a : value.episode) != null ? _b : value.episodeNumber);
          const se = Number((_d = (_c = value.se) != null ? _c : value.season) != null ? _d : value.seasonNumber);
          const id = value.subjectId || value.id;
          if (id && ep > 0 && (!se || se === Number(season))) values.push({ id: String(id), episode: ep, season: se || Number(season), title: titleOf(value) });
          Object.keys(value).forEach((key) => {
            if (/episode|video|season|item/i.test(key)) walk(value[key]);
          });
        }
      };
      walk(data);
      const seen = /* @__PURE__ */ new Set();
      return values.filter((item) => !seen.has(item.id + ":" + item.episode) && seen.add(item.id + ":" + item.episode)).sort((a, b) => a.episode - b.episode);
    }
    async function seasonEpisodes(subjectId, season, fetcher, detailPath, preloadedResource) {
      if (preloadedResource) {
        const fromPreloaded = expandResourceSeasons(preloadedResource, subjectId, season);
        if (fromPreloaded.length) return fromPreloaded;
      }
      if (detailPath) {
        const bundle = await getH5DetailBundle(detailPath, fetcher);
        if (bundle && bundle.resource) {
          const fromH5 = expandResourceSeasons(bundle.resource, subjectId, season);
          if (fromH5.length) return fromH5;
        }
      }
      const root = await v4Request(`${V4_RESOURCES_SEASON}?subjectId=${encodeURIComponent(subjectId)}&detailPath=${encodeURIComponent(detailPath || "")}`, {}, fetcher);
      const data = dataOf(root);
      if (data && Array.isArray(data.seasons)) {
        const expanded = expandResourceSeasons(data, subjectId, season);
        if (expanded.length) return expanded;
      }
      return episodesFromSeason(root, season);
    }
    function streamType(stream) {
      const url = String(stream.url || "");
      const format = String(stream.format || "").toLowerCase();
      if (format === "hls" || /\.m3u8(?:$|[?#])/i.test(url)) return "hls";
      if (/\.mpd(?:$|[?#])/i.test(url)) return "dash";
      if (format === "mp4" || /\.(?:mp4|mkv)(?:$|[?#])/i.test(url)) return "mp4";
      return "";
    }
    function streamsFrom(root) {
      const data = dataOf(root);
      const candidates = [
        arrayAt(root, "streams"),
        arrayAt(data, "streams"),
        arrayAt(data, "streamList"),
        arrayAt(data, "playList"),
        arrayAt(data, "list"),
        arrayAt(data, "items"),
        arrayAt(root, "data", "streams"),
        arrayAt(root, "data", "data", "streams")
      ];
      const collect = (value) => {
        if (Array.isArray(value)) return value;
        if (value && typeof value === "object") return Object.values(value);
        return [];
      };
      for (const key of ["streamList", "playList", "list", "items", "resources"]) {
        candidates.push(collect(data && data[key]));
      }
      const legacy = candidates.find((items) => items.length);
      if (legacy) return legacy.map((stream) => {
        const nested = stream && typeof stream.playUrl === "object" ? stream.playUrl : {};
        const cookie = stream.signCookie || stream.cookie || nested.signCookie || nested.cookie || "";
        let url = stream.url || nested.url || stream.playUrl || stream.streamUrl || stream.videoUrl || stream.m3u8 || stream.mpd;
        if (typeof url === "object") url = url.url || url.playUrl;
        if (cookie && /urlprefix=/i.test(cookie)) {
          const encoded = String(cookie).split(/urlprefix=/i)[1].split(";")[0];
          try {
            const prefix = decodeBase64Utf8(encoded);
            if (prefix && /^https?:/i.test(prefix)) url = prefix.endsWith("/") ? `${prefix}index.mpd` : prefix;
          } catch (_) {
          }
        }
        return Object.assign({}, stream, { url, signCookie: cookie });
      });
      const subject = dataOf(root);
      const playUrl = subject && subject.playUrl;
      if (playUrl && playUrl.playUrl) return [{ url: playUrl.playUrl, format: playUrl.urlType || "" }];
      const media = subject && subject.media;
      const videos = media && (Array.isArray(media.video) ? media.video : media.videoAddress ? [media.videoAddress] : []) || [];
      return videos.filter((video) => video && video.url).map((video) => ({
        url: video.url,
        quality: video.definition || video.height,
        format: ""
      }));
    }
    function streamUrl(stream) {
      return absoluteUrl(stream.url || stream.playUrl || stream.streamUrl || stream.videoUrl || stream.mpd || stream.m3u8);
    }
    function subtitlesFrom(root) {
      const d = dataOf(root);
      const captions = arrayAt(d, "extCaptions").concat(arrayAt(root, "extCaptions")).concat(arrayAt(d, "captions")).concat(arrayAt(root, "captions"));
      const all = [];
      const seen = /* @__PURE__ */ new Set();
      for (const caption of captions) {
        const url = absoluteUrl(caption && caption.url);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        const language = String(caption.lan || caption.language || caption.lanName || "").toLowerCase();
        const code = /^(?:ar|ara|arab)|عرب/.test(language) ? "ar" : /^(?:en|eng|english)/.test(language) ? "en" : language || "und";
        all.push({ url, language: code });
      }
      const preferred = all.filter((c) => c.language === "ar" || c.language === "en");
      const chosen = preferred.length ? preferred : all;
      chosen.sort((a, b) => a.language === "ar" ? -1 : b.language === "ar" ? 1 : 0);
      return chosen;
    }
    async function fetchH5Captions(subjectId, detailPath, streamId, playReferer, fetcher) {
      if (!subjectId || !streamId) return [];
      const dpPart = detailPath ? `&detailPath=${encodeURIComponent(detailPath)}` : "";
      const capRoot = await h5Request(
        `/wefeed-h5api-bff/subject/caption?format=MP4&id=${encodeURIComponent(streamId)}&subjectId=${encodeURIComponent(subjectId)}${dpPart}`,
        { referer: playReferer, timeoutMs: 5e3 },
        fetcher
      );
      return subtitlesFrom(capRoot);
    }
    async function h5Play(subjectId, detailPath, isSeries, season, episode, fetcher) {
      if (!subjectId) return null;
      const se = isSeries ? Number(season) || 1 : 0;
      const ep = isSeries ? Number(episode) || 1 : 0;
      const dp = String(detailPath || "").trim();
      const dpQuery = dp ? `&detailPath=${encodeURIComponent(dp)}` : "";
      const spaReferer = dp ? `${WEB}/spa/videoPlayPage/movies/${dp}?id=${encodeURIComponent(subjectId)}&type=/movie/detail` : `${WEB}/`;
      const detailPageReferer = dp ? `${WEB}/detail/${dp}` : "";
      const playPath = `/wefeed-h5api-bff/subject/play?subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}${dpQuery}`;
      let playReferer = spaReferer;
      let root = await h5Request(
        playPath,
        { referer: playReferer, headers: { "x-source": "" } },
        fetcher
      );
      let rawStreams = streamsFrom(root).filter((s) => s && s.url && !s.vipLocked);
      if (!rawStreams.length && detailPageReferer && detailPageReferer !== spaReferer) {
        playReferer = detailPageReferer;
        root = await h5Request(
          playPath,
          { referer: playReferer, headers: { "x-source": "" } },
          fetcher
        );
        rawStreams = streamsFrom(root).filter((s) => s && s.url && !s.vipLocked);
      }
      if (!rawStreams.length) {
        if (root && Number(root.code) === 0) {
          return { streams: [], subtitles: subtitlesFrom(root), playReferer, authoritative: true };
        }
        return null;
      }
      let subtitles = subtitlesFrom(root);
      if (!subtitles.length) {
        const bestCapStream = rawStreams.filter((s) => s && s.id).sort((a, b) => (parseInt(String(b.resolutions || b.quality || "0"), 10) || 0) - (parseInt(String(a.resolutions || a.quality || "0"), 10) || 0))[0];
        if (bestCapStream) {
          subtitles = await fetchH5Captions(subjectId, dp, bestCapStream.id, playReferer, fetcher);
        }
      }
      return { streams: rawStreams, subtitles, playReferer, authoritative: true };
    }
    async function play(subjectId, season, episode, detailPath, token, fetcher) {
      const se = Number(season) || 1;
      const ep = Number(episode) || 1;
      const source = V4_DEFAULT_SOURCE;
      const query = `?subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}`;
      const mobileQuery = `?subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}&isVip=true&vipLevel=1`;
      const streamRoot = await directPythonParityPlay(subjectId, se, ep, fetcher) || await mobileRequest(`/wefeed-mobile-bff/subject-api/play-info/v2${mobileQuery}`, {
        headers: __spreadValues({
          Referer: `${WEB}/ar/`,
          Origin: WEB
        }, token ? { Authorization: `Bearer ${token}` } : {})
      }, fetcher) || await v4Request(`${V4_STREAMS}${query}`, {
        headers: __spreadValues({
          Referer: `${WEB}/ar/detail/${detailPath}?id=${subjectId}&lang=ar`,
          Origin: WEB,
          "x-request-lang": "ar",
          "x-vip-restrict": "0",
          "x-no-high-risk-restrict": "0",
          "x-source": ""
        }, token ? { Authorization: `Bearer ${token}` } : {})
      }, fetcher);
      if (streamRoot) return streamRoot;
      const downloadRoot = await v4Request(`${V4_DOWNLOAD_LIST}?subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}&source=${encodeURIComponent(source)}&page=1&perPage=10`, {}, fetcher);
      return downloadRoot || await v4Request(`/subject/play?subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}&detailPath=${encodeURIComponent(source)}`, {}, fetcher);
    }
    async function getStreams(id, mediaType, season, episode, fetcher) {
      try {
        if (!fetcher && typeof fetch === "function") fetcher = fetch;
        const input = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (input.kind === "ignore") return [];
        const resolved = await resolveSubject(input, fetcher);
        if (!resolved) return [];
        let subjectId = resolved.subjectId;
        let detailPath = detailPathOf(resolved.subject);
        const isSeries = resolved.type === "series";
        const h5Result = await h5Play(subjectId, detailPath, isSeries, input.season, input.episode, fetcher);
        let streams = h5Result ? h5Result.streams : [];
        let subtitles = h5Result ? h5Result.subtitles : [];
        let activeReferer = h5Result ? h5Result.playReferer : `${WEB}/ar/`;
        if (!streams.length && !(h5Result && h5Result.authoritative)) {
          if (isSeries && !resolved.resource) {
            const episodes = await seasonEpisodes(subjectId, input.season, fetcher, detailPath);
            const chosen = episodes.find((item) => item.episode === input.episode);
            if (chosen && chosen.id && chosen.id !== subjectId) {
              subjectId = chosen.id;
              const episodeDetail = await detailForSubject(subjectId, fetcher);
              detailPath = detailPathOf(episodeDetail) || detailPath;
            }
          }
          const token = await getGuestToken(fetcher);
          const root = await play(subjectId, input.season, input.episode, detailPath, token, fetcher);
          streams = streamsFrom(root);
          if (!streams.length && input.kind === "custom" && detailPath) {
            streams = (await playWebSubject(detailPath, fetcher)).map((url) => ({ url, format: /\.m3u8/i.test(url) ? "HLS" : "MP4", resolutions: "" }));
          }
          subtitles = subtitlesFrom(root);
        }
        const baseLabel = resolved.meta && resolved.meta.primaryTitle || titleOf(resolved.subject) || "MovieBox";
        const label = isSeries ? `${baseLabel} S${input.season}E${input.episode}` : baseLabel;
        const output = streams.map((stream) => {
          const url = streamUrl(stream);
          const kind = streamType(stream);
          if (!url || !kind) return null;
          const headers = {};
          if (stream.signCookie) {
            headers[stream.signHeaderKey || "Edge-Cache-Cookie"] = stream.signCookie;
            headers["X-MB-Token"] = stream.signCookie;
          }
          const built = buildStream({
            url,
            providerId: SITE_ID,
            providerLabel: "MovieBox Arabic",
            itemTitle: label,
            quality: stream.resolutions || stream.quality,
            language: /arab|عرب/i.test(String(stream.lanName || stream.language || "")) ? "Arabic" : String(stream.lanName || "Arabic Sub"),
            referer: activeReferer
          });
          if (!built) return null;
          built.headers = Object.assign({}, built.headers, headers);
          const rawSize = Number(stream.size);
          if (Number.isFinite(rawSize) && rawSize > 0) {
            built.videoSize = Math.round(rawSize);
            const humanSize = formatBytes(built.videoSize);
            if (humanSize) {
              built.size = humanSize;
              if (built.description) {
                built.description = built.description.replace(/(Direct MP4|HLS Stream)/, "$1 \u2022 " + humanSize);
              }
            }
          }
          if (subtitles.length) built.subtitles = subtitles;
          if (/arab|عرب/i.test(String(stream.lanName || stream.language || ""))) built.preferred = true;
          return built;
        });
        return finalizeStreams(output.filter(Boolean));
      } catch (error) {
        if (typeof process !== "undefined" && process && process.env && process.env.MOVIEBOX_DEBUG) {
          console.error("[moviebox]", error);
        }
        return [];
      }
    }
    async function getCatalog(type, extra, fetcher) {
      const wantType = type === "series" || type === "tv" ? "series" : "movie";
      const wantSubjectType = wantType === "series" ? 2 : 1;
      const query = String(extra && extra.search || "").trim();
      const skip = Math.max(0, Number(extra && extra.skip) || 0);
      const genreRaw = String(extra && (extra.genre || extra.category) || "").trim();
      const bucketKey = resolveArabCountryBucket(genreRaw);
      const cacheKey = `${SITE_ID}:${wantType}:${query ? "q:" + query : bucketKey}`;
      function subjectsToMetas(subjects, usedCuratedArabOrder) {
        const seen = /* @__PURE__ */ new Set();
        const filtered = [];
        for (let i = 0; i < subjects.length; i++) {
          const s = subjects[i];
          if (!s || isAdultSubject(s)) continue;
          if (typeFromSubject(s) !== wantType) continue;
          const key = String(s.subjectId || s.id || s.detailPath || "");
          if (!key || seen.has(key)) continue;
          seen.add(key);
          filtered.push(s);
        }
        filtered.sort((a, b) => {
          const ta = titleOf(a);
          const tb = titleOf(b);
          if (!usedCuratedArabOrder) {
            const arDiff = (/[\u0600-\u06ff]/.test(tb) ? 1 : 0) - (/[\u0600-\u06ff]/.test(ta) ? 1 : 0);
            if (arDiff !== 0) return arDiff;
          }
          const dubDiff = (REGIONAL_DUB_RE.test(ta) ? 1 : 0) - (REGIONAL_DUB_RE.test(tb) ? 1 : 0);
          if (dubDiff !== 0) return dubDiff;
          if (!query) {
            const wideDiff = (isLandscapeCover(a) ? 1 : 0) - (isLandscapeCover(b) ? 1 : 0);
            if (wideDiff !== 0) return wideDiff;
          }
          return 0;
        });
        return filtered.map((subject) => {
          const slug = encodeMbCustomSlug(subject);
          if (!slug) return null;
          try {
            const poster = posterOf(subject);
            const relYear = String(subject.releaseDate || "").slice(0, 4);
            const desc = String(subject.description || "").trim() || (relYear ? relYear : void 0);
            return applyPosterShape({
              id: toCustomId(SITE_ID, wantType, slug),
              type: wantType,
              name: titleOf(subject),
              poster: poster || void 0,
              description: desc
            }, isLandscapeCover(subject) ? "landscape" : "poster");
          } catch (_) {
            return null;
          }
        }).filter(Boolean);
      }
      let arabFallbackToTrending = false;
      return paginateCatalog({
        fetcher,
        cacheKey,
        skip,
        limit: 24,
        firstPage: query ? 1 : bucketKey === "trending" ? 0 : 1,
        estimatedPageSize: query ? 24 : 48,
        maxPagesPerCall: 4,
        fetchPage: async (pageNum) => {
          if (query) {
            const h5Res = await h5Search(query, wantSubjectType, 24, fetcher, pageNum);
            if (h5Res.ok) {
              return {
                items: subjectsToMetas(h5Res.items, false),
                hasMore: h5Res.hasMore === false ? false : h5Res.items.length > 0 ? void 0 : false
              };
            }
            if (pageNum > 1) return { items: [], hasMore: false };
            const fallbackSubjects = await search(query, fetcher, wantSubjectType, 1);
            return { items: subjectsToMetas(fallbackSubjects, false), hasMore: false };
          }
          if (bucketKey === "trending") {
            const [trendRoot2, homeRoot2] = await Promise.all([
              h5Request(`/wefeed-h5api-bff/subject/trending?page=${pageNum}&perPage=48`, {}, fetcher),
              pageNum === 0 ? h5Request("/wefeed-h5api-bff/home?host=h5.aoneroom.com", {}, fetcher) : Promise.resolve(null)
            ]);
            const trendList2 = dataOf(trendRoot2) && dataOf(trendRoot2).subjectList || candidateSubjects(trendRoot2);
            const homeList2 = homeRoot2 ? candidateSubjects(homeRoot2) : [];
            let subjects2 = trendList2.concat(homeList2);
            let hasMore = trendList2.length > 0 ? void 0 : false;
            if (pageNum === 0 && !subjects2.length) {
              const root = await publicRequest("/wefeed-mobile-bff/tab/ranking-list?tabId=0&categoryType=4516404531735022304&page=1&perPage=24", {}, fetcher);
              subjects2 = candidateSubjects(root);
              if (!subjects2.length) subjects2 = await homepageSubjects(fetcher);
              hasMore = false;
            }
            return { items: subjectsToMetas(subjects2, false), hasMore };
          }
          if (arabFallbackToTrending) {
            const trendPage = Math.max(0, pageNum - 1);
            const trendRoot2 = await h5Request(`/wefeed-h5api-bff/subject/trending?page=${trendPage}&perPage=48`, {}, fetcher);
            const trendList2 = dataOf(trendRoot2) && dataOf(trendRoot2).subjectList || candidateSubjects(trendRoot2);
            return {
              items: subjectsToMetas(trendList2, false),
              hasMore: trendList2.length > 0 ? void 0 : false
            };
          }
          const [boardGroups, arabFiltered] = await Promise.all([
            bucketKey === "all" && pageNum === 1 ? h5TabOperating(fetcher) : Promise.resolve([]),
            fetchArabFilteredSubjects(wantType, bucketKey, pageNum, fetcher)
          ]);
          const boardSubjects = bucketKey === "all" && pageNum === 1 ? extractArabicBoardSubjects(boardGroups, wantType) : [];
          let subjects = boardSubjects.concat(arabFiltered);
          if (subjects.length) {
            return { items: subjectsToMetas(subjects, true) };
          }
          if (pageNum > 1) {
            return { items: [], hasMore: false };
          }
          arabFallbackToTrending = true;
          const [trendRoot, homeRoot] = await Promise.all([
            h5Request("/wefeed-h5api-bff/subject/trending?page=0&perPage=48", {}, fetcher),
            h5Request("/wefeed-h5api-bff/home?host=h5.aoneroom.com", {}, fetcher)
          ]);
          const trendList = dataOf(trendRoot) && dataOf(trendRoot).subjectList || candidateSubjects(trendRoot);
          const homeList = homeRoot ? candidateSubjects(homeRoot) : [];
          subjects = trendList.concat(homeList);
          if (!subjects.length) {
            const root = await publicRequest("/wefeed-mobile-bff/tab/ranking-list?tabId=0&categoryType=4516404531735022304&page=1&perPage=24", {}, fetcher);
            subjects = candidateSubjects(root);
          }
          if (!subjects.length) {
            subjects = await homepageSubjects(fetcher);
          }
          return {
            items: subjectsToMetas(subjects, false),
            hasMore: trendList.length > 0 ? void 0 : false
          };
        }
      });
    }
    async function getMeta(type, customId, fetcher) {
      try {
        const parsed = fromCustomId(customId, SITE_ID);
        const wantType = type === "series" || type === "tv" || parsed.kind === "series" ? "series" : "movie";
        const slugInfo = parseMbCustomSlug(parsed.slug);
        let subject = null;
        let resource = null;
        if (slugInfo.detailPath) {
          const bundle = await getH5DetailBundle(slugInfo.detailPath, fetcher);
          if (bundle) {
            subject = bundle.subject;
            resource = bundle.resource;
          }
        }
        if (!subject && slugInfo.subjectId) {
          subject = await detailForSubject(slugInfo.subjectId, fetcher);
        }
        if (!subject && slugInfo.detailPath) {
          subject = await getWebSubject(slugInfo.detailPath, fetcher);
        }
        if (!subject || isAdultSubject(subject)) return null;
        const subjectId = String(subject.subjectId || subject.id || slugInfo.subjectId || slugInfo.detailPath);
        const detailPath = detailPathOf(subject) || slugInfo.detailPath;
        const poster = posterOf(subject);
        const relYear = String(subject.releaseDate || "").slice(0, 4);
        const meta = {
          id: customId,
          type: wantType,
          name: titleOf(subject) || cleanDetailPathTitle(detailPath) || subjectId,
          poster: poster || void 0,
          background: poster || void 0,
          description: String(subject.description || subject.overview || "").trim() || void 0,
          releaseInfo: /^\d{4}$/.test(relYear) ? relYear : void 0
        };
        if (wantType === "series") {
          const allEps = resource ? expandResourceSeasons(resource, subjectId, null) : await seasonEpisodes(subjectId, null, fetcher, detailPath, null);
          meta.videos = allEps.map((item) => ({
            id: `${customId}:${item.season}:${item.episode}`,
            title: item.title || `\u0627\u0644\u062D\u0644\u0642\u0629 ${item.episode}`,
            season: item.season,
            episode: item.episode,
            thumbnail: poster || void 0
          }));
        } else {
          meta.behaviorHints = { defaultVideoId: customId };
        }
        return meta;
      } catch (_) {
        return null;
      }
    }
    async function getSubtitles(id, mediaType, season, episode, fetcher) {
      try {
        if (!fetcher && typeof fetch === "function") fetcher = fetch;
        const input = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (input.kind === "ignore") return [];
        const resolved = await resolveSubject(input, fetcher);
        if (!resolved) return [];
        const subjectId = resolved.subjectId;
        const detailPath = detailPathOf(resolved.subject);
        const isSeries = resolved.type === "series";
        const h5Result = await h5Play(subjectId, detailPath, isSeries, input.season, input.episode, fetcher);
        let subtitles = h5Result && Array.isArray(h5Result.subtitles) ? h5Result.subtitles : [];
        if (!subtitles.length && !(h5Result && h5Result.authoritative)) {
          const token = await getGuestToken(fetcher);
          const root = await play(subjectId, input.season, input.episode, detailPath, token, fetcher);
          subtitles = subtitlesFrom(root);
        }
        return subtitles.map((sub, idx) => {
          const code = sub.language === "ar" ? "ara" : sub.language === "en" ? "eng" : sub.language || "und";
          return {
            id: `ako-mb-${code}-${idx + 1}`,
            url: sub.url,
            lang: code,
            language: sub.language || code,
            name: code === "ara" ? "Arabic (AKO Arabic)" : code === "eng" ? "English (AKO Arabic)" : `Subtitle ${idx + 1}`
          };
        });
      } catch (_) {
        return [];
      }
    }
    module2.exports = { SITE_ID, BASES, getStreams, getSubtitles, getCatalog, getMeta };
  }
});

// src/shared/scraper-settings.js
var require_scraper_settings = __commonJS({
  "src/shared/scraper-settings.js"(exports2, module2) {
    function createScraperSettingsHandler2(opts) {
      const cfg = opts || {};
      const label = cfg.name || "AKO Arabic Provider";
      const defaultDomain = cfg.defaultDomain || "";
      const hasMp4 = cfg.hasMp4 !== false;
      const isLive = Boolean(cfg.isLive);
      const infoNote = cfg.info || "Customize stream ordering, mobile data resolution cap, and custom mirror domain for " + label + ".";
      return function onSettings() {
        const fields = [
          {
            type: "header",
            label: label + " \u2014 Playback & Network"
          },
          {
            type: "info",
            label: infoNote
          }
        ];
        if (!isLive) {
          fields.push({
            type: "select",
            key: "audioPref",
            label: "Arabic Audio / Subtitle Priority",
            description: "Prioritize Arabic-dubbed (\u0645\u062F\u0628\u0644\u062C) or Arabic-subtitled (\u0645\u062A\u0631\u062C\u0645) streams when both are available.",
            defaultValue: "all",
            options: [
              { label: "All (Subtitled + Dubbed)", value: "all" },
              { label: "Prefer Arabic Dubbed (\u0645\u062F\u0628\u0644\u062C)", value: "dubbed" },
              { label: "Prefer Arabic Subtitled (\u0645\u062A\u0631\u062C\u0645)", value: "subbed" }
            ]
          });
        }
        fields.push({
          type: "select",
          key: "maxQuality",
          label: "Maximum Video Resolution",
          description: "Cap stream resolution to save mobile data (automatically falls back if no lower stream exists).",
          defaultValue: "auto",
          options: [
            { label: "Auto / Best Available (up to 1080p+)", value: "auto" },
            { label: "1080p Full HD", value: "1080" },
            { label: "720p HD (Data Saver)", value: "720" },
            { label: "480p SD (Low Bandwidth)", value: "480" }
          ]
        });
        if (hasMp4 && !isLive) {
          fields.push({
            type: "toggle",
            key: "preferMp4",
            label: "Prefer Direct MP4 (Offline Downloads & Watch Party)",
            description: "Rank progressive MP4 links ahead of HLS (.m3u8) playlists whenever both exist.",
            defaultValue: true
          });
        }
        if (defaultDomain) {
          fields.push({
            type: "text",
            key: "customDomain",
            label: "Custom Mirror Domain (ISP Unblock)",
            placeholder: defaultDomain,
            description: "Optional HTTPS domain override if your local ISP blocks the default " + label + " mirror."
          });
        }
        return Promise.resolve(fields);
      };
    }
    module2.exports = {
      createScraperSettingsHandler: createScraperSettingsHandler2
    };
  }
});

// src/providers/moviebox-entry.js
var site = require_moviebox();
var { createScraperSettingsHandler } = require_scraper_settings();
module.exports.getStreams = function(id, type, season, episode, fetcher) {
  return site.getStreams(id, type, season, episode, fetcher || (typeof fetch === "function" ? fetch : null));
};
module.exports.onSettings = createScraperSettingsHandler({
  name: "MovieBox Arabic",
  hasMp4: true,
  info: "Configure Arabic audio/subtitle ranking and mobile data resolution limits for MovieBox Arabic."
});
