/* Startup watchdog. Plain old JavaScript on purpose so it runs on any browser.
   The app replaces <div class="boot"> the moment it starts. If that hasn't happened:
     1. after 12s  -> reload once (a stalled download is the usual cause on slow or
                      flaky networks; files that did finish come from the cache)
     2. if the main script downloaded but never started -> try the legacy build
     3. after 25s  -> show a "Try again" button and what went wrong, so the visitor
                      can send us a screenshot.
   "Update your browser" is only suggested when the browser really is too old. */
(function () {
  var KEY = "aarnav-boot-retry";
  var t0 = Date.now();
  var errors = [];
  var runtimeErrors = 0; // a script ran and threw
  var loadErrors = 0;    // a script or stylesheet failed to download
  var legacyTried = false;
  var helpShown = false;

  function add(msg) { if (errors.length < 6) errors.push(String(msg).slice(0, 220)); }
  window.addEventListener("error", function (e) {
    if (e && e.message) {
      if (/\.js/.test(e.filename || "")) runtimeErrors++;
      add(e.message + (e.filename ? " @ " + e.filename.split("/").pop() + ":" + e.lineno : ""));
    } else if (e && e.target && (e.target.src || e.target.href)) {
      if (/^(SCRIPT|LINK)$/.test(e.target.tagName)) loadErrors++;
      add("Could not load " + (e.target.src || e.target.href).split("/").pop());
    }
  }, true);
  window.addEventListener("unhandledrejection", function (e) { add("Promise: " + (e && e.reason && (e.reason.message || e.reason))); });

  function store(op, val) {
    try { return op === "get" ? sessionStorage.getItem(KEY) : op === "set" ? sessionStorage.setItem(KEY, val) : sessionStorage.removeItem(KEY); }
    catch (_) { return null; }
  }
  function started() { return !document.querySelector(".boot"); }
  function supportsModules() { return "noModule" in document.createElement("script"); }

  // Has the browser finished downloading the main app script?
  function mainScriptDone() {
    var s = document.querySelector('script[type="module"][src*="/assets/index-"]');
    if (!s || !window.performance || !performance.getEntriesByName) return false;
    return performance.getEntriesByName(s.src).length > 0;
  }

  // Same steps as Vite's own legacy loader, used when the modern build won't start.
  function loadLegacy() {
    legacyTried = true;
    var poly = document.getElementById("vite-legacy-polyfill");
    var entry = document.getElementById("vite-legacy-entry");
    if (!poly || !entry || window.System) return;
    var s = document.createElement("script");
    s.src = poly.src;
    s.onload = function () { window.System.import(entry.getAttribute("data-src")); };
    document.body.appendChild(s);
  }

  function showHelp() {
    helpShown = true;
    var boot = document.querySelector(".boot");
    if (!boot) return;
    var help = boot.querySelector(".boot__help");
    var text = boot.querySelector(".boot__help-text");
    if (text) {
      text.textContent = supportsModules()
        ? "This is taking longer than usual. Your internet connection may be slow."
        : "This browser is too old to open the site. Please update it or use Chrome.";
    }
    var btn = boot.querySelector(".boot__retry");
    if (btn) {
      btn.style.display = "inline-block";
      btn.addEventListener("click", function () {
        store("del");
        location.replace(location.pathname + "?r=" + Date.now() + location.hash);
      });
    }
    var s = document.createElement("script");
    var info = [
      "Browser: " + navigator.userAgent,
      "Modules: " + (supportsModules() ? "yes" : "no") + ", modern: " + (window.__vite_is_modern_browser ? "yes" : "no") +
        ", legacy: " + (window.System ? "yes" : "no") + ", main script loaded: " + (mainScriptDone() ? "yes" : "no") +
        ", reloaded: " + (store("get") ? "yes" : "no"),
      "Errors: " + (errors.length ? errors.join(" | ") : "none reported")
    ];
    var pre = document.createElement("pre");
    pre.className = "boot__diag";
    pre.appendChild(document.createTextNode(info.join("\n")));
    boot.appendChild(pre);
    if (help) help.className += " boot__help--on";
  }

  var timer = setInterval(function () {
    if (started()) { store("del"); clearInterval(timer); return; }
    var s = (Date.now() - t0) / 1000;
    var reloaded = store("get") === "1";

    // Main script fully downloaded but the app crashed, or still isn't up after a
    // reload: the modern build can't run here, so try the legacy build.
    if (!legacyTried && supportsModules() && mainScriptDone() && s >= 6 && (runtimeErrors || reloaded)) {
      loadLegacy();
      return;
    }
    // A download failed or stalled: reload once.
    if (!reloaded && !legacyTried && (s >= 12 || (loadErrors && s >= 3))) {
      store("set", "1");
      location.reload();
      return;
    }

    if (s >= 25 && !helpShown) { showHelp(); clearInterval(timer); }
  }, 1000);
})();
