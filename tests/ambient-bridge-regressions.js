"use strict";
// Standalone: node tests/ambient-bridge-regressions.js. No browser or dependencies.
// Exercises the unified in-memory YLG_AMBIENT_VENDOR adapter (zero chrome.storage
// mirroring, synchronous getInitialPatch(), serialized live queue, mode/motion/bg gates).
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { makeEl } = require("./dom-fixture");
const upstreamDefaults = {
  "setting-headerShadowSize": 0, "setting-headerFillOpacity": 100,
  "setting-headerImagesOpacity": 100, "setting-surroundingContentShadowSize": 15,
  "setting-surroundingContentFillOpacity": 10, "setting-surroundingContentImagesOpacity": 100,
  "setting-pageBackgroundGreyness": 0
};
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const bridgeFile = "src/ambient/ambient-vendor-bridge.js";
const bridgeSource = read(bridgeFile);
console.log("Bridge SHA256 " + require("node:crypto").createHash("sha256").update(bridgeSource).digest("hex"));
const plain = value => JSON.parse(JSON.stringify(value));
const cases = [];
const test = (name, fn) => cases.push({ name, fn });
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; };
const settle = () => new Promise(resolve => setImmediate(resolve));
const settings = (ambient = {}, enabled = true) => ({ enabled, ambientLight: {
  enabled: true, quality: "balanced", blur: 60, brightness: 1, saturation: 1.1,
  fpsLimit: 12, spread: 100, intensity: 0.55,
  modes: { normal: true, theater: true, fullscreen: false }, ...ambient
} });

function harness({ initial = settings(), throwOnStorage = false } = {}) {
  const events = [], attrs = {}, queries = new Map();
  const storageOps = [];
  function touchStorage(kind, payload) {
    storageOps.push({ kind, payload: plain(payload) });
    if (throwOnStorage) throw new Error("Extension context invalidated: " + kind);
  }
  const docListeners = new Map();
  const context = vm.createContext({ console,
    navigator: { hardwareConcurrency: 8, deviceMemory: 8 },
    matchMedia(query) {
      if (!queries.has(query)) queries.set(query, { matches: false, listeners: [],
        addEventListener(type, fn) { if (type === "change") this.listeners.push(fn); }
      });
      return queries.get(query);
    },
    document: {
      hidden: false, visibilityState: "visible",
      documentElement: { setAttribute(key, value) { attrs[key] = value; } },
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type).push(fn);
      }
    },
    chrome: { runtime: {}, storage: { local: {
      get: (keys, cb) => { touchStorage("get", keys); if (cb) cb({}); },
      set: (patch, cb) => { touchStorage("set", patch); if (cb) cb(); },
      remove: (keys, cb) => { touchStorage("remove", keys); if (cb) cb(); }
    } } },
    YLG_SETTINGS: { getStoredSettings(cb) { events.push({ kind: "settings:get" }); cb(initial); } }
  });
  context.window = context;
  vm.runInContext(bridgeSource, context, { filename: bridgeFile });
  return { bridge: context.YLG_AMBIENT_VENDOR, context, events, attrs, storageOps,
    media(query, matches) {
      const item = queries.get(query); item.matches = matches;
      item.listeners.forEach(fn => fn({ matches }));
    },
    emitVisibility(hidden) {
      context.document.hidden = hidden;
      context.document.visibilityState = hidden ? "hidden" : "visible";
      (docListeners.get("visibilitychange") || []).forEach(fn => fn());
    }
  };
}

function renderer() {
  const calls = [];
  const engine = { isHidden: true, pendingStart: false, elem: makeEl(), containerElem: makeEl(),
    settings: { enabled: false,
      set(name, value, noSave, noEvent) {
        assert.equal(noSave, true, "external settings must not re-save");
        assert.equal(noEvent, true, "external settings must not dispatch DOM events");
        this[name] = value; calls.push(["set", name, value]);
      }, updateVisibility() { calls.push(["visibility"]); }
    },
    chromiumBugVideoJitterWorkaround: { update() { calls.push(["jitter"]); } },
    updateKeywordsToPreventTheaterScaling() { calls.push(["keywords"]); },
    syncDetachedVideo() { calls.push(["syncDetachedVideo"]); },
    async updateView() { calls.push(["updateView"]); },
    async start() { calls.push(["start"]); this.isHidden = false; },
    async hide() { calls.push(["hide"]); this.isHidden = true; },
    async updateSizes() { calls.push(["updateSizes"]); },
    async optionalFrame(force) { calls.push(["frame", force]); }
  };
  return { engine, calls };
}

