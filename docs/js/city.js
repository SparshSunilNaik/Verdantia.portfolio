/* The city: budget treemap (squarified) and facts, from budget.html. */
(function () {
  "use strict";
  var V = window.VD, C = V.city;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function inr(n) { return n.toLocaleString("en-IN"); }
  var COLORS = ["#3b6fd8", "#0f9a63", "#c2417a", "#e8641a", "#c99a10", "#6b5bd2", "#1593a8", "#7a8a2e", "#8a5a3c"];
  var items = V.budget.map(function (b, i) { return { name: b[0], v: b[1], d: b[2], c: COLORS[i] }; }).sort(function (a, b) { return b.v - a.v; });
  var total = items.reduce(function (s, x) { return s + x.v; }, 0);

  // squarified treemap in a 100 x 62 box
  function worst(row, side) { var s = 0, mx = 0, mn = Infinity; row.forEach(function (r) { s += r.a; mx = Math.max(mx, r.a); mn = Math.min(mn, r.a); }); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); }
  function layout(list, x, y, w, h) {
    var out = [], area = w * h, rest = list.map(function (it) { return { it: it, a: it.v / total * area }; });
    while (rest.length) {
      var side = Math.min(w, h), row = [rest[0]], i = 1;
      while (i < rest.length && worst(row.concat(rest[i]), side) <= worst(row, side)) { row.push(rest[i]); i++; }
      rest = rest.slice(i);
      var s = row.reduce(function (t, r) { return t + r.a; }, 0);
      if (w >= h) { var cw = s / h, cy = y; row.forEach(function (r) { var rh = r.a / cw; out.push({ it: r.it, x: x, y: cy, w: cw, h: rh }); cy += rh; }); x += cw; w -= cw; }
      else { var ch = s / w, cx = x; row.forEach(function (r) { var rw = r.a / ch; out.push({ it: r.it, x: cx, y: y, w: rw, h: ch }); cx += rw; }); y += ch; h -= ch; }
    }
    return out;
  }
  var W = 100, H = 62, tiles = layout(items, 0, 0, W, H);
  var tm = document.getElementById("treemap");
  tm.innerHTML = tiles.map(function (t, i) {
    var small = t.w < 16 || t.h < 12;
    return '<button type="button" class="tile' + (small ? " small" : "") + (t.it.name === "Public transport" ? " metro-tile" : "") + '" data-i="' + items.indexOf(t.it) + '" style="left:' + (t.x / W * 100) + "%;top:" + (t.y / H * 100) + "%;width:" + (t.w / W * 100) + "%;height:" + (t.h / H * 100) + "%;--c:" + t.it.c + ";animation-delay:" + i * 60 + 'ms"><span class="tn">' + esc(t.it.name) + '</span><span class="tv">₹' + inr(t.it.v) + "</span></button>";
  }).join("");
  function info(i) {
    var it = items[i];
    tm.querySelectorAll(".tile").forEach(function (t) { t.classList.toggle("on", +t.dataset.i === i); });
    document.getElementById("budget-info").innerHTML = '<span class="sw" style="background:' + it.c + '"></span><div><h3>' + esc(it.name) + '</h3><p class="amt">₹' + inr(it.v) + " crore <em>" + (it.v / total * 100).toFixed(1) + "% of the budget</em></p><p>" + esc(it.d) + (it.name === "Public transport" ? ". The metro on this page comes out of this line." : ".") + "</p></div>";
  }
  ["mouseover", "focusin", "click"].forEach(function (ev) { tm.addEventListener(ev, function (e) { var t = e.target.closest(".tile"); if (t) info(+t.dataset.i); }); });
  info(items.findIndex(function (x) { return x.name === "Public transport"; }));

  document.getElementById("facts").innerHTML =
    '<div class="fact-card"><h3>Where</h3><dl><dt>Location</dt><dd>' + esc(C.location) + "</dd><dt>Time zone</dt><dd>" + esc(C.tz) + "</dd><dt>STD code</dt><dd>" + esc(C.std) + "</dd><dt>PIN codes</dt><dd>" + esc(C.pin) + "</dd><dt>Population</dt><dd>" + esc(C.population) + "</dd></dl></div>" +
    '<div class="fact-card"><h3>Paid for by</h3><ul class="ticks">' + C.revenue.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul><h3>Kept green by</h3><ul class=\"ticks\">" + C.green.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul></div>" +
    '<div class="fact-card"><h3>Who works here</h3><div class="pills">' + C.jobs.map(function (j) { return "<span>" + esc(j) + "</span>"; }).join("") + '</div><p class="fine">The budget grows 2% a year. Deficit and surplus plans were still to come.</p></div>';
})();
