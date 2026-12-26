globalThis.AKO_API_BASE = "https://akotv.sweenyxq.me";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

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

// src/shared/unpack.js
var require_unpack = __commonJS({
  "src/shared/unpack.js"(exports2, module2) {
    var { absoluteUrl } = require_http();
    var { isDirectMp4, isHlsM3u8, normalizeQuality } = require_streams();
    var BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    function toBaseRadix(num, radix) {
      if (radix < 2 || radix > 62) return String(num);
      if (num === 0) return "0";
      let n = num;
      let out = "";
      while (n > 0) {
        out = BASE62[n % radix] + out;
        n = Math.floor(n / radix);
      }
      return out;
    }
    function unescapeJsString(raw) {
      return String(raw || "").replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|[\s\S])/g, function(_, c) {
        if (c.charAt(0) === "x" || c.charAt(0) === "u") {
          return String.fromCharCode(parseInt(c.slice(1), 16));
        }
        if (c === "n") return "\n";
        if (c === "r") return "\r";
        if (c === "t") return "	";
        return c;
      });
    }
    function unpackPacker(html) {
      const input = String(html == null ? "" : html);
      const rx = /\}\(\s*'((?:\\.|[^'\\])*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:\\.|[^'\\])*)'\.split\('\|'\)/g;
      let result = input;
      let m;
      while (m = rx.exec(input)) {
        const radix = Number(m[2]);
        const count = Number(m[3]);
        if (radix < 2 || radix > 62 || count > 15e3) continue;
        const words = unescapeJsString(m[4]).split("|");
        const dict = {};
        for (let i = 0; i < count; i++) {
          if (words[i]) {
            dict[toBaseRadix(i, radix)] = words[i];
          }
        }
        const payload = unescapeJsString(m[1]).replace(/\b[0-9a-zA-Z]+\b/g, function(tok) {
          return Object.prototype.hasOwnProperty.call(dict, tok) ? dict[tok] : tok;
        });
        result += "\n" + payload.replace(/\\\//g, "/");
      }
      return result;
    }
    function extractMediaUrlsFromEmbed(html, baseUrl) {
      const combined = unpackPacker(html).replace(/\\\//g, "/");
      const seen = {};
      const out = [];
      function pushCandidate(rawUrl, explicitLabel) {
        const cleaned = String(rawUrl || "").replace(/&amp;/gi, "&");
        const abs = absoluteUrl(cleaned, baseUrl);
        if (!abs || seen[abs]) return;
        const mp4 = isDirectMp4(abs);
        const hls = !mp4 && isHlsM3u8(abs);
        if (!mp4 && !hls) return;
        seen[abs] = true;
        out.push({
          url: abs,
          quality: normalizeQuality(explicitLabel || "", abs),
          type: mp4 ? "mp4" : "hls"
        });
      }
      const objRx = /\{[^{}]{0,450}\}/g;
      let om;
      while (om = objRx.exec(combined)) {
        const block = om[0];
        const fileMatch = block.match(/(?:file|src)\s*:\s*["'](https?:\/\/[^"'\s<>\\]+)["']/i);
        if (!fileMatch) continue;
        const labelMatch = block.match(/(?:label|quality|res|size)\s*:\s*["']?([^"',}\s]+)["']?/i);
        pushCandidate(fileMatch[1], labelMatch ? labelMatch[1] : "");
      }
      const rx = /https?:\/\/[^\s"'<>\\]+?\.(?:mp4|m3u8)(?:\?[^\s"'<>\\]*)?/gi;
      let m;
      while (m = rx.exec(combined)) {
        pushCandidate(m[0], "");
      }
      return out;
    }
    function decodeBokraCipher(d, token) {
      const b64Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      const clean = String(d == null ? "" : d).trim().replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
      const tok = String(token == null ? "" : token);
      if (!clean || !tok) return "";
      const cipherBytes = [];
      let buf = 0;
      let bits = 0;
      for (let i = 0; i < clean.length; i++) {
        const ch = clean.charAt(i);
        if (ch === "=") break;
        const val = b64Alphabet.indexOf(ch);
        if (val === -1) continue;
        buf = buf << 6 | val;
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          cipherBytes.push(buf >> bits & 255);
        }
      }
      let h = 2166136261;
      for (let k = 0; k < tok.length; k++) {
        h = Math.imul(h ^ tok.charCodeAt(k), 16777619) >>> 0;
      }
      let pct = "";
      const plainBytes = [];
      for (let m = 0; m < cipherBytes.length; m++) {
        h ^= h << 13;
        h >>>= 0;
        h ^= h >>> 17;
        h ^= h << 5;
        h >>>= 0;
        const byteVal = cipherBytes[m] ^ h & 255;
        plainBytes.push(byteVal);
        const hex = byteVal.toString(16);
        pct += "%" + (hex.length < 2 ? "0" + hex : hex);
      }
      try {
        return decodeURIComponent(pct);
      } catch (_) {
        let raw = "";
        for (let p = 0; p < plainBytes.length; p++) raw += String.fromCharCode(plainBytes[p]);
        return raw;
      }
    }
    module2.exports = {
      toBaseRadix,
      unpackPacker,
      extractMediaUrlsFromEmbed,
      decodeBokraCipher
    };
  }
});