test("manifest loads unified bridge before content-main.js and omits dead content.js loader", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.manifest_version, 3);
  const entry = manifest.content_scripts.find(item => item.js.includes("vendor/ambient/content-main.js"));
  assert.ok(entry); assert.equal(entry.run_at, "document_start");
  assert.notEqual(entry.world, "MAIN"); assert.equal(entry.all_frames, false);
  assert.equal(entry.js.includes("vendor/ambient/content.js"), false, "dead vendor/ambient/content.js must not be loaded");
  assert.equal(fs.existsSync(path.join(root, "vendor/ambient/content.js")), false, "dead vendor/ambient/content.js must be deleted");
  for (const file of entry.js) assert.ok(fs.statSync(path.join(root, file)).isFile(), file);
  const position = file => entry.js.indexOf(file);
  assert.equal(entry.js.filter(file => file === bridgeFile).length, 1);
  assert.ok(position("src/shared/settings.js") < position(bridgeFile));
  assert.ok(position(bridgeFile) < position("vendor/ambient/content-main.js"));
  assert.ok(position("vendor/ambient/content-main.js") < position("src/content/bootstrap.js"));
  const main = read("vendor/ambient/content-main.js");
  const constructions = [...main.matchAll(/window\.ambientlight\s*=\s*await new Ambientlight\(([^;]+)\);\s*await window\.YLG_AMBIENT_VENDOR\.attach\(window\.ambientlight\);/g)];
  assert.equal(constructions.length, 2, "embed and desktop must both attach after construction");
  assert.equal(constructions[0][1], "videoElem");
  assert.match(constructions[1][1], /videoElem, ytdAppElem, ytdWatchElem, mastheadElem/);
});

test("essential mapping uses supported vendor units, clamping, master preference, and getInitialPatch", () => {
  const { bridge: b } = harness();
  const p = plain(b.toPatch(settings()));
  for (const [key, value] of Object.entries({
    "setting-enabled": true, "setting-resolution": 50, "setting-blur2": 47.1,
    "setting-brightness": 100, "setting-saturation": 110, "setting-framerateLimit": 12,
    "setting-spread": 100, "setting-enableInViews": 2, "setting-enableInPictureInPicture": false
  })) assert.equal(p[key], value, key);
  for (const key of ["enabled", "setting-quality", "setting-fpsLimit", "setting-blur"])
    assert.equal(Object.hasOwn(p, key), false, "legacy key must not be written: " + key);
  for (const [quality, resolution] of [["eco", 25], ["balanced", 50], ["high", 100], ["auto", 50]])
    assert.equal(b.toPatch(settings({ quality }))["setting-resolution"], resolution);
  const bounded = b.toPatch(settings({ blur: 999, brightness: -4, saturation: 999, fpsLimit: 100, spread: "999" }));
  assert.equal(bounded["setting-blur2"], 100); assert.equal(bounded["setting-brightness"], 0);
  assert.equal(bounded["setting-saturation"], 200); assert.equal(bounded["setting-framerateLimit"], 60);
  assert.equal(bounded["setting-spread"], 200);
  assert.equal(b.toPatch(settings({}, false))["setting-enabled"], false);
  assert.equal(b.toPatch(settings({ enabled: false }))["setting-enabled"], false);

  b.push(settings({ fpsLimit: 19, spread: 150 }));
  const init = plain(b.getInitialPatch());
  assert.equal(init["setting-framerateLimit"], 19);
  assert.equal(init["setting-spread"], 150);
  for (const [k, v] of Object.entries(upstreamDefaults)) assert.equal(init[k], v, "getInitialPatch visual default " + k);
});

