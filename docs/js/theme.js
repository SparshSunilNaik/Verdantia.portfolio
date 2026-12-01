(function () {
  "use strict";
  var root = document.documentElement, btn = document.getElementById("theme-btn");
  function label() { btn.setAttribute("aria-label", root.getAttribute("data-theme") === "dark" ? "Switch to paper mode" : "Switch to blueprint mode"); }
  btn.addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", t); label();
    try { localStorage.setItem("vd-theme", t); } catch (e) {}
  });
  label();
})();
