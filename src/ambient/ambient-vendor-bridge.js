/**
 * Unified in-memory adapter for the bundled Ambient Light WebGL/2D core.
 *
 * Single source of truth: `ylgSettings` flows directly into the engine in RAM
 * with ZERO `chrome.storage.local` mirroring (`setting-*` keys are no longer
 * written on reconcile/mode/visibility changes). The engine awaits
 * `waitUntilEnabled()`, hydrates synchronously via `getInitialPatch()`, and
 * attaches its live instance through `attach(engine)`.
 */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  if (root.YLG_AMBIENT_VENDOR) return;

  var engine = null;
  var latest = null;
  var mode = "normal";
  var revision = 0;
  var state = "pending";
  var lastError = null;
  var bgSuspended = false;
  var listeners = [];
  var enabledWaiters = [];
  var wakeHandlers = [];
  var queue = Promise.resolve();
  var motionQuery = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var colorsQuery = root.matchMedia ? root.matchMedia("(forced-colors: active)") : null;

  // Baseline visual defaults kept in memory for updateStyles() compatibility.
  var visualDefaults = {
    "setting-headerShadowSize": 0,
    "setting-headerFillOpacity": 100,
    "setting-headerImagesOpacity": 100,
    "setting-surroundingContentShadowSize": 15,
    "setting-surroundingContentFillOpacity": 10,
    "setting-surroundingContentImagesOpacity": 100,
    "setting-pageBackgroundGreyness": 0
  };
  var keys = {
    enabled: "setting-enabled", quality: "setting-resolution",
    blur: "setting-blur2", brightness: "setting-brightness",
    saturation: "setting-saturation", fpsLimit: "setting-framerateLimit"
  };

  function number(value, min, max, fallback) {
    return typeof value === "number" && isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  }
  function clampSpread(value) { return Math.round(number(Number(value), 0, 200, 75)); }
  function ambientAllowed(settings) {
    // Motion effects controls UI movement, not video-driven ambient lighting.
    // Keep the system accessibility gates independent of that UI preference.
    return (settings && settings.respectReducedMotion === false || !(motionQuery && motionQuery.matches)) &&
      !(colorsQuery && colorsQuery.matches);
  }
  function resolution(quality) {
    if (quality === "eco") return 25;
    if (quality === "balanced") return 50;
    if (quality === "high") return 100;
    var nav = root.navigator;
    var lowCores = !!(nav && typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4);
    var lowMem = !!(nav && typeof nav.deviceMemory === "number" && nav.deviceMemory > 0 && nav.deviceMemory <= 4);
    return (lowCores || lowMem) ? 25 : 50;
  }
  function isPageHidden() {
    try {
      return typeof document !== "undefined" && (document.hidden === true || document.visibilityState === "hidden");
    } catch (e) { return false; }
  }
  function wanted(settings, currentMode) {
    if (bgSuspended || isPageHidden()) return false;
    var amb = settings && settings.ambientLight;
    if (!settings || settings.enabled === false || !amb || amb.enabled === false || !ambientAllowed(settings)) return false;
    if (currentMode === "shorts" || currentMode === "miniplayer" ||
        currentMode === "music-player" || currentMode === "music-bar") return false;
    var modes = amb.modes || {};
    if (currentMode === "fullscreen") return modes.fullscreen === true;
    return modes[currentMode === "theater" ? "theater" : "normal"] !== false;
  }
  function toPatch(settings) {
    var amb = (settings && settings.ambientLight) || {};
    var modes = amb.modes || {};
    var views = modes.fullscreen ? (modes.normal === false ? (modes.theater === false ? 5 : 4) : 0)
      : (modes.normal === false ? 3 : (modes.theater === false ? 1 : 2));
    var patch = {};
    patch[keys.enabled] = !!(settings && settings.enabled !== false && settings.ambientLight && amb.enabled !== false);
    patch[keys.quality] = resolution(amb.quality);
    // blur2 is upstream's percentage-like reference-scale value, not pixels.
    patch[keys.blur] = Math.round(number(amb.blur, 0, 140, 60) / 1.275 * 10) / 10;
    patch[keys.blur] = Math.min(100, patch[keys.blur]);
    patch[keys.brightness] = Math.round(number(amb.brightness, 0, 2, 1) * 100);
    patch[keys.saturation] = Math.round(number(amb.saturation, 0, 2, 1.1) * 100);
    patch[keys.fpsLimit] = Math.round(number(amb.fpsLimit, 1, 60, 12));
    patch["setting-spread"] = clampSpread(amb.spread);
    patch["setting-flickerReduction"] = Math.round(number(amb.flickerReduction, 0, 100, 0));
    var barOn = amb.detectBarSize === true;
    patch["setting-detectHorizontalBarSizeEnabled"] = barOn;
    patch["setting-detectVerticalBarSizeEnabled"] = barOn;
    var dir = (amb.directionMode === "sides" || amb.directionMode === "topArch") ? amb.directionMode : "full";
    patch["setting-directionTopEnabled"] = dir !== "sides";
    patch["setting-directionBottomEnabled"] = dir === "full";
    patch["setting-directionLeftEnabled"] = true;
    patch["setting-directionRightEnabled"] = true;
    var vShadow = Math.round(number(amb.videoShadow, 0, 100, 0));
    patch["setting-videoShadowSize"] = vShadow;
    patch["setting-videoShadowOpacity"] = vShadow > 0 ? 55 : 0;
    patch["setting-energySaver"] = amb.energySaver === true;
    patch["setting-vibrance"] = Math.round(number(amb.vibrance, 0, 2, 1) * 100);
    patch["setting-contrast"] = Math.round(number(amb.contrast, 0, 2, 1) * 100);
    patch["setting-enableInViews"] = views;
    patch["setting-enableInPictureInPicture"] = false;
    // One Appearance authority: YLG owns material theme; ambient engine never fights YouTube theme.
    patch["setting-theme"] = 0;
    return patch;
  }
  function getInitialPatch() {
    var base = Object.assign({}, visualDefaults, toPatch(latest || {}));
    base[keys.enabled] = latest ? wanted(latest, mode) : true;
    return base;
  }
  function publish(next) {
    state = next;
    try { document.documentElement.setAttribute("data-ylg-ambient-engine", next); } catch (error) {}
    listeners.slice().forEach(function (listener) { try { listener(next); } catch (error) {} });
  }
  function releaseWaitersIfReady(snapshot) {
    if (snapshot && snapshot.enabled !== false && snapshot.ambientLight && snapshot.ambientLight.enabled !== false &&
        !bgSuspended && !isPageHidden()) {
      enabledWaiters.splice(0).forEach(function (resolve) { resolve(); });
    }
  }
  function wakeEngine() {
    if (engine || !latest || !wanted(latest, mode)) return;
    wakeHandlers.slice().forEach(function (fn) { try { fn(); } catch (error) {} });
  }
  function registerWake(fn) {
    if (typeof fn !== "function") return function () {};
    if (wakeHandlers.indexOf(fn) === -1) wakeHandlers.push(fn);
    return function () { wakeHandlers = wakeHandlers.filter(function (item) { return item !== fn; }); };
  }

  async function applyLive(patch) {
    var activeEngine = engine;
    if (!activeEngine || !activeEngine.settings || typeof activeEngine.settings.set !== "function") return false;
    var vendorSettings = activeEngine.settings;
    if (activeEngine.projector && activeEngine.projector.majorPerformanceCaveat &&
        (!latest || !latest.ambientLight || latest.ambientLight.quality !== "high") &&
        patch[keys.quality] > 25) {
      patch = Object.assign({}, patch);
      patch[keys.quality] = 25;
    }
    var changed = [];
    Object.keys(patch).forEach(function (key) {
      var name = key.slice(8); // setting-
      if (name === "enabled" || vendorSettings[name] === patch[key]) return;
      changed.push(name);
      vendorSettings.set(name, patch[key], true, true);
    });
    if (activeEngine.elem && activeEngine.elem.style && activeEngine.elem.style.removeProperty) {
      activeEngine.elem.style.removeProperty("opacity");
    }
    if (changed.length) {
      activeEngine.sizesChanged = true;
      activeEngine.canvassesInvalidated = true;
      if (changed.indexOf("blur2") !== -1 || changed.indexOf("spread") !== -1) {
        var workaround = activeEngine.chromiumBugVideoJitterWorkaround;
        if (workaround && workaround.update) workaround.update();
      }
      if (changed.indexOf("flickerReduction") !== -1) {
        if (vendorSettings.updateBufferProjectorWebGLCtx) {
          await vendorSettings.updateBufferProjectorWebGLCtx();
        }
        activeEngine.buffersCleared = true;
      }
      if (changed.indexOf("detectHorizontalBarSizeEnabled") !== -1 || changed.indexOf("detectVerticalBarSizeEnabled") !== -1) {
        if (activeEngine.barDetection && activeEngine.barDetection.reset) {
          activeEngine.barDetection.reset();
        }
        if (!vendorSettings.detectHorizontalBarSizeEnabled) {
          if (typeof activeEngine.setHorizontalBars === "function") activeEngine.setHorizontalBars(0, 0, 0);
          else vendorSettings.set("horizontalBarsClipPercentage", 0, true, true);
        }
        if (!vendorSettings.detectVerticalBarSizeEnabled) {
          if (typeof activeEngine.setVerticalBars === "function") activeEngine.setVerticalBars(0, 0, 0);
          else vendorSettings.set("verticalBarsClipPercentage", 0, true, true);
        }
        activeEngine.buffersCleared = true;
      }
      if (changed.indexOf("vibrance") !== -1 && activeEngine.projector && activeEngine.projector.updateVibrance) {
        await activeEngine.projector.updateVibrance();
      }
      if (changed.indexOf("energySaver") !== -1) {
        activeEngine.nextFrameTime = undefined;
        if (vendorSettings.energySaver && activeEngine.calculateAverageVideoFramesDifference) {
          activeEngine.calculateAverageVideoFramesDifference();
        } else if (!vendorSettings.energySaver && activeEngine.resetAverageVideoFramesDifference) {
          activeEngine.resetAverageVideoFramesDifference();
        }
      }
      if (changed.indexOf("framerateLimit") !== -1) {
        activeEngine.nextFrameTime = undefined;
      }
      if (vendorSettings.updateVisibility) vendorSettings.updateVisibility();
      if ((changed.some(function (name) { return Object.prototype.hasOwnProperty.call(visualDefaults, "setting-" + name); }) ||
          changed.indexOf("videoShadowSize") !== -1 || changed.indexOf("videoShadowOpacity") !== -1) &&
          activeEngine.updateStyles) activeEngine.updateStyles();
    }
    var on = patch[keys.enabled];
    if (!on) {
      vendorSettings.set("enabled", false, true, true);
      if (typeof activeEngine.cancelScheduledRequestVideoFrame === "function") {
        activeEngine.cancelScheduledRequestVideoFrame();
      }
      if (activeEngine.updateKeywordsToPreventTheaterScaling) activeEngine.updateKeywordsToPreventTheaterScaling();
      await activeEngine.hide();
    } else if (!vendorSettings.enabled || activeEngine.isHidden) {
      vendorSettings.set("enabled", true, true, true);
      await activeEngine.start();
    } else if (changed.length) {
      if ((changed.indexOf("resolution") !== -1 || changed.indexOf("blur2") !== -1 || changed.indexOf("spread") !== -1 ||
          changed.indexOf("detectHorizontalBarSizeEnabled") !== -1 || changed.indexOf("detectVerticalBarSizeEnabled") !== -1) &&
          typeof activeEngine.updateSizes === "function") {
        await activeEngine.updateSizes();
      }
      if (typeof activeEngine.resetAverageVideoFramesDifference === "function") {
        activeEngine.resetAverageVideoFramesDifference();
      }
      if (!isPageHidden()) {
        await activeEngine.optionalFrame(true);
      }
    }
    return engine === activeEngine && vendorSettings.enabled === on;
  }

  function applyDirect(snapshot) {
    var request = ++revision;
    publish("pending");
    releaseWaitersIfReady(snapshot);
    wakeEngine();
    queue = queue.catch(function () {}).then(async function () {
      if (request !== revision) return false;
      if (!engine) return false;
      try {
        var livePatch = Object.assign({}, visualDefaults, toPatch(snapshot));
        livePatch[keys.enabled] = wanted(snapshot, mode);
        var applied = await applyLive(livePatch);
        if (request !== revision) return false;
        lastError = applied ? null : "vendor-not-applied";
        publish(applied ? (livePatch[keys.enabled] ? "upstream" : "off") : "error");
        return applied && livePatch[keys.enabled];
      } catch (error) {
        if (request === revision) { lastError = "vendor-apply-failed"; publish("error"); }
        return false;
      }
    });
    return queue;
  }

  function reconcile(settings) {
    latest = JSON.parse(JSON.stringify(settings || {}));
    return applyDirect(latest);
  }
  function onMotionChange() { if (latest) reconcile(latest); }
  [motionQuery, colorsQuery].forEach(function (query) {
    if (query && query.addEventListener) query.addEventListener("change", onMotionChange);
  });
  if (typeof document !== "undefined" && document && document.addEventListener) {
    document.addEventListener("visibilitychange", function () {
      if (!isPageHidden() && latest) {
        releaseWaitersIfReady(latest);
        wakeEngine();
      }
    });
  }
  function attach(instance) {
    engine = instance;
    wakeHandlers.length = 0;
    return latest ? reconcile(latest) : Promise.resolve(false);
  }
  function syncGeometry() {
    var activeEngine = engine;
    if (!activeEngine || state !== "upstream" || bgSuspended || isPageHidden()) return false;
    try {
      activeEngine.sizesChanged = true;
      var run = Promise.resolve();
      if (typeof activeEngine.syncDetachedVideo === "function") {
        run = run.then(function () { return activeEngine.syncDetachedVideo(); });
      }
      if (typeof activeEngine.updateView === "function") {
        run = run.then(function () { return activeEngine.updateView(); });
      }
      if (typeof activeEngine.updateSizes === "function") {
        run = run.then(function () { return activeEngine.updateSizes(); });
      }
      run = run.then(function () {
        if (activeEngine.isHidden && latest && wanted(latest, mode) && typeof activeEngine.start === "function") {
          return activeEngine.start();
        }
      });
      run.catch(function () {});
      return true;
    } catch (error) { return false; }
  }
  function refreshMode(nextMode) {
    nextMode = nextMode || "normal";
    if (nextMode === mode) {
      if (!engine && latest) wakeEngine();
      return;
    }
    var prevMode = mode;
    mode = nextMode;
    if (!latest) return;
    if (!engine) {
      wakeEngine();
      return;
    }
    var wantNext = wanted(latest, nextMode);
    if (engine && (state === "upstream" || state === "off") &&
        wanted(latest, prevMode) === wantNext &&
        wantNext === (state === "upstream")) {
      if (wantNext) syncGeometry();
      return;
    }
    reconcile(latest);
  }
  function waitUntilEnabled() {
    return new Promise(function (resolve) {
      enabledWaiters.push(resolve);
      if (latest) { releaseWaitersIfReady(latest); return; }
      var settings = root.YLG_SETTINGS;
      if (settings && settings.getStoredSettings) settings.getStoredSettings(reconcile);
    });
  }
  function setBackgroundSuspended(suspended, opts) {
    var next = Boolean(suspended);
    var silent = Boolean(opts && opts.silent);
    if (opts && opts.settings && typeof opts.settings === "object") {
      latest = JSON.parse(JSON.stringify(opts.settings));
    }
    if (next === bgSuspended) return Promise.resolve(false);
    bgSuspended = next;
    if (silent) return Promise.resolve(false);
    if (!next) releaseWaitersIfReady(latest);
    if (!latest) return Promise.resolve(false);
    if (!engine) {
      if (!next) return reconcile(latest);
      publish("off");
      return Promise.resolve(false);
    }
    return applyDirect(latest);
  }
  function onStateChanged(listener) {
    listeners.push(listener);
    return function () { listeners = listeners.filter(function (item) { return item !== listener; }); };
  }
  function repair() { return Promise.resolve(false); }

  root.YLG_AMBIENT_VENDOR = {
    push: reconcile, reconcile: reconcile, attach: attach,
    getInitialPatch: getInitialPatch,
    registerWake: registerWake, wakeEngine: wakeEngine,
    waitUntilEnabled: waitUntilEnabled, refreshMode: refreshMode, syncGeometry: syncGeometry,
    setBackgroundSuspended: setBackgroundSuspended,
    onStateChanged: onStateChanged, upstreamActive: function () { return Promise.resolve(state === "upstream"); },
    ownsRenderer: function () { return true; },
    stats: function () { return { state: state, attached: !!engine, error: lastError, mode: mode, backgroundSuspended: bgSuspended }; },
    repair: repair, clampSpread: clampSpread, toPatch: toPatch, keys: keys
  };
})();
