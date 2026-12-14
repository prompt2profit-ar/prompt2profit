/* Module 1 revision site, v3 (pilot: pictures from the lesson, watch-this-moment links, motion)
   Fundamental Analysis with AI (Prompt 2 Profit). Content lives in content/<lesson>.json; this file only renders it.
   Every screen is one hash route. The tree: Module > Lesson > Chapter > concept / example step / notes.
   v3 adds, where a lesson's JSON carries them: pics (the pictures from the video), a watch second on every
   concept / example / step, one animated mechanism per chapter, "check yourself" questions and a timeline scrubber. */
(function () {
  "use strict";

  /* Module 1 by default. A later module's index.html sets window.P2P_MODULE (same shape) before this file loads. */
  var MODULE = window.P2P_MODULE || {
    number: 1,
    title: "Where returns come from",
    intro: "After these three lessons you can tell what you really own in a share, where your return will come from, how money is lost for good, and which evidence to trust.",
    hero: { src: "img/m1/mod01.webp", small: "img/m1/mod01-s.webp", w: 1200, h: 1200, kind: "photo", alt: "Module 1 picture from the course map: a small shop on a desk" },
    lessons: [
      { id: "l1", ready: true, thumb: { src: "img/m1/l1-thumb.webp", w: 640, h: 360, kind: "thumb", alt: "Lesson 1 video thumbnail: ₹1.28 lakh vs ₹17" } },
      { id: "l2", ready: true, thumb: { src: "img/m1/l2-thumb.webp", w: 640, h: 360, kind: "thumb", alt: "Lesson 2 video thumbnail: Swinging or Sinking?" } },
      { id: "l3", ready: true, thumb: { src: "img/m1/l3-thumb.webp", w: 640, h: 360, kind: "thumb", alt: "Lesson 3 video thumbnail: Tip, Headline or Filing?" } }
    ],
    others: [{ number: 2, title: "Reading the financial story", sub: "Lesson 4 is open: read any company's profit and loss statement yourself, line by line.", href: "../module-2/" }],
    promptBook: {
      en: "https://docs.google.com/document/d/1pFZ2fzDVfK8Lg6jbbmJwnLDHA8XANS-d4TR3CtLPPgg",
      hi: "https://docs.google.com/document/d/1K3g0ScCBgr7Ha3PaDHLwUEYRv7CrYtkEXaOYFZUNVWU"
    }
  };

  var CHANNEL = "https://www.youtube.com/@Prompt2Profit-AR", HOME = "https://prompt2profit.apurvraj.com/";
  var YTI_RED = '<svg class="yti" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.5" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.6-4.4z" fill="#fff"/></svg>',
      YTI_WHITE = '<svg class="yti" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.5" fill="#fff"/><path d="M11.2 5.6v8.8l7.6-4.4z" fill="#FF0000"/></svg>';
  var DATA = {}, NODES = {}, ORDER = [], mem = {};
  var app = document.getElementById("app"), trail = document.getElementById("trail"),
      backBtn = document.getElementById("back"), crumbs = document.getElementById("crumbs"), bbar = document.getElementById("bbar");
  var reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var curKey = null, pendingDir = null, GALLERY = [], IO = null;

  /* ---------- icons (inline, no emoji) ---------- */
  var ICON = {
    concepts: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    notes: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    take: '<path d="M10 6h10M10 12h10M10 18h10M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2L7.5 11M4 18l1.2 1.2L7.5 17"/>',
    bench: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    hw: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    chal: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17v.5"/>',
    src: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    recap: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
    gloss: '<path d="M4 6h16M4 12h10M4 18h13"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    zoom: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/>',
    nums: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    found: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    infer: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    q: '<path d="M4 5h16v11H9l-5 4z"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    gear: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/><path d="M19.4 13.5l1.6 1.2-1.8 3.1-1.9-.7a7 7 0 0 1-1.8 1l-.3 2h-3.6l-.3-2a7 7 0 0 1-1.8-1l-1.9.7-1.8-3.1 1.6-1.2a7 7 0 0 1 0-2.1L3.4 10.2 5.2 7l1.9.7a7 7 0 0 1 1.8-1l.3-2h3.6l.3 2a7 7 0 0 1 1.8 1l1.9-.7 1.8 3.1-1.6 1.2a7 7 0 0 1 0 2.1z"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mmss(t) { t = Math.max(0, Math.round(t)); var m = Math.floor(t / 60), s = t % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  /* a lesson whose "video" is not a single YouTube video yet (e.g. the playlist): links open it as it is, no "&t=" */
  function at(video, t) { if (!vidId(video)) return video; return video + (t ? (video.indexOf("?") < 0 ? "?" : "&") + "t=" + t : ""); }
  function wtext(video, t, text) { return vidId(video) ? esc(text || "Watch this moment") + ' · <b>' + mmss(t) + "</b>" : "Watch on YouTube"; }
  function ext(href, text, cls, extra) {
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (cls ? ' class="' + cls + '"' : "") + (extra || "") + ">" + text + "</a>";
  }
  /* "Watch · 2:18": every link opens the YouTube lesson at that second */
  function watch(video, t, text, cls) {
    if (t == null) return "";
    return ext(at(video, t), ic("play") + "<span>" + wtext(video, t, text) + "</span>", "watch" + (cls ? " " + cls : ""), ' data-t="' + t + '"');
  }
  /* In-page player: the part of the YouTube lesson this screen is about. A poster first; YouTube loads only on tap. */
  function vidId(video) { var m = /(?:youtu\.be\/|v=|embed\/)([\w-]{11})/.exec(video || ""); return m ? m[1] : ""; }
  function clipEnd(d, t, chapterLevel) {
    var c = [d.duration || 0];
    d.sections.forEach(function (s) { c.push(s.watch); if (!chapterLevel) (s.cases || []).forEach(function (x) { c.push(x.watch); }); });
    if (!chapterLevel) (d.chapters || []).forEach(function (x) { c.push(x.t); });
    var best = d.duration || 0;
    c.forEach(function (x) { if (x != null && x > t + 15 && x < best) best = x; });
    return best;
  }
  function player(d, t, title, poster, chapterLevel) {
    var id = vidId(d.video); if (!id || t == null) return "";
    var e = clipEnd(d, t, chapterLevel), p = poster ? P(d, arr(poster)[0]) : null;
    var bg = p ? (p.small || p.src) : "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    return '<section class="clip"><div class="clip-h"><span class="label">' + esc(title) + '</span><span class="clip-t">' + mmss(t) + " – " + mmss(e) + " · " + mmss(e - t) + " long</span></div>" +
      '<div class="ytp" data-id="' + id + '" data-s="' + t + '" data-e="' + e + '"><img src="' + esc(bg) + '" alt="" loading="lazy">' +
      '<button type="button" class="ytplay" aria-label="Play this part of the lesson here, ' + mmss(t) + " to " + mmss(e) + '"><span class="yt-btn">' + ic("play") + '</span><span class="yt-l">Play it here</span></button></div>' +
      '<p class="clip-n">Plays on YouTube inside this page and stops at the end of this part. ' + ext(at(d.video, t), "Open in the YouTube app") + "</p></section>";
  }
  function link(key, inner, cls, extra) { return '<a href="#' + key + '" data-key="' + key + '"' + (cls ? ' class="' + cls + '"' : "") + (extra || "") + ">" + inner + "</a>"; }
  function store(k, v) {
    if (v === undefined) {
      try { var s = localStorage.getItem("p2pfa." + k); if (s != null) return JSON.parse(s); } catch (e) {}
      return mem[k] === undefined ? null : mem[k];
    }
    mem[k] = v;
    try { localStorage.setItem("p2pfa." + k, JSON.stringify(v)); } catch (e) {}
  }
  var SEEN = store("seen") || {};
  function markSeen(k) { if (!SEEN[k]) { SEEN[k] = 1; store("seen", SEEN); } }
  function seenOf(keys) { var s = 0; keys.forEach(function (k) { if (SEEN[k]) s++; }); return s; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
  function trunc(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }
  function shortCo(c) {
    return c.replace(/\s*\((from|method)[^)]*\)?.*$/i, "").replace(/\s+(Ltd|Limited)\b\.?/g, "").trim();
  }
  function chipCo(c) { var m = /\(([^)]{2,14})\)/.exec(c); return m && !/^(from|method)/i.test(m[1]) ? m[1] : trunc(shortCo(c), 22); }
  function chTitle(s) { return s.chapter.replace(/^(?:Chapter|પ્રકરણ|प्रकरण|অধ্যায়|অধ্যায়) \d+\s*[:·]\s*/, ""); }
  function chNum(s) { var m = /^(?:Chapter|પ્રકરણ|प्रकरण|অধ্যায়|অধ্যায়) (\d+)/.exec(s.chapter); return m ? +m[1] : 0; }
  function arr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }
  function recapOf(d) { return d.recapOfPrev || d.recapOfL2 || d.recapOfL1; }
  /* which lesson's challenge the recap answers: recapOfPrev.from, else the Module 1 fields */
  function recapFrom(d) { return d.recapOfPrev ? d.recapOfPrev.from : d.recapOfL2 ? 2 : 1; }
  /* a lesson that is ready on the site before its video is out: every video link says "coming soon" */
  function soon(d) { return !!(d && d.videoSoon && !vidId(d.video)); }
  function soonPill(text) { return '<span class="btn soonb" aria-disabled="true">' + ic("play") + esc(text || "Video coming soon") + "</span>"; }
  function soonClip(d, what) {
    return '<section class="clip soonclip"><div class="clip-h"><span class="label">' + esc(what) + '</span><span class="pill soon">Coming soon</span></div>' +
      '<p class="clip-n">A short clip of this part of the lesson plays here once Lesson ' + d.number + "'s video is out on YouTube.</p></section>";
  }

  /* ---------- pictures from the lesson ---------- */
  function P(d, id) { return id && typeof id === "object" ? id : d && d.pics && d.pics[id] || null; }
  /* one <img>: lazy, sized, photos get a phone-size source */
  function img(p, o) {
    if (!p) return "";
    o = o || {};
    var lazy = o.eager ? ' fetchpriority="high"' : ' loading="lazy"';
    var src = p.src, set = "";
    if (p.small) {
      set = ' srcset="' + p.small + " 640w, " + p.src + ' 1200w" sizes="' + (o.sizes || "(min-width: 1000px) 560px, 100vw") + '"';
      if (o.preferSmall) src = p.small;
    }
    return '<img src="' + src + '"' + set + ' width="' + p.w + '" height="' + p.h + '" alt="' + esc(o.alt != null ? o.alt : p.alt) + '" decoding="async"' + lazy + (o.cls ? ' class="' + o.cls + '"' : "") + ">";
  }
  function capOf(p) { return p.credit ? p.credit : p.kind === "thumb" ? "" : /^Thumbnail of our episode/.test(p.alt) ? "Our earlier episode, shown in the lesson" : "Illustration from the lesson"; }
  /* a picture block: photo (wide) or cut-out (on a soft disc). ids may be a list (shown side by side). */
  function fig(d, ids, o) {
    o = o || {};
    var list = arr(ids).map(function (id) { return P(d, id); }).filter(Boolean);
    if (!list.length) return "";
    var kind = list[0].kind === "photo" ? "photo" : "cut";
    var h = '<figure class="fig ' + kind + (list.length > 1 ? " pair" : "") + (o.cls ? " " + o.cls : "") + '"><div class="fimg">' +
      list.map(function (p, i) { return '<span class="fi' + (o.not && i === 0 ? "" : "") + '">' + img(p, { eager: o.eager, sizes: o.sizes }) + "</span>"; }).join("") +
      (o.t != null && o.video ? ext(at(o.video, o.t), ic("play") + "<span>" + wtext(o.video, o.t, "Watch") + "</span>", "fwatch", ' data-t="' + o.t + '"') : "") + "</div>";
    if (o.cap !== false) h += '<figcaption>' + esc(o.cap || capOf(list[0])) + "</figcaption>";
    return h + "</figure>";
  }
  function thumbIn(d, id, cls) { var p = P(d, arr(id)[0]); return p ? '<span class="tp ' + (p.kind === "photo" || p.kind === "thumb" ? "ph" : "ct") + (cls ? " " + cls : "") + '">' + img(p, { alt: "", preferSmall: true, sizes: "120px" }) + "</span>" : ""; }

  /* ---------- the tree ---------- */
  function add(n) { n.ord = ORDER.length; ORDER.push(n.key); NODES[n.key] = n; return n; }

  function caseSteps(c) {
    var st = [{ t: "q", label: "The question", icon: "q" }, { t: "found", label: "What we found", icon: "found" }];
    if (c.numbers && c.numbers.length) st.push({ t: "nums", label: "The numbers", icon: "nums" });
    var ev = c.evidence || [];
    ev.forEach(function (e, i) { st.push({ t: "doc", i: i, label: "From the filing" + (ev.length > 1 ? " · " + (i + 1) + " of " + ev.length : ""), icon: "doc" }); });
    if (c.inference) st.push({ t: "infer", label: "What we inferred", icon: "infer" });
    return st;
  }

  function build() {
    add({ key: "", kind: "home", depth: 0, crumb: "Module " + MODULE.number, label: "All lessons", title: MODULE.title });
    add({ key: "glossary", kind: "glossary", depth: 1, parent: "", crumb: "Glossary", label: "Glossary", title: "Glossary" });
    var hubs = [];
    MODULE.lessons.forEach(function (L) {
      if (!L.ready || !DATA[L.id]) return;
      var d = DATA[L.id], lid = d.id;
      var hub = add({ key: lid, kind: "hub", depth: 1, parent: "", d: d, crumb: "Lesson " + d.number, label: "Lesson " + d.number + ": " + d.title, title: d.title });
      hubs.push(hub);
      var flow = [], leafKeys = [];
      if (recapOf(d)) {
        var rf = recapFrom(d), rl = "Lesson " + rf + "'s challenge, answered";
        flow.push(add({ key: lid + "-recap", kind: "recap", depth: 2, parent: lid, d: d, crumb: "Lesson " + rf + " recap", label: rl, title: rl }));
      }
      d.sections.forEach(function (s, si) {
        var ck = lid + "-" + s.id, num = chNum(s);
        var ch = add({ key: ck, kind: "chapter", depth: 2, parent: lid, d: d, s: s, si: si, num: num,
          crumb: num ? "Chapter " + num : trunc(chTitle(s), 28), label: (num ? "Chapter " + num + ": " : "") + chTitle(s), title: chTitle(s) });
        flow.push(ch);
        var leaves = [], groups = {};
        function leaf(n, g) { n.group = g; (groups[g] = groups[g] || []).push(n.key); leaves.push(add(n)); }
        (s.concepts || []).forEach(function (c, i) {
          leaf({ key: ck + "-concepts" + (i ? "-" + i : ""), kind: "concept", depth: 3, parent: ck, d: d, s: s, ci: i, crumb: c.term, label: c.term, title: c.term }, "concepts");
        });
        (s.cases || []).forEach(function (c, k) {
          var steps = caseSteps(c), co = shortCo(c.company);
          steps.forEach(function (st, j) {
            leaf({ key: ck + "-c" + k + (j ? "-" + j : ""), kind: "step", depth: 3, parent: ck, d: d, s: s, c: c, k: k, steps: steps, j: j, st: st,
              crumb: co, label: j ? co + " · " + st.label : co, title: j ? st.label : c.question }, "c" + k);
          });
        });
        if (s.notes && s.notes.length) leaf({ key: ck + "-notes", kind: "notes", depth: 3, parent: ck, d: d, s: s, crumb: "Things to note", label: "Things to note", title: "Things to note" }, "notes");
        ch.leaves = leaves; ch.groups = groups;
        leaves.forEach(function (n, i) { n.prevKey = i ? leaves[i - 1].key : ck; n.nextKey = i < leaves.length - 1 ? leaves[i + 1].key : null; n.chapter = ch; leafKeys.push(n.key); });
      });
      var sp = [["takeaways", "Key takeaways", "Takeaways", "take"], ["workbench", d.aiWorkbench.title, "AI Workbench", "bench"]];
      if (d.prompts && d.prompts.length) sp.push(["prompts", "Every prompt from the lesson", "Prompts", "copy"]);
      if (d.extraExercises && d.extraExercises.length) sp.push(["exercises", d.exercisesTitle || "Extra exercises", d.exercisesTitle ? "Check sheet" : "Exercises", "list"]);
      if (d.homework && d.homework.length) sp.push(["homework", "Homework", "Homework", "hw"]);
      sp.push(["challenge", "Your challenge", "Challenge", "chal"], ["quiz", "Quick quiz", "Quiz", "quiz"], ["sources", "Video chapters and sources", "Sources", "src"]);
      hub.extras = [];
      sp.forEach(function (x) {
        var n = add({ key: lid + "-" + x[0], kind: x[0], depth: 2, parent: lid, d: d, crumb: x[2], label: x[1], title: x[1], icon: x[3] });
        flow.push(n); hub.extras.push(n);
      });
      hub.flow = flow; hub.leafKeys = leafKeys;
      flow.forEach(function (n, i) { n.flowPrev = i ? flow[i - 1].key : lid; n.flowNext = i < flow.length - 1 ? flow[i + 1].key : null; });
    });
    hubs.forEach(function (h, i) {
      h.prevKey = i ? hubs[i - 1].key : "";
      h.nextKey = i < hubs.length - 1 ? hubs[i + 1].key : null;
      var last = h.flow[h.flow.length - 1];
      last.flowNext = h.nextKey || "";
      h.flow.forEach(function (n) {
        if (n.kind !== "chapter" || !n.leaves.length) return;
        n.leaves[n.leaves.length - 1].nextKey = n.flowNext;
      });
    });
  }

  function prevNext(n) {
    if (n.kind === "home" || n.kind === "glossary") return [null, null];
    if (n.kind === "hub") return [n.prevKey, n.nextKey];
    if (n.depth === 3) return [n.prevKey, n.nextKey];
    return [n.flowPrev, n.flowNext];
  }
  function navLabel(to, from) {
    var t = NODES[to];
    if (!t) return "";
    if (t.kind === "step" && from && from.kind === "step" && from.group === t.group && from.s === t.s) return t.st.label;
    if (t.kind === "concept" && from && from.kind === "concept" && from.s === t.s) return t.title;
    if (t.kind === "concept") return "Key concepts: " + t.title;
    if (t.kind === "chapter" && from && from.depth === 3 && from.parent === t.key) return "Chapter overview";
    return t.label;
  }
  /* ---------- levels: what each screen is, in words, for the trail and Previous / Next ---------- */
  function hubOf(n) { while (n && n.kind !== "hub") n = n.parent == null ? null : NODES[n.parent]; return n; }
  function chaptersOf(h) { return h && h.flow ? h.flow.filter(function (x) { return x.kind === "chapter"; }) : []; }
  function lvl(t) {
    if (!t) return { tag: "", name: "", icon: "left" };
    var h = hubOf(t), chs = chaptersOf(h);
    switch (t.kind) {
      case "home": return { tag: "Module " + MODULE.number, name: "All lessons", icon: "book", short: "Module " + MODULE.number };
      case "glossary": return { tag: "Glossary", name: "Every term", icon: "gloss", short: "Glossary" };
      case "hub": return { tag: "Lesson " + t.d.number + " overview", name: t.title, icon: "book", short: "Lesson " + t.d.number };
      case "chapter": var i = chs.indexOf(t) + 1;
        return { tag: "Part " + i + " of " + chs.length + (t.num ? " · Chapter " + t.num : ""), name: t.title, icon: "num", num: i, short: trunc(t.title, 24) };
      case "concept": return { tag: "Idea " + (t.ci + 1) + " of " + t.s.concepts.length, name: t.title, icon: "concepts", short: "Idea " + (t.ci + 1) };
      case "step": return { tag: "Example · step " + (t.j + 1) + " of " + t.steps.length, name: t.j ? shortCo(t.c.company) + " · " + t.st.label : shortCo(t.c.company), icon: "doc", short: chipCo(t.c.company) };
      case "notes": return { tag: "Notes", name: "Things to note", icon: "notes", short: "Notes" };
      case "recap": return { tag: "Before the lesson", name: t.title, icon: "recap", short: "Recap" };
      default: return { tag: "After the lesson", name: t.title, icon: t.icon || "take", short: t.crumb };
    }
  }
  function ctag(t) {
    var L = lvl(t);
    switch (t.kind) {
      case "home": return "All lessons";
      case "hub": return "Lesson " + t.d.number;
      case "chapter": var chs = chaptersOf(hubOf(t)); return "Part " + (chs.indexOf(t) + 1) + "/" + chs.length;
      case "concept": return "Idea " + (t.ci + 1) + "/" + t.s.concepts.length;
      case "step": return "Step " + (t.j + 1) + "/" + t.steps.length;
      case "recap": return "Before lesson";
      case "notes": return "Notes";
      case "glossary": return "Glossary";
      default: return "After lesson";
    }
  }
  function lvlIcon(L) { return L.icon === "num" ? '<span class="lnum">' + L.num + "</span>" : ic(L.icon); }
  function chain(n) { var c = []; while (n) { c.unshift(n); n = n.parent == null ? null : NODES[n.parent]; } return c; }
  function sectionAt(d, t) { var best = d.sections[0]; d.sections.forEach(function (s) { if (s.watch <= t && s.watch >= best.watch) best = s; }); return best; }

  /* ---------- shared bits ---------- */
  function vhead(eyebrow, title, extra, cls) {
    return '<header class="vhead' + (cls ? " " + cls : "") + '"><div class="eyebrow">' + eyebrow + "</div><h1>" + esc(title) + "</h1>" + (extra || "") + "</header>";
  }
  function footer() {
    return '<footer class="foot"><p class="disc"><b>For education only.</b> Nothing here is investment advice or a recommendation to buy, sell or hold any security. Every company is a teaching example. Numbers are from the company filings named under each example, for the periods stated; always check the original filing yourself. Pictures marked “Illustration from the lesson” are illustrations, not company evidence; filing pages are labelled as filing pages.</p>' +
      "<p>Questions on a lesson? Ask in that lesson's YouTube comments. Apurv answers every question there, in the comments.</p>" +
      "<p>Prompt Book: " + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p>" +
      '<p class="ytpair">' + ext(CHANNEL, YTI_RED + "Visit YouTube channel", "btn b-line b-yv") + ext(CHANNEL + "?sub_confirmation=1", YTI_WHITE + "Subscribe on YouTube", "btn b-yt") + "</p>" +
      '<p><a href="' + HOME + '">Prompt 2 Profit home</a></p>' +
      "<p>Fundamental Analysis with AI · by Apurv Raj · Prompt 2 Profit</p></footer>";
  }
  function mini() { return '<p class="minid">For education only, not investment advice. Numbers are from the filings named, for the periods stated.</p>'; }
  function bar(done, of) { var p = of ? Math.round(done * 100 / of) : 0; return '<span class="prog" title="' + done + " of " + of + ' screens seen"><i style="width:' + p + '%"></i></span>'; }
  function tile(key, icon, eb, title, sub, seen, cls, pic) {
    return link(key, (pic || '<span class="ti">' + ic(icon) + "</span>") + '<span class="tb"><span class="eb">' + eb + "</span><b>" + esc(title) + "</b>" + (sub ? '<span class="sub">' + esc(sub) + "</span>" : "") + "</span>" +
      (seen ? '<span class="tick" title="Seen">' + ic("check") + "</span>" : "") + '<span class="chev">' + ic("right") + "</span>", "tile" + (pic ? " haspic" : "") + (cls ? " " + cls : "") + (seen ? " seen" : ""));
  }
  function nextRow(n, ch) {
    var nx = n.nextKey;
    return '<div class="btns endrow">' + link(ch.key, ic("left") + "Chapter overview", "btn ghost") + (nx != null ? link(nx, "Next: " + esc(trunc(navLabel(nx, n), 34)) + " " + ic("right"), "btn primary") : "") + "</div>";
  }

  /* ---------- views ---------- */
  function vHome() {
    var h = '<section class="mhero spread"><div class="mh-t"><div class="eyebrow light">Module ' + MODULE.number + " · Revision</div><h1>" + esc(MODULE.title) + "</h1>" +
      '<p class="lead">' + esc(MODULE.intro) + '</p><p class="mh-how">Pick a lesson. It opens into its chapters, each with the pictures from the video, the examples worked step by step, and a link to the exact moment in the lesson.</p></div>' +
      '<div class="mh-p">' + img(MODULE.hero, { eager: true, preferSmall: true, sizes: "(min-width: 1000px) 420px, 60vw" }) + "</div></section>";
    h += '<div class="label">The lessons</div><div class="spread lessons">';
    MODULE.lessons.forEach(function (L) {
      if (!L.ready || !DATA[L.id]) {
        h += '<div class="ltile soon"><div class="lthumb none"><span>L' + L.number + '</span></div><div class="tb"><span class="eb">Lesson ' + L.number + ' · <span class="pill soon">Coming soon</span></span><b>' + esc(L.title) + '</b><span class="sub">' + esc(L.teaser) + "</span></div></div>";
        return;
      }
      var d = DATA[L.id], hub = NODES[d.id], nCases = 0, best = store("quiz." + d.id), sn = seenOf(hub.leafKeys);
      d.sections.forEach(function (s) { nCases += s.cases.length; });
      h += '<div class="ltile">' + link(d.id, '<span class="lthumb">' + img(L.thumb, { eager: true }) + '<span class="lplay">' + ic("right") + "</span></span>" +
        '<span class="tb"><span class="eb">Lesson ' + d.number + "</span><b>" + esc(d.title) + '</b><span class="sub">' + esc(d.bigIdea) + "</span>" +
        '<span class="meta">' + d.sections.length + " parts · " + nCases + " examples · " + d.quiz.length + " quiz questions" + (best ? ' · <span class="score">Best quiz: ' + best.score + "/" + best.of + "</span>" : "") + "</span>" +
        (sn ? bar(sn, hub.leafKeys.length) : "") + "</span>", "lmain") +
        '<div class="lacts">' + link(d.id, (sn ? "Continue revising" : "Start revising") + " " + ic("right"), "btn primary") + (soon(d) ? soonPill() : ext(d.video, ic("play") + "Watch on YouTube", "btn yt", ' data-t="0"')) + "</div></div>";
    });
    if (MODULE.others && MODULE.others.length) {
      h += '</div><div class="label">Other modules</div><div class="spread tiles two">' + MODULE.others.map(function (o) {
        return '<a class="tile" href="' + esc(o.href) + '"><span class="ti">' + ic("book") + '</span><span class="tb"><span class="eb">Module ' + o.number + " · Revision</span><b>" + esc(o.title) + "</b>" +
          (o.sub ? '<span class="sub">' + esc(o.sub) + "</span>" : "") + '</span><span class="chev">' + ic("right") + "</span></a>";
      }).join("");
    }
    h += '</div><div class="spread tiles two">' +
      tile("glossary", "gloss", "Every term", "Glossary", "Each term from the module, one tap from the screen that explains it.") +
      '<div class="tile static"><span class="ti">' + ic("book") + '</span><span class="tb"><span class="eb">Every tested prompt</span><b>Prompt Book</b><span class="sub">' +
      ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</span></span></div></div>";
    return h + footer();
  }

  /* timeline scrubber: the video's own chapters, with the picture shown at that moment */
  function scrubber(d) {
    if (!d.duration || !d.chapters || !d.chapters.length) return "";
    var ticks = d.chapters.map(function (c, i) {
      return '<button class="stk" data-i="' + i + '" style="left:' + (c.t * 100 / d.duration).toFixed(2) + '%" aria-label="' + esc(c.label + ", " + mmss(c.t)) + '"><i></i></button>';
    }).join("");
    var strip = d.chapters.map(function (c, i) {
      return '<button class="sth" data-i="' + i + '">' + thumbIn(d, c.pic) + '<span class="stl"><code>' + mmss(c.t) + "</code>" + esc(c.label) + "</span></button>";
    }).join("");
    return '<section class="scrub" id="scrub"><div class="sc-head"><span class="eyebrow light">The video, moment by moment</span><span class="sc-time" id="scTime">0:00 / ' + mmss(d.duration) + "</span></div>" +
      '<div class="sc-stage" id="scStage"></div>' +
      '<div class="sc-rail"><input type="range" id="scRange" min="0" max="' + d.duration + '" step="1" value="0" aria-label="Move along the lesson video">' + '<div class="sc-ticks">' + ticks + "</div></div>" +
      '<div class="sc-strip hscroll" id="scStrip">' + strip + "</div></section>";
  }

  function vHub(n) {
    var d = n.d, last = store("last." + d.id), hero = d.hero ? P(d, d.hero.pic) : null;
    var h = '<div class="lhero' + (hero ? "" : " nopic") + '"><div class="lh-t">' + vhead("Module " + d.module + " · Lesson " + d.number, d.title,
      '<p class="lead">' + esc(d.hook) + "</p>") +
      '<div class="btns">' + (last && NODES[last] && NODES[last].d === d ? link(last, "Continue: " + esc(trunc(NODES[last].label, 38)) + " " + ic("right"), "btn primary") : link(n.flow[0].key, "Start the lesson " + ic("right"), "btn primary")) +
      (soon(d) ? soonPill("Lesson video coming soon") : ext(d.video, ic("play") + "Watch the full lesson", "btn yt", ' data-t="0"')) + "</div></div>" +
      (hero ? '<div class="lh-p">' + fig(d, d.hero.pic, { eager: true, t: d.hero.t, video: d.video }) + "</div>" : "") + "</div>";
    h += '<div class="rule"><div class="k">The rule</div><div class="hi">“' + esc(d.rule.hi) + '”</div><div class="en">' + esc(d.rule.en) + "</div></div>";
    if (recapOf(d)) h += '<div class="spread">' + tile(d.id + "-recap", "recap", "Before you start", NODES[d.id + "-recap"].title, trunc(recapOf(d).challenge, 90), SEEN[d.id + "-recap"], "recapt") + "</div>";
    h += scrubber(d);
    h += '<div class="label">The lesson, step by step</div><ol class="path spread">';
    n.flow.forEach(function (c) {
      if (c.kind !== "chapter") return;
      var s = c.s, nc = (s.concepts || []).length, nx = (s.cases || []).length, sn = seenOf(c.leaves.map(function (x) { return x.key; })), all = c.leaves.length, done = all && sn === all;
      var meta = [nx ? plural(nx, "example") : "", nc ? plural(nc, "concept") : "", (s.notes || []).length ? plural(s.notes.length, "note") : ""].filter(Boolean).join(" · ");
      h += "<li>" + link(c.key, '<span class="dot">' + (done ? ic("check") : c.si + 1) + "</span>" + (s.thumb || s.pic ? thumbIn(d, s.thumb || s.pic) : "") + '<span class="tb"><span class="eb">' + (c.num ? "Chapter " + c.num : "") + (s.watch != null ? (c.num ? " · " : "") + "from " + mmss(s.watch) : "") + "</span><b>" + esc(c.title) + "</b>" +
        '<span class="sub">' + esc(meta) + "</span>" + (sn && !done ? bar(sn, all) : "") + '</span><span class="chev">' + ic("right") + "</span>", "node" + (done ? " done" : "")) + "</li>";
    });
    h += '</ol><div class="label">After the lesson</div><div class="spread tiles">';
    var xp = d.extraPics || {};
    n.extras.forEach(function (x) {
      var sub = { takeaways: plural(d.takeaways.length, "key point"), workbench: d.aiWorkbench && d.aiWorkbench.tasks ? plural(d.aiWorkbench.tasks.length, "task") + " to try yourself" : "Try the prompt yourself", homework: plural((d.homework || []).length, "question") + " to research",
        challenge: "Answer it in the comments", quiz: plural(d.quiz.length, "question"), sources: "Video chapters and the filings used",
        prompts: plural((d.prompts || []).length, "prompt") + " to copy" + ((d.prompts || []).some(function (p) { return p.hi; }) ? " · English and Hinglish" : ""),
        exercises: d.exercisesSub || plural((d.extraExercises || []).length, "exercise") + " to try on companies you follow" }[x.kind];
      if (x.kind === "quiz") { var b = store("quiz." + d.id); if (b) sub += " · best " + b.score + "/" + b.of; }
      h += tile(x.key, x.icon, x.crumb, x.title, sub, SEEN[x.key], "mini", xp[x.kind] ? thumbIn(d, xp[x.kind]) : "");
    });
    return h + "</div>" + closer(d) + footer();
  }

  /* ---------- the animated mechanisms (one per chapter, from the lesson's own numbers) ---------- */
  function animBlock(n) {
    var d = n.d, a = n.s.anim;
    if (!a) return "";
    var f = { puzzle: aPuzzle, slice: aSlice, slices: aSlices, engines: aEngines, solved: aSolved, aicheck: aAicheck,
      storm: aStorm, roads: aRoads, swing: aSwing, dmart: aDmart, zoom: aZoom, games: aGames, cheap: aCheap, aichat: aAichat,
      messages: aMessages, reports: aReports, ladder: aLadder, walk: aWalk, card: aCard, saidvs: aSaidvs, zudio: aZudio, three: aThree, road: aRoad, aiwb: aAiwb,
      stairs: aStairs, bars: aBars }[a.type];
    return f ? '<section class="anim a-' + a.type + '" data-anim="' + a.type + '">' + f(d, a, n.s) + "</section>" : "";
  }
  function replayBtn() { return '<button class="replay" type="button">' + ic("replay") + "Replay</button>"; }
  function aHead(k, t) { return '<div class="ah"><span class="eyebrow light">' + esc(k) + "</span>" + replayBtn() + "</div>" + (t ? "<h3>" + esc(t) + "</h3>" : ""); }

  function aPuzzle(d, a) {
    function co(c, cls) {
      var mx = Math.max(c.eps[0], c.eps[1]);
      var y1 = 100 - (c.price[0] - 80) / 1, y2 = 100 - (c.price[1] - 80);
      return '<div class="pz ' + cls + '"><div class="pzn"><span class="pzl">' + cls.toUpperCase() + "</span>" + esc(c.name) + "</div>" +
        '<div class="pzk">Earnings per share</div><div class="bars2">' +
        c.eps.map(function (v, i) { return '<div class="b2"><span class="bv">' + esc(c.epsLabel[i]) + '</span><i style="--h:' + Math.round(v * 100 / mx) + '%"></i><span class="bx">' + (i ? "FY26" : "FY21") + "</span></div>"; }).join("") + "</div>" +
        '<div class="pzk">Share price</div><svg class="pline" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="' + y1 + '" x2="200" y2="' + y1 + '" class="base"/><polyline points="4,' + y1 + " 196," + y2 + '" pathLength="1"/></svg>' +
        '<div class="pzr">' + esc(c.priceLabel) + "</div></div>";
    }
    return aHead("See the puzzle", "Earnings went one way. The price went another.") +
      '<div class="pzs">' + co(a.a, "a") + co(a.b, "b") + "</div>" + '<p class="anote">' + "<span>" + esc(a.period) + ".</span> <span>" + esc(a.note) + "</span>" + "</p>";
  }

  function grid(total, mine) {
    var h = "";
    for (var i = 0; i < total; i++) h += "<i" + (mine.indexOf(i) >= 0 ? ' class="me"' : "") + ' style="--i:' + i + '"></i>';
    return h;
  }
  function aSlice(d, a) {
    var stall = P(d, "cut09");
    return aHead("See it", "One share = one equal slice") +
      '<div class="slw"><div class="stall">' + img(stall, { alt: "The chai stall, cut into 100 equal parts" }) + '<div class="sgrid g100">' + grid(a.total, [44]) + "</div></div>" +
      '<div class="slr"><div class="big"><span class="cnt" data-to="1" data-suf="%">1%</span></div><p>' + esc(a.label) + "</p></div></div>";
  }
  function aSlices(d, a) {
    var stall = P(d, "cut09"), L = a.labels;
    return aHead("Try it", "Three ways your slice changes") +
      '<div class="seg dark" role="group" aria-label="Choose a change">' +
      [["start", "Start"], ["dilution", "Dilution"], ["buyback", "Buyback"], ["split", "Split / bonus"]].map(function (x, i) { return '<button type="button" data-st="' + x[0] + '"' + (i ? "" : ' class="on"') + ">" + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="slw"><div class="stall">' + img(stall, { alt: "The chai stall, cut into equal parts" }) + '<div class="sgrid g125 st-start" id="sg">' + grid(a.base + a.newParts, [44]) + "</div></div>" +
      '<div class="slr"><div class="big" id="slBig">1 of 100</div><p id="slTxt">' + esc(L.start) + "</p></div></div>" +
      '<script type="application/json" class="sl-data">' + JSON.stringify(L).replace(/</g, "\\u003c") + "</script>";
  }

  function aEngines(d, a) {
    var v = d.video;
    var led = '<div class="ledger" role="table" aria-label="Chai stall: earnings × years = price"><div class="lr lh" role="row"><span>Earnings a year</span><span></span><span>Years paid</span><span></span><span>Price</span></div>' +
      a.ledger.map(function (r, i) {
        return '<div class="lr" role="row" style="--i:' + i + '"><span class="lk">' + esc(r.label) + '</span><span class="lv e">₹<b class="cnt" data-to="' + r.e + '">' + r.e + "</b> lakh</span><span class=\"lop\">×</span><span class=\"lv y\"><b class=\"cnt\" data-to=\"" + r.y + '">' + r.y + '</b></span><span class="lop">=</span><span class="lv p">₹<b class="cnt" data-to="' + r.p + '">' + r.p + "</b> lakh</span>" + (r.note ? '<span class="ln">' + esc(r.note) + "</span>" : "") + "</div>";
      }).join("") + "</div>";
    var eng = '<div class="engs">' + a.engines.map(function (e, i) {
      var p = P(d, e.pic), media = e.clip && !reduced ?
        '<video muted loop playsinline preload="none" poster="' + esc(p.small || p.src) + '" aria-label="' + esc(p.alt) + '" width="640" height="360"><source src="' + e.clip + '.webm" type="video/webm"><source src="' + e.clip + '.mp4" type="video/mp4"></video>' :
        img(p, { preferSmall: true, sizes: "(min-width: 1000px) 300px, 100vw" });
      return '<div class="eng e' + i + '" style="--i:' + i + '"><div class="em">' + media + '<span class="egear">' + ic("gear") + "</span></div>" +
        '<div class="et"><b>' + esc(e.k) + "</b><span>" + esc(e.sub) + "</span>" + watch(v, e.t, "Watch", "sm") + "</div></div>";
    }).join("") + "</div>";
    return aHead("See it move", "Same stall, three prices") + led +
      '<div class="formula big">' + esc(a.formula) + "</div>" +
      '<h3 class="mt">The three engines, at one chai stall</h3>' + eng +
      '<p class="anote">Return = earnings per share + multiple + cash returned. Only these three. ' + watch(v, a.tEngines, "Watch", "sm light") + "</p>";
  }

  function aSolved(d, a) {
    function pane(c, i) {
      return '<div class="sv" data-sv="' + i + '"' + (i ? " hidden" : "") + ">" + '<div class="svp">' + img(P(d, c.pic), { preferSmall: true, sizes: "(min-width: 1000px) 560px, 100vw" }) + '<span class="svn">' + esc(c.name) + "</span></div>" +
        c.rows.map(function (r, j) {
          var w = Math.max(-1, Math.min(1, Math.log(r.x) / Math.log(2.5))), up = r.x >= 1;
          return '<div class="svr" style="--i:' + j + '"><div class="svk"><b>' + esc(r.k) + "</b><span>" + esc(r.v) + '</span></div><div class="svb"><i class="' + (Math.abs(r.x - 1) < 0.08 ? "flat" : up ? "up" : "down") + '" style="--w:' + Math.abs(w).toFixed(3) + '"></i><em>' + esc(r.tag) + "</em></div></div>";
        }).join("") + '<p class="svc">' + esc(c.cash) + '</p><p class="svv">' + esc(c.verdict) + "</p></div>";
    }
    return aHead("See it split", "The three engines, applied") +
      '<div class="seg dark" role="group" aria-label="Choose a company">' + a.cos.map(function (c, i) { return '<button type="button" data-co="' + i + '"' + (i ? "" : ' class="on"') + ">" + esc(c.name) + "</button>"; }).join("") + "</div>" +
      a.cos.map(pane).join("") + '<p class="anote">' + "<span>" + esc(a.period) + ".</span> <span>Bars show the change, from the start of the line: right for up, left for down.</span></p>";
  }

  function aAicheck(d, a) {
    var w = d.aiWorkbench;
    return aHead("What happened in our run", "The AI's page is a claim too") +
      '<div class="aic"><div class="ac1"><span class="k">AI said</span><b class="pg strike">p. 394</b></div><span class="arw">' + ic("right") + '</span><div class="ac2"><span class="k">The line is on</span><b class="pg">p. 395</b></div>' +
      '<div class="stamp">Filing wins</div></div><p class="anote">' + esc(trunc(w.ourResult.split(". In our first run")[1] ? "In our first run" + w.ourResult.split(". In our first run")[1] : w.ourResult, 400)) + " " + watch(d.video, a.t, "Watch", "sm light") + "</p>";
  }

  /* ---------- Lesson 2 mechanisms ---------- */
  function num(s) { return parseFloat(String(s).replace(/[^\d.]/g, "")) || 0; }
  function pi(d, id, sizes) { var p = P(d, id); return p ? img(p, { alt: "", preferSmall: true, sizes: sizes || "120px" }) : ""; }
  function seg(attr, items) {
    return '<div class="seg dark" role="group">' + items.map(function (x, i) { return '<button type="button" data-' + attr + '="' + x[0] + '"' + (i ? "" : ' class="on"') + ">" + esc(x[1]) + "</button>"; }).join("") + "</div>";
  }

  /* same storm, two endings: the share counts, to scale */
  function aStorm(d, a) {
    var max = 0;
    a.cos.forEach(function (c) { max = Math.max(max, num(c.from), num(c.to)); });
    function row(y, v, cls) { return '<div class="str"><span class="sty">' + y + '</span><span class="stv">' + esc(v) + '</span><span class="sbar"><i class="' + cls + '" style="--w:' + Math.max(1.2, num(v) * 100 / max).toFixed(2) + '%"></i></span></div>'; }
    return aHead("See the storm split", "Same storm, two endings") +
      '<div class="stm"><div class="cloud">' + img(P(d, "cut67"), { alt: "" }) + '</div><p class="stfall">Both share prices fell.</p></div>' +
      '<div class="stcs">' + a.cos.map(function (c, i) {
        return '<div class="stc s' + i + '" style="--i:' + i + '"><div class="stn"><span class="sti">' + pi(d, c.pic) + "</span><b>" + esc(c.name) + '</b><em class="sttag">' + esc(c.tag) + "</em></div>" +
          row("FY16", c.from, "") + row("FY26", c.to, "b26") +
          '<p class="ste">' + esc(c.ending) + '</p><p class="sts">Source: ' + esc(c.src) + "</p></div>";
      }).join("") + "</div>" +
      '<p class="anote">' + "<span>" + esc(a.period) + ".</span> <span>" + esc(a.note) + "</span>" + " " + watch(d.video, a.t, "Watch", "sm light") + "</p>";
  }

  /* three roads to money lost for good, and two things that are not */
  function aRoads(d, a) {
    return aHead("Tap a road", "When the engines run backwards") +
      '<div class="rgears" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<span class="rg g' + i + '">' + ic("gear") + "</span>"; }).join("") + '<span class="rgl">In reverse</span></div>' +
      '<div class="roads" role="group" aria-label="Choose a road">' + a.roads.map(function (r, i) {
        return '<button type="button" class="road' + (i ? "" : " on") + '" data-road="' + i + '" style="--i:' + i + '"><span class="rp">' + pi(d, r.pic) + '</span><span class="rn">Road ' + (i + 1) + "</span><b>" + esc(r.k) + "</b><span>" + esc(r.sub) + "</span></button>";
      }).join("") + "</div>" +
      a.roads.map(function (r, i) { return '<p class="rmore" data-rm="' + i + '"' + (i ? " hidden" : "") + ">" + esc(r.more) + " " + watch(d.video, r.t, "Watch", "sm light") + "</p>"; }).join("") +
      '<div class="nots"><div class="nk">Not roads to permanent loss</div>' + a.nots.map(function (x, i) {
        return '<div class="notr" style="--i:' + i + '"><span class="rp">' + pi(d, x.pic) + '</span><div><b>' + esc(x.k) + "</b><span>" + esc(x.sub) + "</span></div>" + watch(d.video, x.t, "Watch", "sm light") + "</div>";
      }).join("") + "</div>";
  }

  /* swinging vs sinking: the rocking ship (a short muted loop) and two illustrative price lines */
  function aSwing(d, a) {
    var media = (!reduced && a.clip ? '<video class="swv" muted loop playsinline preload="none" poster="' + esc(a.poster) + '" width="640" height="360" aria-label="A model ship rocks in a water tank and rights itself"><source src="' + a.clip + '.webm" type="video/webm"><source src="' + a.clip + '.mp4" type="video/mp4"></video>' :
      '<img class="swv" src="' + esc(a.poster) + '" width="640" height="360" alt="A model ship upright in a water tank" loading="lazy">') +
      '<span class="swk">' + img(P(d, "cut58"), { alt: "The same ship with a hole in its hull" }) + "</span>";
    var swing = "6,40 40,52 70,46 100,98 125,112 150,92 175,70 200,58 230,44 260,36 294,24",
        sink = "6,40 40,52 70,46 100,98 125,112 150,124 175,128 200,131 230,132 260,132 294,133";
    return aHead("Try it", "Swinging, or sinking?") + seg("sw", [["swing", "Swinging"], ["sink", "Sinking"]]) +
      '<div class="swg st-swing"><div class="swm">' + media + '</div><div class="swc"><div class="swch"><span>Price</span><em>Illustrative</em></div>' +
      '<svg class="swl" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true"><line class="base" x1="0" y1="40" x2="300" y2="40"/><line class="zero" x1="0" y1="136" x2="300" y2="136"/>' +
      '<polyline class="ps" points="' + swing + '" pathLength="1"/><polyline class="pk" points="' + sink + '" pathLength="1"/></svg>' +
      '<div class="swx"><span>Time</span></div>' +
      '<div class="swt" data-v="swing"><b>' + esc(a.swing.k) + "</b><p>" + esc(a.swing.p) + "</p>" + watch(d.video, a.tSwing, "Watch", "sm light") + "</div>" +
      '<div class="swt" data-v="sink" hidden><b>' + esc(a.sink.k) + "</b><p>" + esc(a.sink.p) + "</p>" + watch(d.video, a.tSink, "Watch", "sm light") + "</div></div></div>" +
      '<p class="anote">' + esc(a.note) + "</p>";
  }

  /* DMart: 300 years of earnings, then the business grew and the multiple fell */
  function aDmart(d, a) {
    var mx = 0; a.years.forEach(function (y) { mx = Math.max(mx, y.v); });
    var yrs = '<div class="yrs">' + a.years.map(function (y, i) {
      return '<div class="yr" style="--i:' + i + '"><span class="yp' + (P(d, y.pic) && P(d, y.pic).kind === "photo" ? " ph" : "") + '">' + pi(d, y.pic) + '</span><div class="yb"><span class="yk">' + esc(y.k) + '</span>' +
        '<div class="ybar"><i style="--w:' + (y.v * 100 / mx).toFixed(1) + '%"></i></div><b class="cntx" data-v="' + esc(y.label) + '">' + esc(y.label) + '</b><span class="ys">' + esc(y.sub) + "</span></div></div>";
    }).join("") + "</div>";
    var rows = '<div class="sv">' + a.rows.map(function (r, j) {
      var w = Math.max(-1, Math.min(1, Math.log(r.x) / Math.log(2.5))), up = r.x >= 1;
      return '<div class="svr" style="--i:' + j + '"><div class="svk"><b>' + esc(r.k) + "</b><span>" + esc(r.v) + '</span></div><div class="svb"><i class="' + (up ? "up" : "down") + '" style="--w:' + Math.abs(w).toFixed(3) + '"></i><em>' + esc(r.tag) + "</em></div></div>";
    }).join("") + '<p class="svv">' + esc(a.verdict) + "</p></div>";
    return aHead("See it", "How many years of earnings did you pay for?") + yrs + '<p class="anote">' + watch(d.video, a.t, "The stall", "sm light") + " " + watch(d.video, a.tDmart, "DMart", "sm light") + "</p>" +
      '<h3 class="mt">Then the business grew, and the multiple fell</h3>' + rows +
      '<p class="anote">' + "<span>" + esc(a.period) + "</span> <span>Bars show the change: right for up, left for down.</span></p>";
  }

  /* the same price line, at two zooms (illustrative, seeded so it never changes) */
  function zoomLine() {
    var s = 7, pts = [], v = 40;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < 520; i++) {
      var dip = i > 300 && i < 352 ? (i < 330 ? -1.1 : 0.9) : 0;
      v += 0.17 + dip + (r() - 0.5) * 3.2; v = Math.max(8, v); pts.push(v);
    }
    return pts;
  }
  function polyPts(arr, a, b) {
    var seg = arr.slice(a, b), lo = Math.min.apply(null, seg), hi = Math.max.apply(null, seg);
    if (b - a > 100) { lo = 0; }
    return seg.map(function (v, i) { return (4 + i * 292 / (seg.length - 1)).toFixed(1) + "," + (134 - (v - lo) * 124 / (hi - lo || 1)).toFixed(1); }).join(" ");
  }
  function aZoom(d, a) {
    var L = zoomLine();
    return aHead("Try it", "One price line, two zooms") + seg("zm", [["one", "1-year chart"], ["ten", "10-year chart"]]) +
      '<div class="zw z-one"><svg class="zl" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true"><rect class="zwin" x="' + (4 + 300 * 292 / 519).toFixed(1) + '" y="0" width="' + (52 * 292 / 519).toFixed(1) + '" height="140"/>' +
      '<polyline class="z1" points="' + polyPts(L, 300, 352) + '" pathLength="1"/><polyline class="z10" points="' + polyPts(L, 0, 520) + '" pathLength="1"/></svg>' +
      '<span class="ztag">Illustrative · not a real stock</span></div>' +
      '<p class="zt" data-v="one">' + esc(a.one) + " " + watch(d.video, a.t1, "Watch", "sm light") + '</p><p class="zt" data-v="ten" hidden>' + esc(a.ten) + " " + watch(d.video, a.t10, "Watch", "sm light") + "</p>" +
      '<h3 class="mt">What decides how long you can wait: your money\'s clock</h3><div class="zcl">' + a.clock.map(function (c, i) {
        return '<div class="notr" style="--i:' + i + '"><span class="rp">' + pi(d, c.pic) + "</span><div><b>" + esc(c.k) + "</b><span>" + esc(c.p) + "</span></div></div>";
      }).join("") + "</div>" + '<p class="anote">' + esc(a.note) + " " + watch(d.video, a.tMoney, "Watch", "sm light") + "</p>";
  }

  /* four games on one app, then SEBI's own number for the fastest one */
  function aGames(d, a) {
    var g = "";
    for (var i = 0; i < 100; i++) g += "<i" + (i < a.lost ? ' class="lo"' : "") + ' style="--i:' + i + '"></i>';
    return aHead("See it", "One app, four games") +
      '<div class="games">' + a.games.map(function (x, i) {
        return '<div class="game' + (x.on ? " on" : "") + '" style="--i:' + i + '"><span class="rp">' + pi(d, x.pic) + '</span><div><b>' + esc(x.k) + '</b><span>' + esc(x.p) + '</span></div><em>' + esc(x.h) + "</em></div>";
      }).join("") + '</div><p class="anote">This course plays only one game: investing. ' + watch(d.video, a.t, "Watch", "sm light") + "</p>" +
      '<h3 class="mt">The fastest game, in the regulator\'s own data</h3><div class="sebi"><div class="pgrid" aria-hidden="true">' + g + '</div><div class="sbr"><div class="big"><span class="cnt" data-to="' + a.lost + '">' + a.lost + '</span><small>of 100</small></div><p>' + esc(a.lostLabel) + '</p><p class="sbv">' + esc(a.avg) + "</p></div></div>" +
      '<p class="anote">' + esc(a.period) + ". " + watch(d.video, a.tSebi, "Watch", "sm light") + "</p>";
  }

  /* the cheap-share trap: low prices, 30X the shares */
  function aCheap(d, a) {
    var boxes = "";
    for (var i = 0; i < a.times; i++) boxes += '<i style="--i:' + i + '"' + (i ? "" : ' class="me"') + "></i>";
    return aHead("See it", "Looks cheap?") +
      '<div class="tags">' + a.tags.map(function (t, i) { return '<div class="ptag" style="--i:' + i + '"><b>' + esc(t.v) + "</b><span>" + esc(t.k) + "</span><small>" + esc(t.p) + "</small></div>"; }).join("") + "</div>" +
      '<div class="formula big">Market cap = share price × total shares</div>' +
      '<div class="shx"><div class="shc"><span class="sty">FY16</span><div class="sbx one"><i class="me"></i></div><span class="stv">' + esc(a.from) + '</span></div>' +
      '<div class="shc"><span class="sty">FY26 · about ' + a.times + 'X</span><div class="sbx many">' + boxes + '</div><span class="stv">' + esc(a.to) + "</span></div></div>" +
      '<p class="svv">' + esc(a.punch) + '</p><p class="anote">' + esc(a.period) + ". " + watch(d.video, a.t, "Watch", "sm light") + " " + watch(d.video, a.tShares, "Watch", "sm light") + "</p>";
  }

  /* AI Workbench 2: the same question in two chats */
  function aAichat(d, a) {
    return aHead("What happened in our run", "Which document is your AI reading?") +
      '<div class="chats">' + a.chats.map(function (c, i) {
        return '<div class="chat' + (c.ok ? " ok" : " bad") + '" style="--i:' + i + '"><div class="chk">' + esc(c.k) + "</div>" + c.rows.map(function (r) {
          return '<div class="chr"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b>" + (r[2] ? "<em>" + esc(r[2]) + "</em>" : "") + "</div>";
        }).join("") + (c.ok ? '<div class="chm">' + ic("check") + "Pages match the report</div>" : '<div class="stamp red">' + esc(a.stamp) + "</div>") + "</div>";
      }).join("") + "</div>" +
      '<div class="divd"><span class="dn">' + esc(a.to) + '</span><span class="dl"></span><span class="dn">' + esc(a.from) + '</span><span class="de">= <b>' + esc(a.result) + "</b></span></div>" +
      '<p class="anote">' + esc(a.note) + " " + watch(d.video, a.t, "Watch", "sm light") + " " + watch(d.video, a.tDivide, "Watch", "sm light") + "</p>";
  }

  /* ---------- Lesson 3 mechanisms ---------- */
  function wl(d, t, label) { return watch(d.video, t, label || "Watch", "sm light"); }

  /* four messages, one company: three tell a story, one only has proof */
  function aMessages(d, a) {
    return aHead("Try it", "Four messages, one company") + seg("ms", [["story", "The story"], ["proof", "The proof"]]) +
      '<div class="msgs m-story">' + a.msgs.map(function (m, i) {
        return '<div class="msg' + (m.proof ? " pf" : "") + '" style="--i:' + i + '"><span class="rp">' + pi(d, m.pic) + '</span><div class="mtx"><span class="mk">' + (i + 1) + " · " + esc(m.k) + "</span><b>" + (m.proof ? esc(m.text) : "“" + esc(m.text) + "”") + "</b></div>" +
          '<em class="mtag">' + (m.proof ? "Proof" : "Story") + "</em></div>";
      }).join("") + "</div>" +
      '<p class="mv rmore" data-v="story">' + esc(a.story) + " " + wl(d, a.tRead) + '</p><p class="mv rmore" data-v="proof" hidden>' + esc(a.proof) + " " + wl(d, a.tProof) + "</p>" +
      '<p class="anote">' + esc(a.note) + " " + wl(d, a.t) + "</p>";
  }

  /* Lesson 2's answer: the document came before the news */
  function aReports(d, a) {
    return aHead("See it", "The document came first") +
      '<ol class="tl">' + a.steps.map(function (s, i) {
        return '<li class="tli' + (s.tag === "Document" ? " doc" : "") + '" style="--i:' + i + '"><span class="tld"></span><div><span class="tlk">' + esc(s.d) + " · <em>" + esc(s.tag) + "</em></span><b>" + esc(s.k) + "</b>" +
          (s.v ? '<span class="tlv">' + esc(s.v) + "</span>" : "") + (s.src ? "<small>Source: " + esc(s.src) + "</small>" : "") + wl(d, s.t) + "</div></li>";
      }).join("") + "</ol>" +
      '<h3 class="mt">' + esc(a.yearsLabel) + '</h3><div class="yrow">' + a.years.map(function (y, i) {
        return '<span class="yc' + (y[1] ? " on" : "") + '" style="--i:' + i + '"><b>' + esc(y[0]) + "</b><i>" + (y[1] ? "Heading" : "Not this year") + "</i></span>";
      }).join("") + '</div><p class="sts">Source: ' + esc(a.yearsSrc) + '</p><p class="svv">' + esc(a.punch) + '</p><p class="anote">' + wl(d, a.tNews) + "</p>";
  }

  /* the centrepiece: put each claim on its level of the evidence ladder */
  function aLadder(d, a) {
    var lv = a.levels.map(function (L, i) {
      return '<div class="lvr" data-lv="' + (i + 1) + '" style="--i:' + i + '"><span class="lvn">' + (i + 1) + '</span><span class="rp">' + pi(d, L.pic) + '</span><div class="lvt"><b>' + esc(L.k) + "</b><span>" + esc(L.sub) + '</span><div class="lvs"></div></div></div>';
    }).join("");
    return aHead("Try it", "Put each claim on the ladder") +
      '<div class="ldr"><div class="lrail" aria-hidden="true"><span>More proof</span><i></i><span>Less proof</span></div><div class="lvls">' + lv + "</div></div>" +
      '<p class="lq">Tap a claim to place it on its level.</p><div class="lclaims" role="group" aria-label="Claims to place">' + a.claims.map(function (c, i) {
        return '<button type="button" class="lc" data-c="' + i + '" data-lv="' + c.lv + '">' + esc(c.k) + "</button>";
      }).join("") + '</div><p class="lwhy" aria-live="polite" hidden></p>' +
      '<div class="btns"><button type="button" class="btn ghost light" data-lall>Place them all</button></div>' +
      '<script type="application/json" class="ld-data">' + JSON.stringify(a.claims.map(function (c) { return c.why; })).replace(/</g, "\\u003c") + "</script>" +
      '<p class="anote">' + wl(d, a.t, "The ladder") + " " + wl(d, a.tYoutube, "YouTube") + " " + wl(d, a.tAi, "AI") + "</p>";
  }

  /* views toggle shared by the stairs and bars mechanisms (Module 2 on): [data-sx] buttons switch [data-v] panels */
  function sxSeg(a) {
    return a.views.length > 1 ? '<div class="seg dark" role="group" aria-label="Choose a view">' + a.views.map(function (v, i) {
      return '<button type="button" data-sx="' + i + '" aria-pressed="' + (i ? "false" : "true") + '"' + (i ? "" : ' class="on"') + ">" + esc(v.k) + "</button>";
    }).join("") + "</div>" : "";
  }
  /* a waterfall: the top line, each cost stepping down from it, the subtotals and the end left over */
  function aStairs(d, a) {
    var panes = a.views.map(function (v, vi) {
      var top = v.rows[0].v, lvl = 0;
      var rows = v.rows.map(function (r, i) {
        var l, w;
        if (r.k === "minus") { l = lvl - r.v; w = r.v; lvl = l; } else { l = 0; w = r.v; lvl = r.v; }
        return '<div class="sxr k-' + r.k + '" style="--i:' + i + '"><span class="sxl">' + esc(r.label) + '</span><span class="sxt"><i style="--l:' + (l * 100 / top).toFixed(2) + "%;--w:" + Math.max(0.6, w * 100 / top).toFixed(2) + '%"></i></span><b class="sxv">' + esc(r.show) + "</b></div>";
      }).join("");
      return '<div class="sxp" data-v="' + vi + '"' + (vi ? " hidden" : "") + '><div class="sxk">' + (a.views.length > 1 ? "" : esc(v.k)) + "</div>" + rows + "</div>";
    }).join("");
    return aHead(a.head || "See it step by step", a.title) + sxSeg(a) + '<div class="stairs">' + panes + '</div><p class="anote">' + esc(a.note) + "</p>";
  }
  /* plain bars, one row each; a value below zero runs left from the zero line; an optional shaded band (the normal range) */
  function aBars(d, a) {
    var panes = a.views.map(function (v, vi) {
      var mx = v.max || 0, mn = 0;
      v.rows.forEach(function (r) { mx = Math.max(mx, r.v); mn = Math.min(mn, r.v); });
      var span = mx - mn, z = -mn * 100 / span;
      var band = v.band ? '<span class="bxband" style="--l:' + ((v.band[0] - mn) * 100 / span).toFixed(2) + "%;--w:" + ((v.band[1] - v.band[0]) * 100 / span).toFixed(2) + '%"></span>' : "";
      var rows = v.rows.map(function (r, i) {
        var w = Math.max(0.6, Math.abs(r.v) * 100 / span), l = r.v < 0 ? z - w : z;
        return '<div class="bxr t-' + (r.tone || "a") + (r.v < 0 ? " neg" : "") + '" style="--i:' + i + '"><span class="bxl">' + esc(r.label) + '</span><span class="bxt">' + band + (mn < 0 ? '<span class="bxz" style="--l:' + z.toFixed(2) + '%"></span>' : "") +
          '<i style="--l:' + l.toFixed(2) + "%;--w:" + w.toFixed(2) + '%"></i></span><b class="bxv">' + esc(r.show) + "</b></div>";
      }).join("");
      return '<div class="sxp" data-v="' + vi + '"' + (vi ? " hidden" : "") + '><div class="sxk">' + (a.views.length > 1 ? "" : esc(v.k)) + (v.bandLabel ? '<span class="bxbl">' + esc(v.bandLabel) + "</span>" : "") + "</div>" + rows + "</div>";
    }).join("");
    return aHead(a.head || "See it", a.title) + sxSeg(a) + '<div class="bxs">' + panes + '</div><p class="anote">' + esc(a.note) + "</p>";
  }

  /* one real number walking down the ladder */
  function aWalk(d, a) {
    function cr(v) { return "₹" + fmtIN(v, 0, true) + " crore"; }
    return aHead("See it walk", "One number, every level") +
      '<div class="nbar" role="img" aria-label="' + esc(cr(a.tot) + " = " + cr(a.rev) + " + " + cr(a.oth)) + '"><i class="nb1" style="--w:' + (a.rev * 100 / a.tot).toFixed(2) + '%"></i><i class="nb2" style="--w:' + (a.oth * 100 / a.tot).toFixed(2) + '%"></i></div>' +
      '<div class="nbl"><span><b>' + cr(a.rev) + "</b> revenue from operations</span><span class=\"o\"><b>+ " + cr(a.oth) + "</b> other income</span><span class=\"t\">= <b>" + cr(a.tot) + "</b> total income</span></div>" +
      '<ol class="walk">' + a.rows.map(function (r, i) {
        return '<li class="wk ' + r.st + '" style="--i:' + i + '"><span class="wl">' + esc(r.lv) + "</span><b>" + esc(r.txt) + "</b>" + wl(d, r.t) + "</li>";
      }).join("") + '</ol><p class="svv">' + esc(a.punch) + '</p><p class="anote"><span>' + esc(a.period) + ".</span> <span>Source: " + esc(a.src) + ".</span> " + wl(d, a.t, "The number") + " " + wl(d, a.tBack, "Back to the filing") + "</p>";
  }

  /* Kaynes: the same card, printed again and again; and the cash */
  function aCard(d, a) {
    var mx = 0; a.prints.forEach(function (p) { if (p.n) mx = Math.max(mx, p.n); });
    var media = !reduced && a.clip ? '<video class="cdv" muted loop playsinline preload="none" poster="' + esc(a.poster) + '" width="640" height="360" aria-label="A small press prints wedding cards, again and again"><source src="' + a.clip + '.webm" type="video/webm"><source src="' + a.clip + '.mp4" type="video/mp4"></video>' :
      '<img class="cdv" src="' + esc(a.poster) + '" width="640" height="360" alt="A small press printing wedding cards" loading="lazy">';
    return aHead("Try it", "One card, printed again and again") + seg("cd", [["card", "The revenue card"], ["cash", "And the cash?"]]) +
      '<div class="cdw st-card"><div class="cdm">' + media + '<span class="cdtag">Illustration</span></div>' +
      '<div class="cdp" data-v="card"><div class="prints">' + a.prints.map(function (p, i) {
        return '<div class="prn" style="--i:' + i + '"><span class="prk">Print ' + (i + 1) + " · " + esc(p.d) + "</span><b>" + esc(p.v) + "</b>" + (p.n ? '<span class="pbar"><i style="--w:' + (p.n * 100 / mx).toFixed(1) + '%"></i></span>' : "") + "</div>";
      }).join("") + '</div><p class="sts">' + esc(a.between) + "</p>" + wl(d, a.t) + "</div>" +
      '<div class="cdp" data-v="cash" hidden><div class="cash"><div class="csh ok"><span class="k">' + esc(a.said.k) + "</span><b>" + esc(a.said.v) + "</b><small>" + esc(a.said.src) + "</small></div>" +
      '<span class="cvs" aria-hidden="true">' + ic("right") + "</span>" +
      '<div class="csh bad"><span class="k">' + esc(a.got.k) + "</span><b>" + esc(a.got.v) + "</b><small>" + esc(a.got.src) + "</small></div></div>" + wl(d, a.tCash) + "</div></div>" +
      '<p class="anote">' + esc(a.note) + "</p>";
  }

  /* Ola Electric: what the company said, then what it reported */
  function aSaidvs(d, a) {
    return aHead("Try it", "The card, then the photos") + seg("so", [["card", "The card"], ["photo", "The card + the photos"]]) +
      '<div class="svs st-card">' + a.rows.map(function (r, i) {
        var lo = (r.lo * 100 / r.hi).toFixed(1);
        return '<div class="svx" style="--i:' + i + '"><b class="svh">' + esc(r.k) + "</b>" +
          '<div class="sbr2"><span class="sbl">Said</span><span class="strk"><i class="sdb" style="--lo:' + lo + '%"></i></span><span class="svl">' + esc(r.said) + "<small>" + esc(r.saidSrc) + "</small></span></div>" +
          (r.cut ? '<p class="svcut">' + esc(r.cut) + "</p>" : "") +
          '<div class="sbr2 got"><span class="sbl">Reported</span><span class="strk"><i class="gotb" style="--w:' + (r.g * 100 / r.hi).toFixed(1) + '%"></i></span><span class="svl">' + esc(r.got) + "<small>" + esc(r.gotSrc) + "</small></span></div></div>";
      }).join("") + "</div>" +
      '<p class="rmore">' + esc(a.why) + " " + wl(d, a.tWhy) + '</p><p class="anote">' + esc(a.note) + " " + wl(d, a.t, "The card") + " " + wl(d, a.tPhotos, "The photos") + "</p>";
  }

  /* Trent: a card that came true; and the three parts of an annual report */
  function aZudio(d, a) {
    var mx = 0; a.stores.forEach(function (s) { mx = Math.max(mx, s.v); });
    return aHead("See it", "The card, then the photos") +
      '<div class="zcard"><span class="k">The card</span><b>' + esc(a.card) + "</b><small>" + esc(a.cardSrc) + "</small>" + wl(d, a.t) + "</div>" +
      '<div class="zst"><span class="k">The photos · Zudio stores</span><div class="zbars">' + a.stores.map(function (s, i) {
        return '<div class="zb" style="--i:' + i + '"><b class="cnt" data-to="' + s.v + '">' + s.v + '</b><span class="zcol"><i style="--h:' + (s.v * 100 / mx).toFixed(1) + '%"></i></span><span class="zk">' + esc(s.k) + "</span><small>" + esc(s.src) + "</small></div>";
      }).join("") + '</div></div><p class="svv">' + esc(a.punch) + '</p><p class="anote">' + wl(d, a.tStores) + "</p>" +
      '<h3 class="mt">Inside the annual report: a card and photos too</h3><div class="arp">' + a.parts.map(function (p, i) {
        return '<div class="notr" style="--i:' + i + '"><span class="rp">' + pi(d, p.pic) + "</span><div><b>" + (i + 1) + ". " + esc(p.k) + "</b><span>" + esc(p.sub) + '</span></div><em class="artag">' + esc(p.tag) + "</em></div>";
      }).join("") + '</div><p class="anote">' + wl(d, a.tAr) + " " + wl(d, a.tAudited) + "</p>";
  }

  /* the three questions, for a bike and for a tip; then a claim against SEBI's finding */
  function aThree(d, a) {
    return aHead("Try it", "Three questions, for a bike or a tip") + seg("tq", [["bike", "A second-hand bike"], ["tip", "Any tip"]]) +
      '<div class="tqs st-bike">' + a.qs.map(function (q, i) {
        return '<div class="tq" style="--i:' + i + '"><span class="rp">' + pi(d, q.pic) + '</span><div><span class="tqst">' + esc(q.q) + "</span>" + (q.more ? "<small>" + esc(q.more) + "</small>" : "") +
          '<p data-v="bike">' + esc(q.bike) + '</p><p data-v="tip" hidden>' + esc(q.tip) + "</p></div></div>";
      }).join("") + '</div><p class="anote">' + wl(d, a.t) + " " + wl(d, a.tRule, "The rule") + "</p>" +
      '<h3 class="mt">Who gains? A real case</h3><div class="cvr"><div class="cv cl"><span class="k">The claim</span><b>' + esc(a.claim) + "</b><small>" + esc(a.claimSrc) + '</small></div><span class="cvs">vs</span>' +
      '<div class="cv rs"><span class="k">SEBI found</span><b>' + esc(a.result) + "</b><small>" + esc(a.resultPer) + "</small></div></div>" +
      '<ul class="cva">' + a.after.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="anote">Source: ' + esc(a.src) + ". " + wl(d, a.tClaim) + " " + wl(d, a.tResult) + "</p>";
  }

  /* true, but not yet: the long road from a plant to cash */
  function aRoad(d, a) {
    return aHead("Try it", "From plant to profit: a long road") + seg("rd", [["road", "The road"], ["story", "The story"]]) +
      '<div class="rdw st-road"><ol class="stones">' + a.stones.map(function (s, i) {
        return '<li class="stn2' + (s.done ? " done" : "") + (s.here ? " here" : "") + '" style="--i:' + i + '"><span class="sdot">' + (s.done ? ic("check") : i + 1) + "</span><div><b>" + esc(s.k) + "</b>" +
          (s.here ? '<em class="shere">The plant is here</em>' : "") + (s.fact ? "<small>" + esc(s.fact) + "</small>" : '<small class="sah">Still ahead</small>') + (s.t != null ? wl(d, s.t) : "") + "</div></li>";
      }).join("") + '</ol><p class="rstory" data-v="story" hidden>' + esc(a.story) + "</p></div>" +
      '<p class="rmore">' + esc(a.ahead) + " " + wl(d, a.tAhead) + '</p><p class="anote">' + esc(a.note) + " " + wl(d, a.t, "The road") + " " + wl(d, a.tStory, "The story") + "</p>";
  }

  /* AI Workbench 3: the same AI, asked two ways */
  function aAiwb(d, a) {
    return aHead("What happened in our runs", "Same AI, two ways to ask") + '<div class="chats">' + a.runs.map(function (r, i) {
      return '<div class="chat' + (r.ok ? " ok" : " bad") + '" style="--i:' + i + '"><div class="chk">' + esc(r.k) + "</div>" + r.rows.map(function (x) {
        return '<div class="chr"><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>";
      }).join("") + (r.ok ? '<div class="chm">' + ic("check") + esc(r.okText) + "</div>" : '<div class="stamp red">' + esc(r.stamp) + "</div>") + "</div>";
    }).join("") + "</div>" +
      '<h3 class="mt">AI level 2, in three steps</h3><ol class="aflow">' + a.flow.map(function (f, i) { return '<li style="--i:' + i + '">' + esc(f) + "</li>"; }).join("") + "</ol>" +
      '<p class="lq">Then mark each claim:</p><div class="marks">' + a.marks.map(function (m, i) { return '<span class="mk' + i + '">' + esc(m) + "</span>"; }).join("") + "</div>" +
      '<p class="svv">' + esc(a.punch) + '</p><p class="anote">' + wl(d, a.t) + " " + wl(d, a.tLevel2) + "</p>";
  }

  /* check yourself: the quiz question(s) that belong to this chapter */
  function checkYourself(n) {
    var d = n.d, qs = [];
    (d.quiz || []).forEach(function (q, i) { if (q.sec === n.s.id) qs.push(i); });
    if (!qs.length) return "";
    var vw = d.extraPics && d.extraPics.quiz ? P(d, d.extraPics.quiz) : null;
    return '<section class="check"><div class="ckh">' + (vw ? '<span class="ckp">' + img(vw, { alt: "" }) + "</span>" : "") + '<div><div class="eyebrow">Check yourself</div><p class="muted small">' + plural(qs.length, "question") + " from the quiz, on this chapter.</p></div></div>" +
      qs.map(function (i) {
        var q = d.quiz[i];
        return '<div class="card qcard ck" data-q="' + i + '"><p class="qq">' + esc(q.q) + "</p>" + q.options.map(function (o, j) { return '<button class="opt" type="button" data-o="' + j + '">' + esc(o) + "</button>"; }).join("") + '<div class="why" hidden>' + esc(q.why) + "</div></div>";
      }).join("") + "</section>";
  }

  function vChapter(n) {
    var d = n.d, s = n.s, first = n.leaves[0];
    var h = vhead("Lesson " + d.number + (n.num ? " · Chapter " + n.num : ""), n.title, "");
    h += '<div class="chgrid' + (s.pic ? "" : " nopic") + '"><div class="cg-t"><div class="label">The big idea</div><p class="lead">' + esc(s.summary) + "</p>" +
      '<div class="btns">' + (first ? link(first.key, "Start this chapter " + ic("right"), "btn primary") : "") + watch(d.video, s.watch, "Watch this chapter") + "</div></div>" +
      (s.pic ? '<div class="cg-p">' + fig(d, s.pic, { eager: true, t: s.watch, video: d.video }) + "</div>" : "") + "</div>";
    h += soon(d) ? soonClip(d, "Watch this chapter here") : player(d, s.watch, "Watch this chapter here", s.pic, true);
    h += animBlock(n);
    h += '<div class="label">Inside this chapter · tap any one</div><div class="spread tiles">';
    var g = n.groups;
    if (g.concepts) {
      var terms = s.concepts.map(function (c) { return c.term; });
      var cp = s.concepts.map(function (c) { return arr(c.pic)[0]; }).filter(Boolean).slice(0, 3);
      var stack = cp.length ? '<span class="tstack">' + cp.map(function (id) { return thumbIn(d, id); }).join("") + "</span>" : "";
      h += tile(g.concepts[0], "concepts", "Key concepts · " + terms.length, terms.slice(0, 3).join(", ") + (terms.length > 3 ? " +" + (terms.length - 3) : ""), "One idea per screen, in plain words", seenOf(g.concepts) === g.concepts.length, "", stack);
    }
    (s.cases || []).forEach(function (c, k) {
      var keys = g["c" + k], ne = (c.evidence || []).length;
      h += tile(keys[0], "doc", "Example" + (ne ? " · " + plural(ne, "filing page") : ""), c.company, c.question, seenOf(keys) === keys.length, "case", c.pic ? thumbIn(d, c.pic) : "");
    });
    if (g.notes) h += tile(g.notes[0], "notes", "Things to note · " + s.notes.length, "Before you move on", trunc(s.notes[0], 80), SEEN[g.notes[0]], "", s.notesPic ? thumbIn(d, s.notesPic) : "");
    if (/your turn/i.test(s.chapter)) { var wb = d.id + "-workbench"; h += tile(wb, "bench", "Try it now", NODES[wb].title, "Steps, the prompt and what we got", SEEN[wb], "", d.extraPics && d.extraPics.workbench ? thumbIn(d, d.extraPics.workbench) : ""); }
    h += "</div>" + checkYourself(n);
    return h + mini();
  }

  function vConcept(n) {
    var d = n.d, s = n.s, list = s.concepts, c = list[n.ci], ch = NODES[n.parent];
    var h = vhead("Key concepts · " + (n.ci + 1) + " of " + list.length, c.term, c.full && c.full !== c.term ? '<p class="subt">' + esc(c.full) + "</p>" : "", "mid");
    h += '<div class="hscroll chipsrow">' + list.map(function (x, i) {
      var k = ch.groups.concepts[i];
      return link(k, esc(x.term), "chip" + (i === n.ci ? " on" : "") + (SEEN[k] && i !== n.ci ? " seen" : ""));
    }).join("") + "</div>";
    var pic = c.pic ? fig(d, c.pic, { eager: true }) : "";
    var not = c.notPic ? '<div class="notpic">' + img(P(d, c.notPic), { alt: P(d, c.notPic).alt + ", crossed out" }) + "<span>Not a lottery ticket</span></div>" : "";
    h += '<article class="cgrid spread' + (pic ? "" : " nopic") + '">' + (pic ? '<div class="cpic">' + pic + not + "</div>" : "") + '<div class="card focus"><p class="plain">' + esc(c.plain) + "</p>" +
      (c.formula ? '<div class="formula">' + esc(c.formula) + "</div>" : "") +
      (c.hi ? '<div class="said"><b>In the lesson</b>“' + esc(c.hi) + '”</div>' : "") +
      (c.watch != null ? '<p class="wrow">' + watch(d.video, c.watch, "Watch it explained") + "</p>" : "") + "</div></article>";
    return h + mini();
  }

  function numTile(x, i, hidden) {
    return '<div class="nt' + (hidden ? " hid" : "") + '" data-n="' + i + '"><div class="l">' + esc(x.label) + '</div><div class="v" data-v="' + esc(x.value) + '">' + esc(x.value) + '</div><div class="p"><span class="per">' + esc(x.period) + "</span>" + (x.source ? '<span class="srcl">Source: ' + esc(x.source) + "</span>" : "") + "</div></div>";
  }

  function vStep(n) {
    var d = n.d, c = n.c, st = n.st, ch = NODES[n.parent], keys = ch.groups["c" + n.k], sp = c.stepPics || {};
    var h = vhead(esc(c.company), n.j ? st.label : c.question, "", n.j ? "mid" : "");
    h += '<div class="stepbar"><div class="dots">' + n.steps.map(function (x, i) {
      return link(keys[i], '<span class="sr">' + esc(x.label) + "</span>", "d" + (i === n.j ? " on" : SEEN[keys[i]] ? " seen" : ""), ' title="' + esc(x.label) + '"');
    }).join("") + '</div><span class="stepn">Step ' + (n.j + 1) + " of " + n.steps.length + "</span></div>";
    GALLERY = c.evidence || [];
    if (st.t === "q") {
      h += '<div class="sgrid2' + (c.pic ? "" : " nopic") + '">' + (c.pic ? fig(d, c.pic, { eager: true, t: c.watch, video: d.video }) : "") +
        '<div class="card"><div class="label" style="margin-top:0">In this example</div><ol class="outline spread">' + n.steps.slice(1).map(function (x, i) {
        return "<li>" + link(keys[i + 1], ic(x.icon) + "<span>" + esc(x.label) + "</span>" + (SEEN[keys[i + 1]] ? '<span class="tick">' + ic("check") + "</span>" : "") + ic("right", "chev"), "") + "</li>";
      }).join("") + "</ol>" + (c.watch != null ? '<p class="wrow">' + watch(d.video, c.watch, "Watch this example") + "</p>" : "") + "</div></div>";
      h += soon(d) ? soonClip(d, "Watch this example here") : player(d, c.watch, "Watch this example here", c.pic, false);
    } else if (st.t === "found") {
      var f = sp.found || {};
      h += '<div class="sgrid2' + (f.pic ? "" : " nopic") + '">' + (f.pic ? fig(d, f.pic, { eager: true, t: f.t, video: d.video }) : "") +
        '<div class="card focus spread"><p class="plain">' + esc(c.found) + "</p>" + (f.t != null ? '<p class="wrow">' + watch(d.video, f.t) + "</p>" : "") + "</div></div>";
    } else if (st.t === "nums") {
      var nm = sp.nums || {}, many = c.numbers.length > 1;
      if (c.anim === "mcap" && c.sides) {
        var order = [];
        for (var r = 0; r < c.sides[0].n.length; r++) c.sides.forEach(function (sd) { order.push(sd.n[r]); });
        h += '<div class="mcap reveal" data-order="' + order.join(",") + '">' + c.sides.map(function (sd, si) {
          return '<div class="mc">' + fig(d, sd.pic, { eager: true, cap: sd.name + " · illustration from the lesson", sizes: "(min-width: 1000px) 480px, 50vw" }) + sd.n.map(function (i, r) {
            return (r ? '<div class="mop">' + (r === 1 ? "×" : "=") + "</div>" : "") + numTile(c.numbers[i], i, true);
          }).join("") + "</div>";
        }).join("") + "</div>" +
        '<div class="mcend" hidden>' + img(P(d, "fa33"), { alt: "A brass balance scale, level" }) + "<p><b>" + esc(c.numbers[2].value) + "</b> vs <b>" + esc(c.numbers[5].value) + "</b><br>" + esc(c.numbers[2].period) + ": about the same size.</p></div>";
      } else {
        h += (nm.pic ? '<div class="numpic">' + fig(d, nm.pic, { eager: true, cap: false }) + "</div>" : "") +
          '<div class="numtiles reveal">' + c.numbers.map(function (x, i) { return numTile(x, i, many); }).join("") + "</div>";
      }
      if (many) h += '<div class="btns revbtns"><button class="btn primary" type="button" id="nextNum">Show the next number ' + ic("right") + '</button><button class="btn ghost" type="button" id="allNum">Show all</button></div>';
      if (nm.t != null) h += '<p class="wrow">' + watch(d.video, nm.t, "Watch the numbers in the lesson") + "</p>";
    } else if (st.t === "doc") {
      var e = c.evidence[st.i], dt = sp.doc && sp.doc[st.i];
      h += '<figure class="docfig card spread"><div class="docbadge">Filing page · real document</div><button class="shot1" data-g="' + st.i + '" aria-label="Zoom into this page"><img src="' + esc(e.img) + '" width="' + e.w + '" height="' + e.h + '" alt="' + esc(e.caption) + '"><span class="zh">' + ic("zoom") + "Tap to zoom</span></button>" +
        "<figcaption><b>" + esc(e.caption) + "</b><small>" + esc(e.source) + "</small>" + (e.link ? ext(e.link, "Open the filing") : "") + "</figcaption></figure>" +
        (dt != null ? '<p class="wrow">' + watch(d.video, dt, "Watch this filing in the lesson") + "</p>" : "");
    } else if (st.t === "infer") {
      var fi = sp.infer || {};
      h += '<div class="sgrid2' + (fi.pic ? "" : " nopic") + '">' + (fi.pic ? fig(d, fi.pic, { eager: true, t: fi.t, video: d.video }) : "") +
        '<div class="infer big spread"><b>What we inferred</b><p>' + esc(c.inference) + "</p>" + (fi.t != null ? '<p class="wrow">' + watch(d.video, fi.t) + "</p>" : "") + "</div></div>" + nextRow(n, ch);
    }
    return h + mini();
  }

  function vNotes(n) {
    var ch = NODES[n.parent], s = n.s;
    var h = vhead("Lesson " + n.d.number + " · " + esc(ch.crumb), "Things to note", "", "mid");
    h += '<div class="sgrid2 notesg' + (s.notesPic ? "" : " nopic") + '">' + (s.notesPic ? fig(n.d, s.notesPic, { eager: true }) : "") +
      '<ul class="notes spread">' + s.notes.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    return h + nextRow(n, ch) + mini();
  }

  function sidePic(d, kind, t) {
    var id = d.extraPics && d.extraPics[kind];
    return id ? '<div class="xpic">' + fig(d, id, { eager: true, t: t, video: d.video }) + "</div>" : "";
  }

  function vRecap(n) {
    var d = n.d, first = NODES[n.flowNext], rc = recapOf(d), xw = d.extraWatch || {};
    var rp = d.recapOfL2 || d.recapOfPrev;
    return vhead("Lesson " + d.number + " · Before you start", n.title, "", "mid") + (rp ? sidePic(d, "recap", xw.recap) : "") +
      '<div class="spread"><div class="challenge"><div class="k">The challenge from Lesson ' + recapFrom(d) + '</div><p class="qq">' + esc(rc.challenge) + "</p></div>" +
      '<div class="infer big"><b>The answer</b><p>' + esc(rc.answer) + "</p>" + (rp && xw.recap != null ? '<p class="wrow">' + watch(d.video, xw.recap, "Watch the answer") + "</p>" : "") + "</div></div>" +
      (first ? '<div class="btns endrow">' + link(first.key, "Start Lesson " + d.number + " " + ic("right"), "btn primary") + "</div>" : "") + mini();
  }

  function vTakeaways(n) {
    var d = n.d, w = d.extraWatch || {};
    return vhead("Lesson " + d.number + " · After the lesson", n.title, "", "mid") + sidePic(d, "takeaways", w.takeaways) +
      '<ol class="take spread">' + d.takeaways.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" + closer(d) + mini();
  }

  /* the lesson's last line (Hinglish as said, English under it) */
  function closer(d) {
    if (!d.closer) return "";
    return '<div class="rule closer"><div class="k">The lesson\'s last line</div><div class="hi" lang="hi-Latn">“' + esc(d.closer.hi) + '”</div><div class="en">' + esc(d.closer.en) + "</div></div>";
  }
  /* one prompt, English and Hinglish, each with its own copy button */
  function promptCard(name, en, hi) {
    return '<div class="pcard">' + (name ? '<div class="pcn">' + esc(name) + "</div>" : "") +
      (hi ? '<div class="seg pls" role="group"><button type="button" class="on" data-pl="en" aria-pressed="true">English</button><button type="button" data-pl="hi" aria-pressed="false">Hindi (Hinglish)</button></div>' : "") +
      '<div class="prompt" data-pv="en"><span class="ptx">' + esc(en) + '</span><button class="copy" type="button">Copy prompt</button></div>' +
      (hi ? '<div class="prompt" data-pv="hi" lang="hi-Latn" hidden><span class="ptx">' + esc(hi) + '</span><button class="copy" type="button">Copy prompt</button></div>' : "") + "</div>";
  }

  function vWorkbench(n) {
    var d = n.d, w = d.aiWorkbench, xw = d.extraWatch || {};
    var pr = w.tasks ? '<div class="pcards">' + w.tasks.map(function (t) { return promptCard(t.name, t.en, t.hi); }).join("") + "</div>" :
      w.promptHi || w.promptLevel2 ?'<div class="pcards">' + promptCard(w.promptLevel2 ? "Step 1: list the claims" : "", w.prompt, w.promptHi) +
      (w.promptLevel2 ? promptCard("Step 2 (AI level 2), in the same chat: find the filings", w.promptLevel2, w.promptLevel2Hi) : "") + "</div>" :
      '<div class="prompt" id="prompt">' + esc(w.prompt) + '<button class="copy" id="copy">Copy prompt</button></div>';
    return vhead("Lesson " + d.number + " · Try it yourself", w.title, '<p class="muted">' + (w.tasks ? "Use an AI tool that can search the web; one task per new chat." : w.promptLevel2 ? "Step 2 needs an AI tool that can browse the web." : "Use any AI tool that can read PDFs.") + "</p>", "mid") + sidePic(d, "workbench", xw.workbench) +
      '<div class="spread"><ol class="steps card">' + w.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" + pr +
      (w.ourResult ? '<div class="result"><b>What happened when we ran it</b><br>' + esc(w.ourResult) + "</div>" : "") +
      (d.prompts && NODES[d.id + "-prompts"] ? '<div class="btns">' + link(d.id + "-prompts", "Every prompt from the lesson " + ic("right"), "btn ghost") + "</div>" : "") +
      '<p class="muted small">More tested prompts: Prompt Book ' + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p></div>" + mini();
  }

  function vHomework(n) {
    return vhead("Lesson " + n.d.number + " · After the lesson", "Homework", '<p class="muted">Research these in the filings, with AI if you like. Always open the page it names.</p>', "mid") + sidePic(n.d, "homework", (n.d.extraWatch || {}).homework) +
      '<ol class="take spread">' + n.d.homework.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol>" + mini();
  }

  function vPrompts(n) {
    var d = n.d;
    return vhead("Lesson " + d.number + " · Try it yourself", n.title, '<p class="muted">Copy one into any AI tool. Then open every page it names: the filing wins.</p>', "mid") + sidePic(d, "prompts", (d.extraWatch || {}).prompts) +
      '<div class="spread pcards">' + d.prompts.map(function (p) { return promptCard(p.name, p.en, p.hi); }).join("") + "</div>" +
      '<p class="muted small">More tested prompts: Prompt Book ' + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p>" + mini();
  }

  function vExercises(n) {
    var d = n.d;
    return vhead("Lesson " + d.number + " · After the lesson", n.title, '<p class="muted">' + esc(d.exercisesNote || "Try them on companies you follow, with the ladder and the three questions. Always open the page.") + "</p>", "mid") + sidePic(d, "exercises", (d.extraWatch || {}).exercises) +
      '<ol class="xlist spread">' + d.extraExercises.map(function (x) { return "<li><b>" + esc(x.title) + "</b><span>" + esc(x.task) + "</span></li>"; }).join("") + "</ol>" + mini();
  }

  function vChallenge(n) {
    var d = n.d, ans = null, xw = d.extraWatch || {};
    MODULE.lessons.forEach(function (L) { var num = L.number || (DATA[L.id] && DATA[L.id].number); if (num === d.challenge.answerLesson) ans = L; });
    return vhead("Lesson " + d.number + " · After the lesson", "Your challenge", "", "mid") + sidePic(d, "challenge", xw.challenge) +
      '<div class="challenge spread"><div><div class="k">Think it through</div><p class="qq">' + esc(d.challenge.question) + "</p>" +
      '<p style="margin:0"><span>Write your answer in the comments under the lesson on YouTube.</span> ' + (soon(d) ? '<span class="pill soon">Video coming soon</span>' : ext(d.video, "Open the lesson")) + "</p>" +
      '<p style="margin:.5em 0 0"><span>The answer comes in Lesson ' + d.challenge.answerLesson + ".</span>" + (ans && ans.ready ? " " + link(ans.id, "Go to Lesson " + d.challenge.answerLesson) : "") + "</p></div></div>" + mini();
  }

  function vQuiz(n) {
    return vhead("Lesson " + n.d.number + " · Quick quiz", "Question 1 of " + n.d.quiz.length, "", "mid") +
      '<div class="qdots" id="qdots"></div><div id="qbox"></div>' + mini();
  }

  function vSources(n) {
    var d = n.d;
    return vhead("Lesson " + d.number + " · Reference", n.title, "", "mid") +
      '<div class="seg" role="tablist"><button class="on" data-p="pc">Video chapters</button><button data-p="ps">Filings and sources</button></div>' +
      '<div id="pc" class="panel">' + (soon(d) ? '<p class="muted small"><span class="pill soon">Video coming soon</span> <span>The chapter times come with the video.</span></p>' : "") + '<ul class="chapters">' + (d.chapters || []).map(function (c) {
        if (c.t == null) return '<li><span class="nolink">' + (c.pic ? thumbIn(d, c.pic) : "") + "<span>" + esc(c.label) + "</span></span></li>";
        return "<li>" + ext(at(d.video, c.t), (c.pic ? thumbIn(d, c.pic) : "") + "<code>" + mmss(c.t) + "</code> <span>" + esc(c.label) + "</span>", "", ' data-t="' + c.t + '"') + "</li>";
      }).join("") + "</ul></div>" +
      '<div id="ps" class="panel" hidden><ul class="src">' + d.sources.map(function (s) {
        return "<li>" + (s.link ? ext(s.link, esc(s.doc)) : esc(s.doc)) + (s.period ? " · " + esc(s.period) : "") + (s.pages ? "<small>" + esc(s.pages) + "</small>" : "") + "</li>";
      }).join("") + "</ul></div>" + mini();
  }

  function vGlossary() {
    var items = [], seen = {};
    ORDER.forEach(function (k) {
      var n = NODES[k]; if (n.kind !== "concept") return;
      var c = n.s.concepts[n.ci], key = c.term.toLowerCase();
      if (seen[key]) { seen[key].more.push(n); return; }
      var it = { c: c, n: n, more: [] }; seen[key] = it; items.push(it);
    });
    items.sort(function (a, b) { return a.c.term.localeCompare(b.c.term); });
    var h = vhead("Module " + MODULE.number + " · Glossary", "Every term, in one place",
      '<p class="lead">' + items.length + ' terms from the lessons. Tap one to open the screen that explains it.</p><input class="search" id="q" type="search" placeholder="Search a term, e.g. P/E, dilution, market cap" autocomplete="off">');
    h += '<div class="glist spread" id="gl">' + items.map(function (it) {
      var c = it.c;
      return link(it.n.key, (c.pic ? thumbIn(it.n.d, c.pic, "gp") : '<span class="tp gp none"></span>') + "<span><b>" + esc(c.term) + "</b>" + (c.full && c.full !== c.term ? '<span class="sub">' + esc(c.full) + "</span>" : "") + "</span>" +
        [it.n].concat(it.more).map(function (x) { return '<span class="tag">L' + x.d.number + "</span>"; }).join("") + ic("right", "chev"),
        "grow", ' data-k="' + esc((c.term + " " + (c.full || "") + " " + c.plain).toLowerCase()) + '"');
    }).join("") + '</div><p id="none" class="muted" style="display:none">No term matches. Try another word.</p>';
    return h + footer();
  }

  function view(n) {
    var f = { home: vHome, hub: vHub, chapter: vChapter, concept: vConcept, step: vStep, notes: vNotes, recap: vRecap, takeaways: vTakeaways,
      workbench: vWorkbench, homework: vHomework, challenge: vChallenge, quiz: vQuiz, sources: vSources, glossary: vGlossary, prompts: vPrompts, exercises: vExercises }[n.kind];
    return '<div class="view v-' + n.kind + '"><div class="wrap">' + f(n) + "</div></div>";
  }

  /* ---------- frame: trail on top, Prev / Next at the bottom ---------- */
  function frame(n) {
    var c = chain(n);
    document.title = (n.key ? n.label + " · " : "") + "Module " + MODULE.number + " Revision · Fundamental Analysis with AI";
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      a.classList.toggle("on", a.getAttribute("data-nav") === (n.kind === "glossary" ? "glossary" : n.kind === "home" ? "home" : ""));
    });
    var partsEl = document.getElementById("parts");
    if (n.kind === "home") { crumbs.hidden = true; }
    else {
      crumbs.hidden = false;
      var p = NODES[n.parent], pl = lvl(p);
      backBtn.setAttribute("href", "#" + p.key);
      backBtn.setAttribute("aria-label", "Back to " + (p.kind === "home" ? "all lessons" : pl.short));
      var bs = p.kind === "home" ? "All lessons" : p.kind === "chapter" ? ctag(p).replace(/\/.*$/, "") : p.kind === "hub" ? "Lesson " + p.d.number : pl.short;
      backBtn.innerHTML = ic("left") + '<span><small>Back to</small><b class="lg">' + esc(p.kind === "home" ? "All lessons" : pl.short) + '</b><b class="sm">' + esc(bs) + "</b></span>";
      var cc = c.slice(1);
      trail.innerHTML = cc.map(function (x, i) {
        var L = lvl(x), last = i === cc.length - 1;
        var sm = x.kind === "hub" ? "L" + x.d.number : x.kind === "chapter" ? "Part " + L.num : L.short;
        var inner = '<span class="li">' + lvlIcon(L) + '</span><span class="lt">' + (last ? esc(L.short) : '<span class="lg">' + esc(L.short) + '</span><span class="sm">' + esc(sm) + "</span>") + "</span>";
        return '<li class="lv-' + x.kind + (last ? " cur" : "") + '">' + (last ? '<span aria-current="page">' + inner + "</span>" : '<a href="#' + x.key + '" title="' + esc(L.tag + ": " + L.name) + '">' + inner + "</a>") + "</li>";
      }).join("");
      var h = hubOf(n), chs = chaptersOf(h), curCh = n.kind === "chapter" ? n : n.chapter;
      if (h && chs.length && n.kind !== "hub") {
        var after = !curCh && n.kind !== "recap";
        partsEl.innerHTML = '<span class="pl">' + (curCh ? "Part " + (chs.indexOf(curCh) + 1) + "/" + chs.length : after ? "After" : "Before") + "</span>" + chs.map(function (x, i) {
          var on = x === curCh, done = !on && SEEN[x.key];
          return '<a href="#' + x.key + '" class="pd' + (on ? " on" : "") + (done ? " done" : "") + '" title="' + esc("Part " + (i + 1) + ": " + x.title) + '" aria-label="' + esc("Part " + (i + 1) + " of " + chs.length + ": " + x.title + (on ? " (you are here)" : "")) + '"><i></i></a>';
        }).join("");
        partsEl.hidden = false;
      } else { partsEl.innerHTML = ""; partsEl.hidden = true; }
    }
    var pn = prevNext(n);
    if (pn[0] == null && pn[1] == null) { bbar.hidden = true; document.body.classList.remove("hasbb"); return; }
    bbar.hidden = false; document.body.classList.add("hasbb");
    function dirWord(t, cls) {
      if (!t) return cls === "prev" ? "Previous" : "Next";
      if (t.key === n.parent || (n.depth > t.depth && chain(n).indexOf(t) >= 0)) return "Back to";
      if (cls === "next" && t.kind === "hub") return "Next lesson";
      if (cls === "next" && t.kind === "chapter" && n.kind !== "hub") return "Next part";
      return cls === "prev" ? "Previous" : "Next";
    }
    function b(key, cls) {
      if (key == null) return '<span class="bb ' + cls + ' off"></span>';
      var t = NODES[key], L = lvl(t), nm = navLabel(key, n);
      if (t.kind === "chapter" || t.kind === "hub") nm = L.name;
      return '<a class="bb ' + cls + '" href="#' + key + '" data-dir="' + cls + '">' + (cls === "prev" ? ic("left") : "") + '<span class="bt"><span class="k"><span class="kl">' + esc(dirWord(t, cls)) + ' · </span><span class="lvl">' + lvlIcon(L) + '<span class="kl">' + esc(L.tag) + '</span><span class="ks">' + esc((dirWord(t, cls) === "Back to" && t.kind !== "home" ? "↑ " : "") + ctag(t)) + '</span></span></span><span class="t">' + esc(nm) + "</span></span>" + (cls === "next" ? ic("right") : "") + "</a>";
    }
    bbar.innerHTML = '<div class="wrap">' + b(pn[0], "prev") + b(pn[1], "next") + "</div>";
  }

  /* ---------- motion ---------- */
  function spread(dir) {
    if (reduced || dir === "out") return;
    var head = app.querySelector(".vhead, .mhero"); if (!head) return;
    var hr = head.getBoundingClientRect(), ox = hr.left + hr.width / 2, oy = hr.top + Math.min(hr.height, 140), i = 0;
    Array.prototype.forEach.call(app.querySelectorAll(".spread"), function (box) {
      var kids = box.children.length ? box.children : [box];
      Array.prototype.forEach.call(kids, function (el) {
        var r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 1.2) return;
        var dx = Math.max(-160, Math.min(160, (ox - (r.left + r.width / 2)) * 0.4)), dy = Math.max(-180, Math.min(180, (oy - (r.top + r.height / 2)) * 0.4));
        el.style.setProperty("--dx", dx.toFixed(0) + "px"); el.style.setProperty("--dy", dy.toFixed(0) + "px"); el.style.setProperty("--i", Math.min(i++, 10));
      });
      box.classList.add("go");
    });
  }

  /* count a number up to its final text; the final text is always exactly the JSON value */
  var INR = /^([^\d]*?)(\d{1,3}(?:,\d{2,3})*(?:\.\d+)?|\d+(?:\.\d+)?)([^\d]*)$/;
  function fmtIN(v, dec, grouped) {
    var s = v.toFixed(dec), p = s.split("."), x = p[0];
    if (grouped && x.length > 3) { var last = x.slice(-3), rest = x.slice(0, -3); rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ","); x = rest + "," + last; }
    return x + (p[1] ? "." + p[1] : "");
  }
  function countText(el, text, ms) {
    var m = INR.exec(text);
    if (reduced || !m) { el.textContent = text; return; }
    var raw = m[2], num = parseFloat(raw.replace(/,/g, "")), dec = (raw.split(".")[1] || "").length, grouped = raw.indexOf(",") >= 0, t0 = null;
    ms = ms || 800;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = k < 1 ? m[1] + fmtIN(num * e, dec, grouped) + m[3] : text;
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function showTile(t) {
    if (!t || !t.classList.contains("hid")) return;
    t.classList.remove("hid"); t.classList.add("in");
    var v = t.querySelector(".v"); countText(v, v.getAttribute("data-v"));
  }

  function observe(el, fn) {
    if (!("IntersectionObserver" in window) || reduced) { fn(); return; }
    if (!IO) IO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && e.target._go) { var f = e.target._go; e.target._go = null; IO.unobserve(e.target); f(); } });
    }, { threshold: 0.25 });
    el._go = fn; IO.observe(el);
  }

  function playAnim(sec) {
    sec.classList.remove("play"); void sec.offsetWidth; sec.classList.add("play");
    Array.prototype.forEach.call(sec.querySelectorAll(".cntx"), function (c, i) {
      var v = c.getAttribute("data-v"); if (reduced) { c.textContent = v; return; }
      setTimeout(function () { countText(c, v, 900); }, 300 + i * 400);
    });
    Array.prototype.forEach.call(sec.querySelectorAll(".cnt"), function (c, i) {
      var to = c.getAttribute("data-to"), suf = c.getAttribute("data-suf") || "";
      if (reduced) { c.textContent = to + suf; return; }
      c.textContent = "0" + suf;
      setTimeout(function () { countText(c, to + suf, 700); }, 250 + i * 160);
    });
  }

  function wireAnims() {
    Array.prototype.forEach.call(app.querySelectorAll(".anim"), function (sec) {
      observe(sec, function () { playAnim(sec); });
      var rb = sec.querySelector(".replay"); if (rb) rb.addEventListener("click", function () { playAnim(sec); });
      var type = sec.getAttribute("data-anim");
      if (type === "slices") wireSlices(sec);
      if (type === "roads") wireToggle(sec, "road", ".rmore", "rm", false);
      if (type === "swing") wireToggle(sec, "sw", ".swt", "v", "st-", ".swg");
      if (type === "zoom") wireToggle(sec, "zm", ".zt", "v", "z-", ".zw");
      if (type === "messages") wireToggle(sec, "ms", ".mv", "v", "m-", ".msgs");
      if (type === "card") wireToggle(sec, "cd", ".cdp", "v", "st-", ".cdw");
      if (type === "saidvs") wireToggle(sec, "so", ".nopanel", "v", "st-", ".svs");
      if (type === "three") wireToggle(sec, "tq", ".tq [data-v]", "v", "st-", ".tqs");
      if (type === "road") wireToggle(sec, "rd", ".rstory", "v", "st-", ".rdw");
      if (type === "ladder") wireLadder(sec);
      if (type === "stairs" || type === "bars") wireToggle(sec, "sx", ".sxp", "v", false);
      if (type === "solved") {
        Array.prototype.forEach.call(sec.querySelectorAll("[data-co]"), function (b) {
          b.addEventListener("click", function () {
            Array.prototype.forEach.call(sec.querySelectorAll("[data-co]"), function (x) { x.classList.toggle("on", x === b); });
            Array.prototype.forEach.call(sec.querySelectorAll(".sv"), function (p) { p.hidden = p.getAttribute("data-sv") !== b.getAttribute("data-co"); });
            playAnim(sec);
          });
        });
      }
      Array.prototype.forEach.call(sec.querySelectorAll("video"), function (v) {
        if (!("IntersectionObserver" in window)) return;
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
        }, { threshold: 0.5 }).observe(v);
      });
    });
  }

  /* a tap group: buttons [data-<attr>] switch which panel shows, optionally a state class on a stage, and replay the motion */
  function wireToggle(sec, attr, panelSel, panelAttr, prefix, stageSel) {
    var btns = sec.querySelectorAll("[data-" + attr + "]"), stage = stageSel ? sec.querySelector(stageSel) : null;
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-" + attr);
        Array.prototype.forEach.call(btns, function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        Array.prototype.forEach.call(sec.querySelectorAll(panelSel), function (p) { p.hidden = p.getAttribute("data-" + panelAttr) !== v; });
        if (stage) { stage.className = stage.className.split(" ").filter(function (c) { return c.indexOf(prefix) !== 0; }).concat(prefix + v).join(" "); }
        if (!reduced) { sec.classList.remove("play"); void sec.offsetWidth; sec.classList.add("play"); }
      });
    });
  }

  /* the evidence ladder: tap a claim, it lands on its level and says why */
  function wireLadder(sec) {
    var why = sec.querySelector(".lwhy"), all = sec.querySelector("[data-lall]"), lq = sec.querySelector(".lq"), box = sec.querySelector(".lclaims"), W = [];
    try { W = JSON.parse(sec.querySelector(".ld-data").textContent); } catch (e) {}
    function left() { return sec.querySelectorAll(".lc:not(.done)").length; }
    function finish() { lq.hidden = true; box.hidden = true; all.textContent = "Start again"; all.setAttribute("data-lall", "reset"); }
    function place(b, say) {
      if (b.classList.contains("done")) return;
      var lv = b.getAttribute("data-lv"), row = sec.querySelector('.lvr[data-lv="' + lv + '"]'), chip = document.createElement("span");
      chip.className = "lchip"; chip.textContent = b.textContent; row.querySelector(".lvs").appendChild(chip);
      b.classList.add("done"); b.hidden = true;
      row.classList.remove("hit"); void row.offsetWidth; row.classList.add("hit");
      if (say) { why.hidden = false; why.innerHTML = "<b>Level " + lv + ".</b> " + esc(W[+b.getAttribute("data-c")] || ""); }
      if (!left()) finish();
    }
    Array.prototype.forEach.call(sec.querySelectorAll(".lc"), function (b) { b.addEventListener("click", function () { place(b, true); }); });
    all.addEventListener("click", function () {
      if (all.getAttribute("data-lall") === "reset") {
        Array.prototype.forEach.call(sec.querySelectorAll(".lchip"), function (c) { c.parentNode.removeChild(c); });
        Array.prototype.forEach.call(sec.querySelectorAll(".lc"), function (b) { b.classList.remove("done"); b.hidden = false; });
        lq.hidden = false; box.hidden = false; why.hidden = true; all.textContent = "Place them all"; all.setAttribute("data-lall", "");
        return;
      }
      Array.prototype.forEach.call(sec.querySelectorAll(".lc"), function (b) { place(b, false); });
      why.hidden = false; why.textContent = "Filings at the top; forwards, videos with no filing page and AI answers with no document at the bottom.";
    });
  }

  function wireSlices(sec) {
    var g = sec.querySelector("#sg"), big = sec.querySelector("#slBig"), txt = sec.querySelector("#slTxt"), L = {};
    try { L = JSON.parse(sec.querySelector(".sl-data").textContent); } catch (e) {}
    var BIG = { start: "1 of 100", dilution: "1 of 125", buyback: "Fewer parts", split: "2 of 200" };
    Array.prototype.forEach.call(sec.querySelectorAll("[data-st]"), function (b) {
      b.addEventListener("click", function () {
        var st = b.getAttribute("data-st");
        Array.prototype.forEach.call(sec.querySelectorAll("[data-st]"), function (x) { x.classList.toggle("on", x === b); });
        g.className = "sgrid g125 st-" + st;
        big.textContent = BIG[st]; txt.textContent = L[st] || "";
        if (!reduced) { big.classList.remove("pop"); void big.offsetWidth; big.classList.add("pop"); }
      });
    });
  }

  function wireReveal() {
    var box = app.querySelector(".reveal"); if (!box) return;
    var nb = document.getElementById("nextNum"), ab = document.getElementById("allNum"), end = app.querySelector(".mcend");
    var order = box.getAttribute("data-order") ? box.getAttribute("data-order").split(",") : null, k = 0;
    var tiles = Array.prototype.slice.call(box.querySelectorAll(".nt"));
    if (order) tiles = order.map(function (i) { return box.querySelector('.nt[data-n="' + i + '"]'); });
    function done() { if (nb) nb.parentNode.hidden = true; if (end) { end.hidden = false; if (!reduced) end.classList.add("in"); } }
    function next() { showTile(tiles[k++]); if (k >= tiles.length) done(); else if (nb) nb.innerHTML = "Show the next number (" + (k + 1) + " of " + tiles.length + ") " + ic("right"); }
    if (!nb) return;
    if (reduced) { tiles.forEach(function (t) { t.classList.remove("hid"); }); done(); return; }
    nb.addEventListener("click", next);
    ab.addEventListener("click", function () { while (k < tiles.length) next(); });
    next();
  }

  function wireScrub(d) {
    var r = document.getElementById("scRange"); if (!r) return;
    var stage = document.getElementById("scStage"), time = document.getElementById("scTime"), strip = document.getElementById("scStrip"), cur = -1;
    function idxAt(t) { var i = 0; d.chapters.forEach(function (c, j) { if (c.t <= t) i = j; }); return i; }
    function show(i, fromStrip) {
      var c = d.chapters[i], s = sectionAt(d, c.t), key = d.id + "-" + s.id;
      if (i !== cur) {
        cur = i;
        stage.innerHTML = '<div class="scp">' + thumbIn(d, c.pic, "big") + '</div><div class="sci"><span class="scn">Chapter ' + (i + 1) + " of " + d.chapters.length + " · from " + mmss(c.t) + "</span><b>" + esc(c.label) + "</b>" +
          '<div class="btns">' + watch(d.video, c.t, "Watch from here") + (NODES[key] ? link(key, "Revise: " + esc(trunc(NODES[key].title, 30)) + " " + ic("right"), "btn ghost light") : "") + "</div></div>";
        if (!reduced) { stage.classList.remove("sw"); void stage.offsetWidth; stage.classList.add("sw"); }
        Array.prototype.forEach.call(strip.querySelectorAll(".sth"), function (b, j) { b.classList.toggle("on", j === i); });
        Array.prototype.forEach.call(app.querySelectorAll(".stk"), function (b, j) { b.classList.toggle("on", j === i); });
        if (!fromStrip) { var on = strip.querySelector(".sth.on"); if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2, behavior: reduced ? "auto" : "smooth" }); }
      }
    }
    function upd(fromStrip) { var t = +r.value; time.textContent = mmss(t) + " / " + mmss(d.duration); r.style.setProperty("--p", (t * 100 / d.duration).toFixed(2) + "%"); show(idxAt(t), fromStrip); }
    r.addEventListener("input", function () { upd(false); });
    function jump(i, fromStrip) { r.value = d.chapters[i].t; upd(fromStrip); }
    Array.prototype.forEach.call(app.querySelectorAll(".sth"), function (b) { b.addEventListener("click", function () { jump(+b.getAttribute("data-i"), true); }); });
    Array.prototype.forEach.call(app.querySelectorAll(".stk"), function (b) { b.addEventListener("click", function () { jump(+b.getAttribute("data-i")); }); });
    var start = d.hero && d.hero.t != null ? d.chapters[idxAt(d.hero.t)].t : 0; r.value = start; upd(true);
  }

  function wireCheck() {
    Array.prototype.forEach.call(app.querySelectorAll(".ck"), function (card) {
      var d = NODES[curKey].d, q = d.quiz[+card.getAttribute("data-q")];
      Array.prototype.forEach.call(card.querySelectorAll(".opt"), function (b) {
        b.addEventListener("click", function () {
          var j = +b.getAttribute("data-o");
          Array.prototype.forEach.call(card.querySelectorAll(".opt"), function (o) {
            var k = +o.getAttribute("data-o"); o.disabled = true;
            if (k === q.answer) o.classList.add("right"); else if (k === j) o.classList.add("wrong");
          });
          card.querySelector(".why").hidden = false;
        });
      });
    });
  }

  function wire(n, dir) {
    spread(dir);
    Array.prototype.forEach.call(app.querySelectorAll(".shot1"), function (b) { b.addEventListener("click", function () { openLb(+b.getAttribute("data-g")); }); });
    var on = app.querySelector(".chipsrow .on");
    if (on) { var row = on.parentNode; row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2; }
    wireAnims(); wireReveal(); wireCheck();
    if (n.kind === "hub") wireScrub(n.d);
    if (n.kind === "workbench" && document.getElementById("copy")) wireCopy(n.d.aiWorkbench.prompt);
    wirePrompts();
    if (n.kind === "quiz") wireQuiz(n);
    if (n.kind === "sources") {
      Array.prototype.forEach.call(app.querySelectorAll(".seg button"), function (b) {
        b.addEventListener("click", function () {
          Array.prototype.forEach.call(app.querySelectorAll(".seg button"), function (x) { x.classList.toggle("on", x === b); });
          Array.prototype.forEach.call(app.querySelectorAll(".panel"), function (p) { p.hidden = p.id !== b.getAttribute("data-p"); });
        });
      });
    }
    if (n.kind === "glossary") {
      var q = document.getElementById("q");
      q.addEventListener("input", function () {
        var v = q.value.trim().toLowerCase(), shown = 0;
        Array.prototype.forEach.call(app.querySelectorAll("#gl .grow"), function (el) {
          var hit = !v || el.getAttribute("data-k").indexOf(v) >= 0; el.style.display = hit ? "" : "none"; if (hit) shown++;
        });
        document.getElementById("none").style.display = shown ? "none" : "";
      });
    }
  }

  function wireCopy(text) {
    var copy = document.getElementById("copy");
    copy.addEventListener("click", function () {
      function ok() { copy.textContent = "Copied ✓"; setTimeout(function () { copy.textContent = "Copy prompt"; }, 1800); }
      function fallback() {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) { copy.textContent = "Select and copy"; }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
  }

  /* prompt cards: English / Hinglish switch, and a copy button on each version */
  function copyText(text, btn) {
    function ok() { btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = "Copy prompt"; }, 1800); }
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { btn.textContent = "Select and copy"; }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }
  function wirePrompts() {
    Array.prototype.forEach.call(app.querySelectorAll(".pcard"), function (card) {
      Array.prototype.forEach.call(card.querySelectorAll("[data-pl]"), function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-pl");
          Array.prototype.forEach.call(card.querySelectorAll("[data-pl]"), function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          Array.prototype.forEach.call(card.querySelectorAll("[data-pv]"), function (p) { p.hidden = p.getAttribute("data-pv") !== v; });
        });
      });
      Array.prototype.forEach.call(card.querySelectorAll(".copy"), function (b) {
        b.addEventListener("click", function () { copyText(b.parentNode.querySelector(".ptx").textContent, b); });
      });
    });
  }

  function wireQuiz(n) {
    var d = n.d, box = document.getElementById("qbox"), dots = document.getElementById("qdots"), h1 = app.querySelector(".vhead h1"), res = [];
    var vw = d.extraPics && d.extraPics.quiz ? P(d, d.extraPics.quiz) : null;
    function drawDots() {
      dots.innerHTML = d.quiz.map(function (q, i) { return '<span class="' + (res[i] === true ? "r" : res[i] === false ? "w" : i === res.length ? "on" : "") + '"></span>'; }).join("");
    }
    function draw() {
      drawDots();
      var i = res.length;
      if (i >= d.quiz.length) {
        var right = res.filter(Boolean).length, best = store("quiz." + d.id);
        if (!best || right > best.score) { store("quiz." + d.id, { score: right, of: d.quiz.length }); best = { score: right, of: d.quiz.length }; }
        h1.textContent = "Your score";
        box.innerHTML = '<div class="card qcard qin score-card">' + (vw ? '<span class="qvw">' + img(vw, { alt: "" }) + "</span>" : "") + '<div class="big">' + right + " / " + d.quiz.length + "</div><p>" +
          (right === d.quiz.length ? "Full marks. You have this lesson." : right >= d.quiz.length - 2 ? "Nearly there. Open the chapters behind the ones you missed." : "Worth another look at the chapters, then try again.") +
          '</p><p class="muted small">Your best: ' + best.score + " / " + best.of + " (kept on this device)</p>" +
          '<div class="btns" style="justify-content:center"><button class="btn ghost" id="retry">Try again</button>' + link(d.id, "Back to Lesson " + d.number, "btn primary") + "</div></div>";
        document.getElementById("retry").addEventListener("click", function () { res = []; draw(); });
        return;
      }
      var q = d.quiz[i], s = q.sec ? NODES[d.id + "-" + q.sec] : null;
      h1.textContent = "Question " + (i + 1) + " of " + d.quiz.length;
      box.innerHTML = '<div class="card qcard qin"><p class="qq">' + esc(q.q) + "</p>" +
        q.options.map(function (o, j) { return '<button class="opt" data-o="' + j + '">' + esc(o) + "</button>"; }).join("") +
        '<div class="why" hidden>' + esc(q.why) + (s ? ' <span class="whyl">' + link(s.key, "Revise " + esc(s.crumb) + " " + ic("right")) + "</span>" : "") + '</div><div class="btns qnext" hidden><button class="btn primary" id="qn">' + (i < d.quiz.length - 1 ? "Next question" : "See your score") + " " + ic("right") + "</button></div></div>";
      Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (b) {
        b.addEventListener("click", function () {
          var j = +b.getAttribute("data-o");
          Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (o) {
            var k = +o.getAttribute("data-o"); o.disabled = true;
            if (k === q.answer) o.classList.add("right"); else if (k === j) o.classList.add("wrong");
          });
          res.push(j === q.answer); drawDots();
          box.querySelector(".why").hidden = false; box.querySelector(".qnext").hidden = false;
          document.getElementById("qn").addEventListener("click", draw);
        });
      });
    }
    draw();
  }

  /* ---------- navigation with transitions ---------- */
  function keyFromHash() {
    var h = location.hash.replace(/^#\/?/, "");
    try { h = decodeURIComponent(h); } catch (e) {}
    if (NODES[h]) return h;
    var m = /^(l\d+)-quiz-\d+$/.exec(h); if (m && NODES[m[1] + "-quiz"]) return m[1] + "-quiz";
    return "";
  }
  function matchKey(html, key) {
    var p = key;
    while (p) { if (html.indexOf('data-key="' + p + '"') >= 0) return p; var i = p.lastIndexOf("-"); p = i > 0 ? p.slice(0, i) : ""; }
    return null;
  }
  function go() {
    var key = keyFromHash(), n = NODES[key], old = curKey == null ? null : NODES[curKey];
    if (old && old.key === key) return;
    var dir = pendingDir || (!old ? "none" : n.depth > old.depth ? "in" : n.depth < old.depth ? "out" : n.ord > old.ord ? "next" : "prev");
    pendingDir = null;
    var html = view(n), toEl = null;
    closeLb();
    function apply() {
      if (IO) { IO.disconnect(); IO = null; }
      app.innerHTML = html; frame(n); window.scrollTo(0, 0);
      curKey = key; markSeen(key);
      if (n.d && n.kind !== "hub") store("last." + n.d.id, key);
      wire(n, dir);
      hubBar(n);
    }
    if (!old || reduced || !document.startViewTransition) {
      apply();
      if (old && !reduced) { var v = app.firstElementChild; v.classList.add("enter-" + dir); }
      return;
    }
    var fromEl = null, toSel = null;
    if (dir === "in") { fromEl = app.querySelector('[data-key="' + key + '"]'); toSel = ".vhead"; }
    else if (dir === "out") { var t = matchKey(html, old.key); if (t) { fromEl = app.querySelector(".vhead"); toSel = '[data-key="' + t + '"]'; } }
    if (fromEl) { fromEl.style.viewTransitionName = "focus"; fromEl.classList.add("nofx"); }
    document.documentElement.setAttribute("data-dir", dir);
    var vt = document.startViewTransition(function () {
      apply();
      if (fromEl && toSel) { toEl = app.querySelector(toSel); if (toEl) { toEl.style.viewTransitionName = "focus"; toEl.classList.add("nofx"); } }
    });
    if (vt.ready) vt.ready.catch(function () {});
    if (vt.updateCallbackDone) vt.updateCallbackDone.catch(function () {});
    vt.finished.then(done, done);
    function done() { document.documentElement.removeAttribute("data-dir"); if (toEl) toEl.style.viewTransitionName = ""; }
  }
  /* W4: on a phone, the lesson hub keeps the Previous/Next bar out of the way until its hero buttons have scrolled past */
  var hubIO = null;
  function hubBar(n) {
    if (hubIO) { hubIO.disconnect(); hubIO = null; }
    document.body.classList.remove("bbwait");
    var b = n.kind === "hub" && app.querySelector(".lhero .btns");
    if (!b || !window.IntersectionObserver || !matchMedia("(max-width: 999px)").matches) return;
    document.body.classList.add("bbwait");
    var top = document.querySelector(".top"), hh = top ? Math.round(top.getBoundingClientRect().bottom) : 0;   // buttons hidden under the sticky header count as passed
    hubIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { document.body.classList.toggle("bbwait", e.isIntersecting || e.boundingClientRect.top > hh); });
    }, { rootMargin: "-" + hh + "px 0px 0px 0px" });
    hubIO.observe(b);
  }
  function goKey(key, dir) {
    if (key == null) return;
    pendingDir = dir;
    if (("#" + key) === location.hash || (!key && !location.hash)) { pendingDir = null; return; }
    location.hash = key ? "#" + key : "#";
  }

  window.addEventListener("hashchange", go);
  bbar.addEventListener("click", function (e) { var a = e.target.closest("a.bb"); if (a) pendingDir = a.getAttribute("data-dir"); });

  /* Tap the poster: swap in YouTube's player, starting and ending at this part (youtube-nocookie, no related videos from other channels) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".ytplay"); if (!b) return;
    var box = b.parentNode, id = box.getAttribute("data-id"), st = box.getAttribute("data-s"), en = box.getAttribute("data-e");
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?start=" + st + "&end=" + en + "&autoplay=1&rel=0&playsinline=1&modestbranding=1";
    f.title = "Lesson video, " + mmss(+st) + " to " + mmss(+en);
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true; f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    box.innerHTML = ""; box.appendChild(f); box.classList.add("on");
  });
  addEventListener("hashchange", function () { closeYt(); });
  /* Every "Watch" link plays inside this page: a pop-up YouTube player from that second (ctrl/cmd-click still opens YouTube) */
  var ytm = null;
  function closeYt() { if (!ytm) return; ytm.remove(); ytm = null; document.body.classList.remove("ytm-open"); }
  function openYt(href, t) {
    var id = vidId(href); if (!id) return false;
    closeYt();
    ytm = document.createElement("div"); ytm.className = "ytm"; ytm.setAttribute("role", "dialog"); ytm.setAttribute("aria-modal", "true"); ytm.setAttribute("aria-label", "Lesson video");
    ytm.innerHTML = '<div class="ytm-box"><div class="ytm-bar"><span class="ytm-t">Lesson video · from ' + mmss(t) + '</span>' + ext(href, "Open in YouTube", "ytm-o") +
      '<button type="button" class="ytm-x" aria-label="Close the video">×</button></div><div class="ytm-v"><iframe title="Lesson video from ' + mmss(t) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/' + id + "?start=" + t + '&autoplay=1&rel=0&playsinline=1&modestbranding=1"></iframe></div></div>';
    document.body.appendChild(ytm); document.body.classList.add("ytm-open");
    ytm.addEventListener("click", function (e) { if (e.target === ytm || e.target.closest(".ytm-x")) closeYt(); });
    ytm.querySelector(".ytm-x").focus();
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-t]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    if (openYt(a.getAttribute("href"), Math.max(0, parseInt(a.getAttribute("data-t"), 10) || 0))) e.preventDefault();
  });
  document.addEventListener("keydown", function (e) {
    if (ytm) { if (e.key === "Escape") closeYt(); return; }
    if (lb.classList.contains("on")) {
      if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") openLb(cur - 1); else if (e.key === "ArrowRight") openLb(cur + 1);
      return;
    }
    if (/input|textarea|select/i.test((e.target.tagName || "")) || e.altKey || e.ctrlKey || e.metaKey) return;
    var n = NODES[curKey]; if (!n) return;
    var pn = prevNext(n);
    if (e.key === "ArrowRight" && pn[1] != null) { goKey(pn[1], "next"); e.preventDefault(); }
    else if (e.key === "ArrowLeft" && pn[0] != null) { goKey(pn[0], "prev"); e.preventDefault(); }
    else if (e.key === "Escape" && n.parent != null) { goKey(n.parent, "out"); }
  });

  var tx = null;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1 || lb.classList.contains("on") || e.target.closest(".hscroll,.prompt,input,.chapters,.src,.anim,.scrub")) { tx = null; return; }
    tx = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!tx || ytm) { tx = null; return; }
    var dx = e.changedTouches[0].clientX - tx.x, dy = e.changedTouches[0].clientY - tx.y, dt = Date.now() - tx.t; tx = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || dt > 700) return;
    var n = NODES[curKey]; if (!n) return;
    var pn = prevNext(n);
    if (dx < 0 && pn[1] != null) goKey(pn[1], "next"); else if (dx > 0 && pn[0] != null) goKey(pn[0], "prev");
  }, { passive: true });

  /* ---------- lightbox (filing pages of the current example) ---------- */
  var lb = document.getElementById("lb"), lbImg = document.getElementById("lbImg"), lbCap = document.getElementById("lbCap"),
      lbStage = document.getElementById("lbStage"), lbCount = document.getElementById("lbCount"), cur = 0;
  function openLb(i) {
    if (!GALLERY.length) return;
    cur = (i + GALLERY.length) % GALLERY.length; var e = GALLERY[cur];
    lbImg.src = e.img; lbImg.alt = e.caption; lbStage.classList.remove("big");
    lbCap.innerHTML = "<b>" + esc(e.caption) + "</b><br>" + esc(e.source) + (e.link ? " · " + ext(e.link, "Open the filing") : "");
    lbCount.textContent = (cur + 1) + " / " + GALLERY.length;
    document.getElementById("lbPrev").style.visibility = document.getElementById("lbNext").style.visibility = GALLERY.length > 1 ? "" : "hidden";
    lb.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function closeLb() { lb.classList.remove("on"); document.body.style.overflow = ""; }
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", function () { openLb(cur - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { openLb(cur + 1); });
  lbImg.addEventListener("click", function () { lbStage.classList.toggle("big"); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbStage) closeLb(); });

  /* ---------- language picker (lang.js) ---------- */
  if (window.P2PLANG) { P2PLANG.mount(document.querySelector(".top .hd")); P2PLANG.strip(document.querySelector(".top")); }

  /* ---------- start ---------- */
  Promise.all(MODULE.lessons.filter(function (l) { return l.ready; }).map(function (l) {
    var lc = window.P2PLANG && P2PLANG.code !== "en" ? P2PLANG.code + "/" : "";
    function get(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error("load " + l.id); return r.json(); }); }
    return get("content/" + lc + l.id + ".json").catch(function () { return get("content/" + l.id + ".json"); }).then(function (d) { DATA[l.id] = d; });
  })).then(function () { build(); go(); }).catch(function (e) {
    app.innerHTML = '<div class="wrap loading">Could not load this page. Please refresh.<br><small>' + esc(e && e.message) + "</small></div>";
  });
})();