test("zero chrome.storage I/O across waitUntilEnabled, reconcile, attach, mode switches, and invalidated storage", async () => {
  const h = harness({ throwOnStorage: true });
  const r = renderer();
  let released = false;
  h.bridge.waitUntilEnabled().then(() => { released = true; });
  await settle();
  assert.equal(released, true, "enabled startup releases immediately in memory");
  assert.equal(h.bridge.stats().state, "pending");
  assert.equal(await h.bridge.upstreamActive(), false);
  assert.equal(h.bridge.ownsRenderer(), true);
  assert.equal(await h.bridge.attach(r.engine), true);
  assert.equal(h.bridge.stats().state, "upstream");
  assert.equal(h.storageOps.length, 0, "unified in-memory bridge must perform ZERO chrome.storage operations");
});

test("disabled startup holds waitUntilEnabled and releases on enable without reload or storage writes", async () => {
  const h = harness({ initial: settings({ enabled: false }), throwOnStorage: true });
  let releases = 0;
  h.bridge.waitUntilEnabled().then(() => { releases++; });
  await settle();
  assert.equal(releases, 0);
  assert.equal(h.bridge.getInitialPatch()["setting-enabled"], false);
  await h.bridge.push(settings()); await settle();
  assert.equal(releases, 1);
  await h.bridge.push(settings());
  assert.equal(releases, 1);
  assert.equal(h.bridge.stats().attached, false);
  assert.equal(await h.bridge.upstreamActive(), false);
  assert.equal(h.storageOps.length, 0);
});

test("attach applies real latest snapshot, publishes active only after renderer start", async () => {
  const h = harness(); const r = renderer(); const start = deferred();
  await h.bridge.push(settings({ fpsLimit: 8 }));
  const latest = settings({ fpsLimit: 17, intensity: 0.4 });
  await h.bridge.push(latest); latest.ambientLight.fpsLimit = 29;
  r.engine.start = async function () { r.calls.push(["start"]); await start.promise; this.isHidden = false; };
  const attached = h.bridge.attach(r.engine); await settle();
  assert.equal(h.bridge.stats().state, "pending"); assert.equal(await h.bridge.upstreamActive(), false);
  assert.equal(r.engine.settings.framerateLimit, 17, "immutable latest snapshot is attached");
  assert.equal(r.engine.containerElem.style.getPropertyValue("--ylg-local-intensity"), "");
  assert.equal(r.engine.elem.style.getPropertyValue("opacity"), "");
  start.resolve(); assert.equal(await attached, true);
  assert.equal(h.bridge.stats().state, "upstream"); assert.equal(await h.bridge.upstreamActive(), true);
  assert.equal(r.engine.sizesChanged, true); assert.equal(r.engine.canvassesInvalidated, true);
  assert.ok(r.calls.some(c => c[0] === "jitter"));
});

test("actual serialized queue skips superseded work while an earlier renderer await is in flight", async () => {
  const h = harness(); const r = renderer(); await h.bridge.push(settings());
  const start = deferred(); let starting = false;
  r.engine.start = async function () { starting = true; await start.promise; this.isHidden = false; };
  const first = h.bridge.attach(r.engine); await settle(); assert.equal(starting, true);
  const middle = h.bridge.push(settings({ fpsLimit: 7 }));
  const newest = h.bridge.push(settings({ fpsLimit: 23, brightness: 1.4 }));
  start.resolve();
  assert.equal(await first, false, "stale in-flight request cannot claim success");
  assert.equal(await middle, false); assert.equal(await newest, true);
  assert.equal(r.calls.some(c => c[0] === "set" && c[1] === "framerateLimit" && c[2] === 7), false);
  assert.equal(r.engine.settings.framerateLimit, 23); assert.equal(r.engine.settings.brightness, 140);
  assert.equal(h.bridge.stats().state, "upstream");
  assert.equal(h.storageOps.length, 0);
});

test("master disable hides even during pendingStart; re-enable reuses attached renderer", async () => {
  const h = harness(); const r = renderer(); await h.bridge.push(settings()); await h.bridge.attach(r.engine);
  r.engine.pendingStart = true;
  assert.equal(await h.bridge.push(settings({}, false)), false);
  assert.equal(r.engine.settings.enabled, false); assert.equal(r.engine.isHidden, true);
  assert.equal(h.bridge.stats().state, "off");
  assert.equal(await h.bridge.upstreamActive(), false); assert.ok(r.calls.some(c => c[0] === "hide"));
  r.engine.pendingStart = false;
  assert.equal(await h.bridge.push(settings()), true); assert.equal(r.engine.isHidden, false);
  assert.equal(r.calls.filter(c => c[0] === "start").length, 2);
  assert.equal(h.bridge.stats().attached, true);
  await h.bridge.push(settings({ enabled: false })); assert.equal(r.engine.settings.enabled, false);
  assert.equal(await h.bridge.push(settings()), true);
});

