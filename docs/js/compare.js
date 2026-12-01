/* Paper to ink: the annotated scan on the left of the handle, the digital network on the right. */
(function () {
  "use strict";
  var wrap = document.getElementById("compare"), scan = document.getElementById("scan"), range = document.getElementById("compare-range"), handle = document.getElementById("handle");
  window.Metro.draw(document.getElementById("ink"), { image: false });
  function set(v) {
    scan.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
    handle.style.left = v + "%";
  }
  range.addEventListener("input", function () { set(+range.value); });
  set(+range.value);
  // a gentle nudge the first time it scrolls into view, so people see it moves
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = null;
      (function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1600, 1), v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); range.value = v; set(v); if (p < 1) requestAnimationFrame(step); })(performance.now());
    }, { threshold: .4 });
    io.observe(wrap);
  }
})();
