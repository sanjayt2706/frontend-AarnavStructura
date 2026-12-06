/* Startup check. Plain old JavaScript on purpose so it runs on any browser.
   If the app hasn't started after a few seconds, show what went wrong on screen
   (instead of a generic message) so the visitor can send us a screenshot. */
(function () {
  var errors = [];
  function add(msg) { if (errors.length < 6) errors.push(String(msg).slice(0, 220)); }
  window.addEventListener("error", function (e) {
    if (e && e.message) add(e.message + (e.filename ? " @ " + e.filename.split("/").pop() + ":" + e.lineno : ""));
    else if (e && e.target && (e.target.src || e.target.href)) add("Could not load " + (e.target.src || e.target.href).split("/").pop());
  }, true);
  window.addEventListener("unhandledrejection", function (e) { add("Promise: " + (e && e.reason && (e.reason.message || e.reason))); });

  setTimeout(function () {
    var boot = document.querySelector(".boot");
    if (!boot) return; // app started fine
    var help = boot.querySelector(".boot__help");
    var s = document.createElement("script");
    var info = [
      "Browser: " + navigator.userAgent,
      "Modules: " + ("noModule" in s ? "yes" : "no") + ", modern: " + (window.__vite_is_modern_browser ? "yes" : "no") + ", legacy loader: " + (window.System ? "yes" : "no"),
      "Errors: " + (errors.length ? errors.join(" | ") : "none reported")
    ];
    var pre = document.createElement("pre");
    pre.className = "boot__diag";
    pre.appendChild(document.createTextNode(info.join("\n")));
    boot.appendChild(pre);
    if (help) help.style.opacity = "0.8";
  }, 10000);
})();