test("Motion effects off keeps Ambient Light running, including cold startup and rapid toggles", async () => {
  const h = harness(); const r = renderer();
  const still = { ...settings(), motion: false, radius: 28 };
  let released = false;
  h.bridge.waitUntilEnabled().then(() => { released = true; });
  await h.bridge.push(still); await settle();
  assert.equal(released, true, "motion-off startup releases the ambient loader");
  assert.equal(await h.bridge.attach(r.engine), true);
  const starts = r.calls.filter(c => c[0] === "start").length;
  for (let i = 0; i < 4; i++) {
    assert.equal(await h.bridge.push({ ...still, motion: i % 2 === 0 }), true);
    assert.equal(r.engine.isHidden, false);
  }
  await Promise.all([true, false, true, false].map(motion => h.bridge.push({ ...still, motion })));
  assert.equal(h.bridge.stats().state, "upstream");
  assert.equal(r.engine.settings.enabled, true);
  assert.equal(r.calls.some(c => c[0] === "hide"), false);
  assert.equal(r.calls.filter(c => c[0] === "start").length, starts, "no renderer restart on a motion toggle");
  await h.bridge.push({ ...still, ambientLight: { ...still.ambientLight, enabled: false } });
  assert.equal(r.engine.isHidden, true, "Ambient Light's own switch still stops the renderer");
  assert.equal(await h.bridge.push(still), true);
  assert.equal(r.engine.isHidden, false);
});

test("system reduced motion and forced colours still gate Ambient independently of UI motion", async () => {
  const h = harness(); const r = renderer();
  const still = { ...settings(), motion: false };
  await h.bridge.push(still); assert.equal(await h.bridge.attach(r.engine), true);
  for (const query of ["(prefers-reduced-motion: reduce)", "(forced-colors: active)"]) {
    h.media(query, true); await settle();
    assert.equal(r.engine.isHidden, true); assert.equal(h.bridge.stats().state, "off");
    h.media(query, false); await settle();
    assert.equal(r.engine.isHidden, false); assert.equal(h.bridge.stats().state, "upstream");
  }
});

test("explicit system-motion opt-out restores ambient but preserves forced-colour and master gates", async () => {
  const h = harness(); const r = renderer();
  h.media("(prefers-reduced-motion: reduce)", true);
  await h.bridge.push(settings()); await h.bridge.attach(r.engine);
  assert.equal(r.engine.isHidden, true);
  await h.bridge.push({ ...settings(), respectReducedMotion: false });
  assert.equal(h.bridge.stats().state, "upstream");
  h.media("(forced-colors: active)", true); await settle();
  assert.equal(h.bridge.stats().state, "off");
  h.media("(forced-colors: active)", false); await settle();
  assert.equal(h.bridge.stats().state, "upstream");
  await h.bridge.push({ ...settings({}, false), respectReducedMotion: false });
  assert.equal(h.bridge.stats().state, "off");
});

test("per-tab layout gates hide live renderer and normal <-> theater chains syncDetachedVideo -> updateView -> updateSizes", async () => {
  const h = harness(); const r = renderer(); await h.bridge.push(settings()); await h.bridge.attach(r.engine);
  for (const mode of ["shorts", "miniplayer", "fullscreen", "normal", "theater"]) {
    h.bridge.refreshMode(mode); await settle();
    const on = mode === "normal" || mode === "theater";
    assert.equal(r.engine.settings.enabled, on, mode);
    assert.equal(h.bridge.stats().state, on ? "upstream" : "off", mode);
  }
  const statesSeen = [];
  const unsub = h.bridge.onStateChanged(st => statesSeen.push(st));
  const callsBeforeToggle = r.calls.length;
  h.bridge.refreshMode("normal"); await settle();
  h.bridge.refreshMode("theater"); await settle();
  unsub();
  assert.equal(h.storageOps.length, 0, "normal <-> theater must perform zero storage operations");
  assert.equal(statesSeen.includes("pending"), false, "normal <-> theater must not flip state to pending");
  assert.equal(h.bridge.stats().state, "upstream");
  const toggleCalls = r.calls.slice(callsBeforeToggle).map(([kind]) => kind);
  assert.ok(toggleCalls.includes("syncDetachedVideo"), "syncGeometry must check detached video");
  assert.ok(toggleCalls.includes("updateView"), "syncGeometry must refresh view");
  assert.ok(toggleCalls.includes("updateSizes"), "syncGeometry must trigger updateSizes");
  await h.bridge.push(settings({ modes: { normal: false, theater: false, fullscreen: true } }));
  assert.equal(r.engine.settings.enabled, false, "theater preference enforced");
  h.bridge.refreshMode("fullscreen"); await settle(); assert.equal(r.engine.settings.enabled, true);
  h.bridge.refreshMode("normal"); await settle(); assert.equal(r.engine.settings.enabled, false);
  assert.equal(h.bridge.ownsRenderer(), true);
});

