/* Animate real layout height, not a scaled copy over the comments. Native
   expand/collapse clicks remain untouched; temporary state always releases. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;
  if (root.YLG_DESCRIPTION_MOTION) return;
  var active = false, frame = 0, animation = null, node = null, expandedMeta = null;
  function eligible() {
    var de = document.documentElement;
    return de.getAttribute("data-ylg-enabled") === "true" && de.getAttribute("data-ylg-motion") === "on" &&
      (de.getAttribute("data-ylg-system-motion") === "ignore" || !(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches));
  }
  function clear() {
    if (frame) root.cancelAnimationFrame(frame);
    frame = 0;
    var previous = animation; animation = null;
    if (previous) { previous.onfinish = previous.oncancel = null; previous.cancel(); }
    if (node) node.removeAttribute("data-ylg-description-motion");
    node = null;
  }
  function clearExpandedMeta() {
    if (expandedMeta && typeof expandedMeta.removeAttribute === "function") {
      try { expandedMeta.removeAttribute("data-ylg-desc-expanded"); } catch (e) {}
    }
    expandedMeta = null;
  }
  function syncExpandedMeta(metadata) {
    if (!metadata || typeof metadata.setAttribute !== "function" ||
        typeof metadata.removeAttribute !== "function" || typeof metadata.querySelector !== "function") {
      return;
    }
    try {
      if (metadata.querySelector("#description-inline-expander[is-expanded]")) {
        metadata.setAttribute("data-ylg-desc-expanded", "1");
        expandedMeta = metadata;
      } else {
        metadata.removeAttribute("data-ylg-desc-expanded");
        if (expandedMeta === metadata) expandedMeta = null;
      }
    } catch (e) {}
  }
  function prepare(event) {
    if (!active || !eligible()) return;
    var button = event.target && event.target.closest && event.target.closest("#expand, #collapse");
    var metadata = button && button.closest("ytd-watch-metadata");
    var description = metadata && metadata.querySelector("#description");
    if (!description || !button.closest("#description-inline-expander") || typeof description.animate !== "function") return;
    // Read the currently painted height before cancelling an interrupted run.
    var before = parseFloat(root.getComputedStyle(description).height);
    clear();
    if (!(before > 0)) return;
    node = description;
    frame = root.requestAnimationFrame(function () {
      frame = 0;
      if (!active || !eligible() || description.isConnected === false) { clear(); return; }
      syncExpandedMeta(metadata);
      var after = parseFloat(root.getComputedStyle(description).height);
      if (!(after > 0) || Math.abs(after - before) < 1) { clear(); return; }
      description.setAttribute("data-ylg-description-motion", "1");
      try {
        var run = description.animate([{ height: before + "px" }, { height: after + "px" }],
          { duration: 360, easing: "linear(0, 0.0302, 0.1024, 0.1958, 0.2967, 0.3964, 0.4899, 0.5744, 0.6489, 0.7131, 0.7677, 0.8134, 0.8512, 0.8822, 0.9073, 0.9276, 0.9438, 0.9566, 0.9668, 0.9747, 0.9809, 0.9856, 0.9893, 0.9921, 0.9942, 0.9958, 0.997, 0.9979, 1)", fill: "none" });
        animation = run;
        run.onfinish = run.oncancel = function () { if (animation === run) clear(); };
      } catch (_) { clear(); }
    });
  }
  function hidden() { if (document.hidden) clear(); }
  function onNavigate() { clear(); clearExpandedMeta(); }
  function init() {
    if (active) return; active = true;
    document.addEventListener("click", prepare, true);
    document.addEventListener("yt-navigate-start", onNavigate, true);
    document.addEventListener("visibilitychange", hidden);
    root.addEventListener("resize", clear);
    root.addEventListener("pagehide", onNavigate);
  }
  function teardown() {
    active = false; clear(); clearExpandedMeta();
    document.removeEventListener("click", prepare, true);
    document.removeEventListener("yt-navigate-start", onNavigate, true);
    document.removeEventListener("visibilitychange", hidden);
    root.removeEventListener("resize", clear);
    root.removeEventListener("pagehide", onNavigate);
  }
  root.YLG_DESCRIPTION_MOTION = { init: init, teardown: teardown };
})();
