/* Decisions (course.html, Business.html), algorithms (technical.html), lessons, SDGs (sdg.html) and the team (index.html). */
(function () {
  "use strict";
  var V = window.VD;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tryBtn(t, label) { return t ? '<button type="button" class="try" data-tool="' + t + '">' + (label || "Try it") + "</button>" : ""; }
  document.addEventListener("click", function (e) { var b = e.target.closest(".try"); if (b && window.MetroTools) window.MetroTools.show(b.dataset.tool); });

  /* ---------- how we chose: a line with five stops ---------- */
  var STOPS = [
    { t: "Problems", n: V.causes.length, body: "<p>What was going wrong with the city's railway:</p><ul class=\"ticks x\">" + V.causes.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" },
    { t: "Ideas", n: V.ideas.length, body: "<p>What we brainstormed before choosing:</p><div class=\"pills\">" + V.ideas.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>" },
    { t: "Criteria", n: V.criteria.length, body: "<p>Every option was judged on the same four things:</p><div class=\"crit\">" + V.criteria.map(function (c, i) { return "<span><b>" + (i + 1) + "</b>" + esc(c) + "</span>"; }).join("") + "</div>" },
    { t: "AHP", n: V.ahp.length, body: "<p>The Analytic Hierarchy Process turns many small \"which matters more?\" questions into one ranking:</p><ol class=\"ahp\">" + V.ahp.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" },
    { t: "Cases", n: V.cases.length, body: "<p>Seven business cases came out on top. Six were assigned owners and an algorithm, below.</p>" }
  ];
  var route = document.getElementById("route");
  route.innerHTML = STOPS.map(function (s, i) { return '<li><button type="button" data-i="' + i + '" aria-expanded="' + (i === 0) + '"><span class="stop">' + s.n + "</span><span class=\"lbl\">" + s.t + "</span></button></li>"; }).join("") + '<li class="panel" id="route-panel" aria-live="polite"></li>';
  function open(i) {
    route.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-expanded", String(+b.dataset.i === i)); });
    route.style.setProperty("--p", (i / (STOPS.length - 1) * 100) + "%");
    document.getElementById("route-panel").innerHTML = STOPS[i].body;
  }
  route.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) open(+b.dataset.i); });
  open(0);

  document.getElementById("cases").innerHTML = '<div class="tbl"><table><thead><tr><th>#</th><th>Business case</th><th>Owners</th><th>Tool</th><th></th></tr></thead><tbody>' +
    V.cases.map(function (c, i) {
      return "<tr" + (c[1] ? "" : ' class="open-case"') + "><td>" + (i + 1) + "</td><td>" + esc(c[0]) + "</td><td>" + (c[1] ? esc(c[1]) : '<span class="muted">not assigned</span>') + "</td><td>" + (c[2] ? esc(c[2]) : '<span class="muted">open</span>') + "</td><td>" + tryBtn(c[3]) + "</td></tr>";
    }).join("") + "</tbody></table></div>";

  /* ---------- algorithms ---------- */
  document.getElementById("algos").innerHTML = "<table><thead><tr><th>Algorithm</th><th>Time</th><th>Space</th><th>Used for</th><th></th></tr></thead><tbody>" +
    V.algos.map(function (a) { return "<tr><td><b>" + esc(a[0]) + "</b></td><td><code>" + esc(a[1]) + "</code></td><td><code>" + esc(a[2]) + "</code></td><td>" + esc(a[3]) + "</td><td>" + tryBtn(a[4], "See it") + "</td></tr>"; }).join("") + "</tbody></table>";

  /* ---------- lessons, from what the project shows ---------- */
  var LESSONS = [
    ["A tree has one road", "27 stations joined by 26 links means exactly one path between any two. Dijkstra still earns its keep by measuring it, but Prim's has nothing to trim: the cheapest network is the whole network, 69 km."],
    ["Timetables are round trips", "How many trains a line needs comes from the full loop: running time, a minute at every stop, turnarounds and a 10% buffer, divided by the gap between trains. Line 2 needs 44 in normal hours and 73 at peak."],
    ["Check the data twice", "We kept the network in two places, a hand-made distance table and the code. They agree on 347 of 351 station pairs. Small slips hide in big tables, and a program is a good way to catch them."],
    ["Decide with a method", "With seven problems and seven ideas, AHP made the choice explainable: four criteria, compared in pairs, ranked into the cases we built."]
  ];
  document.getElementById("lessons").innerHTML = LESSONS.map(function (l, i) { return '<article><span class="ln">' + (i + 1) + "</span><h4>" + esc(l[0]) + "</h4><p>" + esc(l[1]) + "</p></article>"; }).join("");

  /* ---------- SDGs ---------- */
  var SDG = [
    ["9", "Industry, innovation and infrastructure", "#f36d25", ["Reliable infrastructure", "Sustainable industry", "Research and innovation"], "A 69 km metro, a fibre network and tech parks"],
    ["11", "Sustainable cities and communities", "#f99d26", ["Efficient public transport", "Affordable housing for all", "Smaller footprint for cities"], "₹7,000 crore for transport, ₹25,000 crore for homes"],
    ["13", "Climate action", "#3f7e44", ["Renewable energy", "Climate-resilient infrastructure", "Sustainable farming"], "Solar and wind power, rainwater harvesting, EV subsidies"]
  ];
  document.getElementById("sdgs").innerHTML = '<h3>Goals it serves</h3><div class="sdg-grid">' + SDG.map(function (s) {
    return '<article style="--sdg:' + s[2] + '"><div class="sdg-num">SDG ' + s[0] + "</div><h4>" + esc(s[1]) + '</h4><ul class="ticks">' + s[3].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="in-v">In Verdantia: ' + esc(s[4]) + "</p></article>";
  }).join("") + "</div>";

  /* ---------- team ---------- */
  function initials(n) { return n.split(" ").filter(function (w) { return w.length > 1; }).slice(0, 2).map(function (w) { return w[0]; }).join(""); }
  function owns(p) { return V.cases.filter(function (c) { return c[1].split(", ").indexOf(p.short) !== -1; }).map(function (c) { return c[0]; }); }
  document.getElementById("team-list").innerHTML = V.team.map(function (p) {
    var o = owns(p);
    return '<article class="member">' + (p.photo ? '<img src="' + p.photo + '" alt="' + esc(p.name) + '" width="420" height="525" loading="lazy">' : '<div class="avatar" aria-hidden="true">' + initials(p.name) + "</div>") +
      "<div><h3>" + esc(p.name) + '</h3><p class="owns">' + o.map(esc).join(", ") + '</p><div class="links">' + p.links.map(function (l) { return '<a href="' + l[1] + '" rel="noopener">' + esc(l[0]) + "</a>"; }).join("") + "</div></div></article>";
  }).join("");
})();
