/* The metro section: map plus five tools, each mirroring a menu option of CourseProj.cpp. */
(function () {
  "use strict";
  var V = window.VD, M = window.Metro;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var svg = document.getElementById("map"), body = document.getElementById("tool-body");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f2(n) { return n.toFixed(2); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, reduced ? 0 : ms)); }
  function stopAnim() { timers.forEach(clearTimeout); timers = []; }
  function reset() { stopAnim(); ["hot", "seen", "built", "ghost", "pick", "pick2"].forEach(function (c) { svg.querySelectorAll("." + c).forEach(function (e) { e.classList.remove(c); }); }); }
  function ghostAll() { svg.querySelectorAll(".track, .st").forEach(function (e) { e.classList.add("ghost"); }); }
  function stName(i) { return i === 1 ? "1, Central" : String(i); }

  M.draw(svg, { interactive: true });
  var tool = "trip";
  var tabs = document.getElementById("tool-tabs");
  function show(t) {
    tool = t; reset();
    tabs.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tool === t)); });
    ({ trip: trip, net: net, time: time, lost: lost, pass: pass })[t]();
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(b.dataset.tool); });
  window.MetroTools = { show: function (t) { show(t); document.getElementById("metro").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); } };

  /* ================= Trip: menu options 1 and 2, Dijkstra and fares ================= */
  var T = { from: 17, to: 22, people: 1, next: "from" };
  function opts(sel) { return M.ids.map(function (i) { return '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">Station " + stName(i) + "</option>"; }).join(""); }
  function trip() {
    body.innerHTML = '<div class="trip-form"><label>From<select id="t-from">' + opts(T.from) + '</select></label><button class="swap" id="t-swap" type="button" aria-label="Swap stations">⇄</button><label>To<select id="t-to">' + opts(T.to) + '</select></label><label class="ppl">People<input id="t-ppl" type="number" min="1" max="50" value="' + T.people + '"></label></div>' +
      '<p class="hint">Or tap stations on the map: first tap sets the start, the next sets the end.</p><div id="t-out"></div>';
    document.getElementById("t-from").addEventListener("change", function () { T.from = +this.value; plan(); });
    document.getElementById("t-to").addEventListener("change", function () { T.to = +this.value; plan(); });
    document.getElementById("t-ppl").addEventListener("input", function () { T.people = Math.max(1, Math.min(50, parseInt(this.value, 10) || 1)); plan(true); });
    document.getElementById("t-swap").addEventListener("click", function () { var a = T.from; T.from = T.to; T.to = a; trip(); });
    plan();
  }
  function plan(quiet) {
    var out = document.getElementById("t-out"); if (!out) return;
    reset();
    if (T.from === T.to) { out.innerHTML = '<p class="muted">Pick two different stations.</p>'; M.highlight(svg, [], [T.from], "pick"); return; }
    var r = M.route(T.from, T.to), fare = r.km * V.fare, stops = r.path.length - 1;
    var mins = Math.round(r.km / V.speed * 60 + stops * V.dwell);
    var changes = r.path.indexOf(1) > 0 && r.path.indexOf(1) < r.path.length - 1 && M.lineOfStation[r.path[0]] !== M.lineOfStation[r.path[r.path.length - 1]];
    var chips = r.path.map(function (s, i) {
      var L = s === 1 ? 0 : M.lineOfStation[s], km = i ? M.weight[M.key(r.path[i - 1], s)] : 0;
      return (i ? '<span class="hop">' + km + " km</span>" : "") + '<span class="chip l' + L + '">' + s + "</span>";
    }).join("");
    out.innerHTML = '<div class="trip-sum"><div><b>' + r.km.toFixed(1) + '</b><span>km</span></div><div><b>₹' + f2(fare * T.people) + '</b><span>' + T.people + (T.people > 1 ? " people" : " person") + '</span></div><div><b>~' + mins + '</b><span>minutes</span></div><div><b>' + stops + '</b><span>stops</span></div></div>' +
      '<div class="chips">' + chips + "</div>" + (changes ? '<p class="note">Change lines at Central.</p>' : "") +
      '<h4>Dijkstra settled the stations in this order</h4><div class="order" id="t-order">' + r.order.map(function (s) { return '<span data-o="' + s + '">' + s + "<em>" + r.dist[s] + "</em></span>"; }).join("") + "</div>" +
      '<pre class="prog">Total distance: ' + f2(r.km) + " km\nFare from station " + T.from + " to station " + T.to + " for " + T.people + " people is " + f2(fare * T.people) + ' rupees.</pre><p class="fine">Fare is ₹6 a km per person, as in <code>calculateFare()</code>. Time uses the timetable\'s 35 km/h and one minute at each stop.</p>';
    M.highlight(svg, [], [T.from], "pick"); M.highlight(svg, [], [T.to], "pick2");
    var edges = M.pathEdges(r.path), ordEls = out.querySelectorAll("#t-order span");
    if (quiet) { M.highlight(svg, edges, r.path, "hot"); return; }
    ghostAll();
    r.order.forEach(function (s, i) {
      later(function () { var g = svg.querySelector('[data-s="' + s + '"]'); if (g) { g.classList.remove("ghost"); g.classList.add("seen"); } if (ordEls[i]) ordEls[i].classList.add("on"); }, 70 * i);
    });
    later(function () {
      edges.forEach(function (k, i) { later(function () { var e = svg.querySelector('[data-e="' + k + '"]'); if (e) { e.classList.remove("ghost"); e.classList.add("hot"); } }, 90 * i); });
      r.path.forEach(function (s) { var g = svg.querySelector('[data-s="' + s + '"]'); if (g) { g.classList.remove("ghost"); g.classList.add("hot"); } });
    }, 70 * r.order.length + 150);
  }
  function stationClick(s) {
    if (tool !== "trip") show("trip");
    if (T.next === "from") { T.from = s; T.next = "to"; } else { T.to = s; T.next = "from"; }
    document.getElementById("t-from").value = T.from; document.getElementById("t-to").value = T.to;
    plan();
  }
  svg.addEventListener("click", function (e) { var g = e.target.closest(".st"); if (g) stationClick(+g.dataset.s); });
  svg.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".st")) { e.preventDefault(); stationClick(+e.target.closest(".st").dataset.s); } });

  /* ================= Network: menu option 4, Prim's ================= */
  function net() {
    body.innerHTML = '<p>Option 4 builds the cheapest network that still connects all 27 stations, using Prim\'s algorithm from Central. Watch it grow.</p><div class="row"><button class="btn small primary" id="n-run" type="button">Run Prim\'s</button><span class="total" id="n-total">0.0 km</span></div><pre class="prog tall" id="n-out"></pre><p class="fine" id="n-note"></p>';
    document.getElementById("n-run").addEventListener("click", runPrim);
    ghostAll();
    runPrim();
  }
  function runPrim() {
    reset(); ghostAll();
    var steps = M.prim(), out = document.getElementById("n-out"), tot = document.getElementById("n-total"), sum = 0;
    out.textContent = "Calculating optimal route using Prim's Algorithm...\n";
    document.getElementById("n-note").textContent = "";
    var g1 = svg.querySelector('[data-s="1"]'); g1.classList.remove("ghost"); g1.classList.add("built");
    steps.forEach(function (s, i) {
      later(function () {
        var e = svg.querySelector('[data-e="' + M.key(s[0], s[1]) + '"]'), g = svg.querySelector('[data-s="' + s[1] + '"]');
        if (e) { e.classList.remove("ghost"); e.classList.add("built"); }
        if (g) { g.classList.remove("ghost"); g.classList.add("built"); }
        sum += s[2]; tot.textContent = sum.toFixed(1) + " km";
        // the program prints 0-based station numbers here
        out.textContent += "Station " + (s[0] - 1) + " <-> Station " + (s[1] - 1) + " (Distance: " + s[2].toFixed(1) + "km)\n";
        out.scrollTop = out.scrollHeight;
        if (i === steps.length - 1) {
          out.textContent += "\nTotal Network Length: " + sum.toFixed(1) + "km\n";
          document.getElementById("n-note").innerHTML = "All 26 links made it in. The network is already a tree, 27 stations joined by 26 links, so its cheapest spanning tree is the whole thing, and there is exactly one way between any two stations. The program prints these station numbers from 0, so <b>Station 0</b> is Central.";
        }
      }, 160 * i);
    });
  }

  /* ================= Timetable: menu option 5, MetroLine ================= */
  var TT = { line: 2, period: 1 };
  function time() {
    body.innerHTML = '<div class="seg" id="tt-line"><button type="button" data-l="1">Line 1</button><button type="button" data-l="2">Line 2</button></div><div id="tt-out"></div>';
    document.getElementById("tt-line").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { TT.line = +b.dataset.l; renderTT(); } });
    renderTT();
  }
  function renderTT() {
    var L = V.lines[TT.line], c = M.trains(L.code.stations, L.code.km);
    document.querySelectorAll("#tt-line button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.l === TT.line)); });
    reset(); ghostAll();
    var s = L.stations;
    for (var i = 1; i < s.length; i++) { var e = svg.querySelector('[data-e="' + M.key(s[i - 1], s[i]) + '"]'); if (e) { e.classList.remove("ghost"); e.classList.add("hot"); } }
    s.forEach(function (x) { var g = svg.querySelector('[data-s="' + x + '"]'); if (g) g.classList.remove("ghost"); });
    var per = V.periods[TT.period], hw = V.headway[per[3]], times = [];
    for (var h = per[1]; h < per[2]; h++) for (var m = 0; m < 60; m += hw) times.push(pad(h) + ":" + pad(m));
    var now = new Date(), nowS = pad(now.getHours()) + ":" + pad(now.getMinutes()), next = times.filter(function (t) { return t >= nowS; })[0];
    document.getElementById("tt-out").innerHTML =
      '<div class="calc"><div><span>Stations</span><b>' + L.code.stations + '</b></div><div><span>Length</span><b>' + L.code.km + ' km</b></div><div><span>Running time</span><b>' + c.journey.toFixed(1) + ' min</b></div><div><span>Stops</span><b>' + c.dwell + ' min</b></div><div><span>Round trip + turnarounds</span><b>' + c.round.toFixed(1) + ' min</b></div><div><span>With 10% buffer</span><b>' + c.withBuffer.toFixed(1) + " min</b></div></div>" +
      '<div class="need"><div><b>' + c.normal + '</b><span>trains, normal hours, every ' + V.headway.normal + ' min</span></div><div class="pk"><b>' + c.peak + '</b><span>trains, peak hours, every ' + V.headway.peak + " min</span></div></div>" +
      '<div class="seg small" id="tt-per">' + V.periods.map(function (p, i) { return '<button type="button" data-p="' + i + '" aria-pressed="' + (i === TT.period) + '">' + p[0] + " " + pad(p[1]) + "–" + pad(p[2]) + "</button>"; }).join("") + "</div>" +
      '<div class="board" aria-label="Departures">' + times.map(function (t) { return "<span" + (t === next ? ' class="next" title="Next departure"' : "") + ">" + t + "</span>"; }).join("") + "</div>" +
      '<p class="fine">Trains needed = round trip with a 5-minute turnaround at each end, plus 10%, divided by the gap between trains: <code>calculateRequiredTrains()</code>, at 35 km/h and one minute a stop. Line 1 runs from 17 to 22, Line 2 from 24 to 27, both through Central.</p>';
    document.getElementById("tt-per").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { TT.period = +b.dataset.p; renderTT(); } });
  }

  /* ================= Lost & found: menu option 7, brute-force search ================= */
  var LF = ["Black umbrella", "Blue steel water bottle", "Brown leather wallet", "Laptop charger, 65 W", "College ID card", "Red backpack with a keychain", "Spectacles in a grey case", "House keys on a metro keyring"];
  function lost() {
    body.innerHTML = '<p>The program keeps found items in <code>LnF.txt</code>, one per line, and checks each line in turn for the text you type. The search is case-sensitive, like <code>line.find()</code>.</p>' +
      '<form class="row" id="lf-form"><input id="lf-q" placeholder="Search, e.g. wallet" aria-label="Item to search for"><button class="btn small primary" type="submit">Search</button><button class="btn small" type="button" id="lf-add">Add</button></form>' +
      '<div class="file"><div class="file-head">LnF.txt</div><ol id="lf-list"></ol></div><pre class="prog" id="lf-out">--- Lost and Found Department ---</pre><p class="fine">The repository does not include an <code>LnF.txt</code>, so these are sample entries. Additions stay on this page.</p>';
    drawLF();
    document.getElementById("lf-form").addEventListener("submit", function (e) {
      e.preventDefault(); var q = document.getElementById("lf-q").value; if (!q) return;
      stopAnim(); var items = document.querySelectorAll("#lf-list li"), out = document.getElementById("lf-out"), hit = -1;
      items.forEach(function (li) { li.className = ""; });
      for (var i = 0; i < LF.length; i++) if (LF[i].indexOf(q) !== -1) { hit = i; break; }
      var upto = hit === -1 ? LF.length : hit + 1;
      for (var k = 0; k < upto; k++) (function (k) { later(function () { items[k].className = k === hit ? "found" : "checked"; }, 120 * k); })(k);
      later(function () { out.textContent = "Enter the item to search for: " + q + "\n" + (hit !== -1 ? "Item found in the lost and found list!" : "Item not found.") + "\n(checked " + upto + " of " + LF.length + " lines)"; }, 120 * upto);
    });
    document.getElementById("lf-add").addEventListener("click", function () {
      var q = document.getElementById("lf-q").value.trim(); if (!q) return;
      LF.push(q); drawLF(); document.getElementById("lf-out").textContent = "Enter the item to add to the list: " + q + "\nItem added successfully to the list.";
    });
  }
  function drawLF() { document.getElementById("lf-list").innerHTML = LF.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); }

  /* ================= Passengers: menu option 3, hash table ================= */
  var PX = {}, BUCKETS = 8;
  function bucket(id) { var h = 5381; for (var i = 0; i < id.length; i++) h = ((h << 5) + h + id.charCodeAt(i)) >>> 0; return h % BUCKETS; }
  function pass() {
    body.innerHTML = '<p>Option 3 keeps verified passenger IDs in an <code>unordered_map</code>, a hash table, so adding, checking and removing an ID takes the same short time however many passengers there are.</p>' +
      '<form class="row" id="px-form"><input id="px-id" placeholder="Passenger ID, e.g. VD-1042" aria-label="Passenger ID" autocomplete="off"><button class="btn small primary" type="submit" data-a="add">Add</button><button class="btn small" type="button" data-a="verify">Verify</button><button class="btn small" type="button" data-a="remove">Remove</button><button class="btn small" type="button" data-a="all">View all</button></form>' +
      '<div class="buckets" id="px-b"></div><pre class="prog" id="px-out">Security Workflow:</pre><p class="fine">Buckets use a simple string hash to show the idea; <code>std::unordered_map</code> picks its own. In the program, View all asks for a password first.</p>';
    drawPX();
    var form = document.getElementById("px-form");
    function act(a) {
      var id = document.getElementById("px-id").value.trim(), out = document.getElementById("px-out"), b;
      if (a !== "all" && !id) return;
      if (a === "add") { PX[id] = true; out.textContent = "Passenger with ID: " + id + " added."; b = bucket(id); }
      else if (a === "verify") { out.textContent = "Passenger with ID: " + id + (PX[id] ? " verified." : " not found."); b = bucket(id); }
      else if (a === "remove") { if (PX[id]) { delete PX[id]; out.textContent = "Passenger with ID: " + id + " removed."; } else out.textContent = "Passenger with ID: " + id + " not found."; b = bucket(id); }
      else { var ks = Object.keys(PX); out.textContent = ks.length ? "Passenger Details:\n" + ks.map(function (k) { return "Passenger ID: " + k; }).join("\n") : "No passengers have been added yet."; }
      drawPX(b, id);
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); act("add"); });
    form.addEventListener("click", function (e) { var b = e.target.closest("button[data-a]"); if (b && b.type === "button") act(b.dataset.a); });
  }
  function drawPX(hot, id) {
    var by = []; for (var i = 0; i < BUCKETS; i++) by.push([]);
    Object.keys(PX).forEach(function (k) { by[bucket(k)].push(k); });
    document.getElementById("px-b").innerHTML = by.map(function (ks, i) { return '<div class="bk' + (i === hot ? " hot" : "") + '"><span>' + i + "</span>" + ks.map(function (k) { return "<em" + (k === id ? ' class="me"' : "") + ">" + esc(k) + "</em>"; }).join("") + "</div>"; }).join("");
  }

  show("trip");
})();
