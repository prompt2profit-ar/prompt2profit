/* Prompt 2 Profit · shared site motion (Motion Review 8 Dec 2026, M1-M4; re-fitted to the minimal pages 9 Dec 2026). Load at the end of <body>,
   after the page's own script. Does nothing for visitors who ask for less motion. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var d = document, root = d.documentElement;
  root.classList.add("mo");
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var onScreen = function (el) { var r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  var IO = "IntersectionObserver" in window;

  /* M1 · on load, once, after the fonts are ready: home headline lines rise in one after another;
     the defence gain line gets a highlighter sweep */
  var pens = $$(".hero .gain");
  pens.forEach(function (el) { el.classList.add("m-pen"); });
  var ups = $$(".xban :is(h1.xn, p.xn, .xby, .xcta, .xdisc)");
  ups.forEach(function (el, i) { el.style.setProperty("--i", i); el.classList.add("m-up"); });
  var sweep = function () { pens.concat(ups).forEach(function (el) { el.classList.add("go"); }); };
  var started = false, go1 = function () { if (!started) { started = true; setTimeout(sweep, 250); } };
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(go1);
  setTimeout(go1, 600);

  if (!IO) { $$(".m3, .m-pen").forEach(function (el) { el.classList.add("go"); }); return; }

  /* M2 · section heads and card groups fade in and rise 12 px as they scroll into view (below the first screen only) */
  var heads = "section:not(.hero):not(.xban) :is(.eyebrow,h2,.lede)";
  var groups = [".steps > li", ".season > li", "#listing > .show", ".agrid > div", ".mgrid > .blk", "#tlist > li", "#trig > li", "#shorts > a", ".yougrid > div", ".aigrid > div"];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  var mark = function (el, i) {
    if (el.classList.contains("rv") || el.closest(".sb, details, [hidden]") || onScreen(el) || el.getBoundingClientRect().top < 0) return;
    el.style.setProperty("--i", Math.min(i, 5)); el.classList.add("rv"); io.observe(el);
  };
  $$(heads).forEach(function (el) { mark(el, 0); });
  groups.forEach(function (s) {
    var byParent = new Map();
    $$(s).forEach(function (el) {
      var p = el.parentNode, n = byParent.get(p) || 0; byParent.set(p, n + 1);
      if (n < 6) mark(el, n);               /* the first few of a row move; the rest just appear */
    });
  });

  /* M3 · defence money flow: the ₹100 bar grows part by part, the yellow private-company line sweeps in,
     the funnel steps in when "See the steps" is opened, the ladder lights 1 to 8 */
  var io3 = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); io3.unobserve(e.target); } });
  }, { threshold: 0.4 });
  $$("#money .split, #money .funnel, #money .ladder").forEach(function (el) {
    if (onScreen(el)) return;
    $$(":scope > *", el).forEach(function (c, i) { c.style.setProperty("--i", i); });
    el.classList.add("m3"); io3.observe(el);
  });
  $$("#money .key").forEach(function (el) { if (onScreen(el)) return; el.classList.add("m-hl"); io3.observe(el); });

  /* M4 · a soft change when a tab is tapped: watch the panels the page rewrites */
  var soft = function (el) {
    var t;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { el.classList.remove("m-swap"); void el.offsetWidth; el.classList.add("m-swap"); }, 0);
    }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    el.addEventListener("animationend", function (ev) { if (ev.target === el) el.classList.remove("m-swap"); });
  };
  var tapped = false;
  d.addEventListener("pointerdown", function () { tapped = true; }, true);
  d.addEventListener("keydown", function () { tapped = true; }, true);
  ["#lpanel", "#ppanel"].forEach(function (s) {
    var el = d.querySelector(s); if (!el) return;
    /* only after the visitor taps, so page set-up and language changes never flash */
    var arm = function () { if (tapped) { soft(el); return true; } };
    if (!arm()) d.addEventListener("pointerdown", function h() { setTimeout(function () { soft(el); }, 0); d.removeEventListener("pointerdown", h, true); }, true);
  });

})();
