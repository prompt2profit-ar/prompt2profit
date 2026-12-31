/* Prompt 2 Profit · fresh design preview. One small scroll engine, no libraries:
   - nothing is pinned (31 Dec 2026): every section scrolls at the reader's own speed. A .pin picture scene is one
     screen tall and its p goes 0 -> 1 while it scrolls out at the top, so its layers drift apart (depth);
   - [data-t="a,b,c,d"] fades in over a..b and out over c..d of its pin's p (-1 = already in, 2 = never out);
   - [data-v="a,b"] veils fade to the ground colour over a..b;
   - .scene stages are layered pictures (back / headline / subject / front) with the headline fitted to end
     behind the subject's anchor (head, mast); each layer moves at its own speed.
   Everything is still and fully shown for visitors who ask for reduced motion. */
(function () {
  "use strict";
  var still = document.documentElement.classList.contains("still");
  var fine = matchMedia("(pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); };
  var nums = function (s) { return s.split(/[,x]/).map(Number); };
  var H = innerHeight, W = innerWidth;

  /* ---------- content from data.js ---------- */
  var YT = function (id) { return "https://www.youtube.com/watch?v=" + id; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); };
  var ext = ' target="_blank" rel="noopener"';
  if (typeof LATEST !== "undefined") {
    $("#rail").innerHTML = LATEST.map(function (v, i) {
      return '<a class="card" href="' + YT(v.id) + '"' + ext + '><div class="th"><img src="img/t/' + v.id + '.webp" alt="" loading="lazy">' +
        (i === 0 ? '<span class="tag">NEW</span>' : "") + '</div><p class="k"><b>' + esc(v.kind) + '</b><span>' + esc(v.date) + '</span></p><h3>' + esc(v.title) + "</h3></a>";
    }).join("") + '<a class="card end" href="https://www.youtube.com/@Prompt2Profit-AR/videos"' + ext + '>All videos →</a>';
    $("#latestBtn").href = YT(LATEST[0].id);
  }
  if (typeof SHELVES !== "undefined") {
    var cls = ["p1", "p2", "p3"];
    $("#panels").innerHTML = SHELVES.map(function (s, i) {
      var fan = s.vids.slice(0, 3).reverse().map(function (v) { return '<img src="img/t/' + v[0] + '.webp" alt="" loading="lazy">'; }).join("");
      var list = s.vids.map(function (v) {
        var href = v[3] ? "https://prompt2profit.apurvraj.com/" + v[3] : YT(v[0]);
        return '<li><a href="' + href + '"' + ext + '><small>' + esc(v[2]) + "</small>" + esc(v[1]) + "</a></li>";
      }).join("");
      return '<article class="pan ' + cls[i] + '"><p class="no">0' + (i + 1) + " / 03</p><h3>" + esc(s.name) + '</h3><p class="tg">' + esc(s.tag) +
        (s.tagEn && s.tagEn !== s.tag ? "<small>" + esc(s.tagEn) + "</small>" : "") + '</p><p class="tx">' + esc(s.text) + '</p><div class="fan" aria-hidden="true">' + fan +
        '</div><details><summary>See all ' + s.vids.length + " episodes <i>+</i></summary><ol>" + list + "</ol></details></article>";
    }).join("");
  }

  /* ---------- menu ---------- */
  var sheet = $("#sheet"), mb = $("#menuBtn");
  function menu(o) { sheet.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); }
  mb.addEventListener("click", function () { menu(true); });
  $("#menuX").addEventListener("click", function () { menu(false); });
  $$("a", sheet).forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });

  /* ---------- reveal on view ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, {rootMargin: "0px 0px -12% 0px"});
  $$(".rv,.pan,.lesson").forEach(function (el) { io.observe(el); });

  /* ---------- layered scenes ---------- */
  function Scene(st) {
    var ds = st.dataset, IMG = nums(ds.img), IW = IMG[0], IH = IMG[1], A = nums(ds.anchor);
    var END = nums(ds.end), LINE = nums(ds.line), LINES = nums(ds.lines);
    var KEEP = +ds.keep, PSCALE = +ds.pscale, PCLEAR = +ds.pclear;
    var bg = $(".lbg", st), wd = $(".lword", st), fg = $(".lfg", st), fr = $(".lfront", st);
    var wi = $(".wi", st), h1 = $(".word", st), cp = $(".copy", st);
    var sw, sh, mx = 0, my = 0, tx = 0, ty = 0, lastP = 0;
    function layout() {
      sw = st.clientWidth; sh = st.clientHeight;
      var wide = sw >= 1000, inTop = cp ? cp.offsetTop : sh, fw, fh, fx, fy;
      if (wide) { fh = Math.max(sh / KEEP, sw * 1.02 * IH / IW); fw = fh * IW / IH; fx = sw - fw * 0.97; fy = Math.min(0, sh - KEEP * fh); }
      else {
        fw = Math.max(sw * PSCALE, 620); fh = fw * IH / IW;
        fx = Math.max(sw * 0.68 - (A[0] + A[1] / 2) * fw, sw - fw * 0.97);
        fy = Math.min(sh - fh, inTop - 12 - (A[2] + PCLEAR * A[3]) * fh);
        fy = Math.max(fy, sh - fh - 40);
      }
      var v = st.style;
      v.setProperty("--fx", fx + "px"); v.setProperty("--fy", fy + "px"); v.setProperty("--fw", fw + "px"); v.setProperty("--fh", fh + "px");
      var ax = fx + A[0] * fw, aw = A[1] * fw, ay = fy + A[2] * fh, ah = A[3] * fh;
      var pad = cp ? parseFloat(getComputedStyle(cp).paddingLeft) || 16 : 16, k = wide ? 0 : 1;
      var ww = Math.max(160, ax + aw * END[k] - pad), base = ay + ah * LINE[k], room = base - 12 - (wide ? 70 : 64);
      var lo = 20, hi = wide ? fw * 0.19 : sw * 0.34, f = lo;
      wi.style.width = ww + "px";
      for (var i = 0; i < 18; i++) {
        var m = (lo + hi) / 2; h1.style.fontSize = m + "px";
        var n0 = Math.round(h1.offsetHeight / (m * 0.9));
        if (n0 <= LINES[k] && n0 * m * 0.9 <= room && h1.scrollWidth <= ww + 1) { f = m; lo = m; } else hi = m;
      }
      h1.style.fontSize = f + "px";
      var n = Math.max(1, Math.round(h1.offsetHeight / (f * 0.9)));
      v.setProperty("--wx", pad + "px"); v.setProperty("--wy", Math.max(70, base - n * f * 0.9) + "px");
      v.setProperty("--ww", ww + "px"); v.setProperty("--wf", f + "px");
      h1.style.fontSize = ""; wi.style.width = "";
      paint(lastP);
    }
    function paint(p) {
      lastP = p;
      if (still) return;
      mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
      var e = ease(p);
      bg.style.transform = "translate3d(" + (-mx * 8) + "px," + (-e * sh * 0.05 - my * 6) + "px,0) scale(" + (1 + e * 0.05) + ")";
      wd.style.transform = "translate3d(" + (-mx * 16) + "px," + (e * sh * 0.22 - my * 10) + "px,0) scale(" + (1 - e * 0.06) + ")";
      wd.style.opacity = 1 - clamp((p - 0.55) / 0.3, 0, 1) * 0.6;
      fg.style.transform = "translate3d(" + (mx * 10) + "px,0,0) scale(" + (1 + e * 0.11) + ")";
      if (fr) fr.style.transform = "translate3d(" + (mx * 18) + "px,0,0) scale(" + (1 + e * 0.2) + ")";
    }
    fg.style.transformOrigin = "70% 100%"; if (fr) fr.style.transformOrigin = "60% 100%";
    if (fine && !still) {
      st.addEventListener("pointermove", function (ev) { var r = st.getBoundingClientRect(); tx = (ev.clientX - r.left) / r.width * 2 - 1; ty = (ev.clientY - r.top) / r.height * 2 - 1; loop(); });
      st.addEventListener("pointerleave", function () { tx = ty = 0; loop(); });
    }
    new MutationObserver(function () { requestAnimationFrame(layout); }).observe(h1, {childList: true, characterData: true, subtree: true});
    var seen = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { st.classList.add("on"); seen.disconnect(); } }, {threshold: 0.2});
    seen.observe(st);
    return {layout: layout, paint: paint, moving: function () { return Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002; }};
  }
  var scenes = {};
  $$(".pin > .scene").forEach(function (st) { scenes[st.parentNode.id] = Scene(st); });

  /* ---------- pins and their timelines ---------- */
  var pins = $$(".pin").map(function (el) {
    return {el: el, id: el.id, len: +el.dataset.len || 2,
      t: $$("[data-t]", el).map(function (n) { return {n: n, r: nums(n.dataset.t)}; }),
      v: $$("[data-v]", el).map(function (n) { return {n: n, r: nums(n.dataset.v)}; }), top: 0, span: 1, p: -1};
  });
  function fade(n, r, p) {
    var a = r[0] < 0 ? 1 : clamp((p - r[0]) / (r[1] - r[0]), 0, 1);
    var o = r[2] >= 2 ? 0 : clamp((p - r[2]) / (r[3] - r[2]), 0, 1);
    var vis = a * (1 - o);
    n.style.opacity = vis;
    n.style.transform = "translate3d(0," + ((1 - a) * 40 - o * 40) + "px,0)";
    n.style.visibility = vis < 0.01 ? "hidden" : "visible";
    n.style.pointerEvents = vis > 0.5 ? "" : "none";
  }

  /* method rows, latest strip, SCALE letters (not pinned: each follows its own place on the screen) */
  var typed = $("#typed"), tText = typed.dataset.text, doc = $("#vDoc"), docImg = $("#docImg"), x30 = $("#x30"), ansBub = $("#ansBub");
  var mr = [$("#mr1"), $("#mr2"), $("#mr3")];
  var rail = $("#rail"), rProg = $("#rProg"), rPrev = $("#rPrev"), rNext = $("#rNext");
  var scRow = $("#scale .sc-row"), scL = $$("#scale .sc-row b"), scC = $$("#scale .sc-cap span"), scI = -1;
  function into(el, a, b) {                     // 0 when el's top is at a·H, 1 when it reaches b·H (a > b)
    var t = el.getBoundingClientRect().top; return clamp((a * H - t) / ((a - b) * H), 0, 1);
  }
  var lastTyped = -1;
  function flow() {
    var q = into(mr[0], 0.95, 0.05), d = ease(q / 0.55);              // the page tilts flat, then zooms to the number
    doc.style.transform = "rotateX(" + (22 * (1 - d)) + "deg) rotateY(" + (-14 * (1 - d)) + "deg) translateZ(0)";
    docImg.style.transform = "scale(" + (1 + ease(clamp((q - 0.55) / 0.45, 0, 1)) * 0.6) + ")";
    q = into(mr[1], 0.9, 0.25);                                     // the question types itself, then the answer
    var k = Math.round(clamp(q / 0.6, 0, 1) * tText.length);
    if (k !== lastTyped) { lastTyped = k; typed.innerHTML = esc(tText.slice(0, k)) + (k < tText.length ? '<span class="cur"></span>' : ""); }
    var aIn = clamp((q - 0.65) / 0.2, 0, 1); ansBub.style.opacity = aIn; ansBub.style.transform = "translateY(" + (1 - aIn) * 24 + "px)";
    q = into(mr[2], 0.9, 0.35);                                     // the 30X counts up
    x30.textContent = Math.max(1, Math.round(ease(q) * 30));
    var i = Math.min(5, Math.floor(into(scRow, 0.85, 0.2) * 6));    // S, C, A, L, E light one by one
    if (i !== scI) {
      scI = i;
      scL.forEach(function (b, j) { b.classList.toggle("lit", j < i); b.classList.toggle("cur", j === i - 1 && i < 5); });
      scC.forEach(function (c, j) { c.classList.toggle("on", j < i); c.classList.toggle("cur", j === i - 1 && i < 5); });
    }
  }
  var cards = [];
  function railPaint() {                         // progress bar, arrows, and a slight 3D turn for cards near the edges
    var max = rail.scrollWidth - rail.clientWidth, x = rail.scrollLeft;
    rProg.style.transform = "scaleX(" + (max > 0 ? clamp(x / max, 0, 1) : 1) + ")";
    if (rPrev) { rPrev.disabled = x < 4; rNext.disabled = x > max - 4; }
    if (still) return;
    var rw = rail.clientWidth;
    cards.forEach(function (c) {
      var r = c.getBoundingClientRect(), mid = r.left + r.width / 2, f = clamp((mid - rw / 2) / rw, -1, 1);
      var off = Math.max(0, Math.abs(f) - 0.25);
      c.style.transform = "perspective(1100px) rotateY(" + (-f * off * 26) + "deg) scale(" + (1 - off * 0.08) + ")";
    });
  }
  if (rail) {
    cards = $$(".card", rail);
    var rr = 0; rail.addEventListener("scroll", function () { if (!rr) rr = requestAnimationFrame(function () { rr = 0; railPaint(); }); }, {passive: true});
    var step = function (dir) { var c = cards[0]; rail.scrollBy({left: dir * (c ? c.getBoundingClientRect().width + 20 : 400) * (W < 1000 ? 1 : 2), behavior: "smooth"}); };
    if (rPrev) { rPrev.addEventListener("click", function () { step(-1); }); rNext.addEventListener("click", function () { step(1); }); }
  }

  function measure() {
    H = innerHeight; W = innerWidth;
    pins.forEach(function (pn) {
      var r = pn.el.getBoundingClientRect(); pn.top = r.top + scrollY; pn.span = Math.max(1, pn.el.offsetHeight); pn.p = -1;
    });
    Object.keys(scenes).forEach(function (k) { scenes[k].layout(); });
    if (rail) railPaint();
    frame();
  }

  /* about + close parallax (not pinned) */
  var aName = $("#aName"), aPic = $("#aPic"), about = $("#about"), cls = $$("#close .cl"), close = $("#close");
  var hdr = $("#hdr"), cN = $("#cN"), cL = $("#cL"), secs = $$("main > section"), cur = -1;

  var raf = 0;
  function frame() {
    raf = 0;
    var y = scrollY;
    if (!still) pins.forEach(function (pn) {
      var p = clamp((y - pn.top) / pn.span, 0, 1);
      if (y + H < pn.top - 50 || y > pn.top + pn.span + H + 50) return;
      if (p === pn.p && !(scenes[pn.id] && scenes[pn.id].moving())) return;
      pn.p = p;
      pn.t.forEach(function (o) { fade(o.n, o.r, p); });
      pn.v.forEach(function (o) { o.n.style.opacity = clamp((p - o.r[0]) / (o.r[1] - o.r[0]), 0, 1); });
      if (scenes[pn.id]) scenes[pn.id].paint(p);
    });
    if (!still) flow();
    if (!still) {
      var ra = about.getBoundingClientRect(), q = clamp(1 - ra.bottom / (H + ra.height), 0, 1);
      aName.style.transform = "translate3d(" + ((0.5 - q) * 10) + "vw," + (q * 30) + "px,0)";
      aPic.style.transform = "translate3d(0," + ((0.5 - q) * 60) + "px,0) scale(" + (0.96 + q * 0.08) + ")";
      var rc = close.getBoundingClientRect(), qc = clamp(1 - (rc.top + 200) / H, 0, 1);
      cls.forEach(function (c, i) { c.style.transform = "translate3d(" + ((+c.dataset.dir) * (1 - ease(clamp(qc * 1.6 - i * 0.18, 0, 1))) * 60) + "vw,0,0)"; });
    }
    hdr.classList.toggle("solid", y > H * 0.6);
    var idx = 0;
    for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top <= H * 0.45) idx = i;
    if (idx !== cur) { cur = idx; cN.textContent = (idx < 9 ? "0" : "") + (idx + 1); cL.textContent = "/ " + (secs.length < 10 ? "0" : "") + secs.length + " · " + secs[idx].dataset.label; }
    var sc = Object.keys(scenes).some(function (k) { return scenes[k].moving(); });
    if (sc) tick();
  }
  function tick() { if (!raf) raf = requestAnimationFrame(frame); }
  function loop() { tick(); }

  addEventListener("scroll", tick, {passive: true});
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener("load", measure);
  measure();
  if (still) {
    pins.forEach(function (pn) { pn.t.forEach(function (o) { o.n.style.opacity = 1; }); });
    scL.forEach(function (b) { b.classList.add("lit"); }); scC.forEach(function (c) { c.classList.add("on"); });
    x30.textContent = "30"; typed.textContent = tText; ansBub.style.opacity = 1;
  }
})();
