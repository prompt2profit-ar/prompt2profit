/* Depth hero (layered scroll). One picture cut into layers: .lbg (back), .lword (giant headline),
   .lfg (subject), optional .lfront (foreground). The headline is right-aligned so its last line ends
   behind the subject's anchor (a head, a mast). Each layer moves at its own speed on scroll / pointer.
   Settings come from data-* on the section:
     data-img="1600x1067"         picture size
     data-anchor="x,w,y,h"        anchor box in picture fractions (head, mast...)
     data-end="0.62,0.55"         text ends at this share of the anchor width (laptop, phone)
     data-line="0.47,0.32"        last line's bottom at this share of the anchor height (laptop, phone)
     data-keep="0.8"              laptop: share of the picture height (from the top) kept in view
     data-pscale="2.3"            phone: picture width as a multiple of the screen width
     data-pclear="0.95"           phone: anchor share (height) that must stay above the front copy
     data-lines="2,3"             most headline lines (laptop, phone) */
(function () {
  var st = document.querySelector(".dh");
  if (!st) return;
  var ds = st.dataset;
  function nums(s, d) { return (s || d).split(/[,x]/).map(Number); }
  var IMG = nums(ds.img, "1600x1067"), IW = IMG[0], IH = IMG[1];
  var A = nums(ds.anchor, "0.706,0.106,0.253,0.244");
  var END = nums(ds.end, "0.62,0.55"), LINE = nums(ds.line, "0.47,0.32"), LINES = nums(ds.lines, "2,3");
  var KEEP = +(ds.keep || 0.8), PSCALE = +(ds.pscale || 2.3), PCLEAR = +(ds.pclear || 0.95);
  var bg = st.querySelector(".lbg"), wd = st.querySelector(".lword"), fg = st.querySelector(".lfg"), fr = st.querySelector(".lfront");
  var wi = st.querySelector(".wi"), h1 = st.querySelector(".dword"), cp = st.querySelector(".in");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;
  var W, H, wide;

  function layout() {
    W = st.clientWidth; H = st.clientHeight; wide = W >= 1000;
    var inTop = cp ? cp.offsetTop : H;
    var fw, fh, fx, fy;
    if (wide) {
      fh = Math.max(H / KEEP, W * 1.02 * IH / IW); fw = fh * IW / IH;
      fx = W - fw * 0.97; fy = Math.min(0, H - KEEP * fh);
    } else {
      fw = Math.max(W * PSCALE, 620); fh = fw * IH / IW;
      fx = Math.max(W * 0.68 - (A[0] + A[1] / 2) * fw, W - fw * 0.97);
      fy = Math.min(H - fh, inTop - 12 - (A[2] + PCLEAR * A[3]) * fh);
    }
    var v = st.style;
    v.setProperty("--fx", fx + "px"); v.setProperty("--fy", fy + "px");
    v.setProperty("--fw", fw + "px"); v.setProperty("--fh", fh + "px");
    var ax = fx + A[0] * fw, aw = A[1] * fw, ay = fy + A[2] * fh, ah = A[3] * fh;
    var pad = parseFloat(getComputedStyle(cp || st).paddingLeft) || 16;
    var k = wide ? 0 : 1;
    var ww = Math.max(160, ax + aw * END[k] - pad);
    var base = ay + ah * LINE[k];
    var room = base - 12, maxL = LINES[k];
    var lo = 20, hi = wide ? fw * 0.19 : W * 0.34, f = lo;
    wi.style.width = ww + "px";
    for (var i = 0; i < 18; i++) {             // largest size that fits the width, the lines and the room
      var m = (lo + hi) / 2;
      h1.style.fontSize = m + "px";
      var n0 = Math.round(h1.offsetHeight / (m * 0.9));
      if (n0 <= maxL && n0 * m * 0.9 <= room && h1.scrollWidth <= ww + 1) { f = m; lo = m; } else hi = m;
    }
    h1.style.fontSize = f + "px";
    var n = Math.max(1, Math.round(h1.offsetHeight / (f * 0.9))), lh = f * 0.9;
    v.setProperty("--wx", pad + "px"); v.setProperty("--wy", Math.max(12, base - n * lh) + "px");
    v.setProperty("--ww", ww + "px"); v.setProperty("--wf", f + "px");
    h1.style.fontSize = "";
    wi.style.width = "";
    paint();
  }

  var mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  function paint() {
    raf = 0;
    if (still) return;
    var y = Math.min(Math.max(window.scrollY - st.offsetTop, 0), H);
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
    var p = y / H;
    bg.style.transform = "translate3d(" + (-mx * 8) + "px," + (y * 0.42 - my * 6) + "px,0)";
    wd.style.transform = "translate3d(" + (-mx * 16) + "px," + (y * 0.24 - my * 10) + "px,0) scale(" + (1 - p * 0.04) + ")";
    fg.style.transform = "translate3d(" + (mx * 10) + "px,0,0) scale(" + (1 + p * 0.07) + ")";
    if (fr) fr.style.transform = "translate3d(" + (mx * 18) + "px,0,0) scale(" + (1 + p * 0.12) + ")";
    if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) tick();
  }
  function tick() { if (!raf) raf = requestAnimationFrame(paint); }

  fg.style.transformOrigin = "70% 100%";
  if (fr) fr.style.transformOrigin = "60% 100%";
  layout();
  addEventListener("resize", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  new MutationObserver(function () { requestAnimationFrame(layout); }).observe(h1, {childList: true, characterData: true, subtree: true});
  if (!still) {
    addEventListener("scroll", tick, {passive: true});
    if (fine) st.addEventListener("pointermove", function (e) {
      var r = st.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; tick();
    });
    if (fine) st.addEventListener("pointerleave", function () { tx = ty = 0; tick(); });
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { st.classList.add("on"); }); });
})();