// src/shared/embeds.js
var require_embeds = __commonJS({
  "src/shared/embeds.js"(exports2, module2) {
    var { absoluteUrl, originOf, httpRequest } = require_http();
    var { extractMediaUrlsFromEmbed } = require_unpack();
    var { isIpLockedStreamUrl, buildStream, finalizeStreams } = require_streams();
    function decodeQueryComponent(raw) {
      try {
        return decodeURIComponent(String(raw || "").replace(/\+/g, "%20"));
      } catch (_) {
        return String(raw || "");
      }
    }
    function unwrapEmbedUrl(rawUrl, baseUrl, depth) {
      const step = Number(depth || 0);
      if (step > 3) return "";
      const cleaned = String(rawUrl == null ? "" : rawUrl).replace(/&amp;/gi, "&").trim();
      if (!cleaned) return "";
      if (/iimag\.[a-z]+\/embed\d*\/?/i.test(cleaned)) {
        const qMatch = cleaned.match(/[?&](?:id|url)=([^&#]+)/i);
        if (qMatch && qMatch[1]) {
          return unwrapEmbedUrl(decodeQueryComponent(qMatch[1]), baseUrl, step + 1);
        }
      }
      if (/\/getplayer\?/i.test(cleaned)) {
        const gpMatch = cleaned.match(/\/getplayer\?(?:[a-z0-9_]*=)?(https?(?:%3A|:)[^&#\s"']+)/i);
        if (gpMatch && gpMatch[1]) {
          return unwrapEmbedUrl(decodeQueryComponent(gpMatch[1]), baseUrl, step + 1);
        }
      }
      const abs = absoluteUrl(cleaned, baseUrl);
      if (!abs) return "";
      if (/(?:vidoba|mp4plus|vidspeeds?|okstream|vidtube|anafast|cdnplus|vdesk|1vid|uqload|arabhd|arabveturk|youdboox|extreamnow|lolololo|liiivideo)\.[a-z]+\/([a-z0-9]{8,24})\.html$/i.test(abs) && abs.indexOf("/embed-") === -1) {
        return abs.replace(/\/([a-z0-9]{8,24})\.html$/i, "/embed-$1.html");
      }
      return abs;
    }
    function isSupportedSharedEmbed(url) {
      const s = String(url || "");
      if (!s) return false;
      if (/(?:youtube\.com|youtu\.be|vk\.com|hlswish|vidhide|filemoon|mixdrop|dood|1fichier|usersdrive|ok\.ru|facebook\.com)/i.test(s)) {
        return false;
      }
      return /^https?:\/\/(?:[a-z0-9-]+\.)?(?:uqload\.[a-z]+|mp4plus\.[a-z]+|vdesk\.[a-z]+|youdboox\.[a-z]+|savefiles\.[a-z]+|liiivideo\.[a-z]+|forafile\.[a-z]+|1vid\.[a-z]+|vidspeeds?\.[a-z]+|arabhd\.[a-z]+|arabveturk\.[a-z]+|extreamnow\.[a-z]+|lulustream\.[a-z]+|luluvdo\.[a-z]+|lplaygo\.[a-z]+|cdnplus\.[a-z]+|anafast\.[a-z]+|iplayerhls\.[a-z]+|streamhg\.[a-z]+|hgcloud\.[a-z]+|vibuxer\.[a-z]+|vidoba\.[a-z]+|okstream\.[a-z]+|vidtube\.[a-z]+|okhd\.site|updown\.[a-z]+|lolololo\.[a-z]+|streamruby\.[a-z]+)\//i.test(s);
    }
    function sharedEmbedPriority(url) {
      const s = String(url || "").toLowerCase();
      if (s.indexOf("uqload.") !== -1) return 12;
      if (s.indexOf("mp4plus.") !== -1 || s.indexOf("vdesk.") !== -1 || s.indexOf("youdboox.") !== -1 || s.indexOf("savefiles.") !== -1) {
        return 11;
      }
      if (s.indexOf("liiivideo.") !== -1 || s.indexOf("forafile.") !== -1) return 10;
      if (s.indexOf("1vid.") !== -1 || s.indexOf("vidspeed") !== -1 || s.indexOf("arabhd.") !== -1 || s.indexOf("arabveturk.") !== -1 || s.indexOf("extreamnow.") !== -1 || s.indexOf("lulustream.") !== -1 || s.indexOf("luluvdo.") !== -1 || s.indexOf("lplaygo.") !== -1 || s.indexOf("cdnplus.") !== -1 || s.indexOf("anafast.") !== -1) {
        return 9;
      }
      if (s.indexOf("iplayerhls.") !== -1 || s.indexOf("streamhg.") !== -1 || s.indexOf("hgcloud.") !== -1 || s.indexOf("vibuxer.") !== -1 || s.indexOf("vidoba.") !== -1 || s.indexOf("okstream.") !== -1 || s.indexOf("vidtube.") !== -1 || s.indexOf("okhd.site") !== -1 || s.indexOf("updown.") !== -1) {
        return 7;
      }
      if (s.indexOf("lolololo.") !== -1 || s.indexOf("streamruby.") !== -1) {
        return 5;
      }
      return 0;
    }
    function resolveSingleSharedEmbed(embedUrl, refererUrl, fetcher) {
      const targetUrl = unwrapEmbedUrl(embedUrl, refererUrl);
      if (!targetUrl || !isSupportedSharedEmbed(targetUrl)) {
        return Promise.resolve([]);
      }
      const ref = refererUrl || originOf(targetUrl) + "/";
      return httpRequest(targetUrl, {
        fetcher,
        headers: { Referer: ref }
      }).then(function(res) {
        if (!res.ok || !res.text) return [];
        const finalEmbed = res.url || targetUrl;
        return extractMediaUrlsFromEmbed(res.text, finalEmbed).filter(function(m) {
          return !isIpLockedStreamUrl(m.url);
        }).map(function(m) {
          return { url: m.url, quality: m.quality, referer: finalEmbed };
        });
      }).catch(function() {
        return [];
      });
    }
    function resolveSharedEmbedsToStreams(opts) {
      const options = opts || {};
      const rawList = Array.isArray(options.embedUrls) ? options.embedUrls : [];
      const refererUrl = options.refererUrl || "";
      const maxEmbeds = options.maxEmbeds || 4;
      const fetcher = options.fetcher;
      const seen = {};
      const candidates = [];
      for (let i = 0; i < rawList.length; i++) {
        const norm = unwrapEmbedUrl(rawList[i], refererUrl);
        if (!norm || seen[norm] || !isSupportedSharedEmbed(norm)) continue;
        seen[norm] = true;
        candidates.push({ url: norm, prio: sharedEmbedPriority(norm) });
      }
      candidates.sort(function(a, b) {
        return b.prio - a.prio;
      });
      const selected = candidates.slice(0, maxEmbeds);
      if (!selected.length) return Promise.resolve([]);
      return Promise.all(
        selected.map(function(c) {
          return resolveSingleSharedEmbed(c.url, refererUrl, fetcher);
        })
      ).then(function(groups) {
        const built = [];
        for (let i = 0; i < groups.length; i++) {
          for (let j = 0; j < groups[i].length; j++) {
            const item = groups[i][j];
            const s = buildStream({
              providerId: options.providerId,
              providerLabel: options.providerLabel,
              url: item.url,
              quality: item.quality,
              itemTitle: options.itemTitle || "",
              referer: item.referer,
              language: options.language || "Arabic"
            });
            if (s) built.push(s);
          }
        }
        return finalizeStreams(built);
      });
    }
    module2.exports = {
      unwrapEmbedUrl,
      isSupportedSharedEmbed,
      sharedEmbedPriority,
      resolveSingleSharedEmbed,
      resolveSharedEmbedsToStreams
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

// src/sites/vidiplay.js
var require_vidiplay = __commonJS({
  "src/sites/vidiplay.js"(exports2, module2) {
    var { toCustomId, fromCustomId, parseProviderInput } = require_ids();
    var {
      normalizeText,
      compactKey,
      getTargetCompactKeys,
      scoreCompactKeyAgainstTargets,
      extractSeasonNumber,
      extractEpisodeNumber,
      extractYear,
      scoreCandidate
    } = require_arabic();
    var { cleanImageUrl, applyPosterShape, httpRequest } = require_http();
    var { resolveSharedEmbedsToStreams } = require_embeds();
    var { fetchCinemetaMetadata } = require_cinemeta();
    var SITE_ID = "vidiplay";
    var PROVIDER_LABEL = "VidiPlay";
    var SITE_REFERER = "https://vidi-play1.pages.dev/";
    var MOVIES2 = "https://vidi-play-data-movies2.pages.dev";
    var DATA1 = "https://vidi-play-data.pages.dev";
    var DATA2 = "https://vidi-play-data-2.pages.dev";
    var DATA3 = "https://vidi-play-data-3.pages.dev";
    var DATA4 = "https://vidi-play-data-4.pages.dev";
    var DATA7 = "https://vidi-play-data-7.pages.dev";
    var BASES = [MOVIES2, DATA1, DATA2, DATA3, DATA4, DATA7];
    var MOVIE_SHARDS = {
      am1: [MOVIES2 + "/arabic-movies-1.json"],
      am2: [MOVIES2 + "/arabic-movies-2.json"],
      fm1: [DATA1 + "/foreign-movies-1.json"],
      fm2: [DATA1 + "/foreign-movies-2.json"],
      fm3: [DATA1 + "/foreign-movies-3.json"],
      fm4: [MOVIES2 + "/foreign-movies-4.json"],
      mv: [DATA1 + "/marvel-movies.json"],
      dc: [DATA1 + "/dc-movies.json"],
      tm: [DATA1 + "/turkish-movies.json"],
      im: [MOVIES2 + "/indian-movies.json"],
      asm: [MOVIES2 + "/asian-movies.json"],
      cm: [MOVIES2 + "/cartoon-movies.json"],
      clm: [MOVIES2 + "/classic-movies.json"]
    };
    var SERIES_CATS = {
      as: {
        indexUrls: [DATA2 + "/data/arabic-series-index.json"],
        partUrls: function(part) {
          return [DATA2 + "/data/arabic-series-" + part + ".json"];
        }
      },
      fs: {
        indexUrls: [DATA3 + "/data/foreign-series-index.json", DATA3 + "/foreign-series-index.json"],
        partUrls: function(part) {
          return [DATA3 + "/data/foreign-series-" + part + ".json", DATA3 + "/foreign-series-" + part + ".json"];
        }
      },
      ts: {
        indexUrls: [DATA4 + "/data/turkish-series-index.json", DATA4 + "/turkish-series-index.json"],
        partUrls: function(part) {
          return [DATA4 + "/data/turkish-series-" + part + ".json", DATA4 + "/turkish-series-" + part + ".json"];
        }
      },
      ans: {
        indexUrls: [DATA7 + "/anime-series-index.json", DATA7 + "/data/anime-series-index.json"],
        partUrls: function(part) {
          return [DATA7 + "/anime-series-" + part + ".json", DATA7 + "/data/anime-series-" + part + ".json"];
        }
      }
    };
    var DEFAULT_JSON_OWNER = {};
    var jsonCacheByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var INDEX_SHARD_TTL_MS = 2 * 60 * 60 * 1e3;
    var PART_SHARD_TTL_MS = 30 * 60 * 1e3;
    var INDEX_SHARD_MAX = 16;
    var PART_SHARD_MAX = 2;
    function getJsonCacheState(fetcher) {
      if (!jsonCacheByOwner) return null;
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_JSON_OWNER;
      let state = jsonCacheByOwner.get(owner);
      if (!state) {
        state = {
          indexEntries: {},
          indexKeys: [],
          partEntries: {},
          partKeys: [],
          inFlight: {}
        };
        jsonCacheByOwner.set(owner, state);
      }
      return state;
    }
    function decodeSafe(s) {
      try {
        return decodeURIComponent(String(s || ""));
      } catch (_) {
        return String(s || "");
      }
    }
    function normalizeJsonArray(parsed) {
      if (Array.isArray(parsed)) return parsed;
      if (parsed && typeof parsed === "object") {
        if (Array.isArray(parsed.movies)) return parsed.movies;
        if (Array.isArray(parsed.series)) return parsed.series;
        if (Array.isArray(parsed.items)) return parsed.items;
        if (Array.isArray(parsed.data)) return parsed.data;
      }
      return [];
    }
    function slimText(val, maxLen) {
      if (!val) return void 0;
      const s = String(val).trim();
      if (!s) return void 0;
      return s.length > maxLen ? s.slice(0, maxLen) : s;
    }
    function collectUniqueCompactKeys(vals) {
      const keys = [];
      for (let i = 0; i < vals.length; i++) {
        if (!vals[i]) continue;
        const ck = compactKey(vals[i]);
        if (ck && keys.indexOf(ck) === -1) keys.push(ck);
      }
      return keys;
    }
    function slimAndIndexShard(rawArr, shardKind) {
      if (shardKind === "movie") {
        const out = new Array(rawArr.length);
        let count = 0;
        const byTmdb = {};
        const byPosterPath = {};
        const byCompactKey = {};
        const playable = [];
        for (let i = 0; i < rawArr.length; i++) {
          const it = rawArr[i];
          if (!it || typeof it !== "object") continue;
          const hadWatchField = it.watch !== void 0 || it.watchServers !== void 0;
          const urls = hadWatchField ? extractWatchUrls(it.watch || it.watchServers) : void 0;
          const tmdbNum = it.tmdb_id != null && it.tmdb_id !== "" ? Number(it.tmdb_id) : void 0;
          const candYear = Number(it.year) || extractYear(it.release_date || "") || 0;
          const titleStr = it.title ? String(it.title) : "";
          const origTitleStr = it.original_title ? String(it.original_title) : "";
          const origSearchStr = it.original_search_title ? String(it.original_search_title) : "";
          const keys = urls && urls.length > 0 ? collectUniqueCompactKeys([titleStr, origTitleStr, origSearchStr]) : [];
          const hasEp = urls && urls.length > 0 && Boolean(
            titleStr && extractEpisodeNumber(titleStr) !== null && (!origTitleStr || extractEpisodeNumber(origTitleStr) !== null)
          );
          const slim = {
            id: it.id,
            tmdb_id: Number.isFinite(tmdbNum) ? tmdbNum : void 0,
            title: titleStr,
            original_title: origTitleStr,
            original_search_title: origSearchStr,
            search_keywords: Array.isArray(it.search_keywords) ? it.search_keywords.slice(0, 8) : void 0,
            year: it.year || void 0,
            release_date: it.release_date ? String(it.release_date).slice(0, 10) : void 0,
            poster: it.poster ? String(it.poster) : "",
            posterTallUrl: it.posterTallUrl ? String(it.posterTallUrl) : "",
            backdropWideUrl: it.backdropWideUrl ? String(it.backdropWideUrl) : "",
            story_ar: slimText(it.story_ar, 320),
            story: !it.story_ar ? slimText(it.story, 320) : void 0,
            watch: urls,
            _candYear: candYear,
            _keys: keys,
            _hasEp: hasEp
          };
          out[count++] = slim;
          if (urls && urls.length > 0) {
            playable.push(slim);
            if (slim.tmdb_id && !byTmdb[slim.tmdb_id]) {
              byTmdb[slim.tmdb_id] = slim;
            }
            const pPath = extractTmdbPosterPath(slim.posterTallUrl || slim.poster);
            if (pPath && !byPosterPath[pPath]) {
              byPosterPath[pPath] = slim;
            }
            for (let k = 0; k < keys.length; k++) {
              const ck = keys[k];
              if (!byCompactKey[ck]) byCompactKey[ck] = [slim];
              else if (byCompactKey[ck].length < 8) byCompactKey[ck].push(slim);
            }
          }
        }
        out.length = count;
        Object.defineProperty(out, "_idx", {
          value: { byTmdb, byPosterPath, byCompactKey, playable },
          enumerable: false
        });
        return out;
      }
      if (shardKind === "series-index") {
        const out = new Array(rawArr.length);
        let count = 0;
        const byPosterPath = {};
        const byCompactKey = {};
        for (let i = 0; i < rawArr.length; i++) {
          const it = rawArr[i];
          if (!it || typeof it !== "object") continue;
          const seasonStr = it.season ? String(it.season) : "";
          const seriesTitleStr = it.seriesTitle ? String(it.seriesTitle) : "";
          const cleanTitleStr = it.cleanTitle ? String(it.cleanTitle) : "";
          const detSeason = extractSeasonNumber(seasonStr + " " + seriesTitleStr);
          const keys = collectUniqueCompactKeys([cleanTitleStr, seriesTitleStr]);
          const slim = {
            id: it.id,
            part: it.part || 1,
            season: seasonStr,
            seriesTitle: seriesTitleStr,
            cleanTitle: cleanTitleStr,
            poster: it.poster ? String(it.poster) : "",
            posterTallUrl: it.posterTallUrl ? String(it.posterTallUrl) : "",
            backdropWideUrl: it.backdropWideUrl ? String(it.backdropWideUrl) : "",
            story: slimText(it.story, 320),
            _season: detSeason,
            _keys: keys
          };
          out[count++] = slim;
          const pPath = extractTmdbPosterPath(slim.posterTallUrl || slim.poster);
          if (pPath) {
            if (!byPosterPath[pPath]) byPosterPath[pPath] = [];
            byPosterPath[pPath].push(slim);
          }
          for (let k = 0; k < keys.length; k++) {
            const ck = keys[k];
            if (!byCompactKey[ck]) byCompactKey[ck] = [slim];
            else if (byCompactKey[ck].length < 16) byCompactKey[ck].push(slim);
          }
        }
        out.length = count;
        Object.defineProperty(out, "_idx", {
          value: { byPosterPath, byCompactKey },
          enumerable: false
        });
        return out;
      }
      if (shardKind === "series-part") {
        const out = new Array(rawArr.length);
        let count = 0;
        const byId = {};
        for (let i = 0; i < rawArr.length; i++) {
          const it = rawArr[i];
          if (!it || typeof it !== "object") continue;
          const rawEps = Array.isArray(it.episodes) ? it.episodes : [];
          const slimEps = new Array(rawEps.length);
          for (let j = 0; j < rawEps.length; j++) {
            const ep = rawEps[j] || {};
            slimEps[j] = {
              episodeNumber: ep.episodeNumber || j + 1,
              title: ep.title ? String(ep.title) : "",
              thumbnail: ep.thumbnail || ep.poster || ep.image || "",
              watch: extractWatchUrls(ep.watchServers || ep.watch)
            };
          }
          const slim = {
            id: it.id,
            season: it.season ? String(it.season) : "",
            seriesTitle: it.seriesTitle ? String(it.seriesTitle) : "",
            cleanTitle: it.cleanTitle ? String(it.cleanTitle) : "",
            poster: it.poster ? String(it.poster) : "",
            backdropWideUrl: it.backdropWideUrl ? String(it.backdropWideUrl) : "",
            story: slimText(it.story, 320),
            episodes: slimEps
          };
          out[count++] = slim;
          if (slim.id != null) byId[String(slim.id)] = slim;
        }
        out.length = count;
        Object.defineProperty(out, "_byId", {
          value: byId,
          enumerable: false
        });
        return out;
      }
      return rawArr;
    }
    function fetchJsonArray(urls, fetcher, shardKind) {
      const list = Array.isArray(urls) ? urls : [urls];
      const cacheKey = list[0] || "";
      const state = cacheKey ? getJsonCacheState(fetcher) : null;
      const isPart = shardKind === "series-part";
      const bucketEntries = state ? isPart ? state.partEntries : state.indexEntries : null;
      const bucketKeys = state ? isPart ? state.partKeys : state.indexKeys : null;
      const maxEntries = isPart ? PART_SHARD_MAX : INDEX_SHARD_MAX;
      const ttlMs = isPart ? PART_SHARD_TTL_MS : INDEX_SHARD_TTL_MS;
      function loadAndStore() {
        if (state && state.inFlight[cacheKey]) {
          return state.inFlight[cacheKey];
        }
        let idx = 0;
        function tryNext() {
          if (idx >= list.length) return Promise.resolve([]);
          const target = list[idx++];
          return httpRequest(target, {
            fetcher,
            cache: false,
            timeoutMs: 18e3,
            headers: {
              Accept: "application/json,*/*;q=0.8",
              Referer: SITE_REFERER
            }
          }).then(function(res) {
            if (res.ok && res.text) {
              try {
                const parsed = normalizeJsonArray(JSON.parse(res.text));
                if (parsed.length > 0) {
                  const arr = slimAndIndexShard(parsed, shardKind || "movie");
                  if (bucketEntries && bucketKeys && cacheKey) {
                    const existingIdx = bucketKeys.indexOf(cacheKey);
                    if (existingIdx !== -1) bucketKeys.splice(existingIdx, 1);
                    while (bucketKeys.length >= maxEntries) {
                      const oldest = bucketKeys.shift();
                      if (oldest) delete bucketEntries[oldest];
                    }
                    bucketKeys.push(cacheKey);
                    bucketEntries[cacheKey] = { exp: Date.now() + ttlMs, data: arr };
                  }
                  return arr;
                }
              } catch (_) {
              }
            }
            return tryNext();
          });
        }
        const work = tryNext().then(
          function(arr) {
            if (state && cacheKey) delete state.inFlight[cacheKey];
            return arr;
          },
          function(err) {
            if (state && cacheKey) delete state.inFlight[cacheKey];
            throw err;
          }
        );
        if (state && cacheKey) state.inFlight[cacheKey] = work;
        return work;
      }
      if (bucketEntries) {
        const hit = bucketEntries[cacheKey];
        if (hit) {
          if (hit.exp > Date.now()) {
            return Promise.resolve(hit.data);
          }
          loadAndStore().catch(function() {
          });
          return Promise.resolve(hit.data);
        }
      }
      return loadAndStore();
    }
    function extractTmdbPosterPath(url) {
      const s = String(url || "");
      const m = s.match(/\/t\/p\/[^/]+(\/[^/?#]+\.(?:jpg|jpeg|png|webp))/i);
      return m ? m[1] : null;
    }
    function resolveMovieShardKeys(genreRaw) {
      const g = String(genreRaw || "").trim().toLowerCase();
      if (g === "arabic") return ["am1", "am2"];
      if (g === "turkish") return ["tm"];
      if (g === "indian") return ["im"];
      if (g === "asian") return ["asm"];
      if (g === "cartoon" || g === "animation" || g === "anime") return ["cm"];
      if (g === "classic") return ["clm"];
      return ["fm1", "fm2", "fm3", "fm4", "mv", "dc", "cm", "clm"];
    }
    function resolveSeriesCatKey(genreRaw) {
      const g = String(genreRaw || "").trim().toLowerCase();
      if (g === "arabic") return "as";
      if (g === "turkish") return "ts";
      if (g === "anime" || g === "cartoon" || g === "animation") return "ans";
      return "fs";
    }
    function encodeMovieSlug(shardKey, movieId) {
      return shardKey + "." + String(movieId || "").trim();
    }
    function decodeMovieSlug(slug) {
      const s = String(slug || "");
      const dot = s.indexOf(".");
      if (dot <= 0) return null;
      const shardKey = s.slice(0, dot);
      const itemId = decodeSafe(s.slice(dot + 1));
      if (!MOVIE_SHARDS[shardKey] || !itemId) return null;
      return { shardKey, itemId };
    }
    function encodeSeriesSlug(catKey, part, seriesId) {
      const p = Number(part || 1) || 1;
      return catKey + "." + p + "." + encodeURIComponent(String(seriesId || "").trim());
    }
    function decodeSeriesSlug(slug) {
      const s = String(slug || "");
      const firstDot = s.indexOf(".");
      if (firstDot <= 0) return null;
      const secondDot = s.indexOf(".", firstDot + 1);
      if (secondDot <= firstDot + 1) return null;
      const catKey = s.slice(0, firstDot);
      const part = parseInt(s.slice(firstDot + 1, secondDot), 10);
      const seriesId = decodeSafe(s.slice(secondDot + 1));
      if (!SERIES_CATS[catKey] || !(part > 0) || !seriesId) return null;
      return { catKey, part, seriesId };
    }
    function extractWatchUrls(list) {
      const arr = Array.isArray(list) ? list : [];
      const urls = [];
      for (let i = 0; i < arr.length; i++) {
        const entry = arr[i];
        if (entry && typeof entry.url === "string" && entry.url) {
          urls.push(entry.url);
        } else if (typeof entry === "string" && entry) {
          urls.push(entry);
        }
      }
      return urls;
    }
    function matchesSearchQuery(item, normQuery, isSeries) {
      if (!normQuery) return true;
      const fields = isSeries ? [item.seriesTitle, item.cleanTitle, item.id] : [item.title, item.original_title, item.original_search_title];
      for (let i = 0; i < fields.length; i++) {
        if (fields[i] && normalizeText(fields[i]).indexOf(normQuery) !== -1) {
          return true;
        }
      }
      if (!isSeries && Array.isArray(item.search_keywords)) {
        for (let j = 0; j < item.search_keywords.length; j++) {
          if (normalizeText(item.search_keywords[j]).indexOf(normQuery) !== -1) return true;
        }
      }
      return false;
    }
    function hasCatalogMovieServers(it) {
      if (!it) return false;
      if (it.watch === void 0 && it.watchServers === void 0) return true;
      return extractWatchUrls(it.watch || it.watchServers).length > 0;
    }
    function scanMovieShardLists(lists, numericTmdbId, tmdbMeta) {
      const numId = numericTmdbId ? Number(numericTmdbId) : 0;
      const wantPosterPath = tmdbMeta && tmdbMeta.posterPath ? tmdbMeta.posterPath : "";
      for (let s = 0; s < lists.length; s++) {
        const arr = lists[s];
        const idx = arr && arr._idx;
        if (!idx) continue;
        if (numId && idx.byTmdb[numId]) {
          return { item: idx.byTmdb[numId], score: 150 };
        }
        if (wantPosterPath && idx.byPosterPath[wantPosterPath]) {
          return { item: idx.byPosterPath[wantPosterPath], score: 120 };
        }
      }
      if (!tmdbMeta) return { item: null, score: 0 };
      const targetKeys = getTargetCompactKeys(tmdbMeta);
      if (!targetKeys.length) return { item: null, score: 0 };
      let bestItem = null;
      let bestScore = 0;
      for (let s = 0; s < lists.length; s++) {
        const idx = lists[s] && lists[s]._idx;
        const byKey = idx && idx.byCompactKey;
        if (!byKey) continue;
        for (let k = 0; k < targetKeys.length; k++) {
          const hits = byKey[targetKeys[k]];
          if (!hits) continue;
          for (let h = 0; h < hits.length; h++) {
            const it = hits[h];
            const candYear = it._candYear || null;
            const titles = [it.title, it.original_title, it.original_search_title];
            for (let t = 0; t < titles.length; t++) {
              if (!titles[t]) continue;
              const sc = scoreCandidate(titles[t], tmdbMeta, {
                mediaType: "movie",
                candidateYear: candYear,
                targetKeys
              });
              if (sc > bestScore) {
                bestScore = sc;
                bestItem = it;
              }
            }
          }
        }
      }
      if (bestItem && bestScore >= 100) {
        return { item: bestItem, score: bestScore };
      }
      for (let s = 0; s < lists.length; s++) {
        const arr = lists[s];
        const pool = arr && arr._idx && arr._idx.playable || arr || [];
        for (let i = 0; i < pool.length; i++) {
          const it = pool[i];
          if (!it || it._hasEp) continue;
          if (numId && it.tmdb_id != null && Number(it.tmdb_id) === numId) {
            return { item: it, score: 150 };
          }
          const candYear = it._candYear || null;
          if (tmdbMeta.year && candYear && targetKeys.indexOf(String(candYear)) === -1 && Math.abs(Number(candYear) - Number(tmdbMeta.year)) > 1) {
            continue;
          }
          const preKeys = it._keys;
          let score = 0;
          if (Array.isArray(preKeys) && preKeys.length) {
            for (let pk = 0; pk < preKeys.length; pk++) {
              const sc = scoreCompactKeyAgainstTargets(preKeys[pk], targetKeys);
              if (sc > score) score = sc;
            }
            if (score > 0 && tmdbMeta.year && candYear) {
              if (Number(candYear) === Number(tmdbMeta.year)) score += 15;
              else if (Math.abs(Number(candYear) - Number(tmdbMeta.year)) === 1) score += 5;
            }
          } else {
            const titles = [it.title, it.original_title, it.original_search_title];
            for (let t = 0; t < titles.length; t++) {
              if (!titles[t]) continue;
              const sc = scoreCandidate(titles[t], tmdbMeta, {
                mediaType: "movie",
                candidateYear: candYear,
                targetKeys
              });
              if (sc > score) score = sc;
            }
          }
          if (score > bestScore) {
            bestScore = score;
            bestItem = it;
          }
        }
      }
      return { item: bestItem, score: bestScore };
    }
    function findMovieByTmdbOrMeta(numericTmdbId, tmdbMeta, fetcher) {
      const wave1 = tmdbMeta && tmdbMeta.isAnimation ? ["cm", "fm1", "am1"] : ["fm1", "am1", "mv", "dc"];
      const wave2 = tmdbMeta && tmdbMeta.isAnimation ? ["mv", "dc"] : ["tm", "im", "asm", "cm", "clm"];
      return Promise.all(
        wave1.map(function(k) {
          return fetchJsonArray(MOVIE_SHARDS[k], fetcher, "movie");
        })
      ).then(function(w1Lists) {
        const r1 = scanMovieShardLists(w1Lists, numericTmdbId, tmdbMeta);
        if (r1.item && r1.score >= 100) {
          return r1.item;
        }
        return Promise.all(
          wave2.map(function(k) {
            return fetchJsonArray(MOVIE_SHARDS[k], fetcher, "movie");
          })
        ).then(function(w2Lists) {
          const r2 = scanMovieShardLists(w2Lists, numericTmdbId, tmdbMeta);
          const best = r2.score > r1.score ? r2 : r1;
          return best.score >= 70 ? best.item : null;
        });
      });
    }
    function findSeriesByMeta(tmdbMeta, targetSeason, fetcher) {
      if (!tmdbMeta) return Promise.resolve(null);
      const catOrder = tmdbMeta.isAnimation ? ["ans", "fs", "as", "ts"] : ["fs", "as", "ts", "ans"];
      return Promise.all(
        catOrder.map(function(ck) {
          return fetchJsonArray(SERIES_CATS[ck].indexUrls, fetcher, "series-index").then(function(arr) {
            return { catKey: ck, items: arr };
          });
        })
      ).then(function(groups) {
        if (tmdbMeta.posterPath) {
          for (let g = 0; g < groups.length; g++) {
            const ck = groups[g].catKey;
            const arr = groups[g].items;
            const hits = arr && arr._idx && arr._idx.byPosterPath[tmdbMeta.posterPath];
            if (hits && hits.length) {
              for (let h = 0; h < hits.length; h++) {
                const cand = hits[h];
                const sTxt = String(cand.season || "") + " " + String(cand.seriesTitle || "");
                const detS = extractSeasonNumber(sTxt);
                if (detS === Number(targetSeason) || detS === null && Number(targetSeason) === 1) {
                  return { catKey: ck, part: Number(cand.part || 1) || 1, seriesId: cand.id };
                }
              }
            }
          }
        }
        const targetKeys = getTargetCompactKeys(tmdbMeta);
        if (!targetKeys.length) return null;
        const reqSeason = Number(targetSeason);
        let best = null;
        let bestScore = 0;
        for (let g = 0; g < groups.length; g++) {
          const ck = groups[g].catKey;
          const byKey = groups[g].items && groups[g].items._idx && groups[g].items._idx.byCompactKey;
          if (!byKey) continue;
          for (let k = 0; k < targetKeys.length; k++) {
            const hits = byKey[targetKeys[k]];
            if (!hits) continue;
            for (let h = 0; h < hits.length; h++) {
              const it = hits[h];
              const detectedSeason = it._season !== void 0 ? it._season : extractSeasonNumber(String(it.season || "") + " " + String(it.seriesTitle || ""));
              if (detectedSeason !== null && detectedSeason !== reqSeason) continue;
              if (detectedSeason === null && reqSeason > 1) continue;
              const sc = 100 + (detectedSeason === reqSeason ? 15 : 0);
              if (sc > bestScore) {
                bestScore = sc;
                best = { catKey: ck, part: Number(it.part || 1) || 1, seriesId: it.id };
              }
            }
          }
        }
        if (best && bestScore >= 100) return best;
        for (let g = 0; g < groups.length; g++) {
          const ck = groups[g].catKey;
          const items = groups[g].items;
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it) continue;
            const detectedSeason = it._season !== void 0 ? it._season : extractSeasonNumber(String(it.season || "") + " " + String(it.seriesTitle || ""));
            if (detectedSeason !== null && detectedSeason !== reqSeason) continue;
            if (detectedSeason === null && reqSeason > 1) continue;
            let score = 0;
            const preKeys = it._keys;
            if (Array.isArray(preKeys) && preKeys.length) {
              for (let pk = 0; pk < preKeys.length; pk++) {
                const sc = scoreCompactKeyAgainstTargets(preKeys[pk], targetKeys);
                if (sc > score) score = sc;
              }
            } else {
              const titles = [it.cleanTitle, it.seriesTitle];
              for (let t = 0; t < titles.length; t++) {
                if (!titles[t]) continue;
                const sc = scoreCandidate(titles[t], tmdbMeta, {
                  mediaType: "tv",
                  season: reqSeason,
                  targetKeys
                });
                if (sc > score) score = sc;
              }
            }
            if (score <= 0) continue;
            if (detectedSeason === reqSeason) score += 15;
            if (score > bestScore) {
              bestScore = score;
              best = { catKey: ck, part: Number(it.part || 1) || 1, seriesId: it.id };
            }
          }
        }
        return bestScore >= 70 ? best : null;
      });
    }
    var AKO_DEFAULT_LOOKUP_ORIGIN = "https://akotv.sweenyxq.me";
    function getLookupOrigin() {
      try {
        if (typeof globalThis !== "undefined" && globalThis && globalThis.AKO_API_BASE) {
          return String(globalThis.AKO_API_BASE).replace(/\/+$/, "");
        }
      } catch (_) {
      }
      return AKO_DEFAULT_LOOKUP_ORIGIN;
    }
    function resolveEmbedListToStreams(lookup, fetcher) {
      if (!lookup || !Array.isArray(lookup.embedUrls) || !lookup.embedUrls.length) {
        return Promise.resolve([]);
      }
      return resolveSharedEmbedsToStreams({
        embedUrls: lookup.embedUrls,
        refererUrl: SITE_REFERER,
        providerId: SITE_ID,
        providerLabel: PROVIDER_LABEL,
        itemTitle: lookup.title || "",
        fetcher
      });
    }
    function extractSeriesEpisodeEmbeds(catKey, part, seriesId, targetEpisode, overrideTitle, fetcher) {
      const catCfg = SERIES_CATS[catKey];
      if (!catCfg) return Promise.resolve(null);
      return fetchJsonArray(catCfg.partUrls(part), fetcher, "series-part").then(function(seriesList) {
        let found = seriesList && seriesList._byId ? seriesList._byId[String(seriesId)] : null;
        if (!found) {
          for (let i = 0; i < seriesList.length; i++) {
            if (String(seriesList[i].id) === String(seriesId)) {
              found = seriesList[i];
              break;
            }
          }
        }
        if (!found || !Array.isArray(found.episodes)) return null;
        let epObj = null;
        for (let j = 0; j < found.episodes.length; j++) {
          const epNum = Number(found.episodes[j].episodeNumber || j + 1);
          if (epNum === Number(targetEpisode)) {
            epObj = found.episodes[j];
            break;
          }
        }
        if (!epObj) return null;
        const urls = extractWatchUrls(epObj.watchServers || epObj.watch);
        if (!urls.length) return null;
        return {
          title: overrideTitle || epObj.title || found.seriesTitle || "",
          embedUrls: urls
        };
      });
    }
    function extractMovieItemEmbeds(movieItem, overrideTitle) {
      if (!movieItem) return null;
      const urls = extractWatchUrls(movieItem.watch || movieItem.watchServers);
      if (!urls.length) return null;
      return {
        title: overrideTitle || movieItem.title || movieItem.original_title || "",
        embedUrls: urls
      };
    }
    function lookupEmbeds(id, mediaType, season, episode, fetcher) {
      return Promise.resolve().then(function() {
        const parsed = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (parsed.kind === "ignore") return null;
        if (parsed.kind === "custom") {
          if (parsed.subKind === "movie") {
            const mInfo = decodeMovieSlug(parsed.slug);
            if (!mInfo) return null;
            return fetchJsonArray(MOVIE_SHARDS[mInfo.shardKey], fetcher, "movie").then(function(items) {
              for (let i = 0; i < items.length; i++) {
                if (String(items[i].id) === mInfo.itemId) {
                  return extractMovieItemEmbeds(items[i], "");
                }
              }
              return null;
            });
          }
          const sInfo = decodeSeriesSlug(parsed.slug);
          if (!sInfo) return null;
          return extractSeriesEpisodeEmbeds(
            sInfo.catKey,
            sInfo.part,
            sInfo.seriesId,
            parsed.episode,
            "",
            fetcher
          );
        }
        const isNumericTmdb = /^\d+$/.test(String(parsed.tmdbId));
        if (isNumericTmdb && parsed.mediaType === "movie") {
          return findMovieByTmdbOrMeta(parsed.tmdbId, null, fetcher).then(function(directItem) {
            if (directItem) return extractMovieItemEmbeds(directItem, "");
            return fetchCinemetaMetadata(parsed.tmdbId, parsed.mediaType, fetcher).then(function(tmdbMeta) {
              if (!tmdbMeta) return null;
              return findMovieByTmdbOrMeta(parsed.tmdbId, tmdbMeta, fetcher).then(function(mItem) {
                return extractMovieItemEmbeds(mItem, tmdbMeta.primaryTitle);
              });
            });
          });
        }
        return fetchCinemetaMetadata(parsed.tmdbId, parsed.mediaType, fetcher).then(function(tmdbMeta) {
          if (!tmdbMeta) return null;
          const baseTitle = tmdbMeta.primaryTitle + (tmdbMeta.year ? " (" + tmdbMeta.year + ")" : "");
          if (parsed.mediaType === "movie") {
            return findMovieByTmdbOrMeta(null, tmdbMeta, fetcher).then(function(mItem) {
              return extractMovieItemEmbeds(mItem, baseTitle);
            });
          }
          return findSeriesByMeta(tmdbMeta, parsed.season, fetcher).then(function(sMatch) {
            if (!sMatch) return null;
            const epTitle = baseTitle + " S" + parsed.season + "E" + parsed.episode;
            return extractSeriesEpisodeEmbeds(
              sMatch.catKey,
              sMatch.part,
              sMatch.seriesId,
              parsed.episode,
              epTitle,
              fetcher
            );
          });
        });
      }).catch(function() {
        return null;
      });
    }
    function tryRemoteTvSafeLookup(id, mediaType, season, episode, fetcher) {
      if (typeof fetcher === "function") return Promise.resolve(null);
      const origin = getLookupOrigin();
      if (!origin) return Promise.resolve(null);
      const qs = "id=" + encodeURIComponent(String(id == null ? "" : id)) + "&type=" + encodeURIComponent(String(mediaType == null ? "" : mediaType)) + (season != null ? "&season=" + encodeURIComponent(String(season)) : "") + (episode != null ? "&episode=" + encodeURIComponent(String(episode)) : "");
      return httpRequest(origin + "/api/vidiplay/lookup?" + qs, {
        timeoutMs: 6500,
        headers: { Accept: "application/json" }
      }).then(function(res) {
        if (!res || !res.ok || !res.text) return null;
        try {
          const data = JSON.parse(res.text);
          if (data && Array.isArray(data.embedUrls) && data.embedUrls.length > 0) {
            return { title: String(data.title || ""), embedUrls: data.embedUrls };
          }
        } catch (_) {
        }
        return null;
      }).catch(function() {
        return null;
      });
    }
    function getStreams(id, mediaType, season, episode, fetcher) {
      return Promise.resolve().then(function() {
        const parsed = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (parsed.kind === "ignore") return [];
        return tryRemoteTvSafeLookup(id, mediaType, season, episode, fetcher).then(function(remoteLookup) {
          if (remoteLookup) {
            return resolveEmbedListToStreams(remoteLookup, fetcher);
          }
          return lookupEmbeds(id, mediaType, season, episode, fetcher).then(function(localLookup) {
            return resolveEmbedListToStreams(localLookup, fetcher);
          });
        });
      }).catch(function() {
        return [];
      });
    }
    function getCatalog(type, extra, fetcher) {
      const opts = extra || {};
      const isSeries = type === "series" || type === "tv";
      const skip = Math.max(0, parseInt(String(opts.skip || "0"), 10) || 0);
      const search = String(opts.search || "").trim();
      const normSearch = search ? normalizeText(search) : "";
      const genre = String(opts.genre || opts.category || "").trim();
      if (!isSeries) {
        const shardKeys = search ? ["am1", "am2", "fm1", "fm4", "tm", "im", "asm", "cm", "mv", "dc", "clm"] : resolveMovieShardKeys(genre);
        return Promise.all(
          shardKeys.map(function(sk) {
            return fetchJsonArray(MOVIE_SHARDS[sk], fetcher, "movie").then(function(items) {
              return { shardKey: sk, items };
            });
          })
        ).then(function(groups) {
          const seen = {};
          const metas = [];
          let skipped = 0;
          for (let g = 0; g < groups.length; g++) {
            const sk = groups[g].shardKey;
            const items = groups[g].items;
            for (let i = 0; i < items.length; i++) {
              const it = items[i];
              if (!it || !it.id || seen[it.id] || !hasCatalogMovieServers(it)) continue;
              if (!matchesSearchQuery(it, normSearch, false)) continue;
              seen[it.id] = true;
              let customId;
              try {
                customId = toCustomId(SITE_ID, "movie", encodeMovieSlug(sk, it.id));
              } catch (_) {
                continue;
              }
              if (skipped < skip) {
                skipped++;
                continue;
              }
              const displayTitle = String(it.original_title && /[\u0600-\u06ff]/.test(it.original_title) && it.title === it.original_title ? it.title : it.title || it.original_title || "").trim();
              const tallPoster = cleanImageUrl(it.posterTallUrl || "");
              const wideBackdrop = cleanImageUrl(it.backdropWideUrl || it.poster || "");
              const movieEntry = applyPosterShape({
                id: customId,
                type: "movie",
                name: displayTitle || String(it.id),
                poster: tallPoster || wideBackdrop || void 0,
                landscapePoster: wideBackdrop || void 0,
                background: wideBackdrop || void 0,
                description: it.story_ar || it.story || (it.year ? String(it.year) : void 0)
              }, tallPoster ? "poster" : "landscape");
              metas.push(movieEntry);
              if (metas.length >= 24) return metas;
            }
          }
          return metas;
        });
      }
      const catKeys = search ? ["as", "fs", "ts", "ans"] : [resolveSeriesCatKey(genre)];
      return Promise.all(
        catKeys.map(function(ck) {
          return fetchJsonArray(SERIES_CATS[ck].indexUrls, fetcher, "series-index").then(function(items) {
            return { catKey: ck, items };
          });
        })
      ).then(function(groups) {
        const seen = {};
        const metas = [];
        let skipped = 0;
        for (let g = 0; g < groups.length; g++) {
          const ck = groups[g].catKey;
          const items = groups[g].items;
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it || !it.id) continue;
            const uniq = ck + ":" + it.id;
            if (seen[uniq]) continue;
            if (!matchesSearchQuery(it, normSearch, true)) continue;
            seen[uniq] = true;
            let customId;
            try {
              customId = toCustomId(SITE_ID, "series", encodeSeriesSlug(ck, it.part || 1, it.id));
            } catch (_) {
              continue;
            }
            if (skipped < skip) {
              skipped++;
              continue;
            }
            const baseName = String(it.seriesTitle || it.cleanTitle || it.id).trim();
            const fullName = it.season && baseName.indexOf(it.season) === -1 ? baseName + " - " + it.season : baseName;
            const tallSerPoster = cleanImageUrl(it.posterTallUrl || "");
            const rawSerPoster = cleanImageUrl(it.poster || "");
            const wideSerBackdrop = cleanImageUrl(it.backdropWideUrl || "");
            metas.push(applyPosterShape({
              id: customId,
              type: "series",
              name: fullName,
              poster: tallSerPoster || rawSerPoster || void 0,
              landscapePoster: wideSerBackdrop || (!tallSerPoster ? rawSerPoster : "") || void 0,
              background: wideSerBackdrop || (!tallSerPoster ? rawSerPoster : "") || void 0,
              description: it.story || void 0
            }, tallSerPoster ? "poster" : "landscape"));
            if (metas.length >= 24) return metas;
          }
        }
        return metas;
      });
    }
    function getMeta(type, customId, fetcher) {
      const parsed = fromCustomId(customId, SITE_ID);
      if (parsed.kind === "movie") {
        const mInfo = decodeMovieSlug(parsed.slug);
        if (!mInfo) return Promise.resolve(null);
        return fetchJsonArray(MOVIE_SHARDS[mInfo.shardKey], fetcher, "movie").then(function(items) {
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (it && String(it.id) === mInfo.itemId) {
              const poster = cleanImageUrl(it.posterTallUrl || it.poster || "") || void 0;
              return {
                id: customId,
                type: "movie",
                name: String(it.title || it.original_title || mInfo.itemId).trim(),
                poster,
                background: cleanImageUrl(it.backdropWideUrl || "") || poster,
                description: it.story_ar || it.story || void 0,
                behaviorHints: { defaultVideoId: customId }
              };
            }
          }
          return null;
        });
      }
      const sInfo = decodeSeriesSlug(parsed.slug);
      if (!sInfo) return Promise.resolve(null);
      return fetchJsonArray(SERIES_CATS[sInfo.catKey].partUrls(sInfo.part), fetcher, "series-part").then(function(seriesList) {
        let found = seriesList && seriesList._byId ? seriesList._byId[sInfo.seriesId] : null;
        if (!found) {
          for (let i = 0; i < seriesList.length; i++) {
            if (String(seriesList[i].id) === sInfo.seriesId) {
              found = seriesList[i];
              break;
            }
          }
        }
        if (!found) return null;
        const seasonNum = extractSeasonNumber(String(found.season || "") + " " + String(found.seriesTitle || "")) || 1;
        const rawEps = Array.isArray(found.episodes) ? found.episodes : [];
        const videos = [];
        const seriesPoster = cleanImageUrl(found.poster || "") || void 0;
        const seriesBg = cleanImageUrl(found.backdropWideUrl || "") || seriesPoster;
        for (let j = 0; j < rawEps.length; j++) {
          const ep = rawEps[j] || {};
          const epNum = Number(ep.episodeNumber || j + 1);
          if (!(epNum > 0)) continue;
          const epThumb = cleanImageUrl(ep.thumbnail || ep.poster || ep.image || "") || seriesBg;
          videos.push({
            id: customId + ":" + seasonNum + ":" + epNum,
            title: String(ep.title || "\u0627\u0644\u062D\u0644\u0642\u0629 " + epNum).trim(),
            season: seasonNum,
            episode: epNum,
            thumbnail: epThumb
          });
        }
        videos.sort(function(a, b) {
          return a.season - b.season || a.episode - b.episode;
        });
        return {
          id: customId,
          type: "series",
          name: String(found.seriesTitle || found.cleanTitle || sInfo.seriesId).trim(),
          poster: seriesPoster,
          background: seriesBg,
          description: found.story || void 0,
          videos
        };
      });
    }
    module2.exports = {
      SITE_ID,
      BASES,
      lookupEmbeds,
      getStreams,
      getCatalog,
      getMeta
    };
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

// src/providers/vidiplay-entry.js
var site = require_vidiplay();
var { createScraperSettingsHandler } = require_scraper_settings();
module.exports.getStreams = function(id, type, season, episode) {
  return site.getStreams(id, type, season, episode);
};
module.exports.onSettings = createScraperSettingsHandler({
  name: "VidiPlay",
  hasMp4: true,
  info: "Uses fast < 2 KB TV-safe index lookup on Android TV & Smart TV with direct on-device embed extraction."
});
