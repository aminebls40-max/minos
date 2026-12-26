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

// src/sites/arabfleex.js
var require_arabfleex = __commonJS({
  "src/sites/arabfleex.js"(exports2, module2) {
    var cheerio = require("cheerio-without-node-native");
    var { toCustomId, fromCustomId, parseProviderInput } = require_ids();
    var {
      normalizeText,
      extractSeasonNumber,
      extractEpisodeNumber,
      extractYear,
      scoreCandidate,
      unescapeHtml
    } = require_arabic();
    var {
      absoluteUrl,
      applyPosterShape,
      httpRequest,
      fetchFirstReachable
    } = require_http();
    var { extractMediaUrlsFromEmbed } = require_unpack();
    var {
      isDirectMp4,
      isHlsM3u8,
      normalizeQuality,
      buildStream,
      finalizeStreams
    } = require_streams();
    var { fetchCinemetaMetadata } = require_cinemeta();
    var { paginateCatalog } = require_paginate();
    var SITE_ID = "arabfleex";
    var PROVIDER_LABEL = "ArabFleex";
    var BASES = ["https://arabflix.icu", "https://3rbflix.net", "https://arabfleex.live"];
    function extractDb(html) {
      const s = String(html == null ? "" : html);
      const decl = s.match(/(?:const|let|var)\s+db\s*=\s*\{/);
      if (!decl) return { movies: [], series: [] };
      const start = decl.index + decl[0].length - 1;
      let depth = 0;
      let inStr = false;
      let esc = false;
      let end = -1;
      for (let i = start; i < s.length; i++) {
        const ch = s[i];
        if (inStr) {
          if (esc) esc = false;
          else if (ch === "\\") esc = true;
          else if (ch === '"') inStr = false;
          continue;
        }
        if (ch === '"') {
          inStr = true;
        } else if (ch === "{") {
          depth++;
        } else if (ch === "}") {
          depth--;
          if (depth === 0) {
            end = i + 1;
            break;
          }
        }
      }
      if (end === -1) return { movies: [], series: [] };
      try {
        const parsed = JSON.parse(s.slice(start, end));
        return {
          movies: Array.isArray(parsed && parsed.movies) ? parsed.movies : [],
          series: Array.isArray(parsed && parsed.series) ? parsed.series : []
        };
      } catch (_) {
        return { movies: [], series: [] };
      }
    }
    function itemYear(item) {
      if (!item) return null;
      const fromField = parseInt(String(item.year || item.release_date || "").slice(0, 4), 10);
      if (fromField > 1900 && fromField < 2100) return fromField;
      return extractYear(item.title || "");
    }
    function isUnpackableEmbed(url) {
      return /^https?:\/\/(?:[a-z0-9-]+\.)?(?:mp4plus\.[a-z]+|vidspeed\.[a-z]+|vidoba\.[a-z]+|okstream\.[a-z]+|vidtube\.[a-z]+|okhd\.site|film77\.[a-z]+)\//i.test(String(url || ""));
    }
    function embedPriority(url) {
      const u = String(url || "").toLowerCase();
      if (u.indexOf("mp4plus.") !== -1) return 10;
      if (u.indexOf("vidoba.") !== -1) return 9;
      if (u.indexOf("vidspeed.") !== -1) return 8;
      if (u.indexOf("okstream.") !== -1) return 7;
      if (u.indexOf("vidtube.") !== -1) return 6;
      if (u.indexOf("okhd.site") !== -1) return 4;
      if (u.indexOf("film77.") !== -1) return 3;
      return 1;
    }
    function normalizeEmbedTargetUrl(embedUrl) {
      const u = String(embedUrl || "");
      if (/(?:vidoba|mp4plus|vidspeed|okstream|vidtube|okhd)\.[a-z]+\/([a-z0-9]+)\.html$/i.test(u) && u.indexOf("/embed-") === -1) {
        return u.replace(/\/([a-z0-9]+)\.html$/i, "/embed-$1.html");
      }
      return u;
    }
    function isPlaceholderPoster(url) {
      if (!url) return true;
      return /3arbflix\.png|custom-logo|nothumb|placeholder/i.test(String(url));
    }
    function isGenericWatchTitle(title) {
      const t = String(title || "").replace(/\s+/g, " ").trim();
      if (!t || t.length < 2) return true;
      return /^(?:مشاهدة|مشاهده)(?:\s+(?:فيلم|مسلسل|حلقة|حلقه|عرض))?$/i.test(t);
    }
    function cleanDisplayTitle(raw) {
      return unescapeHtml(String(raw || "")).replace(/^(?:مشاهدة|مشاهده|تحميل\s+ومشاهدة)\s+/i, "").replace(/\s+/g, " ").trim();
    }
    function parsePhpMelodyWatchCards(html, baseUrl) {
      const $ = cheerio.load(String(html || ""));
      const byVid = {};
      const order = [];
      $("a").each(function(_, el) {
        const $a = $(el);
        const href = $a.attr("href") || "";
        const m = href.match(/watch\.php\?vid=([A-Za-z0-9_-]+)/i);
        if (!m) return;
        const vid = m[1];
        const img = $a.find("img").first();
        const rawPoster = img.attr("data-echo") || img.attr("data-src") || img.attr("src") || "";
        const absPoster = absoluteUrl(rawPoster, baseUrl);
        const usablePoster = !isPlaceholderPoster(absPoster) ? absPoster : "";
        const rawTitle = ($a.attr("title") || img.attr("alt") || $a.text() || "").replace(/\s+/g, " ").trim();
        if (!Object.prototype.hasOwnProperty.call(byVid, vid)) {
          byVid[vid] = { vid, rawTitle: "", poster: "" };
          order.push(vid);
        }
        const entry = byVid[vid];
        if (!entry.poster && usablePoster) {
          entry.poster = usablePoster;
        }
        if (rawTitle && !isGenericWatchTitle(rawTitle) && (!entry.rawTitle || rawTitle.length > entry.rawTitle.length)) {
          entry.rawTitle = rawTitle;
        }
      });
      const out = [];
      for (let i = 0; i < order.length; i++) {
        const vid = order[i];
        const entry = byVid[vid];
        if (!entry || !entry.rawTitle || isGenericWatchTitle(entry.rawTitle)) continue;
        out.push({
          vid,
          rawTitle: entry.rawTitle,
          title: cleanDisplayTitle(entry.rawTitle) || entry.rawTitle,
          poster: entry.poster || void 0,
          year: extractYear(entry.rawTitle)
        });
      }
      return out;
    }
    function parsePhpMelodySeriesCards(html, baseUrl) {
      const $ = cheerio.load(String(html || ""));
      const byId = {};
      const order = [];
      $("a").each(function(_, el) {
        const $a = $(el);
        const href = $a.attr("href") || "";
        const m = href.match(/view-serie\.php\?id=(\d+)/i);
        if (!m) return;
        const seriesId = m[1];
        const img = $a.find("img").first();
        const rawPoster = img.attr("data-echo") || img.attr("data-src") || img.attr("src") || "";
        const absPoster = absoluteUrl(rawPoster, baseUrl);
        const usablePoster = !isPlaceholderPoster(absPoster) ? absPoster : "";
        const rawTitle = ($a.attr("title") || img.attr("alt") || $a.text() || "").replace(/\s+/g, " ").trim();
        if (!Object.prototype.hasOwnProperty.call(byId, seriesId)) {
          byId[seriesId] = { seriesId, rawTitle: "", poster: "" };
          order.push(seriesId);
        }
        const entry = byId[seriesId];
        if (!entry.poster && usablePoster) {
          entry.poster = usablePoster;
        }
        if (rawTitle && !isGenericWatchTitle(rawTitle) && (!entry.rawTitle || rawTitle.length > entry.rawTitle.length)) {
          entry.rawTitle = rawTitle;
        }
      });
      const out = [];
      for (let i = 0; i < order.length; i++) {
        const sid = order[i];
        const entry = byId[sid];
        if (!entry || !entry.rawTitle) continue;
        out.push({
          seriesId: sid,
          title: cleanDisplayTitle(entry.rawTitle) || entry.rawTitle,
          poster: entry.poster || void 0,
          year: extractYear(entry.rawTitle)
        });
      }
      return out;
    }
    function collectFieldCandidates(rawValue, baseOrigin, directOut, embedOut) {
      const val = String(rawValue == null ? "" : rawValue).replace(/&amp;/gi, "&").trim();
      if (!val) return;
      if (val.indexOf("|") !== -1 && /https?:\/\//i.test(val)) {
        const chunks = val.split(",");
        for (let i = 0; i < chunks.length; i++) {
          const part = chunks[i].trim();
          const pipeIdx = part.indexOf("|");
          if (pipeIdx === -1) continue;
          const qLabel = part.slice(0, pipeIdx).trim();
          const u = absoluteUrl(part.slice(pipeIdx + 1).trim(), baseOrigin);
          if (u && (isDirectMp4(u) || isHlsM3u8(u))) {
            directOut.push({ url: u, quality: normalizeQuality(qLabel, u), referer: baseOrigin + "/" });
          }
        }
        return;
      }
      const abs = absoluteUrl(val, baseOrigin);
      if (!abs) return;
      if (isDirectMp4(abs) || isHlsM3u8(abs)) {
        directOut.push({ url: abs, quality: normalizeQuality("", abs), referer: baseOrigin + "/" });
      } else if (isUnpackableEmbed(abs)) {
        embedOut.push(abs);
      }
    }
    function resolveEmbedCandidates(embedUrls, baseOrigin, fetcher) {
      const seen = {};
      const deduped = [];
      for (let i = 0; i < embedUrls.length; i++) {
        const u = embedUrls[i];
        if (u && !seen[u]) {
          seen[u] = true;
          deduped.push(u);
        }
      }
      deduped.sort(function(a, b) {
        return embedPriority(b) - embedPriority(a);
      });
      const unique = deduped.slice(0, 5);
      return Promise.all(
        unique.map(function(embedUrl) {
          const targetUrl = normalizeEmbedTargetUrl(embedUrl);
          return httpRequest(targetUrl, {
            fetcher,
            headers: { Referer: baseOrigin + "/" }
          }).then(function(res) {
            if (!res.ok || !res.text) return [];
            const extracted = extractMediaUrlsFromEmbed(res.text, targetUrl);
            return extracted.map(function(m) {
              return { url: m.url, quality: m.quality, referer: targetUrl };
            });
          });
        })
      ).then(function(groups) {
        const flat = [];
        for (let i = 0; i < groups.length; i++) {
          for (let j = 0; j < groups[i].length; j++) flat.push(groups[i][j]);
        }
        return flat;
      });
    }
    function resolvePhpMelodyPlayVid(vid, labelTitle, fetcher) {
      return fetchFirstReachable(BASES, "/play.php?vid=" + encodeURIComponent(String(vid)), {
        fetcher
      }).then(function(res) {
        if (!res || !res.text) return null;
        const $ = cheerio.load(res.text);
        const embeds = [];
        const direct = [];
        $("[data-embed-url]").each(function(_, el) {
          const u = absoluteUrl($(el).attr("data-embed-url") || "", res.base);
          if (u && isUnpackableEmbed(u)) embeds.push(u);
        });
        const innerEmbedPages = [];
        $("iframe").each(function(_, el) {
          const u = absoluteUrl($(el).attr("src") || "", res.base);
          if (!u) return;
          if (isUnpackableEmbed(u)) {
            embeds.push(u);
          } else if (/\/embed\.php\?vid=/i.test(u)) {
            innerEmbedPages.push(u);
          }
        });
        if (!embeds.length && !innerEmbedPages.length) {
          return null;
        }
        const pageTitle = labelTitle || cleanDisplayTitle($("h1").first().text() || $("title").first().text() || String(vid)) || String(vid);
        const extraEmbedPromise = embeds.length === 0 && innerEmbedPages.length > 0 ? httpRequest(innerEmbedPages[0], {
          fetcher,
          headers: { Referer: res.url || res.base + "/" }
        }).then(function(eRes) {
          if (!eRes.ok || !eRes.text) return [];
          const $e = cheerio.load(eRes.text);
          const found = [];
          $e("iframe").each(function(_, ifr) {
            const src = absoluteUrl($e(ifr).attr("src") || "", res.base);
            if (src && isUnpackableEmbed(src)) found.push(src);
          });
          return found;
        }) : Promise.resolve([]);
        return extraEmbedPromise.then(function(moreEmbeds) {
          const allEmbeds = embeds.concat(moreEmbeds);
          if (!allEmbeds.length) return [];
          return resolveEmbedCandidates(allEmbeds, res.base, fetcher).then(function(unpacked) {
            const combined = direct.concat(unpacked);
            const built = combined.map(function(c) {
              return buildStream({
                providerId: SITE_ID,
                providerLabel: PROVIDER_LABEL,
                url: c.url,
                quality: c.quality,
                itemTitle: pageTitle,
                referer: c.referer,
                language: "Arabic"
              });
            });
            return finalizeStreams(built);
          });
        });
      });
    }
    function fetchDetailsJson(siteBase, apiType, itemId, fetcher) {
      const base = String(siteBase || BASES[0]).replace(/\/+$/, "");
      const url = base + "/index.php?ajax_action=get_details&type=" + encodeURIComponent(apiType) + "&id=" + encodeURIComponent(String(itemId));
      return httpRequest(url, {
        fetcher,
        headers: {
          Referer: base + "/",
          "X-Requested-With": "XMLHttpRequest"
        }
      }).then(function(res) {
        if (!res.ok || !res.text) return null;
        try {
          const j = JSON.parse(res.text);
          if (j && j.success && j.data) return { data: j.data, base };
        } catch (_) {
        }
        return null;
      });
    }
    function fetchDetailsJsonAcrossBases(apiType, itemId, fetcher) {
      let idx = 0;
      function next() {
        if (idx >= BASES.length) return Promise.resolve(null);
        const base = BASES[idx++];
        return fetchDetailsJson(base, apiType, itemId, fetcher).then(function(det) {
          if (det) return det;
          return next();
        });
      }
      return next();
    }
    function extractStreamsFromDataNode(node, itemTitle, baseOrigin, fetcher) {
      const direct = [];
      const embeds = [];
      const fields = [
        "download_link_2",
        "download_link",
        "download_link_3",
        "watch_link",
        "watch_link_2",
        "watch_link_3",
        "watch_link_4"
      ];
      for (let i = 0; i < fields.length; i++) {
        if (node && node[fields[i]]) {
          collectFieldCandidates(node[fields[i]], baseOrigin, direct, embeds);
        }
      }
      return resolveEmbedCandidates(embeds, baseOrigin, fetcher).then(function(unpacked) {
        const combined = direct.concat(unpacked);
        const built = combined.map(function(c) {
          return buildStream({
            providerId: SITE_ID,
            providerLabel: PROVIDER_LABEL,
            url: c.url,
            quality: c.quality,
            itemTitle,
            referer: c.referer,
            language: "Arabic"
          });
        });
        return finalizeStreams(built);
      });
    }
    function findMatchingDbItem(list, tmdbMeta, mediaType, season) {
      let best = null;
      let bestScore = 0;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!item || item.id == null) continue;
        const itemSeason = extractSeasonNumber(item.title || "") || 1;
        if (mediaType === "tv" && Number(season) !== itemSeason) {
          continue;
        }
        let s = 0;
        if (tmdbMeta.posterPath && item.poster && String(item.poster).indexOf(tmdbMeta.posterPath) !== -1) {
          s = 200;
        } else {
          s = scoreCandidate(item.title || "", tmdbMeta, {
            mediaType,
            season,
            candidateYear: itemYear(item)
          });
        }
        if (s > bestScore) {
          bestScore = s;
          best = item;
        }
      }
      return bestScore >= 65 ? best : null;
    }
    function selectEpisodeNode(episodes, episodeNumber) {
      if (!Array.isArray(episodes)) return null;
      const target = Number(episodeNumber || 1);
      for (let i = 0; i < episodes.length; i++) {
        const ep = episodes[i];
        if (!ep) continue;
        const num = parseInt(String(ep.episode_number || ""), 10) || extractEpisodeNumber(ep.title || "");
        if (num === target) return ep;
      }
      return null;
    }
    function resolveBySiteItemId(siteBase, mediaType, itemId, season, episode, labelTitle, fetcher) {
      const apiType = mediaType === "tv" ? "series" : "movies";
      const detailsPromise = siteBase ? fetchDetailsJson(siteBase, apiType, itemId, fetcher) : fetchDetailsJsonAcrossBases(apiType, itemId, fetcher);
      return detailsPromise.then(function(det) {
        if (!det) return [];
        const data = det.data;
        const title = labelTitle || data.title || "";
        if (mediaType === "tv") {
          const epNode = selectEpisodeNode(data.episodes, episode);
          if (!epNode) return [];
          const epLabel = title + " S" + season + "E" + episode;
          return extractStreamsFromDataNode(epNode, epLabel, det.base, fetcher);
        }
        return extractStreamsFromDataNode(data, title, det.base, fetcher);
      });
    }
    function resolvePhpMelodySeriesEpisode(seriesId, season, episode, labelTitle, fetcher) {
      return fetchFirstReachable(BASES, "/view-serie.php?id=" + encodeURIComponent(String(seriesId)), {
        fetcher
      }).then(function(res) {
        if (!res || !res.text || res.text.indexOf("watch.php?vid=") === -1) return null;
        const epCards = parsePhpMelodyWatchCards(res.text, res.base);
        if (!epCards.length) return [];
        const targetEp = Number(episode || 1);
        let chosen = null;
        for (let i = 0; i < epCards.length; i++) {
          const num = extractEpisodeNumber(epCards[i].rawTitle) || i + 1;
          if (num === targetEp) {
            chosen = epCards[i];
            break;
          }
        }
        if (!chosen && targetEp >= 1 && targetEp <= epCards.length) {
          chosen = epCards[targetEp - 1];
        }
        if (!chosen) return [];
        const epLabel = labelTitle ? labelTitle + " S" + season + "E" + targetEp : chosen.title;
        return resolvePhpMelodyPlayVid(chosen.vid, epLabel, fetcher).then(function(streams) {
          return streams || [];
        });
      });
    }
    function searchPhpMelodyStreams(tmdbMeta, parsed, fetcher) {
      const queries = [];
      if (tmdbMeta.arabicTitle) queries.push(tmdbMeta.arabicTitle);
      if (tmdbMeta.primaryTitle && queries.indexOf(tmdbMeta.primaryTitle) === -1) {
        queries.push(tmdbMeta.primaryTitle);
      }
      if (!queries.length) return Promise.resolve(null);
      return fetchFirstReachable(BASES, "/search.php?keywords=" + encodeURIComponent(queries[0]), {
        fetcher
      }).then(function(sRes) {
        if (!sRes || !sRes.text) return null;
        const isMelody = sRes.text.indexOf("pm-search") !== -1 || sRes.text.indexOf("watch.php?vid=") !== -1 || sRes.text.indexOf("view-serie.php?id=") !== -1;
        if (!isMelody) return null;
        const label = tmdbMeta.primaryTitle + (tmdbMeta.year ? " (" + tmdbMeta.year + ")" : "");
        if (parsed.mediaType === "tv") {
          const seriesCards = parsePhpMelodySeriesCards(sRes.text, sRes.base);
          let bestSeries = null;
          let bestSeriesScore = 0;
          for (let i = 0; i < seriesCards.length; i++) {
            const sc = scoreCandidate(seriesCards[i].title, tmdbMeta, {
              mediaType: "tv",
              season: parsed.season,
              candidateYear: seriesCards[i].year
            });
            if (sc > bestSeriesScore) {
              bestSeriesScore = sc;
              bestSeries = seriesCards[i];
            }
          }
          if (bestSeries && bestSeriesScore >= 60) {
            return resolvePhpMelodySeriesEpisode(bestSeries.seriesId, parsed.season, parsed.episode, label, fetcher);
          }
          return [];
        }
        const watchCards = parsePhpMelodyWatchCards(sRes.text, sRes.base);
        let bestMovie = null;
        let bestMovieScore = 0;
        for (let j = 0; j < watchCards.length; j++) {
          if (/(?:مسلسل|الحلقة|الحلقه)/i.test(watchCards[j].rawTitle)) continue;
          const mScore = scoreCandidate(watchCards[j].title, tmdbMeta, {
            mediaType: "movie",
            candidateYear: watchCards[j].year
          });
          if (mScore > bestMovieScore) {
            bestMovieScore = mScore;
            bestMovie = watchCards[j];
          }
        }
        if (!bestMovie || bestMovieScore < 60) return [];
        return resolvePhpMelodyPlayVid(bestMovie.vid, label, fetcher).then(function(streams) {
          return streams || [];
        });
      });
    }
    function getStreams(id, mediaType, season, episode, fetcher) {
      return Promise.resolve().then(function() {
        const parsed = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (parsed.kind === "ignore") return [];
        if (parsed.kind === "custom") {
          if (parsed.subKind === "ep") {
            return resolvePhpMelodyPlayVid(parsed.slug, "", fetcher).then(function(streams) {
              return streams || [];
            });
          }
          if (parsed.subKind === "series") {
            return resolvePhpMelodySeriesEpisode(parsed.slug, parsed.season, parsed.episode, "", fetcher).then(function(melodyStreams) {
              if (melodyStreams !== null) return melodyStreams;
              if (!/^\d+$/.test(parsed.slug)) return [];
              return resolveBySiteItemId(null, "tv", parsed.slug, parsed.season, parsed.episode, "", fetcher);
            });
          }
          return resolvePhpMelodyPlayVid(parsed.slug, "", fetcher).then(function(melodyStreams) {
            if (melodyStreams !== null) return melodyStreams;
            if (!/^\d+$/.test(parsed.slug)) return [];
            return resolveBySiteItemId(null, "movie", parsed.slug, parsed.season, parsed.episode, "", fetcher);
          });
        }
        return fetchCinemetaMetadata(parsed.tmdbId, parsed.mediaType, fetcher).then(function(tmdbMeta) {
          if (!tmdbMeta) return [];
          return searchPhpMelodyStreams(tmdbMeta, parsed, fetcher).then(function(melodyStreams) {
            if (melodyStreams !== null) return melodyStreams;
            return fetchFirstReachable(BASES, "/", { fetcher }).then(function(homeRes) {
              if (!homeRes) return [];
              const db = extractDb(homeRes.text);
              const pool = parsed.mediaType === "tv" ? db.series : db.movies;
              const matched = findMatchingDbItem(pool, tmdbMeta, parsed.mediaType, parsed.season);
              if (!matched) return [];
              const label = tmdbMeta.primaryTitle + (tmdbMeta.year ? " (" + tmdbMeta.year + ")" : "");
              return resolveBySiteItemId(
                homeRes.base,
                parsed.mediaType,
                matched.id,
                parsed.season,
                parsed.episode,
                label,
                fetcher
              );
            });
          });
        });
      }).catch(function() {
        return [];
      });
    }
    function getLegacyDbCatalog(isSeries, skip, search, fetcher) {
      return fetchFirstReachable(BASES, "/", { fetcher }).then(function(res) {
        if (!res) return [];
        const db = extractDb(res.text);
        const list = isSeries ? db.series : db.movies;
        const filtered = [];
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          if (!item || item.id == null || !item.title) continue;
          if (isSeries && String(item.views) === "0" && String(item.is_recent) === "0" && item.category === "tv_show") continue;
          if (search && normalizeText(item.title).indexOf(search) === -1) continue;
          filtered.push(item);
        }
        return filtered.slice(skip, skip + 24).map(function(item) {
          const kind = isSeries ? "series" : "movie";
          return {
            id: toCustomId(SITE_ID, kind, String(item.id)),
            type: isSeries ? "series" : "movie",
            name: String(item.title),
            poster: absoluteUrl(item.poster, res.base) || void 0,
            description: item.description ? String(item.description) : void 0
          };
        });
      });
    }
    function dedupeWatchCards(cards) {
      const seen = {};
      const out = [];
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (!c || seen[c.vid]) continue;
        seen[c.vid] = true;
        out.push(c);
      }
      return out;
    }
    function dedupeSeriesCards(cards) {
      const seen = {};
      const out = [];
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (!c || seen[c.seriesId]) continue;
        seen[c.seriesId] = true;
        out.push(c);
      }
      return out;
    }
    var DEFAULT_AF_CURSOR_OWNER = {};
    var afMovieCursorByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var AF_MOVIE_CATS = ["arabic-movies-1", "aflamtorkya"];
    function getAfMovieCursor(fetcher) {
      if (!afMovieCursorByOwner) return { catIdx: 0, catPage: 1, base: "", lastSig: "" };
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_AF_CURSOR_OWNER;
      let cur = afMovieCursorByOwner.get(owner);
      if (!cur) {
        cur = { catIdx: 0, catPage: 1, base: "", lastSig: "" };
        afMovieCursorByOwner.set(owner, cur);
      }
      return cur;
    }
    function getCatalog(type, extra, fetcher) {
      const opts = extra || {};
      const isSeries = type === "series" || type === "tv";
      const skip = Math.max(0, parseInt(String(opts.skip || "0"), 10) || 0);
      const rawSearch = String(opts.search || "").trim();
      const normSearch = normalizeText(rawSearch);
      if (rawSearch) {
        let usedLegacySearch = false;
        const searchCacheKey = SITE_ID + ":" + (isSeries ? "series" : "movie") + ":q:" + rawSearch;
        return paginateCatalog({
          fetcher,
          cacheKey: searchCacheKey,
          skip,
          limit: 24,
          firstPage: 1,
          estimatedPageSize: 25,
          maxPagesPerCall: 4,
          fetchPage: function(page) {
            const sPath = "/search.php?keywords=" + encodeURIComponent(rawSearch) + (page > 1 ? "&page=" + page : "");
            return fetchFirstReachable(BASES, sPath, { fetcher }).then(function(sRes) {
              if (sRes && sRes.text && (sRes.text.indexOf("watch.php?vid=") !== -1 || sRes.text.indexOf("view-serie.php?id=") !== -1)) {
                if (isSeries) {
                  const sCards = parsePhpMelodySeriesCards(sRes.text, sRes.base);
                  if (sCards.length > 0) {
                    return {
                      items: sCards.map(function(s) {
                        return applyPosterShape({
                          id: toCustomId(SITE_ID, "series", s.seriesId),
                          type: "series",
                          name: s.title,
                          poster: s.poster
                        }, "landscape");
                      })
                    };
                  }
                } else {
                  const mCards = parsePhpMelodyWatchCards(sRes.text, sRes.base).filter(function(c) {
                    return !/(?:مسلسل|الحلقة|الحلقه)/i.test(c.rawTitle);
                  });
                  return {
                    items: mCards.map(function(c) {
                      return applyPosterShape({
                        id: toCustomId(SITE_ID, "movie", c.vid),
                        type: "movie",
                        name: c.title,
                        poster: c.poster
                      }, "landscape");
                    })
                  };
                }
              }
              if (page === 1) {
                usedLegacySearch = true;
              }
              return { items: [], hasMore: false };
            });
          }
        }).then(function(items) {
          if (usedLegacySearch && !items.length) {
            return getLegacyDbCatalog(isSeries, skip, normSearch, fetcher);
          }
          return items;
        });
      }
      if (isSeries) {
        let usedLegacySeries = false;
        return paginateCatalog({
          fetcher,
          cacheKey: SITE_ID + ":series:moslslat",
          skip,
          limit: 24,
          firstPage: 1,
          estimatedPageSize: 26,
          maxPagesPerCall: 4,
          fetchPage: function(page) {
            const path = "/moslslat.php" + (page > 1 ? "?page=" + page : "");
            return fetchFirstReachable(BASES, path, { fetcher }).then(function(res) {
              if (!res || !res.text || res.text.indexOf("view-serie.php?id=") === -1) {
                if (page === 1) usedLegacySeries = true;
                return { items: [], hasMore: false };
              }
              const cards = dedupeSeriesCards(parsePhpMelodySeriesCards(res.text, res.base));
              return {
                items: cards.map(function(s) {
                  return applyPosterShape({
                    id: toCustomId(SITE_ID, "series", s.seriesId),
                    type: "series",
                    name: s.title,
                    poster: s.poster
                  }, "landscape");
                })
              };
            });
          }
        }).then(function(items) {
          if (usedLegacySeries && !items.length) {
            return getLegacyDbCatalog(true, skip, normSearch, fetcher);
          }
          return items;
        });
      }
      let usedLegacyMovies = false;
      return paginateCatalog({
        fetcher,
        cacheKey: SITE_ID + ":movie:all",
        skip,
        limit: 24,
        firstPage: 1,
        estimatedPageSize: 25,
        maxPagesPerCall: 5,
        fetchPage: function(virtualPage) {
          const cur = getAfMovieCursor(fetcher);
          if (virtualPage === 1) {
            cur.catIdx = 0;
            cur.catPage = 1;
            cur.base = "";
            cur.lastSig = "";
          }
          function fetchCurrentCategoryPage() {
            if (cur.catIdx >= AF_MOVIE_CATS.length) {
              return Promise.resolve({ items: [], hasMore: false });
            }
            const cat = AF_MOVIE_CATS[cur.catIdx];
            const pageInCat = cur.catPage;
            const path = "/category.php?cat=" + cat + (pageInCat > 1 ? "&page=" + pageInCat : "");
            const reqPromise = cur.base ? httpRequest(cur.base + path, {
              fetcher,
              headers: { Referer: cur.base + "/" }
            }).then(function(r) {
              return r.ok && r.text ? { text: r.text, base: cur.base } : null;
            }) : fetchFirstReachable(BASES, path, { fetcher });
            return reqPromise.then(function(res) {
              const validPhp = Boolean(res && res.text && res.text.indexOf("watch.php?vid=") !== -1);
              if (!validPhp) {
                if (virtualPage === 1 && cur.catIdx === 0 && pageInCat === 1) {
                  usedLegacyMovies = true;
                  return { items: [], hasMore: false };
                }
                cur.catIdx++;
                cur.catPage = 1;
                cur.lastSig = "";
                return fetchCurrentCategoryPage();
              }
              if (!cur.base && res.base) cur.base = res.base;
              const cards = dedupeWatchCards(parsePhpMelodyWatchCards(res.text, res.base));
              const sig = cards.map(function(c) {
                return c.vid;
              }).slice(0, 8).join("|");
              if (!cards.length || cur.lastSig && sig === cur.lastSig) {
                cur.catIdx++;
                cur.catPage = 1;
                cur.lastSig = "";
                return fetchCurrentCategoryPage();
              }
              cur.lastSig = sig;
              cur.catPage = pageInCat + 1;
              return {
                items: cards.map(function(c) {
                  return applyPosterShape({
                    id: toCustomId(SITE_ID, "movie", c.vid),
                    type: "movie",
                    name: c.title,
                    poster: c.poster
                  }, "landscape");
                })
              };
            });
          }
          return fetchCurrentCategoryPage();
        }
      }).then(function(items) {
        if (usedLegacyMovies && !items.length) {
          return getLegacyDbCatalog(false, skip, normSearch, fetcher);
        }
        return items;
      });
    }
    function getMeta(type, customId, fetcher) {
      const parsed = fromCustomId(customId, SITE_ID);
      const isSeries = type === "series" || type === "tv" || parsed.kind === "series";
      if (isSeries) {
        return fetchFirstReachable(BASES, "/view-serie.php?id=" + encodeURIComponent(parsed.slug), {
          fetcher
        }).then(function(res) {
          if (res && res.text && res.text.indexOf("watch.php?vid=") !== -1) {
            const $ = cheerio.load(res.text);
            const seriesName = cleanDisplayTitle($("h1").first().text() || $("title").first().text() || parsed.slug) || parsed.slug;
            const seasonNum = extractSeasonNumber(seriesName) || 1;
            const epCards = parsePhpMelodyWatchCards(res.text, res.base);
            const ogImg = absoluteUrl($('meta[property="og:image"]').attr("content") || "", res.base);
            const poster = !isPlaceholderPoster(ogImg) && ogImg || epCards[0] && epCards[0].poster || void 0;
            const desc = ($('meta[name="description"]').attr("content") || "").trim() || void 0;
            return {
              id: customId,
              type: "series",
              name: seriesName,
              poster,
              background: poster,
              description: desc,
              videos: epCards.map(function(ep, idx) {
                const epNum = extractEpisodeNumber(ep.rawTitle) || idx + 1;
                return {
                  id: toCustomId(SITE_ID, "ep", ep.vid),
                  title: ep.title,
                  season: seasonNum,
                  episode: epNum,
                  thumbnail: ep.poster || poster
                };
              })
            };
          }
          return fetchDetailsJsonAcrossBases("series", parsed.slug, fetcher).then(function(det) {
            if (!det) return null;
            const d = det.data;
            const poster = absoluteUrl(d.poster, det.base) || void 0;
            const seasonNum = extractSeasonNumber(d.title || "") || 1;
            const eps = Array.isArray(d.episodes) ? d.episodes : [];
            return {
              id: customId,
              type: "series",
              name: String(d.title || parsed.slug),
              poster,
              background: absoluteUrl(d.backdrop || d.poster, det.base) || poster,
              description: d.description ? String(d.description) : void 0,
              videos: eps.map(function(ep, idx) {
                const epNum = parseInt(String(ep.episode_number || ""), 10) || extractEpisodeNumber(ep.title || "") || idx + 1;
                const rawThumb = absoluteUrl(ep.poster || ep.thumbnail || "", det.base);
                const epThumb = !isPlaceholderPoster(rawThumb) && rawThumb || poster;
                return {
                  id: customId + ":" + seasonNum + ":" + epNum,
                  title: String(ep.title || "Episode " + epNum),
                  season: seasonNum,
                  episode: epNum,
                  thumbnail: epThumb
                };
              })
            };
          });
        });
      }
      return fetchFirstReachable(BASES, "/watch.php?vid=" + encodeURIComponent(parsed.slug), {
        fetcher
      }).then(function(res) {
        if (res && res.text && (res.text.indexOf("play.php?vid=") !== -1 || res.text.indexOf("embed.php?vid=") !== -1)) {
          const $ = cheerio.load(res.text);
          const movieName = cleanDisplayTitle($("h1").first().text() || $('meta[property="og:title"]').attr("content") || parsed.slug) || parsed.slug;
          const ogImg = absoluteUrl($('meta[property="og:image"]').attr("content") || "", res.base);
          const poster = !isPlaceholderPoster(ogImg) ? ogImg : void 0;
          const desc = ($('meta[name="description"]').attr("content") || "").trim() || void 0;
          return {
            id: customId,
            type: "movie",
            name: movieName,
            poster,
            background: poster,
            description: desc,
            behaviorHints: { defaultVideoId: customId }
          };
        }
        return fetchDetailsJsonAcrossBases("movies", parsed.slug, fetcher).then(function(det) {
          if (!det) return null;
          const d = det.data;
          const poster = absoluteUrl(d.poster, det.base) || void 0;
          return {
            id: customId,
            type: "movie",
            name: String(d.title || parsed.slug),
            poster,
            background: absoluteUrl(d.backdrop || d.poster, det.base) || poster,
            description: d.description ? String(d.description) : void 0,
            behaviorHints: { defaultVideoId: customId }
          };
        });
      });
    }
    module2.exports = {
      SITE_ID,
      BASES,
      extractDb,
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

// src/providers/arabfleex-entry.js
var site = require_arabfleex();
var { createScraperSettingsHandler } = require_scraper_settings();
module.exports.getStreams = function(id, type, season, episode) {
  return site.getStreams(id, type, season, episode);
};
module.exports.onSettings = createScraperSettingsHandler({
  name: "ArabFleex",
  defaultDomain: "https://arabflix.icu",
  hasMp4: true
});
