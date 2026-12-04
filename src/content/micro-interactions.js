/* Delegated, disposable interaction hooks. Native clicks, seek and volume
   coordinates remain untouched; only our own visual state is annotated. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  if (root.YLG_MICRO) return;
  var started = false, dragging = null, dragVolumeArea = null, iconAnimation = null;
  var volControls = null, volTimer = 0;
  var volAnims = [], volHeldPanel = null, volFrame = 0, volFinishTimer = 0;
  var volOpen = false, volDelta = 0, volBaseScale = 0.36, volStateArea = null;
  var volPanelW = 0, volPanelMR = "", volPanelML = "";
  var VOLUME_ANIM_MS = 300;
  var SPRING_SNAPPY = "linear(0, 0.0348, 0.1169, 0.2214, 0.3323, 0.4399, 0.5386, 0.6259, 0.7008, 0.7638, 0.8158, 0.8579, 0.8917, 0.9183, 0.9392, 0.9552, 0.9675, 0.9767, 0.9836, 0.9887, 0.9924, 0.9951, 0.9969, 0.9982, 1)";
  var SPRING_EXIT = "linear(0, 0.0513, 0.1636, 0.2954, 0.4247, 0.541, 0.6401, 0.7218, 0.7874, 0.839, 0.8792, 0.9099, 0.9333, 0.9509, 0.964, 0.9737, 0.9809, 0.9862, 0.9901, 0.9929, 0.9949, 0.9964, 0.9974, 0.9982, 1)";
  function setTimer(fn, ms) {
    return (typeof root.setTimeout === "function" ? root.setTimeout : setTimeout)(fn, ms);
  }
  function clearTimer(id) {
    if (!id) return;
    (typeof root.clearTimeout === "function" ? root.clearTimeout : clearTimeout)(id);
  }
  function reqFrame(fn) {
    return typeof root.requestAnimationFrame === "function" ? root.requestAnimationFrame(fn) : 0;
  }
  function cancelFrame(id) {
    if (id && typeof root.cancelAnimationFrame === "function") root.cancelAnimationFrame(id);
  }
  function releaseHeldPanel() {
    if (volHeldPanel && volHeldPanel.style) {
      volHeldPanel.style.removeProperty("width");
      volHeldPanel.style.removeProperty("margin-right");
      volHeldPanel.style.removeProperty("margin-left");
    }
    volHeldPanel = null;
  }
  function clearVolPhase(area) {
    var target = area || volStateArea;
    if (!target) return;
    if (target.removeAttribute) target.removeAttribute("data-ylg-vol-phase");
    if (target.style && target.style.removeProperty) {
      target.style.removeProperty("--ylg-vol-s0");
      target.style.removeProperty("--ylg-vol-s1");
      target.style.removeProperty("--ylg-vol-dur");
    }
  }
  function currentVolProgress() {
    if (!volAnims.length) return 1;
    try {
      var timing = volAnims[0].effect && volAnims[0].effect.getComputedTiming && volAnims[0].effect.getComputedTiming();
      if (timing && typeof timing.progress === "number" && isFinite(timing.progress)) {
        return Math.max(0, Math.min(1, timing.progress));
      }
    } catch (_) {}
    return 1;
  }
  function readPillScaleX(area, fallback) {
    try {
      if (area && typeof root.getComputedStyle === "function") {
        var ps = root.getComputedStyle(area, "::before");
        var t = ps && ps.transform;
        if (t && t.indexOf("matrix(") === 0) {
          var a = parseFloat(t.slice(7));
          if (a > 0.1 && a <= 1.05) return a;
        }
      }
    } catch (_) {}
    return fallback;
  }
  function isRtl(area) {
    try {
      return !!(area && typeof root.getComputedStyle === "function" && root.getComputedStyle(area).direction === "rtl");
    } catch (_) { return false; }
  }
  function cancelVolAnims() {
    cancelFrame(volFrame);
    volFrame = 0;
    clearTimer(volFinishTimer);
    volFinishTimer = 0;
    for (var i = 0; i < volAnims.length; i++) {
      try {
        volAnims[i].onfinish = volAnims[i].oncancel = null;
        volAnims[i].cancel();
      } catch (_) {}
    }
    volAnims = [];
    clearVolPhase(volStateArea);
  }
  function clearVolumeAnim() {
    clearTimer(volTimer);
    volTimer = 0;
    cancelVolAnims();
    releaseHeldPanel();
    volOpen = false;
    volDelta = 0;
    volBaseScale = 0.36;
    volPanelW = 0;
    volPanelMR = "";
    volPanelML = "";
    volStateArea = null;
    if (volControls && volControls.removeAttribute) volControls.removeAttribute("data-ylg-volume-anim");
    volControls = null;
  }
  function markVolumeAnim(controls, ms) {
    if (!controls || !controls.setAttribute) return;
    if (volControls && volControls !== controls && volControls.removeAttribute) {
      volControls.removeAttribute("data-ylg-volume-anim");
    }
    volControls = controls;
    controls.setAttribute("data-ylg-volume-anim", "1");
    clearTimer(volTimer);
    volTimer = setTimer(function () {
      volTimer = 0;
      if (volControls && volControls.removeAttribute) volControls.removeAttribute("data-ylg-volume-anim");
      volControls = null;
    }, ms || VOLUME_ANIM_MS);
  }
  function rightSiblingsOf(area) {
    var out = [];
    if (!area) return out;
    var node = area.nextElementSibling;
    while (node) {
      if (typeof node.animate === "function") out.push(node);
      node = node.nextElementSibling;
    }
    return out;
  }
  function runVolumeOpen(area) {
    if (!area || typeof area.getBoundingClientRect !== "function") return;
    var controls = area.closest && area.closest(".ytp-left-controls");
    markVolumeAnim(controls, VOLUME_ANIM_MS);
    if (!allowed()) return;

    var wasClosing = !!volHeldPanel;
    var progress = wasClosing ? currentVolProgress() : 0;
    var savedDelta = volDelta;
    var savedBaseScale = volBaseScale;
    var liveCloseScale = wasClosing ? readPillScaleX(area, 1 - (1 - savedBaseScale) * progress) : savedBaseScale;
    var siblings = rightSiblingsOf(area);
    var btn = area.querySelector && area.querySelector(".ytp-volume-icon");
    var dir = isRtl(area) ? 1 : -1;

    cancelVolAnims();
    releaseHeldPanel();
    volOpen = true;
    volStateArea = area;

    function launchOpen(startScale, startShift, dur, startOpacity, startSliderX, startSliderScale) {
      var slider = area.querySelector && area.querySelector(".ytp-volume-slider");
      try {
        if (area.style && area.style.setProperty) {
          area.style.setProperty("--ylg-vol-s0", Math.max(0.2, Math.min(1, startScale)).toFixed(4));
          area.style.setProperty("--ylg-vol-dur", dur + "ms");
        }
        if (area.setAttribute) area.setAttribute("data-ylg-vol-phase", "open");
        if (slider && typeof slider.animate === "function") {
          volAnims.push(slider.animate(
            [
              { opacity: startOpacity, transform: "translateX(" + (dir * startSliderX).toFixed(1) + "px) scaleX(" + startSliderScale.toFixed(2) + ")" },
              { opacity: Math.max(startOpacity, 0.85), offset: 0.5, transform: "translateX(" + (dir * startSliderX * 0.2).toFixed(1) + "px) scaleX(" + Math.max(startSliderScale, 0.82).toFixed(2) + ")" },
              { opacity: 1, transform: "translateX(0px) scaleX(1)" }
            ],
            { duration: dur, easing: SPRING_SNAPPY }
          ));
        }
        for (var k = 0; k < siblings.length; k++) {
          volAnims.push(siblings[k].animate(
            [{ transform: "translateX(" + (dir * startShift).toFixed(1) + "px)" }, { transform: "translateX(0px)" }],
            { duration: dur, easing: SPRING_SNAPPY }
          ));
        }
        if (volAnims[0]) {
          var head = volAnims[0];
          head.onfinish = head.oncancel = function () {
            if (volAnims[0] === head) {
              volAnims = [];
              clearVolPhase(area);
            }
          };
        } else {
          volFinishTimer = setTimer(function () {
            volFinishTimer = 0;
            clearVolPhase(area);
          }, dur);
        }
      } catch (_) { cancelVolAnims(); }
    }

    if (wasClosing && savedDelta > 4) {
      var span = Math.max(0.05, 1 - savedBaseScale);
      var remFrac = Math.max(0.15, Math.min(1, (1 - liveCloseScale) / span));
      var startShift = Math.max(0, savedDelta * remFrac);
      var dur = Math.max(110, Math.round(260 * Math.max(0.35, remFrac)));
      launchOpen(liveCloseScale, startShift, dur, Math.max(0, 1 - remFrac), 20 * remFrac, 1 - 0.65 * remFrac);
      return;
    }

    function measureAndStart(allowRetry) {
      if (!started || !volOpen || volStateArea !== area || area.isConnected === false || !allowed()) return;
      var collapsedW = btn && typeof btn.getBoundingClientRect === "function" ? btn.getBoundingClientRect().width : 40;
      var afterW = area.getBoundingClientRect().width;
      var delta = Math.round(afterW - collapsedW);
      if (delta > 4 && afterW > collapsedW) {
        volDelta = delta;
        volBaseScale = Math.max(0.2, Math.min(0.95, collapsedW / afterW));
        var panel = area.querySelector && area.querySelector(".ytp-volume-panel");
        if (panel && typeof root.getComputedStyle === "function") {
          var ps = root.getComputedStyle(panel);
          volPanelW = parseFloat(ps.width) || volPanelW;
          volPanelMR = ps.marginRight || "";
          volPanelML = ps.marginLeft || "";
        }
        launchOpen(volBaseScale, delta, 260, 0, 20, 0.35);
      } else if (allowRetry) {
        volFrame = reqFrame(function () {
          volFrame = 0;
          measureAndStart(false);
        });
      }
    }
    measureAndStart(true);
  }
  function runVolumeClose(area) {
    if (!area) return;
    if (dragVolumeArea === area) return;
    if (typeof area.matches === "function" && (area.matches(":hover") || area.matches(":focus-within"))) return;
    var controls = area.closest && area.closest(".ytp-left-controls");
    markVolumeAnim(controls, VOLUME_ANIM_MS);
    var panel = area.querySelector && area.querySelector(".ytp-volume-panel");
    if (!allowed() || !panel || !panel.style || typeof root.getComputedStyle !== "function") {
      clearVolumeAnim();
      return;
    }

    var openProgress = volAnims.length ? currentVolProgress() : 1;
    var panelStyle = root.getComputedStyle(panel);
    var livePanelW = parseFloat(panelStyle.width) || 0;
    var panelW = livePanelW > 4 ? livePanelW : volPanelW;
    var panelMR = livePanelW > 4 ? panelStyle.marginRight : volPanelMR;
    var panelML = livePanelW > 4 ? panelStyle.marginLeft : volPanelML;
    var btn = area.querySelector && area.querySelector(".ytp-volume-icon");
    var areaW = typeof area.getBoundingClientRect === "function" ? area.getBoundingClientRect().width : 0;
    var collapsedW = btn && typeof btn.getBoundingClientRect === "function" ? btn.getBoundingClientRect().width : 40;
    var liveDelta = Math.round(areaW - collapsedW);
    var shiftDelta = liveDelta > 4 ? liveDelta : volDelta;
    if (!(panelW > 4 && shiftDelta > 4)) {
      cancelVolAnims();
      releaseHeldPanel();
      volOpen = false;
      return;
    }

    var baseScale = liveDelta > 4 && areaW > collapsedW ? Math.max(0.2, Math.min(0.95, collapsedW / areaW)) : volBaseScale;
    var curScale = volAnims.length
      ? readPillScaleX(area, baseScale + (1 - baseScale) * openProgress)
      : 1;
    var openFrac = Math.max(0.15, Math.min(1, (curScale - baseScale) / Math.max(0.05, 1 - baseScale)));
    var dir = isRtl(area) ? 1 : -1;

    volDelta = shiftDelta;
    volBaseScale = baseScale;
    volOpen = false;
    volStateArea = area;
    cancelVolAnims();

    // Hold panel's exact open geometry while GPU animates ::before scaleX + slider tuck + sibling translateX
    volHeldPanel = panel;
    panel.style.setProperty("width", panelW + "px", "important");
    if (panelMR) panel.style.setProperty("margin-right", panelMR, "important");
    if (panelML) panel.style.setProperty("margin-left", panelML, "important");

    var startShift = Math.max(0, shiftDelta * (1 - openFrac));
    var dur = Math.max(110, Math.round(240 * Math.max(0.35, openFrac)));
    var siblings = rightSiblingsOf(area);
    var slider = area.querySelector && area.querySelector(".ytp-volume-slider");
    try {
      if (area.style && area.style.setProperty) {
        area.style.setProperty("--ylg-vol-s0", Math.max(baseScale, Math.min(1, curScale)).toFixed(4));
        area.style.setProperty("--ylg-vol-s1", baseScale.toFixed(4));
        area.style.setProperty("--ylg-vol-dur", dur + "ms");
      }
      if (area.setAttribute) area.setAttribute("data-ylg-vol-phase", "close");
      if (slider && typeof slider.animate === "function") {
        volAnims.push(slider.animate(
          [
            { opacity: openFrac, transform: "translateX(" + (dir * 18 * (1 - openFrac)).toFixed(1) + "px) scaleX(" + (0.35 + 0.65 * openFrac).toFixed(2) + ")" },
            { opacity: 0, offset: 0.42, transform: "translateX(" + (dir * 18).toFixed(1) + "px) scaleX(0.45)" },
            { opacity: 0, transform: "translateX(" + (dir * 28).toFixed(1) + "px) scaleX(0.2)" }
          ],
          { duration: dur, easing: SPRING_EXIT, fill: "forwards" }
        ));
      }
      for (var i = 0; i < siblings.length; i++) {
        volAnims.push(siblings[i].animate(
          [{ transform: "translateX(" + (dir * startShift).toFixed(1) + "px)" }, { transform: "translateX(" + (dir * shiftDelta) + "px)" }],
          { duration: dur, easing: SPRING_EXIT, fill: "forwards" }
        ));
      }
      if (volAnims[0]) {
        var head = volAnims[0];
        head.onfinish = function () {
          if (volAnims[0] !== head) return;
          releaseHeldPanel();
          cancelVolAnims();
        };
      } else {
        volFinishTimer = setTimer(function () {
          volFinishTimer = 0;
          releaseHeldPanel();
          cancelVolAnims();
        }, dur);
      }
    } catch (_) {
      releaseHeldPanel();
      cancelVolAnims();
    }
  }
  function allowed() {
    var de = document.documentElement;
    return de.getAttribute("data-ylg-enabled") === "true" && de.getAttribute("data-ylg-motion") === "on" &&
      (de.getAttribute("data-ylg-system-motion") === "ignore" || !(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches));
  }
  function release() {
    if (dragging) dragging.removeAttribute("data-ylg-dragging");
    var releasedVol = dragVolumeArea;
    dragging = null;
    dragVolumeArea = null;
    document.documentElement.removeAttribute("data-ylg-scrubbing");
    if (releasedVol) {
      releasedVol.removeAttribute("data-ylg-volume-dragging");
      runVolumeClose(releasedVol);
    }
  }
  function down(e) {
    if (document.documentElement.getAttribute("data-ylg-enabled") !== "true" || (e.button !== undefined && e.button !== 0)) return;
    var node = e.target && e.target.closest && e.target.closest(
      ".ytp-progress-bar-container, .ytp-volume-panel, ytmusic-player-bar tp-yt-paper-slider#progress-bar, ytmusic-player-bar tp-yt-paper-slider#volume-slider, ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper, ytmusic-miniplayer input.ytMusicMiniPlayerProgressBar"
    );
    if (!node) return;
    release(); dragging = node; node.setAttribute("data-ylg-dragging", "1");
    if (e.target.closest(".ytp-progress-bar-container, ytmusic-player-bar tp-yt-paper-slider#progress-bar, ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper, ytmusic-miniplayer input.ytMusicMiniPlayerProgressBar")) {
      document.documentElement.setAttribute("data-ylg-scrubbing", "1");
    } else {
      var area = e.target.closest(".ytp-volume-area");
      if (area && area.setAttribute) {
        dragVolumeArea = area;
        area.setAttribute("data-ylg-volume-dragging", "1");
        markVolumeAnim(area.closest && area.closest(".ytp-left-controls"), VOLUME_ANIM_MS);
      }
    }
  }
  function volumeHover(e) {
    if (e && e.pointerType === "touch") return;
    if (document.documentElement.getAttribute("data-ylg-enabled") !== "true") return;
    var area = e && e.target && e.target.closest && e.target.closest(".ytp-volume-area");
    if (!area) return;
    var related = e.relatedTarget;
    if (related && typeof area.contains === "function" && area.contains(related)) return;
    if (e.type === "pointerover" || e.type === "focusin") runVolumeOpen(area);
    else runVolumeClose(area);
  }
  function click(e) {
    if (!allowed()) return;
    var button = e.target && e.target.closest &&
      (e.target.closest(".ytp-play-button") ||
       e.target.closest("ytmusic-player-bar #play-pause-button") ||
       e.target.closest("ytmusic-miniplayer .ytmusicPlayerControlsPlayPauseButton button"));
    var svg = button && typeof button.querySelector === "function" && button.querySelector("svg");
    if (!svg || typeof svg.animate !== "function") return;
    if (iconAnimation) iconAnimation.cancel();
    var run = svg.animate([{ scale: ".92" }, { scale: "1" }],
      { duration: 140, easing: "linear(0, 0.0348, 0.1169, 0.2214, 0.3323, 0.4399, 0.5386, 0.6259, 0.7008, 0.7638, 0.8158, 0.8579, 0.8917, 0.9183, 0.9392, 0.9552, 0.9675, 0.9767, 0.9836, 0.9887, 0.9924, 0.9951, 0.9969, 0.9982, 1)" });
    iconAnimation = run;
    run.onfinish = run.oncancel = function () { if (iconAnimation === run) iconAnimation = null; };
  }
  function hidden() { if (document.hidden) { release(); clearVolumeAnim(); } }
  function onNav() { release(); clearVolumeAnim(); }
  function init() {
    if (started) return; started = true;
    document.addEventListener("pointerdown", down, { passive: true, capture: true });
    document.addEventListener("pointerover", volumeHover, { passive: true, capture: true });
    document.addEventListener("pointerout", volumeHover, { passive: true, capture: true });
    document.addEventListener("focusin", volumeHover, { passive: true, capture: true });
    document.addEventListener("focusout", volumeHover, { passive: true, capture: true });
    document.addEventListener("click", click, true);
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("yt-navigate-start", onNav, true);
    root.addEventListener("pointerup", release, true);
    root.addEventListener("pointercancel", release, true);
    root.addEventListener("resize", clearVolumeAnim);
    root.addEventListener("blur", onNav);
    root.addEventListener("pagehide", onNav);
  }
  function teardown() {
    started = false; release(); clearVolumeAnim();
    document.removeEventListener("pointerdown", down, true);
    document.removeEventListener("pointerover", volumeHover, true);
    document.removeEventListener("pointerout", volumeHover, true);
    document.removeEventListener("focusin", volumeHover, true);
    document.removeEventListener("focusout", volumeHover, true);
    document.removeEventListener("click", click, true);
    document.removeEventListener("visibilitychange", hidden);
    document.removeEventListener("yt-navigate-start", onNav, true);
    root.removeEventListener("pointerup", release, true);
    root.removeEventListener("pointercancel", release, true);
    root.removeEventListener("resize", clearVolumeAnim);
    root.removeEventListener("blur", onNav);
    root.removeEventListener("pagehide", onNav);
    if (iconAnimation) iconAnimation.cancel(); iconAnimation = null;
  }
  root.YLG_MICRO = { init: init, teardown: teardown };
})();
