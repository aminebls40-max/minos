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

// src/sites/yacinetv.js
var require_yacinetv = __commonJS({
  "src/sites/yacinetv.js"(exports2, module2) {
    var { toCustomId, fromCustomId, parseProviderInput } = require_ids();
    var { normalizeText, unescapeHtml } = require_arabic();
    var { absoluteUrl, originOf, httpRequest } = require_http();
    var { isDirectMp4, normalizeQuality, buildDeterministicFilename, finalizeStreams } = require_streams();
    var { slicePool } = require_paginate();
    var SITE_ID = "yacinetv";
    var PROVIDER_LABEL = "Yacine TV";
    var DEFAULT_API_BASE = typeof process !== "undefined" && process && process.env && process.env.YACINE_API_URL || "https://deft.ycnapi.com/api";
    var FALLBACK_API_BASE = "https://deft.ycnapi.com/api";
    var BASES = [DEFAULT_API_BASE, FALLBACK_API_BASE];
    var API_UA = "okhttp/4.12.0";
    var DEFAULT_STREAM_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
    var DEFAULT_STREAM_REFERER = "http://yacinneeee.live";
    var BASE_XOR_KEY = "c!xZj+N9&G@Ev@vw";
    var B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var DIRECTORY_TTL_MS = 30 * 60 * 1e3;
    var DEFAULT_YC_OWNER = {};
    var ycStateByOwner = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    var fallbackYcState = { activeBase: DEFAULT_API_BASE, directory: null, inFlight: null };
    function getYcState(fetcher) {
      if (!ycStateByOwner) return fallbackYcState;
      const owner = typeof fetcher === "function" ? fetcher : DEFAULT_YC_OWNER;
      let st = ycStateByOwner.get(owner);
      if (!st) {
        st = { activeBase: DEFAULT_API_BASE, directory: null, inFlight: null };
        ycStateByOwner.set(owner, st);
      }
      return st;
    }
    function stringToUtf8Bytes(str) {
      const encoded = encodeURIComponent(String(str == null ? "" : str));
      const bytes = [];
      for (let i = 0; i < encoded.length; i++) {
        if (encoded.charAt(i) === "%" && i + 2 < encoded.length) {
          bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
          i += 2;
        } else {
          bytes.push(encoded.charCodeAt(i) & 255);
        }
      }
      return bytes;
    }
    function base64ToBytes(b64) {
      const clean = String(b64 == null ? "" : b64).trim().replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
      const out = [];
      let buf = 0;
      let bits = 0;
      for (let i = 0; i < clean.length; i++) {
        const ch = clean.charAt(i);
        if (ch === "=") break;
        const val = B64_ALPHABET.indexOf(ch);
        if (val === -1) continue;
        buf = buf << 6 | val;
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          out.push(buf >> bits & 255);
        }
      }
      return out;
    }
    function utf8BytesToString(bytes) {
      let pct = "";
      for (let i = 0; i < bytes.length; i++) {
        const hex = (bytes[i] & 255).toString(16);
        pct += "%" + (hex.length < 2 ? "0" + hex : hex);
      }
      try {
        return decodeURIComponent(pct);
      } catch (_) {
        let raw = "";
        for (let j = 0; j < bytes.length; j++) raw += String.fromCharCode(bytes[j] & 255);
        return raw;
      }
    }
    function decryptYacinePayload(encryptedBase64, tHeader) {
      if (!encryptedBase64) return null;
      const keyBytes = stringToUtf8Bytes(BASE_XOR_KEY + String(tHeader == null ? "" : tHeader));
      if (!keyBytes.length) return null;
      const cipherBytes = base64ToBytes(encryptedBase64);
      if (!cipherBytes.length) return null;
      const plainBytes = new Array(cipherBytes.length);
      for (let i = 0; i < cipherBytes.length; i++) {
        plainBytes[i] = cipherBytes[i] ^ keyBytes[i % keyBytes.length];
      }
      const jsonText = utf8BytesToString(plainBytes).trim();
      if (!jsonText) return null;
      try {
        const parsed = JSON.parse(jsonText);
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch (_) {
        return null;
      }
    }
    function sanitizeHeaderAscii(val) {
      return String(val == null ? "" : val).replace(/[^\x20-\x7e]+/g, "").trim();
    }
    function toHttpBase(baseUrl) {
      return String(baseUrl || "").replace(/^https:\/\//i, "http://").replace(/\/+$/, "");
    }
    function toHttpsBase(baseUrl) {
      return String(baseUrl || "").replace(/^http:\/\//i, "https://").replace(/\/+$/, "");
    }
    function executeYacineRequest(baseUrl, relPath, fetcher, timeoutMs) {
      const cleanBase = String(baseUrl || "").replace(/\/+$/, "");
      const cleanPath = String(relPath || "").replace(/^\/+/, "");
      if (!cleanBase || !cleanPath) return Promise.resolve(null);
      return httpRequest(cleanBase + "/" + cleanPath, {
        fetcher,
        timeoutMs: timeoutMs || 6e3,
        headers: {
          "User-Agent": API_UA,
          "Accept": "application/json"
        }
      }).then(function(res) {
        if (!res.ok || res.status !== 200 || !res.text) return null;
        const tHeader = res.headers && res.headers.t || "";
        const parsed = decryptYacinePayload(res.text, tHeader);
        return parsed && Array.isArray(parsed.data) ? parsed : null;
      }).catch(function() {
        return null;
      });
    }
    function buildRotationCandidates(preferHttp, currentActiveBase) {
      const activeBase = currentActiveBase || DEFAULT_API_BASE;
      const list = [];
      function add(u) {
        if (!u) return;
        const norm = preferHttp ? toHttpBase(u) : toHttpsBase(u);
        if (list.indexOf(norm) === -1) list.push(norm);
      }
      add(activeBase);
      add(DEFAULT_API_BASE);
      add(FALLBACK_API_BASE);
      if (preferHttp) {
        const httpsPrimary = toHttpsBase(activeBase);
        if (list.indexOf(httpsPrimary) === -1) list.push(httpsPrimary);
      }
      return list;
    }
    function fetchYacine(relPath, fetcher, opts) {
      const state = getYcState(fetcher);
      const preferHttp = Boolean(opts && opts.preferHttp);
      const candidates = buildRotationCandidates(preferHttp, state.activeBase);
      let idx = 0;
      function tryNext() {
        if (idx >= candidates.length) return Promise.resolve(null);
        const base = candidates[idx++];
        const isForwardProbe = idx > 4;
        return executeYacineRequest(base, relPath, fetcher, isForwardProbe ? 2500 : 6e3).then(function(parsed) {
          if (parsed) {
            state.activeBase = toHttpsBase(base);
            return parsed;
          }
          return tryNext();
        });
      }
      return tryNext();
    }
    function isDuplicateLowResBeinCategory(catName) {
      return /bein\s+sports\s*\((?:720|360|244|240)p\)/i.test(String(catName || ""));
    }
    function matchCategoryByGenre(categories, genreText) {
      const normGenre = normalizeText(genreText);
      if (!normGenre || normGenre === "all" || normGenre === "all channels") return null;
      for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const normCat = normalizeText(cat.name);
        if (!normCat) continue;
        if (normCat === normGenre) return cat;
      }
      const compactGenre = normGenre.replace(/[^a-z0-9\u0600-\u06ff]+/g, "");
      if (!compactGenre) return null;
      for (let j = 0; j < categories.length; j++) {
        const cat2 = categories[j];
        const compactCat = normalizeText(cat2.name).replace(/[^a-z0-9\u0600-\u06ff]+/g, "");
        if (compactCat && (compactCat.indexOf(compactGenre) !== -1 || compactGenre.indexOf(compactCat) !== -1)) {
          return cat2;
        }
      }
      return null;
    }
    function normalizeChannelList(rawChannels, categoryName) {
      const list = Array.isArray(rawChannels) ? rawChannels : [];
      const out = [];
      for (let i = 0; i < list.length; i++) {
        const ch = list[i];
        if (!ch || ch.is_hide === 1 || ch.is_hide === true || ch.is_hide === "1") continue;
        const id = String(ch.id == null ? "" : ch.id).trim();
        const name = unescapeHtml(String(ch.name == null ? "" : ch.name)).replace(/\s+/g, " ").trim();
        if (!id || !/^[A-Za-z0-9_-]{1,32}$/.test(id) || !name) continue;
        out.push({
          id,
          name,
          logo: absoluteUrl(ch.logo || ""),
          categoryName: categoryName || ""
        });
      }
      return out;
    }
    function fetchDirectorySnapshot(fetcher) {
      const state = getYcState(fetcher);
      const now = Date.now();
      if (state.directory && state.directory.expiresAt > now) {
        return Promise.resolve(state.directory);
      }
      if (state.inFlight) {
        return state.inFlight;
      }
      const req = fetchYacine("categories", fetcher, { preferHttp: false }).then(function(catRes) {
        const categories = (catRes && Array.isArray(catRes.data) ? catRes.data : []).filter(function(c) {
          return c && c.id && c.name;
        }).map(function(c) {
          return {
            id: String(c.id).trim(),
            name: unescapeHtml(String(c.name)).replace(/\s+/g, " ").trim()
          };
        });
        if (!categories.length) {
          state.inFlight = null;
          return null;
        }
        return Promise.all(
          categories.map(function(cat) {
            return fetchYacine("categories/" + encodeURIComponent(cat.id) + "/channels", fetcher, { preferHttp: false }).then(function(chRes) {
              return {
                category: cat,
                channels: normalizeChannelList(chRes && chRes.data, cat.name)
              };
            });
          })
        ).then(function(groups) {
          state.inFlight = null;
          const byChannelId = {};
          const defaultChannels = [];
          const allChannels = [];
          const seenAll = {};
          const seenDef = {};
          for (let i = 0; i < groups.length; i++) {
            const g = groups[i];
            const skipDefault = isDuplicateLowResBeinCategory(g.category.name);
            for (let j = 0; j < g.channels.length; j++) {
              const ch = g.channels[j];
              if (!byChannelId[ch.id]) byChannelId[ch.id] = ch;
              if (!seenAll[ch.id]) {
                seenAll[ch.id] = true;
                allChannels.push(ch);
              }
              if (!skipDefault && !seenDef[ch.id]) {
                seenDef[ch.id] = true;
                defaultChannels.push(ch);
              }
            }
          }
          const snap = {
            categories,
            groups,
            byChannelId,
            defaultChannels: defaultChannels.length ? defaultChannels : allChannels,
            allChannels,
            expiresAt: Date.now() + DIRECTORY_TTL_MS
          };
          if (allChannels.length > 0) {
            state.directory = snap;
          }
          return snap;
        });
      }).catch(function() {
        state.inFlight = null;
        return null;
      });
      state.inFlight = req;
      return req;
    }
    function resolveVarieRedirectIfNeeded(streamUrl, referer, userAgent, fetcher) {
      if (String(streamUrl || "").indexOf("varie-redirect.com") === -1) {
        return Promise.resolve(streamUrl);
      }
      return httpRequest(streamUrl, {
        fetcher,
        timeoutMs: 5e3,
        headers: {
          "User-Agent": userAgent,
          "Referer": referer
        }
      }).then(function(res) {
        if (res && res.headers && res.headers.location) {
          return absoluteUrl(res.headers.location, streamUrl) || streamUrl;
        }
        if (res && res.url && res.url !== streamUrl) {
          return res.url;
        }
        return streamUrl;
      }).catch(function() {
        return streamUrl;
      });
    }
    function buildLiveStreamEntry(item, index, fetcher) {
      if (!item || typeof item !== "object") return Promise.resolve(null);
      const rawUrl = String(item.url || "").replace("www.elahmad.coo", "www.elahmad.com").trim();
      const initialUrl = absoluteUrl(rawUrl);
      if (!initialUrl) return Promise.resolve(null);
      const customHeaders = {};
      if (item.headers && typeof item.headers === "object") {
        const hKeys = Object.keys(item.headers);
        for (let i = 0; i < hKeys.length; i++) {
          const k = sanitizeHeaderAscii(hKeys[i]);
          const v = item.headers[hKeys[i]];
          if (k && typeof v === "string") {
            const cleanV = sanitizeHeaderAscii(v);
            if (cleanV) customHeaders[k] = cleanV;
          }
        }
      }
      const userAgent = customHeaders["User-Agent"] || customHeaders["user-agent"] || sanitizeHeaderAscii(item.user_agent) || DEFAULT_STREAM_UA;
      delete customHeaders["user-agent"];
      const rawRef = customHeaders.Referer || customHeaders.referer || (item.referer != null ? String(item.referer) : DEFAULT_STREAM_REFERER);
      delete customHeaders.referer;
      const referer = sanitizeHeaderAscii(rawRef);
      return resolveVarieRedirectIfNeeded(initialUrl, referer, userAgent, fetcher).then(function(finalUrl) {
        const cleanUrl = absoluteUrl(finalUrl);
        if (!cleanUrl) return null;
        const labelRaw = unescapeHtml(String(item.name || "Server " + (index + 1))).replace(/\s+/g, " ").trim();
        const type = isDirectMp4(cleanUrl) ? "mp4" : "hls";
        const quality = normalizeQuality(labelRaw, cleanUrl);
        const tag = type === "mp4" ? "[MP4]" : "[HLS]";
        const headers = Object.assign({}, customHeaders, {
          "User-Agent": userAgent
        });
        if (referer) {
          headers.Referer = referer;
          const orig = originOf(referer);
          if (orig) headers.Origin = orig;
        }
        return {
          name: PROVIDER_LABEL + " \u2022 " + (quality !== "Auto" ? quality : labelRaw) + " " + tag,
          title: labelRaw + " \u2022 Live Stream",
          description: labelRaw + "\n" + quality + " \u2022 \u0628\u062B \u0645\u0628\u0627\u0634\u0631 \u2022 Live HLS",
          filename: buildDeterministicFilename(SITE_ID, cleanUrl, labelRaw, quality, type),
          provider: SITE_ID,
          url: cleanUrl,
          quality,
          type,
          language: "\u0628\u062B \u0645\u0628\u0627\u0634\u0631",
          headers
        };
      });
    }
    function getStreams(id, mediaType, season, episode, fetcher) {
      return Promise.resolve().then(function() {
        const parsed = parseProviderInput(id, mediaType, season, episode, SITE_ID);
        if (parsed.kind !== "custom") return [];
        const channelId = String(parsed.slug || "").trim();
        if (!/^[A-Za-z0-9_-]{1,32}$/.test(channelId)) return [];
        return fetchYacine("channel/" + encodeURIComponent(channelId), fetcher, { preferHttp: true }).then(function(res) {
          const items = res && Array.isArray(res.data) ? res.data : [];
          if (!items.length) return [];
          return Promise.all(
            items.slice(0, 6).map(function(entry, idx) {
              return buildLiveStreamEntry(entry, idx, fetcher);
            })
          ).then(function(built) {
            return finalizeStreams(built.filter(Boolean));
          });
        });
      }).catch(function() {
        return [];
      });
    }
    function toChannelMetaSummary(ch) {
      let customId;
      try {
        customId = toCustomId(SITE_ID, "movie", ch.id);
      } catch (_) {
        return null;
      }
      return {
        id: customId,
        type: "movie",
        name: ch.name,
        poster: ch.logo || void 0,
        posterShape: "square",
        description: ch.categoryName || "Live TV"
      };
    }
    function getCatalog(type, extra, fetcher) {
      const opts = extra || {};
      if (type && type !== "movie") return Promise.resolve([]);
      const skip = Math.max(0, parseInt(String(opts.skip || "0"), 10) || 0);
      const search = String(opts.search || "").trim();
      const genre = String(opts.genre || opts.category || "").trim();
      if (!search && genre && normalizeText(genre) !== "all") {
        return fetchYacine("categories", fetcher, { preferHttp: false }).then(function(catRes) {
          const cats = (catRes && Array.isArray(catRes.data) ? catRes.data : []).filter(function(c) {
            return c && c.id && c.name;
          });
          const matched = matchCategoryByGenre(cats, genre);
          if (!matched) return [];
          return fetchYacine("categories/" + encodeURIComponent(String(matched.id)) + "/channels", fetcher, { preferHttp: false }).then(function(chRes) {
            const channels = normalizeChannelList(chRes && chRes.data, String(matched.name));
            const yState = getYcState(fetcher);
            if (yState.directory) {
              for (let i = 0; i < channels.length; i++) {
                yState.directory.byChannelId[channels[i].id] = channels[i];
              }
            }
            const validMetas = [];
            for (let j = 0; j < channels.length; j++) {
              const m = toChannelMetaSummary(channels[j]);
              if (m) validMetas.push(m);
            }
            return slicePool(validMetas, skip, 24);
          });
        }).catch(function() {
          return [];
        });
      }
      return fetchDirectorySnapshot(fetcher).then(function(snap) {
        if (!snap) return [];
        let pool = search ? snap.allChannels : snap.defaultChannels;
        if (search) {
          const needle = normalizeText(search);
          pool = pool.filter(function(ch) {
            return normalizeText(ch.name).indexOf(needle) !== -1;
          });
        }
        const validMetas = [];
        for (let i = 0; i < pool.length; i++) {
          const m = toChannelMetaSummary(pool[i]);
          if (m) validMetas.push(m);
        }
        return slicePool(validMetas, skip, 24);
      }).catch(function() {
        return [];
      });
    }
    function getMeta(type, customId, fetcher) {
      const parsed = fromCustomId(customId, SITE_ID);
      const channelId = String(parsed.slug || "").trim();
      if (!/^[A-Za-z0-9_-]{1,32}$/.test(channelId)) return Promise.resolve(null);
      const yState = getYcState(fetcher);
      const fastHit = yState.directory && yState.directory.byChannelId && yState.directory.byChannelId[channelId];
      const lookupPromise = fastHit ? Promise.resolve(fastHit) : fetchDirectorySnapshot(fetcher).then(function(snap) {
        return snap && snap.byChannelId && snap.byChannelId[channelId] || null;
      });
      return lookupPromise.then(function(ch) {
        const title = ch && ch.name || "Channel " + channelId;
        const logo = ch && ch.logo || void 0;
        return {
          id: customId,
          type: "movie",
          name: title,
          poster: logo,
          posterShape: "square",
          background: logo,
          description: "\u0634\u0627\u0647\u062F \u0628\u062B \u0645\u0628\u0627\u0634\u0631 \u0644\u0642\u0646\u0627\u0629 " + title,
          behaviorHints: { defaultVideoId: customId }
        };
      }).catch(function() {
        return null;
      });
    }
    module2.exports = {
      SITE_ID,
      BASES,
      decryptYacinePayload,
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

// src/providers/yacinetv-entry.js
var site = require_yacinetv();
var { createScraperSettingsHandler } = require_scraper_settings();
module.exports.getStreams = function(id, type, season, episode) {
  return site.getStreams(id, type, season, episode);
};
module.exports.onSettings = createScraperSettingsHandler({
  name: "Yacine TV",
  hasMp4: false,
  isLive: true,
  info: "Live Arabic, sports, news, and entertainment HLS channels."
});
