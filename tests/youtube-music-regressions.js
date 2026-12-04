"use strict";
/**
 * YouTube Music (music.youtube.com) full regression suite.
 * Verifies manifest, settings, vendor isolation, selector/adapter/nav,
 * dedicated Music Ambient Light (Song crossfade + Video GPU + Single Frame Bus),
 * Daylight Sky yield/restore, Tint artwork sampling, Card Halo, Immersive Cinema,
 * Micro-interactions, and strict CSS scoping.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { makeEl, queryAll } = require("./dom-fixture");

const rootDir = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(rootDir, rel), "utf8");

const cases = [];
const test = (name, fn) => cases.push({ name, fn });

function makeEventTarget(base = {}) {
  const listeners = new Map();
  return Object.assign(base, {
    _listeners: listeners,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    emit(type, ev = {}) {
      for (const fn of [...(listeners.get(type) || [])]) fn(Object.assign({ type }, ev));
    },
    listenerCount() {
      return [...listeners.values()].reduce((n, s) => n + s.size, 0);
    }
  });
}

function el(tag, opts) {
  const node = makeEl(tag);
  if (opts && opts.id) node.setAttribute("id", opts.id);
  if (opts && opts.cls) node.className = opts.cls;
  return node;
}

function buildYtmDom() {
  const html = el("html");
  const body = el("body");
  html.appendChild(body);

  const app = el("ytmusic-app");
  const layout = el("ytmusic-app-layout");
  const navBar = el("ytmusic-nav-bar");
  const searchBox = el("ytmusic-search-box");
  const searchInput = el("input");
  searchBox.appendChild(searchInput);
  navBar.appendChild(searchBox);

  const guide = el("ytmusic-guide-renderer");
  const miniGuide = el("ytmusic-mini-guide-renderer");

  const browse = el("ytmusic-browse-response");
  const chipCloud = el("ytmusic-chip-cloud-renderer");
  const chip1 = el("ytmusic-chip-cloud-chip-renderer");
  chipCloud.appendChild(chip1);
  browse.appendChild(chipCloud);

  const card = el("ytmusic-two-row-item-renderer");
  const thumb = el("ytmusic-thumbnail-renderer");
  const cardImg = el("img");
  cardImg.setAttribute("src", "https://lh3.googleusercontent.com/album-card-1=w544-h544");
  cardImg.complete = true;
  cardImg.naturalWidth = 544;
  cardImg.width = 226;
  thumb.appendChild(cardImg);
  card.appendChild(thumb);
  browse.appendChild(card);

  const playerPage = el("ytmusic-player-page");
  const mainPanel = el("div", { id: "main-panel" });
  const player = el("ytmusic-player");
  player.setAttribute("player-ui-state", "MINIPLAYER");
  const songImgWrap = el("div", { id: "song-image" });
  const songImg = el("img", { id: "img" });
  songImg.setAttribute("src", "https://lh3.googleusercontent.com/track-alpha=w544-h544");
  songImg.complete = true;
  songImg.naturalWidth = 544;
  songImgWrap.appendChild(songImg);
  const video = el("video", { cls: "video-stream html5-main-video" });
  video.readyState = 4;
  video.paused = false;
  video.ended = false;
  video.videoWidth = 0;
  video.videoHeight = 0;
  player.appendChild(songImgWrap);
  player.appendChild(video);
  mainPanel.appendChild(player);
  const sidePanel = el("div", { id: "side-panel" });
  playerPage.appendChild(mainPanel);
  playerPage.appendChild(sidePanel);

  const playerBar = el("ytmusic-player-bar");
  const barImg = el("img", { cls: "image" });
  barImg.setAttribute("src", "https://lh3.googleusercontent.com/track-alpha=w226-h226");
  const progressBar = el("tp-yt-paper-slider", { id: "progress-bar" });
  const volumeSlider = el("tp-yt-paper-slider", { id: "volume-slider" });
  const playBtn = el("tp-yt-paper-icon-button", { id: "play-pause-button" });
  const playSvg = el("svg");
  playBtn.appendChild(playSvg);
  playerBar.appendChild(barImg);
  playerBar.appendChild(progressBar);
  playerBar.appendChild(volumeSlider);
  playerBar.appendChild(playBtn);

  layout.appendChild(navBar);
  layout.appendChild(guide);
  layout.appendChild(miniGuide);
  layout.appendChild(browse);
  layout.appendChild(playerPage);
  layout.appendChild(playerBar);
  app.appendChild(layout);
  body.appendChild(app);

  const safeQueryAll = (sel) => {
    const cleanParts = String(sel).split(",").map((s) => s.trim()).filter((s) => s && !s.includes(":hover") && !s.includes(":not("));
    if (!cleanParts.length) return [];
    return queryAll({ children: [html] }, cleanParts.join(", "));
  };

  const doc = makeEventTarget({
    documentElement: html,
    body,
    hidden: false,
    visibilityState: "visible",
    fullscreenElement: null,
    readyState: "complete",
    createElement(tag) { return makeEl(tag); },
    getElementById(id) { return queryAll({ children: [html] }, "#" + id)[0] || null; },
    querySelectorAll(sel) { return safeQueryAll(sel); },
    querySelector(sel) { return safeQueryAll(sel)[0] || null; }
  });

  return {
    html, body, doc, app, layout, navBar, searchBox, searchInput,
    guide, miniGuide, browse, chip1, card, cardImg,
    playerPage, player, songImg, video, sidePanel,
    playerBar, barImg, progressBar, volumeSlider, playBtn, playSvg
  };
}

test("manifest.json isolates music.youtube.com into its own clean content_scripts bundle free of desktop YouTube CSS/JS", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.ok(manifest.host_permissions.includes("https://www.youtube.com/*"));
  assert.ok(manifest.host_permissions.includes("https://music.youtube.com/*"));
  assert.equal(manifest.host_permissions.length, 2, "only www.youtube.com and music.youtube.com host permissions");

  const desktopBundle = manifest.content_scripts[0];
  assert.deepEqual(desktopBundle.matches, ["https://www.youtube.com/*"], "desktop bundle stays strictly www.youtube.com-only");
  assert.ok(!desktopBundle.css.includes("src/styles/youtube-music.css"), "desktop bundle does not load youtube-music.css");

  const mainWorldInjected = manifest.content_scripts.find((cs) => cs.world === "MAIN");
  assert.ok(mainWorldInjected, "MAIN-world injected script entry exists");
  assert.deepEqual(
    mainWorldInjected.matches,
    ["https://www.youtube.com/*"],
    "vendor/ambient/injected.js must remain strictly www.youtube.com-only"
  );

  const musicBundle = manifest.content_scripts.find((cs) => cs.matches.includes("https://music.youtube.com/*"));
  assert.ok(musicBundle, "dedicated YouTube Music content_scripts entry exists");
  assert.deepEqual(musicBundle.matches, ["https://music.youtube.com/*"]);
  assert.ok(musicBundle.css.includes("src/styles/youtube-music.css"), "music bundle loads youtube-music.css");
  for (const forbiddenCss of [
    "src/styles/youtube.css",
    "src/glass/glass-player.css",
    "src/glass/glass-optics.css",
    "src/glass/glass-refraction.css",
    "src/styles/player-surface.css",
    "src/styles/chip-surface.css",
    "vendor/ambient/content.css"
  ]) {
    assert.ok(!musicBundle.css.includes(forbiddenCss), "music bundle must not load desktop CSS: " + forbiddenCss);
  }
  for (const forbiddenJs of [
    "vendor/ambient/content-main.js",
    "src/glass/glass-optics.js",
    "src/glass/glass-refraction.js",
    "src/content/panel-hover.js"
  ]) {
    assert.ok(!musicBundle.js.includes(forbiddenJs), "music bundle must not load desktop JS: " + forbiddenJs);
  }
  assert.ok(manifest.description.length <= 132, "manifest description fits CWS 132-char limit");
});

test("settings.js detects YouTube Music, defaults auto theme to dark without html[dark], and syncs YTM rim surfaces", () => {
  const dom = buildYtmDom();
  const ctx = vm.createContext({
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/" },
    URL,
    Math
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(read("src/shared/settings.js"), ctx, { filename: "src/shared/settings.js" });
  const S = ctx.YLG_SETTINGS;

  assert.equal(S.isYouTubeMusicDocument(dom.doc), true);
  S.applySettingsToDocument(dom.doc, S.normalizeSettings({ enabled: true, theme: "auto" }));
  assert.equal(dom.html.getAttribute("data-ylg-site"), "music");
  assert.equal(dom.html.getAttribute("data-ylg-theme"), "dark", "YTM auto theme must resolve dark even without html[dark]");

  S.applySettingsToDocument(dom.doc, S.normalizeSettings({ enabled: true, theme: "light" }));
  assert.equal(dom.html.getAttribute("data-ylg-theme"), "light", "explicit light theme still overrides on YTM");

  S.setAmbientRim(dom.doc, { r: 220, g: 140, b: 90 });
  assert.equal(dom.playerBar.style.getPropertyValue("--ylg-ambient-rim"), "220, 140, 90");
  assert.equal(dom.sidePanel.style.getPropertyValue("--ylg-ambient-rim"), "220, 140, 90");
  assert.equal(dom.navBar.style.getPropertyValue("--ylg-ambient-rim"), "220, 140, 90");
  assert.equal(dom.guide.style.getPropertyValue("--ylg-ambient-rim"), "220, 140, 90");

  S.setAmbientRim(dom.doc, null);
  assert.equal(dom.playerBar.style.getPropertyValue("--ylg-ambient-rim"), "");

  // Non-YTM generic doc keeps exact html[dark] auto-theme resolution
  const ytHtml = makeEl("html");
  const ytDoc = {
    documentElement: ytHtml,
    defaultView: { location: { hostname: "www.youtube.com" } },
    querySelector: () => null
  };
  assert.equal(S.isYouTubeMusicDocument(ytDoc), false);
  S.applySettingsToDocument(ytDoc, S.normalizeSettings({ enabled: true, theme: "auto" }));
  assert.equal(ytHtml.getAttribute("data-ylg-site"), "youtube");
  assert.equal(ytHtml.getAttribute("data-ylg-theme"), "light");
});

test("vendor/ambient/content-main.js and ambient-vendor-bridge.js stay dormant on YouTube Music", async () => {
  const dom = buildYtmDom();
  let observers = 0;
  const ctx = vm.createContext({
    console,
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/", href: "https://music.youtube.com/" },
    navigator: { hardwareConcurrency: 8, deviceMemory: 8 },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    MutationObserver: class { constructor() { observers++; } observe() {} disconnect() {} },
    chrome: {
      runtime: { getManifest: () => ({ version: "0.10.0" }) },
      storage: {
        local: {
          get: (k, cb) => queueMicrotask(() => cb({})),
          set: (p, cb) => queueMicrotask(() => cb()),
          remove: (k, cb) => queueMicrotask(() => cb())
        }
      }
    }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(read("src/ambient/ambient-vendor-bridge.js"), ctx, { filename: "src/ambient/ambient-vendor-bridge.js" });
  const B = ctx.YLG_AMBIENT_VENDOR;
  let hiddenCalls = 0;
  const mockEngine = {
    isHidden: false,
    elem: makeEl("div"),
    settings: { enabled: true, set(k, v) { this[k] = v; }, updateVisibility() {} },
    async start() {},
    async hide() { hiddenCalls++; this.isHidden = true; },
    async optionalFrame() {}
  };
  await B.attach(mockEngine);
  await B.push({ enabled: true, ambientLight: { enabled: true, modes: { normal: true, theater: true, fullscreen: true, shorts: true } } });
  B.refreshMode("music-player");
  await new Promise((r) => setImmediate(r));
  assert.equal(mockEngine.settings.enabled, false, "vendor desktop engine disables on music-player");
  assert.ok(hiddenCalls >= 1);

  // Also verify content-main.js guards music.youtube.com cleanly
  const contentMain = read("vendor/ambient/content-main.js");
  assert.match(contentMain, /music\.youtube\.com/, "content-main.js must explicitly guard music.youtube.com");
  assert.equal(observers, 0);
});

test("selector-registry, dom-adapter, and navigation handle YouTube Music surfaces, player states, and full teardown", () => {
  const dom = buildYtmDom();
  const createdObservers = [];
  class FakeMutationObserver {
    constructor(cb) { this.cb = cb; this.targets = []; createdObservers.push(this); }
    observe(target, opts) { this.targets.push({ target, opts }); }
    disconnect() { this.disconnected = true; }
  }
  const ctx = makeEventTarget({
    console,
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/", href: "https://music.youtube.com/" },
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame() {},
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {}
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(read("src/content/selector-registry.js"), ctx, { filename: "src/content/selector-registry.js" });
  vm.runInNewContext(read("src/content/dom-adapter.js"), ctx, { filename: "src/content/dom-adapter.js" });
  vm.runInNewContext(read("src/content/navigation.js"), ctx, { filename: "src/content/navigation.js" });

  ctx.YLG_ADAPTER.init();
  ctx.YLG_ADAPTER.applyAll();
  assert.equal(dom.html.getAttribute("data-ylg-site"), "music");
  assert.equal(dom.navBar.classList.contains("ylg-glass"), true);
  assert.equal(dom.navBar.getAttribute("data-ylg-level"), "hero");
  assert.equal(dom.playerBar.classList.contains("ylg-glass"), true);
  assert.equal(dom.playerBar.getAttribute("data-ylg-level"), "hero");
  assert.equal(dom.guide.classList.contains("ylg-glass"), true);
  assert.equal(dom.miniGuide.classList.contains("ylg-glass"), true);
  assert.equal(dom.sidePanel.classList.contains("ylg-glass"), true);
  assert.equal(dom.sidePanel.getAttribute("data-ylg-level"), "panel");
  assert.equal(dom.chip1.classList.contains("ylg-glass"), true);
  assert.equal(dom.chip1.getAttribute("data-ylg-level"), "chip");
  assert.equal(dom.card.classList.contains("ylg-card"), true);
  assert.equal(dom.card.classList.contains("ylg-glass"), false, "YTM cards must never receive heavy .ylg-glass blur");

  // Search box focus glow
  dom.doc.emit("focusin", { target: dom.searchInput });
  assert.equal(dom.searchBox.getAttribute("data-ylg-search-focus"), "1");

  // Navigation detects music-bar -> music-player -> fullscreen with exact 2 observers
  const obsBeforeNav = createdObservers.length;
  ctx.YLG_NAV.init();
  assert.equal(createdObservers.length - obsBeforeNav, 2, "YLG_NAV must keep exact 2 MutationObservers");

  const navEvents = [];
  ctx.YLG_NAV.onNavigation((info) => navEvents.push(info));
  assert.equal(ctx.YLG_NAV.getPlayer().mode, "music-bar");

  dom.layout.setAttribute("player-page-open", "");
  dom.player.setAttribute("player-ui-state", "PLAYER_PAGE_OPEN");
  assert.equal(ctx.YLG_NAV.getPlayer().mode, "music-player");

  dom.layout.setAttribute("player-fullscreened", "");
  assert.equal(ctx.YLG_NAV.getPlayer().mode, "fullscreen");

  // Trigger playerObserver callback -> emits player-state
  const playerObs = createdObservers[createdObservers.length - 1];
  assert.ok(playerObs.targets.some((t) => t.target === dom.layout), "playerObserver watches ytmusic-app-layout");
  assert.ok(playerObs.targets.some((t) => t.target === dom.player), "playerObserver watches ytmusic-player");
  playerObs.cb();
  assert.ok(navEvents.some((e) => e.reason === "player-state"));

  ctx.YLG_ADAPTER.teardown();
  ctx.YLG_NAV.teardown();
  assert.equal(dom.navBar.classList.contains("ylg-glass"), false);
  assert.equal(dom.playerBar.classList.contains("ylg-glass"), false);
  assert.equal(dom.sidePanel.classList.contains("ylg-glass"), false);
  assert.equal(dom.card.classList.contains("ylg-card"), false);
});

test("ambient-controller runs YTM Song crossfade, Video GPU canvas + Single Frame Bus, DRM fallback, and clean teardown", () => {
  const dom = buildYtmDom();
  let nowMs = 10000;
  let throwDraw = false;
  let drawCount = 0;
  const fedColors = [];
  let rvfcCb = null;
  const timers = new Map();
  let seq = 0;

  dom.video.requestVideoFrameCallback = (cb) => { rvfcCb = cb; return 42; };
  dom.video.cancelVideoFrameCallback = () => { rvfcCb = null; };

  const origCreate = dom.doc.createElement.bind(dom.doc);
  dom.doc.createElement = (tag) => {
    const el = origCreate(tag);
    if (String(tag).toLowerCase() === "canvas") {
      el.getContext = () => ({
        imageSmoothingEnabled: false,
        imageSmoothingQuality: "low",
        globalCompositeOperation: "source-over",
        clearRect() {},
        drawImage() {
          if (throwDraw) throw new Error("SecurityError: DRM protected video");
          drawCount++;
        },
        getImageData() {
          const data = new Uint8ClampedArray(16 * 16 * 4);
          for (let i = 0; i < data.length; i += 4) {
            data[i] = 200; data[i + 1] = 110; data[i + 2] = 60; data[i + 3] = 255;
          }
          return { data };
        }
      });
    }
    return el;
  };

  let navMode = "music-bar";
  const ctx = makeEventTarget({
    console,
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/" },
    Date: { now: () => nowMs },
    Math,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout: (fn) => { const id = ++seq; timers.set(id, { type: "timeout", fn }); return id; },
    clearTimeout: (id) => { timers.delete(id); },
    setInterval: (fn) => { const id = ++seq; timers.set(id, { type: "interval", fn }); return id; },
    clearInterval: (id) => { timers.delete(id); },
    YLG_NAV: {
      getPlayer: () => ({ video: dom.video, container: dom.player, mode: navMode }),
      onNavigation: () => () => {}
    },
    YLG_TINT: {
      ingestFrameColor(r, g, b) { fedColors.push({ r, g, b }); }
    },
    YLG_AMBIENT_VENDOR: { refreshMode() {}, onStateChanged: () => () => {}, stats: () => ({ state: "off" }) }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(read("src/ambient/ambient-controller.js"), ctx, { filename: "src/ambient/ambient-controller.js" });
  const A = ctx.YLG_AMBIENT;
  const flushTimeouts = () => {
    for (const [id, t] of [...timers.entries()]) {
      if (t.type === "timeout") { timers.delete(id); t.fn(); }
    }
  };
  const flushIntervals = () => {
    for (const [, t] of [...timers.entries()]) {
      if (t.type === "interval") t.fn();
    }
  };

  const settings = {
    enabled: true,
    respectReducedMotion: true,
    ambientLight: {
      enabled: true, blur: 35, brightness: 1.4, saturation: 1.2, contrast: 1,
      vibrance: 1.1, spread: 160, intensity: 1, fpsLimit: 10,
      modes: { normal: true, theater: true, fullscreen: false, shorts: true }
    }
  };

  // 1) Browse / Song mode mounts dual-slot artwork host with 0 canvas draws
  A.init();
  A.updateSettings(settings);
  flushTimeouts();
  assert.equal(A.stats().mounted, true);
  assert.equal(A.stats().music.active, true);
  assert.equal(A.stats().music.source, "art");
  assert.equal(A.stats().music.view, "browse");
  assert.equal(dom.html.getAttribute("data-ylg-music-ambient"), "browse");
  const host = dom.doc.getElementById("ylg-music-ambient");
  assert.ok(host, "#ylg-music-ambient host mounted");
  const imgs = host.querySelectorAll("img.ylg-ma-art");
  assert.equal(imgs.length, 2, "two crossfade artwork slots");
  assert.equal(imgs[0].getAttribute("data-active"), "1");
  assert.equal(imgs[0].getAttribute("src"), "https://lh3.googleusercontent.com/track-alpha=w544-h544");
  const waves = host.querySelectorAll("img.ylg-ma-wave");
  assert.equal(waves.length, 4, "two counter-flowing wave crests per crossfade slot");
  assert.equal(waves[0].getAttribute("data-active"), "1");
  assert.equal(waves[1].getAttribute("data-active"), "1");
  assert.equal(waves[0].getAttribute("src"), "https://lh3.googleusercontent.com/track-alpha=w544-h544");
  const auroras = host.querySelectorAll(".ylg-ma-aurora");
  assert.equal(auroras.length, 2, "two continuous liquid-light aurora wave ribbons");
  assert.equal(drawCount, 0, "Song mode performs 0 video canvas draws");

  // 2) Track switch crossfades slot 0 -> slot 1 cleanly (including wave crests)
  dom.songImg.setAttribute("src", "https://lh3.googleusercontent.com/track-beta=w544-h544");
  flushIntervals();
  assert.equal(imgs[1].getAttribute("data-active"), "1");
  assert.equal(imgs[1].getAttribute("src"), "https://lh3.googleusercontent.com/track-beta=w544-h544");
  assert.equal(imgs[0].hasAttribute("data-active"), false);
  assert.equal(waves[2].getAttribute("data-active"), "1");
  assert.equal(waves[3].getAttribute("data-active"), "1");
  assert.equal(waves[2].getAttribute("src"), "https://lh3.googleusercontent.com/track-beta=w544-h544");
  assert.equal(waves[0].hasAttribute("data-active"), false);
  assert.equal(waves[1].hasAttribute("data-active"), false);

  // 3) Open Now Playing in Video mode -> switches to GPU canvas + feeds Single Frame Bus
  navMode = "music-player";
  dom.playerPage.setAttribute("video-mode", "");
  dom.video.videoWidth = 1280;
  dom.video.videoHeight = 720;
  dom.video.src = "blob:https://music.youtube.com/video-1";
  nowMs += 2000;
  flushIntervals();
  assert.equal(A.stats().music.view, "player");
  assert.equal(A.stats().music.source, "video");
  assert.equal(host.getAttribute("data-source"), "video");
  // Calibrated full-viewport luminous parity (prevents blinding white blowout on bright anime frames)
  assert.equal(host.style.getPropertyValue("--ylg-ma-brightness"), "1.092", "calibrated full-viewport brightness scales smoothly with user brightness (1.4 * 0.78)");
  assert.equal(host.style.getPropertyValue("--ylg-ma-contrast"), "1", "contrast maps 1:1 with YouTube Player");
  assert.equal(host.style.getPropertyValue("--ylg-ma-opacity"), "0.94", "player opacity balances richness and chrome contrast");
  assert.equal(host.querySelectorAll("canvas.ylg-ma-video-wave").length, 2, "two GPU-composited counter-flowing video wave canvases mounted");
  assert.ok(drawCount >= 4, "Video mode draws tiny, upscaled canvas, and both GPU video wave crests");
  assert.equal(fedColors.length, 1, "Single Frame Bus pushes RGB to YLG_TINT");
  assert.deepEqual(fedColors[0], { r: 200, g: 110, b: 60 });
  assert.equal(typeof rvfcCb, "function", "rVFC loop armed in Video mode");

  // Respects fpsLimit (10 FPS -> 100ms): immediate rVFC tick is skipped; +120ms draws
  const fireRvfc = () => { const cb = rvfcCb; rvfcCb = null; if (cb) cb(); };
  const drawsBeforeThrottle = drawCount;
  nowMs += 30;
  fireRvfc();
  assert.equal(drawCount, drawsBeforeThrottle, "fpsLimit skips over-budget frame");
  assert.equal(typeof rvfcCb, "function", "rVFC reschedules after skipped frame");
  nowMs += 120;
  fireRvfc();
  assert.ok(drawCount > drawsBeforeThrottle, "frame draws once fpsLimit budget elapses");

  // 4) DRM/CORS drawImage failure falls back gracefully to artwork without crashing
  throwDraw = true;
  nowMs += 200;
  fireRvfc();
  assert.equal(A.stats().music.source, "art", "DRM error falls back cleanly to album art");
  assert.equal(host.getAttribute("data-source"), "art");
  assert.equal(rvfcCb, null, "rVFC does not reschedule after DRM fallback");
  throwDraw = false;

  // 5) Fullscreen with modes.fullscreen=false cleanly tears down host
  navMode = "fullscreen";
  A.updateSettings(settings);
  flushTimeouts();
  assert.equal(A.stats().music.active, false);
  assert.equal(dom.doc.getElementById("ylg-music-ambient"), null);

  // 6) Restore to player, then full teardown releases everything
  navMode = "music-player";
  A.updateSettings(settings);
  flushTimeouts();
  assert.equal(A.stats().music.active, true);
  A.teardown();
  assert.equal(A.stats().music.active, false);
  assert.equal(dom.doc.getElementById("ylg-music-ambient"), null);
  assert.equal(dom.html.hasAttribute("data-ylg-music-ambient"), false);
  assert.equal(timers.size, 0, "teardown leaves 0 timers");
});

test("daylight-background mounts on YTM browse routes, yields when Now Playing opens, and restores on close", () => {
  const dom = buildYtmDom();
  let navCb = null;
  let unsubCalled = false;
  const timers = new Map();
  let seq = 0;

  const ctx = makeEventTarget({
    console,
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/" },
    Date,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    setTimeout: (fn) => { const id = ++seq; timers.set(id, fn); return id; },
    clearTimeout: (id) => { timers.delete(id); },
    YLG_NAV: {
      onNavigation: (fn) => { navCb = fn; return () => { unsubCalled = true; navCb = null; }; }
    }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(read("src/shared/sky-environment.js"), ctx, { filename: "src/shared/sky-environment.js" });
  vm.runInNewContext(read("src/content/daylight-background.js"), ctx, { filename: "src/content/daylight-background.js" });

  const D = ctx.YLG_DAYLIGHT;
  const snap = { enabled: true, daylightBackground: { enabled: true, scene: "aurora", intensity: 0.5 } };
  D.updateSettings(snap);

  for (const route of ["/", "/explore", "/library", "/library/playlists", "/search", "/channel/UC123", "/browse/FEmusic_explore"]) {
    ctx.location.pathname = route;
    dom.doc.emit("yt-navigate-finish");
    assert.ok(dom.doc.getElementById("ylg-daylight-background"), "sky mounts on YTM route: " + route);
  }

  // Opening Now Playing yields sky immediately via YLG_NAV player-state
  ctx.location.pathname = "/";
  dom.layout.setAttribute("player-page-open", "");
  navCb({ reason: "player-state" });
  assert.equal(dom.doc.getElementById("ylg-daylight-background"), null, "sky yields while YTM Now Playing is open");

  // Closing Now Playing restores sky immediately
  dom.layout.removeAttribute("player-page-open");
  navCb({ reason: "player-state" });
  assert.ok(dom.doc.getElementById("ylg-daylight-background"), "sky restores when Now Playing closes");

  D.teardown();
  assert.equal(unsubCalled, true, "teardown unsubscribes YLG_NAV listener");
  assert.equal(dom.doc.getElementById("ylg-daylight-background"), null);
  assert.equal(timers.size, 0);
});

test("tint-sampler, card-halo, experience-controls, and micro-interactions operate cleanly on YouTube Music", () => {
  const dom = buildYtmDom();
  dom.html.setAttribute("data-ylg-enabled", "true");
  dom.html.setAttribute("data-ylg-site", "music");
  dom.html.setAttribute("data-ylg-card-halo", "true");
  dom.html.setAttribute("data-ylg-hover", "on");
  dom.html.setAttribute("data-ylg-motion", "on");

  // 1) Tint sampler: ignores 0x0 audio-only video and samples active song artwork cleanly
  let nowMs = 5000;
  const tinted = [];
  const origCreate = dom.doc.createElement.bind(dom.doc);
  dom.doc.createElement = (tag) => {
    const el = origCreate(tag);
    if (String(tag).toLowerCase() === "canvas") {
      el.getContext = () => ({
        clearRect() {},
        drawImage() {},
        getImageData() {
          const data = new Uint8ClampedArray(24 * 14 * 4);
          for (let i = 0; i < data.length; i += 4) {
            data[i] = 60; data[i + 1] = 140; data[i + 2] = 220; data[i + 3] = 255;
          }
          return { data };
        }
      });
    }
    return el;
  };
  const timers = new Map();
  let tSeq = 0;
  let navCb = null;
  const ctx = makeEventTarget({
    console,
    document: dom.doc,
    location: { hostname: "music.youtube.com", pathname: "/" },
    Date: { now: () => nowMs },
    Math,
    CustomEvent: function (name, opts) { return { type: name, detail: opts && opts.detail }; },
    dispatchEvent(ev) { if (ev.type === "ylg-tint") tinted.push(ev.detail); },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout: (fn, ms) => { const id = ++tSeq; timers.set(id, { type: "timeout", fn, ms }); return id; },
    clearTimeout: (id) => { timers.delete(id); },
    setInterval: (fn) => { const id = ++tSeq; timers.set(id, { type: "interval", fn }); return id; },
    clearInterval: (id) => { timers.delete(id); },
    YLG_NAV: {
      getPlayer: () => ({ video: dom.video, container: dom.player, mode: "music-player" }),
      onNavigation: (fn) => { navCb = fn; return () => { navCb = null; }; }
    }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(read("src/shared/settings.js"), ctx, { filename: "src/shared/settings.js" });
  vm.runInNewContext(read("src/content/tint-sampler.js"), ctx, { filename: "src/content/tint-sampler.js" });
  vm.runInNewContext(read("src/content/card-halo.js"), ctx, { filename: "src/content/card-halo.js" });
  vm.runInNewContext(read("src/content/experience-controls.js"), ctx, { filename: "src/content/experience-controls.js" });
  vm.runInNewContext(read("src/content/micro-interactions.js"), ctx, { filename: "src/content/micro-interactions.js" });

  // Tint samples album art with 0 local video reads (video is 0x0 audio-only)
  ctx.YLG_TINT.init({ enabled: true, tint: "media", ambientLight: { enabled: true, glassSync: true } });
  assert.equal(ctx.YLG_TINT.stats().localReads, 0, "0x0 audio-only video must not be read as video");
  assert.ok(tinted.length >= 1 && tinted[0].b > tinted[0].r, "song artwork color published on YTM");

  // 2) Card Halo attaches on ytmusic-two-row-item-renderer and skips ytmusic-player-bar
  ctx.YLG_CARD_HALO.init();
  dom.doc.emit("pointerover", { pointerType: "mouse", target: dom.cardImg });
  assert.equal(ctx.YLG_CARD_HALO.stats().visible, true);
  assert.equal(ctx.YLG_CARD_HALO.stats().src, "https://lh3.googleusercontent.com/album-card-1=w544-h544");
  dom.doc.emit("pointerout", { target: dom.cardImg, relatedTarget: dom.playerBar });
  assert.equal(ctx.YLG_CARD_HALO.stats().visible, false);
  dom.doc.emit("pointerover", { pointerType: "mouse", target: dom.barImg });
  assert.equal(ctx.YLG_CARD_HALO.stats().visible, false, "player bar artwork must be excluded from card halo");

  // 3) Immersive Cinema activates when YTM Now Playing opens and clears immediately on close
  const expSettings = ctx.YLG_SETTINGS.normalizeSettings({ enabled: true, immersiveCinema: true, hotkeys: true });
  ctx.YLG_EXPERIENCE.updateSettings(expSettings);
  dom.layout.setAttribute("player-page-open", "");
  navCb({ reason: "player-state" });
  const idleEntries = [...timers.entries()].filter(([, t]) => t.type === "timeout" && t.ms === 3500);
  assert.ok(idleEntries.length >= 1, "cinema idle timer armed when YTM Now Playing opens");
  const [idleId, idleTimer] = idleEntries[idleEntries.length - 1];
  timers.delete(idleId);
  idleTimer.fn();
  assert.equal(dom.html.getAttribute("data-ylg-cinema-idle"), "true");

  dom.layout.removeAttribute("player-page-open");
  navCb({ reason: "player-state" });
  assert.equal(dom.html.hasAttribute("data-ylg-cinema-idle"), false, "closing YTM Now Playing clears cinema idle immediately");

  // 4) Micro-interactions tracks YTM #progress-bar scrubbing and play button feedback
  let animated = false;
  dom.playSvg.animate = () => { animated = true; return { cancel() {} }; };
  ctx.YLG_MICRO.init();
  dom.doc.emit("pointerdown", { button: 0, target: dom.progressBar });
  assert.equal(dom.progressBar.getAttribute("data-ylg-dragging"), "1");
  assert.equal(dom.html.getAttribute("data-ylg-scrubbing"), "1");
  ctx.emit("pointerup");
  assert.equal(dom.progressBar.hasAttribute("data-ylg-dragging"), false);
  assert.equal(dom.html.hasAttribute("data-ylg-scrubbing"), false);

  dom.doc.emit("click", { target: dom.playSvg });
  assert.equal(animated, true, "YTM #play-pause-button receives tactile click feedback");

  // Clean teardown of all 4 modules
  ctx.YLG_TINT.teardown();
  ctx.YLG_CARD_HALO.teardown();
  ctx.YLG_EXPERIENCE.teardown();
  ctx.YLG_MICRO.teardown();
  assert.equal(timers.size, 0);
});

test("youtube-music.css strictly scopes to [data-ylg-site=\"music\"], preserves dark sky palette, and honors a11y", () => {
  const css = read("src/styles/youtube-music.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(css, /html\[data-ylg-enabled="true"\]\[data-ylg-site="music"\]/, "rules scoped to YouTube Music");
  assert.doesNotMatch(css, /\bytd-/, "youtube-music.css must not target desktop ytd-* elements");
  assert.doesNotMatch(css, /--ylg-fill-strength/, "youtube-music.css must not depend on internal ramp property");
  assert.match(
    css,
    /html\[data-ylg-enabled="true"\]\[data-ylg-site="music"\]\[data-ylg-theme="dark"\]\s+#ylg-daylight-background/,
    "dark YTM sky override must neutralize html:not([dark]) light-mode palette"
  );
  assert.match(
    css,
    /html\[data-ylg-enabled="true"\]\[data-ylg-site="music"\]:is\(\[data-ylg-daylight\],\s*\[data-ylg-music-ambient\]\)\s+body\s*\{[^}]*background-color:\s*transparent\s*!important/,
    "body must stay transparent so z-index:-1 backdrops paint behind ytmusic-app"
  );
  assert.match(
    css,
    /ytmusic-chip-cloud-chip-renderer\s*\{[^}]*background-color:\s*transparent\s*!important/,
    "outer chip wrapper must stay transparent so YTM top padding never stretches into a tall box"
  );
  assert.match(
    css,
    /ytmusic-chip-cloud-chip-renderer\s+a\.ytmusic-chip-cloud-chip-renderer/,
    "chip pill glass must target inner anchor a.ytmusic-chip-cloud-chip-renderer"
  );
  assert.match(
    css,
    /ytmusic-guide-renderer\[is-collapsed\][\s\S]*?bottom:\s*4px/,
    "collapsed mini-guide active indicator sits centered at the bottom so it never overlaps text"
  );
  assert.match(
    css,
    /#mini-guide[\s\S]*?overflow-x:\s*hidden\s*!important/,
    "collapsed mini-guide never spawns a horizontal scrollbar"
  );
  assert.match(
    css,
    /ytmusic-av-toggle\[playback-mode="ATV_PREFERRED"\]/,
    "Song/Video segmented toggle styles active mode cleanly without overlapping inner pills"
  );
  assert.match(
    css,
    /ytmusic-player-queue-item\[selected\]::before/,
    "selected queue item uses a clean straight ::before accent bar and frosted white highlight"
  );
  assert.doesNotMatch(
    css,
    /ytmusic-player-queue-item\[selected\]\s*\{[^}]*background-color:\s*color-mix\(in srgb,\s*var\(--ylg-accent/,
    "selected queue item must not use muddy accent color-mix fill"
  );
  assert.match(
    css,
    /:is\(ytmusic-player-bar,\s*ytmusic-miniplayer\)[\s\S]*?--ytmusic-player-bar-background:\s*transparent\s*!important/,
    "both legacy ytmusic-player-bar and 2026 ytmusic-miniplayer receive translucent Liquid Glass"
  );
  assert.match(
    css,
    /ytmusic-app-layout\[is-contained-content-layout-enabled\]:not\(\[player-page-open\]\)\s*>\s*#content[\s\S]*?height:\s*100vh\s*!important/,
    "contained browse scrollport extends to 100vh so scrolling cards refract behind ytmusic-miniplayer"
  );
  assert.match(
    css,
    /\.background-gradient\.ytmusic-browse-response[\s\S]*?background-color:\s*transparent\s*!important/,
    "opaque #030303 browse gradient is neutralized so Daylight Sky shines without horizontal seams"
  );
  assert.match(
    css,
    /ytmusic-fullbleed-thumbnail-renderer[\s\S]*?mask-image:\s*linear-gradient/,
    "top mood banner bottom edge dissolves softly into Daylight Sky"
  );
  assert.match(
    css,
    /@keyframes\s+ylg-ma-base-wave[\s\S]*@keyframes\s+ylg-ma-wave-flow-a[\s\S]*@keyframes\s+ylg-ma-wave-flow-b[\s\S]*@keyframes\s+ylg-ma-aurora-sweep-1/,
    "continuous GPU wave keyframes power flowing Song & Video ambient light"
  );
  assert.match(
    css,
    /#ylg-music-ambient\[data-source="art"\]\s+\.ylg-ma-wave-a\[data-active="1"\]\s*\{[^}]*animation-play-state:\s*running/,
    "active Song wave layers run smoothly while inactive/Video slots stay paused"
  );
  assert.match(
    css,
    /#ylg-music-ambient\[data-source="video"\]\s+\.ylg-ma-video-wave-a\s*\{[^}]*animation-play-state:\s*running/,
    "GPU-composited Video wave crests flow continuously even on still frames or pause"
  );
  assert.match(
    css,
    /\[data-ylg-lowfx="true"\]\s+#ylg-music-ambient\s+\.ylg-ma-wave/,
    "LowFX disables extra wave & aurora layers cleanly"
  );
  assert.match(
    css,
    /contrast\(var\(--ylg-ma-contrast[\s\S]*?brightness\(var\(--ylg-ma-brightness[\s\S]*?saturate\(var\(--ylg-ma-saturate/,
    "YTM ambient uses exact Desktop YouTube Player contrast -> brightness -> saturate filter order"
  );
  assert.match(
    css,
    /ytmusic-player\s+\.html5-video-container\s*\{[^}]*overflow:\s*visible\s*!important/,
    "CRITICAL: zero-height .html5-video-container MUST keep overflow:visible so absolute <video> is never clipped invisible"
  );
  assert.doesNotMatch(
    css,
    /\.html5-video-container[^}]*overflow:\s*hidden/,
    "CRITICAL: never apply overflow:hidden to .html5-video-container"
  );
  assert.match(
    css,
    /#song-media-controls[\s\S]*?\.song-media-controls[\s\S]*?border-radius:\s*var\(--ylg-radius/,
    "player controls overlay clips cleanly to rounded corners with zero dark corner triangles"
  );
  assert.match(
    css,
    /ytmusic-search-box\s*:is\(\.search-container,\s*#search-container/,
    "outer ytmusic-search-box shell stays transparent so no dark rectangle peeks behind search pill"
  );
  assert.match(
    css,
    /@keyframes\s+ylg-ytm-menu-enter/,
    "ColorOS spring entrance animation present for YTM menus/popovers"
  );
  assert.match(
    css,
    /\[data-ylg-player-transition="1"\][\s\S]*?#ylg-music-ambient[\s\S]*?animation-play-state:\s*paused\s*!important/,
    "ambient waves pause cleanly during native miniplayer <-> full player slide without flashing backdrop-filter"
  );
  assert.match(
    css,
    /\[data-ylg-cinema-idle="true"\][\s\S]*?tp-yt-app-drawer#guide[\s\S]*?ytmusic-miniplayer[\s\S]*?ytmusic-player-bar/,
    "Immersive Cinema auto-dims left sidebar, nav bar, side panel, ytmusic-miniplayer, and legacy ytmusic-player-bar"
  );
  assert.match(
    css,
    /\[data-ylg-motion="on"\]\[data-ylg-hover="on"\]\s+:is\(\s*ytmusic-two-row-item-renderer,\s*yt-lockup-view-model\s*\):is\(:hover,\s*:focus-within\)/,
    "both legacy carousel cards and 2026 Home yt-lockup-view-model cards lift smoothly on hover"
  );
  assert.match(
    css,
    /ytmusic-miniplayer\s+button\.ytSpecButtonShapeNextHost[\s\S]*?scale:\s*1\.10/,
    "2026 ytmusic-miniplayer Wiz buttons use safe CSS scale hover spring without breaking native transforms"
  );
  assert.match(css, /prefers-reduced-motion:\s*reduce/, "reduced-motion media query present");
  assert.match(css, /prefers-reduced-transparency:\s*reduce/, "reduced-transparency media query present");
  assert.match(css, /forced-colors:\s*active/, "forced-colors media query present");
});

test("youtubeMusicEnabled toggle sits at top of popup and gates music.youtube.com independently of www.youtube.com", () => {
  const html = read("src/popup/popup.html");
  const idxMaster = html.indexOf('id="ylg-enabled"');
  const idxYtm = html.indexOf('id="ylg-youtube-music"');
  const idxProfiles = html.indexOf('id="ylg-style-profiles"');
  const idxBody = html.indexOf('id="ylg-body"');
  assert.ok(idxMaster > 0 && idxYtm > idxMaster && idxYtm < idxProfiles && idxYtm < idxBody,
    "YouTube Music switch must sit right at the top of popup options (below master, above Style Profiles & body)");

  const ctx = makeEventTarget({ console, location: { hostname: "music.youtube.com", pathname: "/" } });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(read("src/shared/settings.js"), ctx, { filename: "src/shared/settings.js" });
  const S = ctx.YLG_SETTINGS;
  assert.equal(S.DEFAULT_SETTINGS.youtubeMusicEnabled, true);
  assert.equal(S.normalizeSettings({ youtubeMusicEnabled: false }).youtubeMusicEnabled, false);

  const ytmDom = buildYtmDom();
  S.applySettingsToDocument(ytmDom.doc, { enabled: true, youtubeMusicEnabled: false, ambientLight: { enabled: true } });
  assert.equal(ytmDom.html.getAttribute("data-ylg-site"), "music");
  assert.equal(ytmDom.html.getAttribute("data-ylg-enabled"), "false", "youtubeMusicEnabled=false disables YTM");
  assert.equal(ytmDom.html.getAttribute("data-ylg-ambient"), "off", "youtubeMusicEnabled=false turns off YTM ambient");

  // Desktop www.youtube.com stays enabled when youtubeMusicEnabled is false
  ctx.location.hostname = "www.youtube.com";
  const ytHtml = makeEl("html");
  const ytDoc = { documentElement: ytHtml, querySelector: () => null, querySelectorAll: () => [] };
  S.applySettingsToDocument(ytDoc, { enabled: true, youtubeMusicEnabled: false, ambientLight: { enabled: true } });
  assert.equal(ytHtml.getAttribute("data-ylg-site"), "youtube");
  assert.equal(ytHtml.getAttribute("data-ylg-enabled"), "true", "www.youtube.com remains enabled");
  assert.equal(ytHtml.getAttribute("data-ylg-ambient"), "on", "www.youtube.com ambient remains on");
});

(async () => {
  for (const t of cases) {
    try {
      await t.fn();
      console.log("PASS " + t.name);
    } catch (err) {
      console.error("FAIL " + t.name + "\n" + err.stack);
      process.exitCode = 1;
    }
  }
  console.log("YouTube Music regressions: " + cases.length + " cases");
})();
