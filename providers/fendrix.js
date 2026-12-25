function getStreams(tmdbId, mediaType, season, episode) {
  var PROVIDER = "Cinejoy";
  var BASE_URL = "https://cinejoy.pk";
  var API_BASE = ["https://api.wing.st", "https://api.shegu.st"];
  var TMDB_API = "https://api.themoviedb.org/3";
  var TMDB_KEY = (typeof TMDB_API_KEY !== "undefined" && TMDB_API_KEY) || "307b7b8ef035c6aa336900aef4e203bd";
  var USER_AGENT = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36";
  var IS_TV = typeof setTimeout === "undefined" && typeof TextEncoder === "undefined" && typeof crypto === "undefined";
  var IS_SMART = String(fetch).indexOf("__nuvioNativeFetch") !== -1;
  var BLOCKING = IS_TV && !IS_SMART;
  var HEADERS = { "Origin": BASE_URL, "Referer": BASE_URL + "/", "User-Agent": USER_AGENT };
  var SERVERS = ["Nebula", "Light", "Sirius"];

  mediaType = String(mediaType || "").toLowerCase().trim();
  if (mediaType === "series" || mediaType === "show" || mediaType === "other") mediaType = "tv";

  function runAll(list, fn) {
    var results = new Array(list.length);
    var next = 0;
    var workers = [];
    var width = BLOCKING ? 1 : IS_SMART ? 4 : list.length;

    function worker() {
      var i = next;
      if (i >= list.length) return Promise.resolve();
      next += 1;
      return Promise.resolve()
        .then(function () { return fn(list[i]); })
        .then(function (r) { results[i] = r; }, function () { results[i] = null; })
        .then(worker);
    }

    while (workers.length < width && workers.length < list.length) workers.push(worker());
    return Promise.all(workers).then(function () { return results; });
  }

  function isCount(value) {
    return isFinite(value) && Math.floor(value) === value && value >= 1;
  }

  function buildQuery() {
    var id = String(tmdbId || "").trim();
    var isTv = mediaType === "tv";
    if (!/^\d+$/.test(id)) return null;
    if (!isTv && mediaType !== "movie") return null;
    if (isTv && (season == null || episode == null)) return null;
    if (isTv && (!isCount(Number(season)) || !isCount(Number(episode)))) return null;
    return {
      type: mediaType,
      id: id,
      season: isTv ? Number(season) : 1,
      episode: isTv ? Number(episode) : 1
    };
  }

  function fetchResponse(url, options) {
    return Promise.resolve()
      .then(function () { return fetch(url, options); })
      .then(null, function () { return null; });
  }

  function fetchJson(url, headers) {
    return fetchResponse(url, { headers: headers }).then(function (res) {
      return res && res.ok ? res.json() : null;
    }).then(null, function () {
      return null;
    });
  }

  function fetchText(url, headers) {
    return fetchResponse(url, { headers: headers }).then(function (res) {
      return res && res.ok ? res.text() : null;
    }).then(null, function () {
      return null;
    });
  }

  function fetchTmdbInfo(id, type) {
    var url = TMDB_API + "/" + type + "/" + id + "?api_key=" + encodeURIComponent(TMDB_KEY) + "&append_to_response=external_ids";
    return fetchJson(url, { "Accept": "application/json", "User-Agent": USER_AGENT }).then(function (data) {
      var isTv = type === "tv";
      var date = data && (isTv ? data.first_air_date : data.release_date);
      return {
        title: (data && (isTv ? data.name || data.original_name : data.title || data.original_title)) || "",
        year: date ? String(date).slice(0, 4) : "",
        imdbId: (data && data.external_ids && data.external_ids.imdb_id) || ""
      };
    });
  }

  function decodeBase64(input) {
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var data = String(input || "").replace(/-/g, "+").replace(/_/g, "/");
    while (data.length % 4) data += "=";
    data = data.replace(/[\t\n\f\r ]/g, "");
    if (data.length % 4 === 0) data = data.replace(/==?$/, "");
    if (data.length % 4 === 1 || /[^A-Za-z0-9+\/]/.test(data)) throw new Error("base64");
    var bytes = [];
    var buffer = 0;
    var bits = 0;
    for (var i = 0; i < data.length; i++) {
      buffer = (buffer << 6) | alphabet.indexOf(data.charAt(i));
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes.push((buffer >> bits) & 255);
        buffer = buffer & ((1 << bits) - 1);
      }
    }
    return bytes;
  }

  function decodeUtf8(bytes) {
    var text = "";
    var i = bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191 ? 3 : 0;
    while (i < bytes.length) {
      var first = bytes[i++];
      var extra = first >= 194 && first <= 223 ? 1 : first >= 224 && first <= 239 ? 2 : first >= 240 && first <= 244 ? 3 : 0;
      if (first < 128) {
        text += String.fromCharCode(first);
        continue;
      }
      if (!extra) {
        text += "\uFFFD";
        continue;
      }
      var point = first & (63 >> extra);
      var valid = true;
      for (var k = 0; k < extra; k++) {
        var next = bytes[i + k];
        if (next === undefined || (next & 192) !== 128) {
          valid = false;
          break;
        }
        point = (point << 6) | (next & 63);
      }
      var floor = extra === 1 ? 128 : extra === 2 ? 2048 : 65536;
      if (!valid || point < floor || point > 1114111 || (point >= 55296 && point <= 57343)) {
        text += "\uFFFD";
        continue;
      }
      i += extra;
      if (point >= 65536) {
        point -= 65536;
        text += String.fromCharCode(55296 + (point >> 10), 56320 + (point & 1023));
      } else {
        text += String.fromCharCode(point);
      }
    }
    return text;
  }

  function toWords(bytes) {
    var words = [];
    for (var i = 0; i < 16; i += 4) {
      words.push((((bytes[i] || 0) << 24) | ((bytes[i + 1] || 0) << 16) | ((bytes[i + 2] || 0) << 8) | (bytes[i + 3] || 0)) >>> 0);
    }
    return words;
  }

  function toBytes(words) {
    var bytes = [];
    for (var i = 0; i < 4; i++) {
      bytes.push((words[i] >>> 24) & 255, (words[i] >>> 16) & 255, (words[i] >>> 8) & 255, words[i] & 255);
    }
    return bytes;
  }

  function xtime(x) {
    return ((x << 1) ^ ((x & 128) ? 27 : 0)) & 255;
  }

  function buildSbox() {
    function rotateLeft(value, shift) {
      return ((value << shift) | (value >> (8 - shift))) & 255;
    }

    var box = [];
    var p = 1;
    var q = 1;
    do {
      p = (p ^ (p << 1) ^ ((p & 128) ? 27 : 0)) & 255;
      q = (q ^ (q << 1)) & 255;
      q = (q ^ (q << 2)) & 255;
      q = (q ^ (q << 4)) & 255;
      if (q & 128) q ^= 9;
      box[p] = (q ^ rotateLeft(q, 1) ^ rotateLeft(q, 2) ^ rotateLeft(q, 3) ^ rotateLeft(q, 4) ^ 99) & 255;
    } while (p !== 1);
    box[0] = 99;
    return box;
  }

  function substituteWord(sbox, word) {
    return word.map(function (value) { return sbox[value]; });
  }

  function expandKey(sbox, key) {
    var keyWords = key.length / 4;
    var rounds = keyWords + 6;
    var words = new Array(4 * (rounds + 1));
    var rcon = 1;
    var i;
    for (i = 0; i < keyWords; i++) words[i] = key.slice(i * 4, i * 4 + 4);
    for (i = keyWords; i < words.length; i++) {
      var temp = words[i - 1].slice();
      if (i % keyWords === 0) {
        temp = substituteWord(sbox, [temp[1], temp[2], temp[3], temp[0]]);
        temp[0] ^= rcon;
        rcon = xtime(rcon);
      } else if (keyWords > 6 && i % keyWords === 4) {
        temp = substituteWord(sbox, temp);
      }
      var previous = words[i - keyWords];
      words[i] = [previous[0] ^ temp[0], previous[1] ^ temp[1], previous[2] ^ temp[2], previous[3] ^ temp[3]];
    }
    return { words: words, rounds: rounds, sbox: sbox };
  }

  function addRoundKey(state, words, round) {
    for (var i = 0; i < 16; i++) state[i] ^= words[round * 4 + (i >> 2)][i & 3];
  }

  function mixColumn(state, at) {
    var a = state[at];
    var b = state[at + 1];
    var c = state[at + 2];
    var d = state[at + 3];
    state[at] = xtime(a) ^ (xtime(b) ^ b) ^ c ^ d;
    state[at + 1] = a ^ xtime(b) ^ (xtime(c) ^ c) ^ d;
    state[at + 2] = a ^ b ^ xtime(c) ^ (xtime(d) ^ d);
    state[at + 3] = (xtime(a) ^ a) ^ b ^ c ^ xtime(d);
  }

  function subShift(state, sbox) {
    var source = state.slice();
    for (var i = 0; i < 16; i++) state[i] = sbox[source[(i * 5) % 16]];
  }

  function encryptBlock(block, schedule) {
    var state = block.slice();
    addRoundKey(state, schedule.words, 0);
    for (var round = 1; round < schedule.rounds; round++) {
      subShift(state, schedule.sbox);
      for (var i = 0; i < 16; i += 4) mixColumn(state, i);
      addRoundKey(state, schedule.words, round);
    }
    subShift(state, schedule.sbox);
    addRoundKey(state, schedule.words, schedule.rounds);
    return state;
  }

  function multiply(x, y) {
    var product = [0, 0, 0, 0];
    var shifted = x.slice();
    for (var bit = 0; bit < 128; bit++) {
      if ((y[bit >> 5] >>> (31 - (bit & 31))) & 1) {
        for (var i = 0; i < 4; i++) product[i] = (product[i] ^ shifted[i]) >>> 0;
      }
      var low = shifted[3] & 1;
      shifted[3] = ((shifted[3] >>> 1) | (shifted[2] << 31)) >>> 0;
      shifted[2] = ((shifted[2] >>> 1) | (shifted[1] << 31)) >>> 0;
      shifted[1] = ((shifted[1] >>> 1) | (shifted[0] << 31)) >>> 0;
      shifted[0] = shifted[0] >>> 1;
      if (low) shifted[0] = (shifted[0] ^ 3774873600) >>> 0;
    }
    return product;
  }

  function ghash(hash, subkey, data) {
    for (var i = 0; i < data.length; i += 16) {
      var block = toWords(data.slice(i, i + 16));
      hash = multiply([
        (hash[0] ^ block[0]) >>> 0,
        (hash[1] ^ block[1]) >>> 0,
        (hash[2] ^ block[2]) >>> 0,
        (hash[3] ^ block[3]) >>> 0
      ], subkey);
    }
    return hash;
  }

  function incrementCounter(counter) {
    var result = counter.slice();
    for (var i = 15; i >= 12; i--) {
      result[i] = (result[i] + 1) & 255;
      if (result[i]) break;
    }
    return result;
  }

  function decryptResponse(data, session) {
    var iv = data.slice(0, 12);
    var sealed = data.slice(12);
    if (iv.length !== 12 || sealed.length < 16) throw new Error("input");
    var schedule = expandKey(buildSbox(), session.key);
    var subkey = toWords(encryptBlock([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], schedule));
    var first = iv.concat([0, 0, 0, 1]);
    var body = sealed.slice(0, sealed.length - 16);
    var tag = sealed.slice(sealed.length - 16);
    var hash = ghash(ghash([0, 0, 0, 0], subkey, session.aad), subkey, body);
    var aadBits = session.aad.length * 8;
    var bodyBits = body.length * 8;
    hash = ghash(hash, subkey, toBytes([
      Math.floor(aadBits / 4294967296), aadBits % 4294967296,
      Math.floor(bodyBits / 4294967296), bodyBits % 4294967296
    ]));
    var digest = toBytes(hash);
    var mask = encryptBlock(first, schedule);
    var mismatch = 0;
    for (var i = 0; i < 16; i++) mismatch |= tag[i] ^ mask[i] ^ digest[i];
    if (mismatch !== 0) throw new Error("tag");
    var plain = [];
    var counter = incrementCounter(first);
    for (var at = 0; at < body.length; at += 16) {
      var stream = encryptBlock(counter, schedule);
      for (var j = 0; j < 16 && at + j < body.length; j++) plain[at + j] = body[at + j] ^ stream[j];
      counter = incrementCounter(counter);
    }
    return decodeUtf8(plain);
  }

  function createSession(server, query, info) {
    var isTv = query.type === "tv";
    var url = "https://api.shegu.xyz/?type=" + (isTv ? "series" : "movie") + "&tmdb=" + query.id + "&server=" + server;
    if (isTv) url += "&season=" + query.season + "&episode=" + query.episode;
    if (info.title) url += "&title=" + encodeURIComponent(info.title);
    if (info.year) url += "&year=" + info.year;
    if (info.imdbId) url += "&imdb=" + info.imdbId;
    var proxy = "https://enc-dec.app/api/enc-cinejoy?url=" + encodeURIComponent(url);

    return fetchJson(proxy, { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }).then(function (data) {
      if (!data || data.status !== 200 || !data.result) return null;
      return {
        body: decodeBase64(data.result.data),
        key: decodeBase64(data.result.state.responseKey),
        aad: decodeBase64(data.result.state.aad)
      };
    });
  }

  function readEndpoint(endpoint, options, session, server) {
    return fetchResponse(endpoint + "/g", options).then(function (res) {
      if (!res || !res.ok) return null;
      return res.arrayBuffer().then(function (buffer) {
        var payload = JSON.parse(decryptResponse(Array.prototype.slice.call(new Uint8Array(buffer)), session));
        var items = (payload && payload.data && payload.data.stream) || [];
        if (!Array.isArray(items)) return null;
        return items
          .filter(function (item) { return item && typeof item === "object"; })
          .map(function (item) { return { item: item, server: server }; });
      });
    }).then(null, function () {
      return null;
    });
  }

  function tryMirrors(i, options, session, server) {
    if (i >= API_BASE.length) return Promise.resolve(null);
    return readEndpoint(API_BASE[i], options, session, server).then(function (entries) {
      return entries ? entries : tryMirrors(i + 1, options, session, server);
    });
  }

  function readServer(server, query, info) {
    return createSession(server, query, info).then(function (session) {
      if (!session) return null;
      return tryMirrors(0, {
        method: "POST",
        body: new Uint8Array(session.body),
        headers: {
          "Origin": BASE_URL,
          "Referer": BASE_URL + "/",
          "User-Agent": USER_AGENT,
          "Content-Type": "application/octet-stream"
        }
      }, session, server);
    }).then(null, function () {
      return null;
    });
  }

  function fetchServers(query, info) {
    function run(list) {
      return runAll(list, function (server) { return readServer(server, query, info); });
    }

    if (!BLOCKING) return run(SERVERS);
    return run(SERVERS.slice(0, 1)).then(function (first) {
      if (first[0] === null) return first;
      return run(SERVERS.slice(1)).then(function (rest) { return first.concat(rest); });
    });
  }

  function toAbsoluteUrl(url, base) {
    if (url.indexOf("http") === 0) return url;
    var parts = base.match(/^([a-z][a-z0-9+.\-]*:)\/\/([^\/?#]*)([^?#]*)/i);
    if (!parts) throw new Error("url");
    if (url.indexOf("//") === 0) return parts[1] + url;
    var path = url.indexOf("/") === 0 ? url : parts[3].slice(0, parts[3].lastIndexOf("/") + 1) + url;
    var tail = path.match(/[?#][\s\S]*$/);
    var segments = path.replace(/[?#][\s\S]*$/, "").split("/");
    var resolved = [];
    segments.forEach(function (segment, index) {
      if (segment === "." || segment === "..") {
        if (segment === ".." && resolved.length > 1) resolved.pop();
        if (index === segments.length - 1) resolved.push("");
        return;
      }
      resolved.push(segment);
    });
    return parts[1] + "//" + parts[2] + resolved.join("/") + (tail ? tail[0] : "");
  }

  function parseVariants(text, base) {
    var variants = [];
    var height = null;
    text.split("\n").forEach(function (raw) {
      var line = raw.trim();
      if (line.indexOf("#EXT-X-STREAM-INF:") === 0) {
        var match = line.match(/RESOLUTION=(\d+)x(\d+)/i);
        height = match ? Number(match[2]) : 0;
      } else if (line && line.indexOf("#") !== 0 && height !== null) {
        variants.push({ height: height, url: toAbsoluteUrl(line, base) });
        height = null;
      }
    });
    return variants;
  }

  function qualityOf(text) {
    var value = String(text || "").toLowerCase();
    if (value.indexOf("2160") !== -1 || value.indexOf("4k") !== -1) return "2160p";
    if (value.indexOf("1080") !== -1 || value.indexOf("fhd") !== -1) return "1080p";
    return "Auto";
  }

  function parseSubtitles(tracks) {
    if (!Array.isArray(tracks)) return [];
    return tracks.map(function (track) {
      var label = track && (track.language || track.id);
      return {
        url: track && typeof track.url === "string" ? track.url.trim() : "",
        language: String(label || "en").toLowerCase(),
        name: String(label || "Subtitle")
      };
    }).filter(function (track) { return track.url; });
  }

  function resolveEntry(entry) {
    var item = entry.item;
    var subtitles = parseSubtitles(item.captions);
    var label = PROVIDER + " \u2022 " + entry.server;
    var rows = [];

    function addRow(url, quality, isHls) {
      rows.push({ label: label, url: url, quality: quality, isHls: isHls, subtitles: subtitles });
    }

    if (item.type === "hls" && item.playlist) {
      return fetchText(item.playlist, HEADERS).then(function (text) {
        if (text === null) return rows;
        var variants = parseVariants(text, item.playlist);
        if (/#EXT-X-MEDIA\s*:\s*TYPE=AUDIO/i.test(text)) {
          var top = variants.reduce(function (max, v) { return v.height > max ? v.height : max; }, 0);
          addRow(item.playlist, top >= 2160 ? "2160p" : top === 1080 ? "1080p" : top === 720 ? "720p" : "Auto", true);
        } else {
          variants.forEach(function (v) {
            if (v.height === 2160 || v.height === 1080) addRow(v.url, v.height === 2160 ? "2160p" : "1080p", true);
          });
        }
        return rows;
      });
    }

    if (item.type === "file" && item.qualities && typeof item.qualities === "object") {
      Object.keys(item.qualities).forEach(function (key) {
        var url = item.qualities[key] && item.qualities[key].url;
        if (url && String(url).indexOf("http") === 0 && qualityOf(key) !== "Auto") addRow(url, qualityOf(key), false);
      });
    }
    return Promise.resolve(rows);
  }

  function flatten(lists) {
    return lists.reduce(function (all, list) { return all.concat(list || []); }, []);
  }

  function dedupe(rows) {
    var seen = Object.create(null);
    return rows.filter(function (row) {
      if (seen[row.url]) return false;
      seen[row.url] = true;
      return true;
    });
  }

  function rank(rows) {
    var weight = { "2160p": 2, "1080p": 1 };
    return rows
      .map(function (row, index) { return { row: row, index: index }; })
      .sort(function (a, b) {
        return (weight[b.row.quality] || 0) - (weight[a.row.quality] || 0) || a.index - b.index;
      })
      .map(function (entry) { return entry.row; });
  }

  function buildSortTag(score) {
    var bits = Math.max(0, 11099 - score).toString(2);
    while (bits.length < 20) bits = "0" + bits;
    return bits.split("").map(function (bit) {
      return bit === "1" ? "\uFEFF" : "\u200B";
    }).join("");
  }

  function toStream(row, position, rows) {
    var label = (IS_SMART || (IS_TV && mediaType === "tv") ? "" : buildSortTag(rows.length - position)) + row.label;
    var stream = {
      name: label,
      title: label,
      url: row.url,
      quality: row.quality,
      headers: HEADERS
    };
    if (row.isHls) stream.type = "hls";
    if (row.subtitles.length) stream.subtitles = row.subtitles;
    return stream;
  }

  try {
    var query = buildQuery();
    if (!query) return Promise.resolve([]);

    return fetchTmdbInfo(query.id, query.type).then(function (info) {
      return fetchServers(query, info);
    }).then(function (lists) {
      return runAll(flatten(lists), resolveEntry);
    }).then(function (lists) {
      return rank(dedupe(flatten(lists))).map(toStream);
    }).then(null, function () {
      return [];
    });
  } catch (e) {
    return Promise.resolve([]);
  }
}

module.exports = { getStreams: getStreams };