/* P2P language switcher (shared by the home page and the Module 1 revision site).
   English by default. The visitor's choice is kept in this browser (localStorage "p2p.lang"), so it comes back on
   their next visit and carries between the home page and Module 1 (same site). ?lang=gu in a link also sets it.
   Page text: content files come translated (the site loads them per language); interface text is swapped here from
   i18n/<code>.json, a dictionary keyed by the English text with {n1}.. for numbers and {c1}.. for any text. */
(function () {
  "use strict";
  var LANGS = [
    { code: "en", name: "English", s: "EN", en: "English", html: "en" },
    { code: "hl", name: "Hinglish", s: "HIN", en: "Hindi in English letters", html: "hi-Latn" },
    { code: "gu", name: "ગુજરાતી", s: "ગુજ", en: "Gujarati", html: "gu" },
    { code: "mr", name: "मराठी", s: "मरा", en: "Marathi", html: "mr" },
    { code: "bn", name: "বাংলা", s: "বাং", en: "Bengali", html: "bn" }
  ];
  var KEY = "p2p.lang";
  function byCode(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === c) return LANGS[i]; return null; }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(c) { try { localStorage.setItem(KEY, c); } catch (e) {} }

  var q = /[?&]lang=([a-z]{2})\b/.exec(location.search), code = "en";
  if (q && byCode(q[1])) { code = q[1]; store(code); }
  else if (byCode(stored())) code = stored();
  var L = byCode(code), root = document.documentElement;
  root.setAttribute("lang", L.html);
  root.classList.add("l-" + code);
  if (code !== "en") root.classList.add("i18n-wait");
  /* search: a ?lang= address is its own language version (the page lists them as hreflang alternates), so its
     canonical points at itself rather than at the English page */
  if (q && code !== "en") {
    var canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute("href", canon.getAttribute("href").split("?")[0] + "?lang=" + code);
  }

  /* ---------- the dictionary ---------- */
  var EXACT = {}, PATS = [];
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function load(dict) {
    Object.keys(dict).forEach(function (k) {
      var v = dict[k]; if (!v) return;
      if (!/\{[cn]\d+\}/.test(k)) { EXACT[k] = v; return; }
      var names = [], src = "^" + k.split(/(\{[cn]\d+\})/).map(function (part) {
        var m = /^\{([cn])(\d+)\}$/.exec(part);
        if (!m) return esc(part);
        names.push(m[1] + m[2]);
        return m[1] === "n" ? "([0-9][0-9,.:]*)" : "(.+?)";
      }).join("") + "$";
      PATS.push({ re: new RegExp(src), names: names, out: v, lit: k.replace(/\{[cn]\d+\}/g, "").length });
    });
    PATS.sort(function (a, b) { return b.lit - a.lit; });   // most specific first
  }
  function tr(s, depth) {
    if (!s || depth > 3) return null;
    if (EXACT.hasOwnProperty(s)) return EXACT[s];
    for (var i = 0; i < PATS.length; i++) {
      var p = PATS[i], m = p.re.exec(s); if (!m) continue;
      var out = p.out;
      for (var j = 0; j < p.names.length; j++) {
        var g = m[j + 1], name = p.names[j];
        if (name[0] === "c") g = tr(g, depth + 1) || g;
        out = out.split("{" + name + "}").join(g);
      }
      return out;
    }
    if (s.indexOf(" · ") > 0) {
      var parts = s.split(" · "), hit = false;
      parts = parts.map(function (x) { var t = x.trim() ? tr(x.trim(), depth + 1) : null; if (t != null) { hit = true; return x.replace(x.trim(), t); } return x; });
      if (hit) return parts.join(" · ");
    }
    return null;
  }
  function trText(s) {
    var core = s.trim(); if (!core || !/[A-Za-z]/.test(core)) return null;
    var t = tr(core, 0); if (t == null || t === core) return null;
    return s.replace(core, t);
  }

  /* ---------- applying it to the page ---------- */
  var SKIP_SEL = "script,style,svg,code,[data-i18n-skip],.lpick,.lstrip";
  var ATTRS = ["aria-label", "title", "placeholder", "alt"];
  var DONE = typeof WeakMap === "function" ? new WeakMap() : null;
  function skipEl(el) {
    if (!el || el.closest(SKIP_SEL)) return true;
    var l = el.closest("[lang]");
    return !!(l && l !== root && /^hi/.test(l.getAttribute("lang")));   // the host's own Hinglish lines stay as said
  }
  function doText(n) {
    if (DONE && DONE.get(n) === n.nodeValue) return;
    if (skipEl(n.parentElement)) return;
    var t = trText(n.nodeValue);
    if (t != null) { n.nodeValue = t; }
    if (DONE) DONE.set(n, n.nodeValue);
  }
  function doAttrs(el) {
    if (el.closest && el.closest(SKIP_SEL)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute && el.getAttribute(ATTRS[i]); if (!a) continue;
      var t = trText(a); if (t != null) el.setAttribute(ATTRS[i], t);
    }
  }
  function doUnit(el) {   // [data-tu]: a sentence with inline tags, translated whole
    if (el.__en == null) el.__en = el.innerHTML.replace(/\s+/g, " ").trim();
    var t = EXACT[el.__en]; if (t && el.innerHTML !== t) el.innerHTML = t;
  }
  function walk(node) {
    if (node.nodeType === 3) return doText(node);
    if (node.nodeType !== 1) return;
    if (node.matches && node.matches(SKIP_SEL)) return;
    if (node.hasAttribute && node.hasAttribute("data-tu")) { if (!skipEl(node)) doUnit(node); doAttrs(node); return; }
    doAttrs(node);
    var w = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && n.matches(SKIP_SEL)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      } });
    var n, units = [];
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) {
        if (n.hasAttribute("data-tu")) { units.push(n); continue; }
        doAttrs(n);
      } else if (!units.some(function (u) { return u.contains(n); })) doText(n);
    }
    units.forEach(function (u) { if (!skipEl(u)) doUnit(u); doAttrs(u); });
  }
  function doTitle() { var t = trText(document.title); if (t != null) document.title = t; }

  var ready = function () {};
  function start() {
    walk(document.body); doTitle();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(function (x) { walk(x); });
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var tt = document.querySelector("title");
    if (tt) new MutationObserver(doTitle).observe(tt, { childList: true });
    root.classList.remove("i18n-wait");
  }
  if (code !== "en") {
    setTimeout(function () { root.classList.remove("i18n-wait"); }, 2500);   // never leave the page hidden
    var base = (document.currentScript && document.currentScript.getAttribute("data-dict")) || "i18n/";
    fetch(base + code + ".json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (d) {
      load(d);
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    });
  }

  /* ---------- the picker ---------- */
  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>';
  var CHEV = '<svg class="ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function choose(c) {
    store(c);
    if (c === code) return;
    if (/[?&]lang=/.test(location.search))
      location.replace(location.pathname + location.search.replace(/([?&])lang=[a-z]{2}&?/, "$1").replace(/[?&]$/, "") + location.hash);
    else location.reload();
  }
  function mount(host, before) {
    if (!host) return;
    var wrap = document.createElement("div");
    wrap.className = "lpick";
    wrap.innerHTML = '<button type="button" class="lp-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language: ' + L.en + '. Change language">' +
      GLOBE + '<span class="lp-cur">' + L.name + '</span><span class="lp-s" aria-hidden="true">' + L.s + "</span>" + CHEV + "</button>" +
      '<ul class="lp-menu" role="menu" hidden>' + LANGS.map(function (x) {
        return '<li role="none"><button type="button" role="menuitemradio" aria-checked="' + (x.code === code) + '" data-lang="' + x.code + '" lang="' + x.html + '">' +
          '<span class="lp-n">' + x.name + "</span>" + (x.code !== "en" && x.code !== "hl" ? '<span class="lp-e" lang="en">' + x.en + "</span>" : x.code === "hl" ? '<span class="lp-e" lang="en">Roman Hindi</span>' : "") +
          (x.code === code ? '<span class="lp-t">' + TICK + "</span>" : "") + "</button></li>";
      }).join("") + "</ul>";
    if (before) host.insertBefore(wrap, before); else host.appendChild(wrap);
    var btn = wrap.querySelector(".lp-btn"), menu = wrap.querySelector(".lp-menu");
    function open(on) { menu.hidden = !on; btn.setAttribute("aria-expanded", on); wrap.classList.toggle("open", on); if (on) { var f = menu.querySelector('[aria-checked="true"]'); if (f) f.focus(); } }
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(menu.hidden); });
    menu.addEventListener("click", function (e) { var b = e.target.closest("[data-lang]"); if (b) choose(b.getAttribute("data-lang")); });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) open(false); });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { open(false); btn.focus(); }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !menu.hidden) {
        var bs = [].slice.call(menu.querySelectorAll("button")), i = bs.indexOf(document.activeElement);
        bs[(i + (e.key === "ArrowDown" ? 1 : bs.length - 1)) % bs.length].focus(); e.preventDefault();
      }
    });
  }
  function strip(after) {   // first visit only: the languages, in their own scripts, right under the header
    if (stored() || !after) return;
    var s = document.createElement("div");
    s.className = "lstrip"; s.setAttribute("role", "region"); s.setAttribute("aria-label", "Choose your language");
    s.innerHTML = '<div class="ls-in"><span class="ls-k">' + GLOBE + "<span>Read this site in</span></span>" +
      LANGS.map(function (x) { return '<button type="button" data-lang="' + x.code + '" lang="' + x.html + '"' + (x.code === code ? ' aria-pressed="true"' : "") + ">" + x.name + "</button>"; }).join("") +
      '<button type="button" class="ls-x" aria-label="Keep English and close">×</button></div>';
    after.parentNode.insertBefore(s, after.nextSibling);
    s.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lang]");
      if (b) return choose(b.getAttribute("data-lang"));
      if (e.target.closest(".ls-x")) { store(code); s.remove(); }
    });
  }
  window.P2PLANG = { code: code, lang: L, langs: LANGS, mount: mount, strip: strip, tr: function (s) { return trText(s) || s; } };
})();
