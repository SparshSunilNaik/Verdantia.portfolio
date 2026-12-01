/* The network, its algorithms (ported from CourseProj.cpp), and the map drawing. */
(function () {
  "use strict";
  var V = window.VD, NS = "http://www.w3.org/2000/svg";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ids = Object.keys(V.stations).map(Number).sort(function (a, b) { return a - b; });
  var adj = {}; ids.forEach(function (i) { adj[i] = []; });
  V.edges.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); }); // addConnection(): both directions
  function key(a, b) { return a < b ? a + "-" + b : b + "-" + a; }
  var weight = {}; V.edges.forEach(function (e) { weight[key(e[0], e[1])] = e[2]; });
  var lineOfEdge = {}, lineOfStation = {};
  [1, 2].forEach(function (L) {
    var s = V.lines[L].stations;
    s.forEach(function (st) { if (st !== 1) lineOfStation[st] = L; });
    for (var i = 1; i < s.length; i++) lineOfEdge[key(s[i - 1], s[i])] = L;
  });

  /* ---------- a tiny binary heap, standing in for std::priority_queue with greater<> ---------- */
  function Heap() { this.a = []; }
  Heap.prototype.less = function (x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); };
  Heap.prototype.push = function (v) { var a = this.a, i = a.push(v) - 1; while (i) { var p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; var t = a[i]; a[i] = a[p]; a[p] = t; i = p; } };
  Heap.prototype.pop = function () { var a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && this.less(a[l], a[m])) m = l; if (r < a.length && this.less(a[r], a[m])) m = r; if (m === i) break; var t = a[i]; a[i] = a[m]; a[m] = t; i = m; } } return top; };
  Heap.prototype.size = function () { return this.a.length; };

  // RailwayNetwork::dijkstra(), plus the order stations were settled in and their predecessors
  function dijkstra(src) {
    var dist = {}, prev = {}, order = [];
    ids.forEach(function (i) { dist[i] = Infinity; });
    dist[src] = 0;
    var pq = new Heap(); pq.push([0, src]);
    while (pq.size()) {
      var top = pq.pop(), d = top[0], u = top[1];
      if (d > dist[u]) continue;
      order.push(u);
      adj[u].forEach(function (nb) {
        var v = nb[0], w = nb[1];
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; pq.push([dist[v], v]); }
      });
    }
    return { dist: dist, prev: prev, order: order };
  }
  function route(a, b) {
    var r = dijkstra(a), p = [b];
    while (p[0] !== a) p.unshift(r.prev[p[0]]);
    return { path: p, km: r.dist[b], order: r.order, dist: r.dist };
  }
  // RoutePlanningWorkflow::primsAlgorithm(), started from station 1 as in the program
  function prim() {
    var key_ = {}, parent = {}, inMST = {}, out = [];
    ids.forEach(function (i) { key_[i] = Infinity; parent[i] = -1; });
    key_[1] = 0;
    var pq = new Heap(); pq.push([0, 1]);
    while (pq.size()) {
      var u = pq.pop()[1];
      if (inMST[u]) continue;
      inMST[u] = true;
      if (parent[u] !== -1) out.push([parent[u], u, key_[u]]);
      adj[u].forEach(function (nb) {
        var v = nb[0], w = nb[1];
        if (!inMST[v] && w < key_[v]) { parent[v] = u; key_[v] = w; pq.push([w, v]); }
      });
    }
    return out;
  }
  // MetroLine::calculateRequiredTrains()
  function trains(stations, km) {
    var journey = km / V.speed * 60, dwell = stations * V.dwell, oneWay = journey + dwell;
    var round = oneWay * 2 + V.turnaround * 2, withBuffer = round * V.buffer;
    return { journey: journey, dwell: dwell, oneWay: oneWay, round: round, withBuffer: withBuffer, normal: Math.ceil(withBuffer / V.headway.normal), peak: Math.ceil(withBuffer / V.headway.peak) };
  }

  /* ---------- geometry: smooth track through the stations (Catmull-Rom as cubic Béziers) ---------- */
  var P = V.stations, seg = {};
  [1, 2].forEach(function (L) {
    var s = V.lines[L].stations;
    for (var i = 0; i < s.length - 1; i++) {
      var p0 = P[s[Math.max(i - 1, 0)]], p1 = P[s[i]], p2 = P[s[i + 1]], p3 = P[s[Math.min(i + 2, s.length - 1)]];
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      seg[key(s[i], s[i + 1])] = { from: s[i], d: "M" + p1 + "C" + c1 + " " + c2 + " " + p2, fwd: "C" + c1 + " " + c2 + " " + p2 };
    }
  });
  function lineD(L) { var s = V.lines[L].stations, d = "M" + P[s[0]]; for (var i = 0; i < s.length - 1; i++) d += seg[key(s[i], s[i + 1])].fwd; return d; }

  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  /* draw(svg, {image, labels, draw}) */
  function draw(svg, opt) {
    opt = opt || {};
    svg.innerHTML = "";
    if (opt.image !== false) el("image", { href: "img/city.jpg", x: -7, y: -9, width: 1668, height: 1942, class: "map-img", preserveAspectRatio: "none" }, svg);
    var gl = el("g", { class: "tracks" }, svg);
    if (opt.draw) {
      [1, 2].forEach(function (L) { el("path", { d: lineD(L), class: "track l" + L + " drawing", pathLength: 1 }, gl); });
    } else {
      Object.keys(seg).forEach(function (k) { el("path", { d: seg[k].d, class: "track l" + lineOfEdge[k], "data-e": k }, gl); });
    }
    var gs = el("g", { class: "stations" }, svg);
    ids.forEach(function (i, n) {
      var c = P[i], central = i === 1;
      var g = el("g", { class: "st" + (central ? " central" : "") + " l" + (lineOfStation[i] || 0), "data-s": i, transform: "translate(" + c + ")" }, gs);
      if (opt.draw) g.style.animationDelay = (reduced ? 0 : 0.4 + n * 0.06) + "s";
      el("circle", { r: central ? 36 : 24 }, g);
      if (opt.labels !== false) { var t = el("text", { y: central ? 11 : 9 }, g); t.textContent = i; }
      if (opt.interactive) { g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Station " + i + (central ? ", Central" : "")); }
    });
    return svg;
  }
  function highlight(svg, edges, nodes, cls) {
    cls = cls || "hot";
    svg.querySelectorAll("." + cls).forEach(function (e) { e.classList.remove(cls); });
    (edges || []).forEach(function (k) { var e = svg.querySelector('[data-e="' + k + '"]'); if (e) e.classList.add(cls); });
    (nodes || []).forEach(function (s) { var e = svg.querySelector('[data-s="' + s + '"]'); if (e) e.classList.add(cls); });
  }
  function pathEdges(p) { var out = []; for (var i = 1; i < p.length; i++) out.push(key(p[i - 1], p[i])); return out; }

  window.Metro = { ids: ids, adj: adj, key: key, weight: weight, lineOfEdge: lineOfEdge, lineOfStation: lineOfStation, dijkstra: dijkstra, route: route, prim: prim, trains: trains, draw: draw, highlight: highlight, pathEdges: pathEdges, el: el };

  /* hero: the two lines draw themselves from end to end over the scan */
  draw(document.getElementById("hero-svg"), { draw: true, labels: false });
})();