test("upstream intensity is not locally attenuated", async () => {
  const h = harness(); const r = renderer();
  r.engine.elem.style.setProperty("opacity", "0.2");
  await h.bridge.push(settings({ intensity: 0 })); await h.bridge.attach(r.engine);
  for (const value of [0, 9, -1, NaN, 0.63]) {
    await h.bridge.push(settings({ intensity: value }));
    assert.equal(r.engine.containerElem.style.getPropertyValue("--ylg-local-intensity"), "");
    assert.equal(r.engine.containerElem.style.getPropertyValue("opacity"), "");
    assert.equal(r.engine.elem.style.getPropertyValue("opacity"), "");
  }
  assert.equal(h.storageOps.length, 0);
});

test("renderer errors stay reserved/error and next reconcile can recover", async () => {
  const h = harness(); const r = renderer(); await h.bridge.push(settings());
  const start = r.engine.start;
  r.engine.start = async () => { throw new Error("renderer unavailable"); };
  assert.equal(await h.bridge.attach(r.engine), false);
  assert.equal(h.bridge.stats().state, "error"); assert.equal(h.bridge.stats().error, "vendor-apply-failed");
  assert.equal(h.bridge.ownsRenderer(), true); assert.equal(await h.bridge.upstreamActive(), false);
  r.engine.start = start; assert.equal(await h.bridge.push(settings()), true);
});

test("manifest declares Chrome 121+, excludes non-desktop embed/tv/live_chat routes, and omits dead ambient files", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.minimum_chrome_version, "121");
  const entry = manifest.content_scripts.find(item => item.js.includes("vendor/ambient/content-main.js"));
  assert.ok(entry);
  for (const pattern of ["https://www.youtube.com/live_chat*", "https://www.youtube.com/embed/*", "https://www.youtube.com/tv*"]) {
    assert.ok(Array.isArray(entry.exclude_matches) && entry.exclude_matches.includes(pattern), "missing exclude_matches: " + pattern);
  }
  for (const deadScript of ["src/ambient/ambient-performance.js", "src/ambient/ambient-renderer.js", "src/ambient/ambient-lifecycle.js", "vendor/ambient/content.js"]) {
    assert.equal(entry.js.includes(deadScript), false, "manifest must not load dead script " + deadScript);
  }
  for (const deadFile of [
    "src/ambient/ambient-performance.js",
    "src/ambient/ambient-renderer.js",
    "src/ambient/ambient-lifecycle.js",
    "vendor/ambient/content.js",
    "vendor/ambient/bar-detection-worker.js",
    "vendor/ambient/SOURCE-manifest.json"
  ]) {
    assert.equal(fs.existsSync(path.join(root, deadFile)), false, "dead file must be removed: " + deadFile);
  }
});

