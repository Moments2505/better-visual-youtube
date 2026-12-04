/**
 * YouTube Liquid Glass - tint-sampler (Lead-owned).
 * Samples the ACTIVE video frame (or consumes frames pushed through the
 * unified Ambient Single Frame Bus, or falls back to the first visible
 * thumbnail off the watch page) and derives one usable surface colour.
 *
 * Contract: window.YLG_TINT
 *   init(settings)           install / reconfigure; idempotent
 *   teardown()               cancel every timer/observer/listener
 *   sample()                 force one sample now (returns {r,g,b} or null)
 *   ingestFrameColor(r,g,b)  consume off-main-thread RGB from Ambient worker (0 readback)
 *   ingestCanvasIfNeeded(el) sample from tiny downscaled Ambient buffer when due
 *   isFedByAmbient()         true while Ambient Frame Bus has delivered a fresh colour
 *   color()                  last adjusted colour {r,g,b} or null
 *   stats()                  { externalHits, localReads, fedByAmbient }
 *
 * It writes NOTHING to storage and never styles the video. Sampling fails
 * closed (returns null) for protected media and cross-origin images.
 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  if (root.YLG_TINT) return;

  var W = 24, H = 14;
  var active = false;
  var timer = null;
  var observer = null;
  var video = null;
  var rvfcId = null;
  var last = null;
  var lastRun = 0;
  var lastExternalAt = 0;
  var externalHits = 0;
  var localReads = 0;
  var inFlight = false;
  var lastPointerAt = 0;
  var canvas = null;
  var ctx = null;
  var allowThumbFallback = false;
  var artSrc = "";
  var artReady = false;
  var artFailedSrc = "";
  var artColor = null;
  var artProbe = null;
  var MIN_INTERVAL = 700;          // ≤ ~1.4 Hz; a colour wash does not need more
  var ASYNC_MIN_INTERVAL = 1500;   // lighter ~0.67 Hz async budget during active playback
  var EXTERNAL_TTL = 5500;         // suppress duplicate video capture across BarDetection's 5s stable cooldown
  var INTERACTING_SELECTOR =
    '.ytp-progress-bar-container:hover, .ytp-volume-area:hover, ' +
    'ytmusic-player-bar tp-yt-paper-slider#progress-bar:hover, ' +
    'ytmusic-player-bar tp-yt-paper-slider#volume-slider:hover, ' +
    'ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper:hover, [data-ylg-dragging="1"]';

  function isMusicSite() {
    try {
      if (root.location && root.location.hostname === "music.youtube.com") return true;
      var de = document.documentElement;
      if (de && de.getAttribute && de.getAttribute("data-ylg-site") === "music") return true;
    } catch (e) {}
    return false;
  }

  function onPointerMove() { lastPointerAt = Date.now(); }
  function isFedByAmbient() {
    return lastExternalAt > 0 && (Date.now() - lastExternalAt) < EXTERNAL_TTL;
  }
  function cancelLocalRvfc() {
    if (video && rvfcId !== null && video.cancelVideoFrameCallback) {
      try { video.cancelVideoFrameCallback(rvfcId); } catch (e) {}
    }
    rvfcId = null;
  }
  var firstVisibleThumb = function () {
    var list = document.querySelectorAll(
      "ytd-rich-item-renderer ytd-thumbnail img, ytd-video-renderer ytd-thumbnail img, " +
      "ytd-compact-video-renderer ytd-thumbnail img, ytd-grid-video-renderer ytd-thumbnail img, " +
      "ytmusic-two-row-item-renderer ytmusic-thumbnail-renderer img, " +
      "yt-lockup-view-model .ytThumbnailViewModelImage img"
    );
    for (var i = 0; i < list.length; i++) {
      var img = list[i];
      if (!img.complete || !img.naturalWidth) continue;
      var r = img.getBoundingClientRect ? img.getBoundingClientRect() : null;
      if (r && (r.width < 40 || r.height < 24)) continue;
      if (r && (r.bottom < 0 || r.top > (root.innerHeight || 800))) continue;
      return img;
    }
    return null;
  };

  function validArtUrl(src) {
    if (typeof src !== "string") return "";
    var s = src.trim();
    if (!s || s === "about:blank" || s.indexOf("data:image/gif") === 0) return "";
    return s;
  }

  function findActiveMusicArt() {
    var sels = [
      "ytmusic-player #song-image img#img",
      "ytmusic-player #song-image img",
      "ytmusic-miniplayer img.ytmusicTrackInfoThumbnail",
      "ytmusic-miniplayer img",
      "ytmusic-player-bar img.image",
      "ytmusic-player-bar .middle-controls img"
    ];
    for (var i = 0; i < sels.length; i++) {
      var img = document.querySelector(sels[i]);
      if (!img) continue;
      var src = validArtUrl(img.currentSrc || (img.getAttribute && img.getAttribute("src")) || img.src || "");
      if (src) return { el: img, src: src };
    }
    try {
      var ms = root.navigator && root.navigator.mediaSession;
      var list = ms && ms.metadata && ms.metadata.artwork;
      if (Array.isArray(list) && list.length) {
        for (var j = list.length - 1; j >= 0; j--) {
          var mSrc = validArtUrl(list[j] && list[j].src);
          if (mSrc) return { el: null, src: mSrc };
        }
      }
    } catch (e) {}
    return null;
  }

  function sampleMusicArtwork() {
    var found = findActiveMusicArt();
    if (!found || !found.src) return null;
    if (found.src === artFailedSrc) return null;
    if (found.src === artSrc && artReady) return artColor;
    // Fast path: directly read same-origin / data / blob DOM image without extra fetch.
    if (found.el && found.el.complete && found.el.naturalWidth > 0) {
      var direct = readCanvasResult(found.el, false);
      if (direct.ok) {
        artSrc = found.src;
        artReady = true;
        artColor = direct.color;
        return artColor;
      }
    }
    if (found.src === artSrc) return null;
    artSrc = found.src;
    artReady = false;
    artColor = null;
    if (typeof root.Image !== "function") return null;
    var targetSrc = found.src;
    try {
      var probe = new root.Image();
      probe.crossOrigin = "anonymous";
      artProbe = probe;
      probe.onload = function () {
        if (!active || artSrc !== targetSrc || artProbe !== probe) return;
        var res = readCanvasResult(probe, false);
        artReady = true;
        artColor = res.ok ? res.color : null;
        if (!res.ok) artFailedSrc = targetSrc;
        else if (artColor) publish(artColor);
      };
      probe.onerror = function () {
        if (artSrc === targetSrc) {
          artFailedSrc = targetSrc;
          artReady = true;
          artColor = null;
        }
      };
      probe.src = targetSrc;
    } catch (e) {
      artFailedSrc = targetSrc;
    }
    return null;
  }

  function surface() {
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    }
    return ctx;
  }

  /** Ignore frames that carry no usable colour signal. */
  function usable(r, g, b) {
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luma < 12 || luma > 244) return false;      // black / blown-out frame
    if (max - min < 6 && luma > 200) return false;  // near-white flat frame
    return true;
  }

  /** Keep text readable: clamp the colour into a mid band and lift it slightly. */
  function adjust(r, g, b) {
    var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    var target = 74;                       // readable against white glyphs
    var k = lum > 1 ? target / lum : 1;
    k = Math.max(0.55, Math.min(1.35, k));
    var clamp = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); };
    return { r: clamp(r), g: clamp(g), b: clamp(b) };
  }

  function colorFromPixels(data) {
    if (!data) return null;
    var r = 0, g = 0, b = 0, n = 0;
    var lr = 0, lg = 0, lb = 0, ln = 0;
    for (var i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 8) continue;
      var pr = data[i], pg = data[i + 1], pb = data[i + 2];
      r += pr; g += pg; b += pb; n++;
      if (pr + pg + pb > 54 || pr > 22 || pg > 22 || pb > 22) {
        lr += pr; lg += pg; lb += pb; ln++;
      }
    }
    if (!n) return null;
    var useLit = ln >= Math.max(4, Math.floor(n * 0.15));
    var denom = useLit ? ln : n;
    r = Math.round((useLit ? lr : r) / denom);
    g = Math.round((useLit ? lg : g) / denom);
    b = Math.round((useLit ? lb : b) / denom);
    if (!usable(r, g, b)) return null;
    return adjust(r, g, b);
  }

  function readCanvasResult(el, isVideo) {
    var c = surface();
    if (!c) return { ok: false, color: null };
    if (!isVideo && typeof el.width === "number" && typeof el.height === "number" && (el.width < 1 || el.height < 1)) {
      return { ok: false, color: null };
    }
    try {
      c.clearRect(0, 0, W, H);
      c.drawImage(el, 0, 0, W, H);
      var data = c.getImageData(0, 0, W, H).data;
    } catch (e) {
      return { ok: false, color: null };  // tainted canvas / lost context / protected media
    }
    if (isVideo) localReads++;
    return { ok: true, color: colorFromPixels(data) };
  }

  function readFrom(el, isVideo) {
    return readCanvasResult(el, isVideo).color;
  }

  function publish(color) {
    last = color;
    try { root.dispatchEvent(new CustomEvent("ylg-tint", { detail: color })); } catch (e) {}
  }

  function isInteracting() {
    var docEl = document.documentElement;
    if (docEl && docEl.getAttribute &&
        (docEl.getAttribute("data-ylg-scrubbing") === "1" || docEl.getAttribute("data-ylg-player-transition") === "1")) {
      return true;
    }
    if (video && video.seeking) return true;
    return !!document.querySelector(INTERACTING_SELECTOR);
  }

  /** Single Frame Bus entry #1: zero-readback RGB computed by Ambient BarDetection worker. */
  function ingestFrameColor(r, g, b) {
    if (!active || document.hidden) return null;
    if (typeof r !== "number" || typeof g !== "number" || typeof b !== "number") return null;
    var now = Date.now();
    lastExternalAt = now;
    lastRun = now;
    externalHits++;
    cancelLocalRvfc();
    if (!usable(r, g, b)) return last;
    var col = adjust(r, g, b);
    publish(col);
    return col;
  }

  /** Single Frame Bus entry #2: sample tiny already-downscaled Ambient buffer when due. */
  function ingestCanvasIfNeeded(srcCanvas) {
    if (!active || !srcCanvas || document.hidden) return null;
    var now = Date.now();
    if (now - lastPointerAt < 450) return last;
    if (now - lastRun < ASYNC_MIN_INTERVAL) return last;
    if (isInteracting()) return last;
    var res = readCanvasResult(srcCanvas, false);
    if (!res.ok) return null;
    lastRun = now;
    lastExternalAt = now;
    externalHits++;
    cancelLocalRvfc();
    if (res.color) publish(res.color);
    return res.color;
  }

  function sample() {
    if (!active) return null;
    var now = Date.now();
    // rVFC can call this at the video's frame rate. Bound every attempt,
    // including skipped hover/seeking samples, so direct manipulation never
    // turns the global selector into per-frame work.
    if (now - lastRun < MIN_INTERVAL) return last;
    lastRun = now;
    if ((video && video.seeking) || document.querySelector(INTERACTING_SELECTOR)) return last;
    var color = null;
    if (video && video.readyState >= 2 && !video.paused && !video.ended) {
      color = readFrom(video, true);
    }
    if (!color && !video && isMusicSite()) {
      color = sampleMusicArtwork();
    }
    if (!color && !video && allowThumbFallback) {
      var img = firstVisibleThumb();
      if (img) color = readFrom(img, false);
    }
    // A rejected frame keeps the previous colour rather than flashing grey.
    if (color) publish(color);
    return color;
  }

  function sampleAsync() {
    if (!active || inFlight || document.hidden) return;
    if (isFedByAmbient()) return;
    var now = Date.now();
    if (now - lastPointerAt < 450) return;
    if (now - lastRun < ASYNC_MIN_INTERVAL) return;
    var docEl = document.documentElement;
    if (docEl && docEl.getAttribute && (docEl.getAttribute("data-ylg-scrubbing") === "1" || docEl.getAttribute("data-ylg-player-transition") === "1")) return;
    lastRun = now;
    if ((video && video.seeking) || document.querySelector(INTERACTING_SELECTOR)) return;
    if (video && video.readyState >= 2 && !video.paused && !video.ended) {
      inFlight = true;
      try {
        root.createImageBitmap(video, { resizeWidth: W, resizeHeight: H, resizeQuality: "low" }).then(function (bmp) {
          inFlight = false;
          if (!active || !bmp) {
            if (bmp && bmp.close) { try { bmp.close(); } catch (e0) {} }
            return;
          }
          var c = surface();
          var data = null;
          try {
            if (c) {
              c.clearRect(0, 0, W, H);
              c.drawImage(bmp, 0, 0, W, H);
              data = c.getImageData(0, 0, W, H).data;
              localReads++;
            }
          } catch (e1) { data = null; }
          try { if (bmp.close) bmp.close(); } catch (e2) {}
          var col = data ? colorFromPixels(data) : null;
          if (col) publish(col);
        }, function () { inFlight = false; });
      } catch (e3) {
        inFlight = false;
      }
      return;
    }
    if (!video && isMusicSite()) {
      var cArt = sampleMusicArtwork();
      if (cArt) { publish(cArt); return; }
    }
    if (!video && allowThumbFallback) {
      var img = firstVisibleThumb();
      if (img) {
        var cThumb = readFrom(img, false);
        if (cThumb) publish(cThumb);
      }
    }
  }

  function isRenderableVideo(v) {
    if (!v) return false;
    if (!isMusicSite()) return true;
    var vw = Number(v.videoWidth) || 0;
    var vh = Number(v.videoHeight) || 0;
    return vw >= 64 && vh >= 64;
  }

  function currentVideo() {
    if (!isMusicSite()) {
      var direct = document.querySelector("ytd-watch-flexy:not([hidden]) video.html5-main-video, #movie_player video.html5-main-video");
      if (direct) return direct;
    }
    if (root.YLG_NAV && root.YLG_NAV.getPlayer) {
      try {
        var p = root.YLG_NAV.getPlayer();
        if (p && p.video && isRenderableVideo(p.video)) return p.video;
      } catch (e) {}
    }
    if (isMusicSite()) return null;
    return document.querySelector("video.html5-main-video, #movie_player video");
  }

  function bindVideo() {
    if (video && video.isConnected !== false && !video.ended) return;
    var next = currentVideo();
    if (next === video) return;
    unbindVideo();
    video = next;
    if (video && video.requestVideoFrameCallback && !isFedByAmbient()) {
      var tick = function () {
        rvfcId = null;
        if (!active || !video || isFedByAmbient()) return;
        if (typeof root.createImageBitmap === "function") sampleAsync();
        else sample();
        if (!document.hidden && video && !video.paused && !isFedByAmbient()) {
          rvfcId = video.requestVideoFrameCallback(tick);
        }
      };
      rvfcId = video.requestVideoFrameCallback(tick);
    }
  }

  function unbindVideo() {
    cancelLocalRvfc();
    video = null;
  }

  function onVisibility() {
    if (!document.hidden && !isFedByAmbient()) sample();
  }

  function init(settings) {
    var amb = (settings && settings.ambientLight) || {};
    var mediaOn = !!(settings && settings.enabled !== false && settings.tint === "media");
    var syncOn = !!(settings && settings.enabled !== false && amb.enabled !== false && amb.glassSync === true);
    allowThumbFallback = mediaOn;
    if (!mediaOn && !syncOn) { teardown(); return; }
    if (active) { bindVideo(); if (!isFedByAmbient()) sample(); return; }
    active = true;
    bindVideo();
    // Slow safety net: covers pause/seek/thumbnail pages, Ambient-off fallback,
    // and browsers without rVFC. Skips local video capture while Ambient Bus feeds frames.
    timer = setInterval(function () {
      if (document.hidden || isFedByAmbient()) return;
      bindVideo();
      if (rvfcId !== null && video && video.isConnected !== false && !video.paused && !video.ended) return;
      if (typeof root.createImageBitmap === "function") sampleAsync();
      else sample();
    }, 1200);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!isFedByAmbient()) sample();
  }

  function teardown() {
    active = false;
    if (timer !== null) { clearInterval(timer); timer = null; }
    if (observer) { observer.disconnect(); observer = null; }
    try { document.removeEventListener("pointermove", onPointerMove); } catch (e) {}
    try { document.removeEventListener("visibilitychange", onVisibility); } catch (e) {}
    unbindVideo();
    artSrc = "";
    artReady = false;
    artFailedSrc = "";
    artColor = null;
    artProbe = null;
    last = null;
    lastRun = 0;
    lastExternalAt = 0;
    externalHits = 0;
    localReads = 0;
    inFlight = false;
    lastPointerAt = 0;
  }

  root.YLG_TINT = {
    init: init,
    teardown: teardown,
    sample: sample,
    ingestFrameColor: ingestFrameColor,
    ingestCanvasIfNeeded: ingestCanvasIfNeeded,
    isFedByAmbient: isFedByAmbient,
    color: function () { return last; },
    stats: function () { return { externalHits: externalHits, localReads: localReads, fedByAmbient: isFedByAmbient() }; }
  };
})();