test("unified ambient core strips Sentry SDK, menu/Stats/Theming bloat, document-wide observers, and wires Single Frame Bus", () => {
  for (const file of ["vendor/ambient/injected.js", "vendor/ambient/content-main.js"]) {
    const src = read(file);
    assert.doesNotMatch(src, /_sentryDebugIds/, file + " must not mutate global _sentryDebugIds");
    assert.doesNotMatch(src, /sourceMappingURL=/, file + " must not reference missing .map files");
    assert.doesNotMatch(src, /\bgetSentryCarrier\b|__SENTRY__/, file + " must not bundle unused @sentry SDK");
  }
  const main = read("vendor/ambient/content-main.js");
  assert.doesNotMatch(main, /new Worker\s*\(\s*URL\.createObjectURL/, "must not spawn CSP-blocked Blob workers on YouTube");
  assert.doesNotMatch(main, /Failed to create a native worker/, "must use main-thread FallbackWorker cleanly");
  const barCtxMatch = main.match(/this\.ctx\s*=\s*this\.canvas\.getContext\('2d',\s*\{([\s\S]*?)\}\)/);
  assert.ok(barCtxMatch && /willReadFrequently:\s*true/.test(barCtxMatch[1]), "bar-detection fallback 2D context must set willReadFrequently: true");
  assert.doesNotMatch(main, /on\(document,\s*['"]keydown['"],\s*this\.handleKeyDown\)/, "must not attach hidden global keydown listener");
  assert.doesNotMatch(main, /ytpa-ambientlight-settings-menu/, "hidden upstream player settings menu DOM must stay removed");
  assert.doesNotMatch(main, /ambientlight__fps-list/, "hidden FPS stats overlay DOM must stay removed");
  assert.doesNotMatch(main, /cookieStore\.addEventListener/, "conflicting upstream theme cookieStore watcher must stay removed");
  assert.doesNotMatch(main, /observer\.observe\(document,\s*\{[\s\S]{0,160}subtree:\s*true/, "document-wide subtree observer must stay removed");
  assert.match(main, /window\.YLG_AMBIENT_VENDOR\.getInitialPatch/, "Settings must hydrate directly from in-memory bridge");
  assert.match(main, /window\.YLG_TINT\.ingestFrameColor/, "BarDetection must forward worker frameColor to YLG_TINT");
  assert.match(main, /window\.YLG_TINT\.ingestCanvasIfNeeded/, "drawAmbientlight must feed downscaled buffer to YLG_TINT when due");
  assert.doesNotMatch(main, /storage\.(?:get|set)\s*\(\s*['"]majorPerformanceCaveatDetected['"]/, "ProjectorWebGL must not touch chrome.storage.local on slow GPUs");
  assert.doesNotMatch(main, /this\.elem\.removeEventListener\(\s*['"]contextlost['"]/, "ProjectorWebGL must remove webglcontextlost on WebGL canvas, not contextlost");
  assert.match(main, /this\.elem\.removeEventListener\(\s*['"]webglcontextlost['"]/, "ProjectorWebGL must clean up webglcontextlost listener");
  assert.match(main, /jitterTolerance/, "onNextLimitedFrame must include VSync jitter tolerance for 60 FPS");
  assert.match(main, /this\.barDetection\.running \|\| document\.hidden/, "scheduleBarSizeDetection must short-circuit before querySelector");
  assert.match(main, /Math\.max\(16,\s*Math\.round\(1000 \/ targetFps\)\)/, "offscreen hidden-video timer must convert FPS to ms");
  assert.match(main, /let initAmbientlightPromise = null;/, "tryInitAmbientlight must guard concurrent double initialization");
  assert.match(main, /al\.projector instanceof ProjectorWebGL/, "handleWebGLCrash must downgrade to Projector2d on fatal WebGL crash");
});

test("live fpsLimit/energySaver updates clear nextFrameTime and majorPerformanceCaveat caps auto resolution to 25%", async () => {
  const h = harness({ throwOnStorage: true });
  const r = renderer();
  r.engine.projector = { majorPerformanceCaveat: true };
  r.engine.nextFrameTime = 999999;
  await h.bridge.push(settings({ quality: "auto", fpsLimit: 16, energySaver: true }));
  await h.bridge.attach(r.engine);
  assert.equal(r.engine.settings.resolution, 25, "auto quality caps resolution to 25% on slow software GPU");
  r.engine.nextFrameTime = 999999;
  await h.bridge.push(settings({ quality: "auto", fpsLimit: 60, energySaver: false }));
  assert.equal(r.engine.settings.framerateLimit, 60);
  assert.equal(r.engine.nextFrameTime, undefined, "live fpsLimit/energySaver change must clear stale nextFrameTime immediately");
  await h.bridge.push(settings({ quality: "high", fpsLimit: 60, energySaver: false }));
  assert.equal(r.engine.settings.resolution, 100, "explicit High quality remains honored");
  assert.equal(h.storageOps.length, 0);
});

test("bridge registerWake wakes pending boot on reconcile, refreshMode and visibilitychange and clears on attach", async () => {
  const h = harness({ throwOnStorage: true });
  h.emitVisibility(true);
  let wakes = 0;
  const unsub = h.bridge.registerWake(() => { wakes++; });
  let waiterResolved = false;
  const waiter = h.bridge.waitUntilEnabled().then(() => { waiterResolved = true; });
  await settle();
  assert.equal(waiterResolved, false, "background tab must hold waitUntilEnabled until visible");
  assert.equal(wakes, 0, "hidden tab must not wake ambient boot");

  h.emitVisibility(false);
  await waiter;
  assert.equal(waiterResolved, true, "visibilitychange to visible must release waitUntilEnabled");
  assert.ok(wakes >= 1, "visibilitychange to visible must trigger registered wake handler");

  const wakesBeforeRefresh = wakes;
  h.bridge.refreshMode("normal");
  assert.equal(wakes, wakesBeforeRefresh + 1, "refreshMode with same mode must still wake unattached engine");
  h.bridge.refreshMode("theater");
  assert.equal(wakes, wakesBeforeRefresh + 2, "refreshMode mode change before attach must wake unattached engine");

  const r = renderer();
  await h.bridge.attach(r.engine);
  const wakesAfterAttach = wakes;
  h.bridge.refreshMode("normal");
  await h.bridge.push(settings());
  assert.equal(wakes, wakesAfterAttach, "attach must clear wake handlers so attached engine is never re-booted");
  unsub();
  assert.equal(h.storageOps.length, 0);
});

test("v0.9.2 lifecycle regressions: tryInitAmbientlight never deadlocks initAmbientlightPromise and covers SPA/detached-video/late-ytd-app", () => {
  const main = read("vendor/ambient/content-main.js");
  // Regression for v0.9.1 critical bug: assigning `(async () => { try { ... } finally { initAmbientlightPromise = null; } })()`
  // directly to `initAmbientlightPromise` executes `finally` BEFORE the assignment when returning synchronously before any await.
  assert.doesNotMatch(
    main,
    /initAmbientlightPromise\s*=\s*\(\s*async\s*\(\)\s*=>\s*\{\s*try\s*\{/,
    "initAmbientlightPromise must never be assigned an async IIFE whose own finally clears it"
  );
  assert.match(
    main,
    /const promise = \(async \(\) => \{[\s\S]*?\}\)\(\);\s*initAmbientlightPromise = promise;\s*try \{\s*return await promise;\s*\} finally \{\s*if \(initAmbientlightPromise === promise\) \{\s*initAmbientlightPromise = null;\s*\}\s*\}/,
    "tryInitAmbientlight must assign initAmbientlightPromise before awaiting and clear it in outer finally"
  );
  assert.match(main, /on\(document,\s*'yt-navigate-start yt-navigate-finish yt-page-data-updated',\s*armWatchObserver/, "boot must watch document SPA events in one space-separated on() call");
  assert.match(main, /on\(window,\s*'yt-navigate-start yt-navigate-finish yt-page-data-updated popstate',\s*armWatchObserver/, "boot must watch window SPA + popstate events in one space-separated on() call");
  assert.match(main, /window\.YLG_AMBIENT_VENDOR\.registerWake\(armWatchObserver\)/, "boot must register wake callback with bridge");
  assert.match(main, /waitingForYtdApp/, "loadAmbientlight must recover when ytd-app mounts after DOMContentLoaded");
  assert.match(main, /rebindDetachedVideoObserver/, "detectDetachedVideo must observe scoped player container for video swaps");
  assert.match(main, /on\(window,\s*'yt-navigate-finish popstate',\s*onPageTransition/, "detectPageTransitions must handle window SPA and popstate transitions");
});

(async () => {
  let passed = 0;
  for (const { name, fn } of cases) {
    let timer;
    try {
      await Promise.race([Promise.resolve().then(fn), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("test deadlocked (5s)")), 5000);
      })]);
      console.log("PASS " + name); passed++;
    } catch (error) { console.error("FAIL " + name + "\n" + error.stack); }
    finally { clearTimeout(timer); }
  }
  console.log(`\nAmbient bridge regressions: ${passed}/${cases.length} passed`);
  if (passed !== cases.length) process.exitCode = 1;
})();
