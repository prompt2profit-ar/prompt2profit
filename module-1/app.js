/* Module 1 revision site, v2 (drill-down flow) · Fundamental Analysis with AI (Prompt 2 Profit)
   Content lives in content/<lesson>.json; this file only renders it.
   Every screen is one hash route. The tree: Module > Lesson > Chapter > concept / example step / notes.
   Going deeper zooms in from the tapped tile, going back zooms out to it, Next/Prev slides sideways. */
(function () {
  "use strict";

  var MODULE = {
    number: 1,
    title: "Where Returns Come From",
    intro: "Three lessons on what you really own when you buy a share, where your return comes from, how money is lost for good, and how to tell evidence from noise.",
    lessons: [
      { id: "l1", ready: true },
      { id: "l2", ready: true },
      { id: "l3", ready: false, number: 3, title: "Tips, Narratives and the Evidence Ladder",
        teaser: "Tips, stories and forecasts: which ones can you trust, and how do you check them in the company's own filings?" }
    ],
    promptBook: {
      en: "https://docs.google.com/document/d/1pFZ2fzDVfK8Lg6jbbmJwnLDHA8XANS-d4TR3CtLPPgg",
      hi: "https://docs.google.com/document/d/1K3g0ScCBgr7Ha3PaDHLwUEYRv7CrYtkEXaOYFZUNVWU"
    }
  };

  var DATA = {}, NODES = {}, ORDER = [], mem = {};
  var app = document.getElementById("app"), trail = document.getElementById("trail"),
      backBtn = document.getElementById("back"), crumbs = document.getElementById("crumbs"), bbar = document.getElementById("bbar");
  var reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var curKey = null, pendingDir = null, GALLERY = [];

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
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mmss(t) { var m = Math.floor(t / 60), s = t % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function at(video, t) { return video + (t ? (video.indexOf("?") < 0 ? "?" : "&") + "t=" + t : ""); }
  function ext(href, text, cls) {
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (cls ? ' class="' + cls + '"' : "") + ">" + text + "</a>";
  }
  function watch(video, t, text) { return ext(at(video, t), ic("play") + esc(text || ("Watch this part · " + mmss(t))), "watch"); }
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
  function chTitle(s) { return s.chapter.replace(/^Chapter \d+\s*[:·]\s*/, ""); }
  function chNum(s) { var m = /^Chapter (\d+)/.exec(s.chapter); return m ? +m[1] : 0; }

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
      if (d.recapOfL1) flow.push(add({ key: lid + "-recap", kind: "recap", depth: 2, parent: lid, d: d, crumb: "Lesson 1 recap", label: "Lesson 1's challenge, answered", title: "Lesson 1's challenge, answered" }));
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
  function chain(n) { var c = []; while (n) { c.unshift(n); n = n.parent == null ? null : NODES[n.parent]; } return c; }

  /* ---------- shared bits ---------- */
  function vhead(eyebrow, title, extra, cls) {
    return '<header class="vhead' + (cls ? " " + cls : "") + '"><div class="eyebrow">' + eyebrow + "</div><h1>" + esc(title) + "</h1>" + (extra || "") + "</header>";
  }
  function footer() {
    return '<footer class="foot"><p class="disc"><b>For education only.</b> Nothing here is investment advice or a recommendation to buy, sell or hold any security. Every company is a teaching example. Numbers are from the company filings named under each example, for the periods stated; always check the original filing yourself.</p>' +
      "<p>Questions on a lesson? Ask in that lesson's YouTube comments. Apurv answers every question there, in the comments.</p>" +
      "<p>Prompt Book: " + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p>" +
      "<p>Fundamental Analysis with AI · by Apurv Raj · Prompt 2 Profit</p></footer>";
  }
  function mini() { return '<p class="mini">For education only, not investment advice. Numbers are from the filings named, for the periods stated.</p>'; }
  function bar(done, of) { var p = of ? Math.round(done * 100 / of) : 0; return '<span class="prog" title="' + done + " of " + of + ' screens seen"><i style="width:' + p + '%"></i></span>'; }
  function tile(key, icon, eb, title, sub, seen, cls) {
    return link(key, '<span class="ti">' + ic(icon) + "</span>" + '<span class="tb"><span class="eb">' + eb + "</span><b>" + esc(title) + "</b>" + (sub ? '<span class="sub">' + esc(sub) + "</span>" : "") + "</span>" +
      (seen ? '<span class="tick" title="Seen">' + ic("check") + "</span>" : "") + '<span class="chev">' + ic("right") + "</span>", "tile" + (cls ? " " + cls : "") + (seen ? " seen" : ""));
  }

  /* ---------- views ---------- */
  function vHome() {
    var h = vhead("Module " + MODULE.number + " · Revision", MODULE.title,
      '<p class="lead">' + esc(MODULE.intro) + "</p>" +
      '<p class="muted">Pick a lesson. It opens into its chapters, and each chapter opens into its concepts, the examples from the video and the filing pages behind them. Back and the trail on top take you out again.</p>');
    h += '<div class="spread lessons">';
    MODULE.lessons.forEach(function (L) {
      if (!L.ready || !DATA[L.id]) {
        h += '<div class="ltile soon"><div class="lnum">L' + L.number + '</div><div class="tb"><span class="eb">Lesson ' + L.number + ' · <span class="pill soon">Coming soon</span></span><b>' + esc(L.title) + '</b><span class="sub">' + esc(L.teaser) + "</span></div></div>";
        return;
      }
      var d = DATA[L.id], hub = NODES[d.id], nCases = 0, best = store("quiz." + d.id), sn = seenOf(hub.leafKeys);
      d.sections.forEach(function (s) { nCases += s.cases.length; });
      h += link(d.id, '<div class="lnum">L' + d.number + '</div><div class="tb"><span class="eb">Lesson ' + d.number + "</span><b>" + esc(d.title) + '</b><span class="sub">' + esc(d.bigIdea) + "</span>" +
        '<span class="meta">' + d.sections.length + " parts · " + nCases + " examples · " + d.quiz.length + " quiz questions" + (best ? ' · <span class="score">Best quiz: ' + best.score + "/" + best.of + "</span>" : "") + "</span>" +
        (sn ? bar(sn, hub.leafKeys.length) : "") + '</div><span class="chev">' + ic("right") + "</span>", "ltile");
    });
    h += '</div><div class="spread tiles two">' +
      tile("glossary", "gloss", "Every term", "Glossary", "Each term from the module, one tap from the screen that explains it.") +
      '<div class="tile static"><span class="ti">' + ic("book") + '</span><span class="tb"><span class="eb">Every tested prompt</span><b>Prompt Book</b><span class="sub">' +
      ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</span></span></div></div>";
    return h + footer();
  }

  function vHub(n) {
    var d = n.d, last = store("last." + d.id);
    var h = vhead("Module " + d.module + " · Lesson " + d.number, d.title,
      '<p class="lead">' + esc(d.hook) + "</p>" +
      '<div class="rule"><div class="k">The rule</div><div class="hi">“' + esc(d.rule.hi) + '”</div><div class="en">' + esc(d.rule.en) + "</div></div>" +
      '<div class="btns">' + ext(d.video, ic("play") + "Watch the full lesson", "btn red") +
      (last && NODES[last] && NODES[last].d === d ? link(last, "Continue: " + esc(trunc(NODES[last].label, 38)) + " " + ic("right"), "btn primary") : link(n.flow[0].key, "Start the lesson " + ic("right"), "btn primary")) + "</div>");
    if (d.recapOfL1) h += '<div class="spread">' + tile(d.id + "-recap", "recap", "Before you start", "Lesson 1's challenge, answered", trunc(d.recapOfL1.challenge, 90), SEEN[d.id + "-recap"], "recapt") + "</div>";
    h += '<div class="label">The lesson, step by step</div><ol class="path spread">';
    n.flow.forEach(function (c) {
      if (c.kind !== "chapter") return;
      var s = c.s, nc = (s.concepts || []).length, nx = (s.cases || []).length, sn = seenOf(c.leaves.map(function (x) { return x.key; })), all = c.leaves.length, done = all && sn === all;
      var meta = [nx ? plural(nx, "example") : "", nc ? plural(nc, "concept") : "", (s.notes || []).length ? plural(s.notes.length, "note") : ""].filter(Boolean).join(" · ");
      h += "<li>" + link(c.key, '<span class="dot">' + (done ? ic("check") : c.si + 1) + '</span><span class="tb"><span class="eb">' + (c.num ? "Chapter " + c.num + " · " : "") + "from " + mmss(s.watch) + "</span><b>" + esc(c.title) + "</b>" +
        '<span class="sub">' + esc(meta) + "</span>" + (sn && !done ? bar(sn, all) : "") + '</span><span class="chev">' + ic("right") + "</span>", "node" + (done ? " done" : "")) + "</li>";
    });
    h += '</ol><div class="label">After the lesson</div><div class="spread tiles">';
    n.extras.forEach(function (x) {
      var sub = { takeaways: plural(d.takeaways.length, "key point"), workbench: "Try the prompt yourself", homework: plural((d.homework || []).length, "question") + " to research",
        challenge: "Answer it in the comments", quiz: plural(d.quiz.length, "question"), sources: "Video chapters and the filings used" }[x.kind];
      if (x.kind === "quiz") { var b = store("quiz." + d.id); if (b) sub += " · best " + b.score + "/" + b.of; }
      h += tile(x.key, x.icon, x.crumb, x.title, sub, SEEN[x.key], "mini");
    });
    return h + "</div>" + footer();
  }

  function vChapter(n) {
    var d = n.d, s = n.s, first = n.leaves[0];
    var h = vhead("Lesson " + d.number + (n.num ? " · Chapter " + n.num : ""), n.title,
      '<p class="lead">' + esc(s.summary) + "</p>" +
      '<div class="btns">' + (first ? link(first.key, "Start this chapter " + ic("right"), "btn primary") : "") + watch(d.video, s.watch) + "</div>");
    h += '<div class="label">Inside this chapter · tap any one</div><div class="spread tiles">';
    var g = n.groups;
    if (g.concepts) {
      var terms = s.concepts.map(function (c) { return c.term; });
      h += tile(g.concepts[0], "concepts", "Key concepts · " + terms.length, terms.slice(0, 3).join(", ") + (terms.length > 3 ? " +" + (terms.length - 3) : ""), "One idea per screen, in plain words", seenOf(g.concepts) === g.concepts.length);
    }
    (s.cases || []).forEach(function (c, k) {
      var keys = g["c" + k], ne = (c.evidence || []).length;
      h += tile(keys[0], "doc", "Example" + (ne ? " · " + plural(ne, "filing page") : ""), c.company, c.question, seenOf(keys) === keys.length, "case");
    });
    if (g.notes) h += tile(g.notes[0], "notes", "Things to note · " + s.notes.length, "Before you move on", trunc(s.notes[0], 80), SEEN[g.notes[0]]);
    if (/your turn/i.test(s.chapter)) { var wb = d.id + "-workbench"; h += tile(wb, "bench", "Try it now", NODES[wb].title, "Steps, the prompt and what we got", SEEN[wb]); }
    return h + "</div>" + mini();
  }

  function vConcept(n) {
    var s = n.s, list = s.concepts, c = list[n.ci], ch = NODES[n.parent];
    var h = vhead("Key concepts · " + (n.ci + 1) + " of " + list.length, c.term, c.full && c.full !== c.term ? '<p class="subt">' + esc(c.full) + "</p>" : "", "mid");
    h += '<div class="hscroll chipsrow">' + list.map(function (x, i) {
      var k = ch.groups.concepts[i];
      return link(k, esc(x.term), "chip" + (i === n.ci ? " on" : "") + (SEEN[k] && i !== n.ci ? " seen" : ""));
    }).join("") + "</div>";
    h += '<article class="card focus spread"><p class="plain">' + esc(c.plain) + "</p>" +
      (c.formula ? '<div class="formula">' + esc(c.formula) + "</div>" : "") +
      (c.hi ? '<div class="said"><b>In the lesson</b>“' + esc(c.hi) + '”</div>' : "") + "</article>";
    return h + mini();
  }

  function vStep(n) {
    var d = n.d, c = n.c, st = n.st, ch = NODES[n.parent], keys = ch.groups["c" + n.k];
    var h = vhead(esc(c.company), n.j ? st.label : c.question, "", n.j ? "mid" : "");
    h += '<div class="stepbar"><div class="dots">' + n.steps.map(function (x, i) {
      return link(keys[i], '<span class="sr">' + esc(x.label) + "</span>", "d" + (i === n.j ? " on" : SEEN[keys[i]] ? " seen" : ""), ' title="' + esc(x.label) + '"');
    }).join("") + '</div><span class="stepn">Step ' + (n.j + 1) + " of " + n.steps.length + "</span></div>";
    GALLERY = c.evidence || [];
    if (st.t === "q") {
      h += '<div class="card"><div class="label" style="margin-top:0">In this example</div><ol class="outline spread">' + n.steps.slice(1).map(function (x, i) {
        return "<li>" + link(keys[i + 1], ic(x.icon) + "<span>" + esc(x.label) + "</span>" + (SEEN[keys[i + 1]] ? '<span class="tick">' + ic("check") + "</span>" : "") + ic("right", "chev"), "") + "</li>";
      }).join("") + "</ol>" + (c.watch != null ? '<p style="margin:14px 0 0">' + watch(d.video, c.watch, "Watch this example in the lesson · " + mmss(c.watch)) + "</p>" : "") + "</div>";
    } else if (st.t === "found") {
      h += '<div class="card focus spread"><p class="plain">' + esc(c.found) + "</p></div>";
    } else if (st.t === "nums") {
      h += '<div class="numtiles spread">' + c.numbers.map(function (x) {
        return '<div class="nt"><div class="l">' + esc(x.label) + '</div><div class="v">' + esc(x.value) + '</div><div class="p">' + esc(x.period) + (x.source ? "<br>" + esc(x.source) : "") + "</div></div>";
      }).join("") + "</div>";
    } else if (st.t === "doc") {
      var e = c.evidence[st.i];
      h += '<figure class="docfig card spread"><button class="shot1" data-g="' + st.i + '" aria-label="Zoom into this page"><img src="' + esc(e.img) + '" width="' + e.w + '" height="' + e.h + '" alt="' + esc(e.caption) + '"><span class="zh">' + ic("zoom") + "Tap to zoom</span></button>" +
        "<figcaption><b>" + esc(e.caption) + "</b><small>" + esc(e.source) + "</small>" + (e.link ? ext(e.link, "Open the filing") : "") + "</figcaption></figure>";
    } else if (st.t === "infer") {
      var nx = n.nextKey;
      h += '<div class="infer big spread"><b>What we inferred</b><p>' + esc(c.inference) + "</p></div>" +
        '<div class="btns endrow">' + link(ch.key, ic("left") + "Chapter overview", "btn ghost") + (nx != null ? link(nx, "Next: " + esc(trunc(navLabel(nx, n), 34)) + " " + ic("right"), "btn primary") : "") + "</div>";
    }
    return h + mini();
  }

  function vNotes(n) {
    var ch = NODES[n.parent];
    var h = vhead("Lesson " + n.d.number + " · " + esc(ch.crumb), "Things to note", "", "mid");
    h += '<ul class="notes spread">' + n.s.notes.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    var nx = n.nextKey;
    h += '<div class="btns endrow">' + link(ch.key, ic("left") + "Chapter overview", "btn ghost") + (nx != null ? link(nx, "Next: " + esc(trunc(navLabel(nx, n), 34)) + " " + ic("right"), "btn primary") : "") + "</div>";
    return h + mini();
  }

  function vRecap(n) {
    var d = n.d, first = NODES[n.flowNext];
    return vhead("Lesson " + d.number + " · Before you start", n.title, "", "mid") +
      '<div class="spread"><div class="challenge"><div class="k">The challenge from Lesson 1</div><p class="qq">' + esc(d.recapOfL1.challenge) + "</p></div>" +
      '<div class="infer big"><b>The answer</b><p>' + esc(d.recapOfL1.answer) + "</p></div></div>" +
      (first ? '<div class="btns endrow">' + link(first.key, "Start Lesson " + d.number + " " + ic("right"), "btn primary") + "</div>" : "") + mini();
  }

  function vTakeaways(n) {
    return vhead("Lesson " + n.d.number + " · After the lesson", n.title, "", "mid") +
      '<ol class="take spread">' + n.d.takeaways.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" + mini();
  }

  function vWorkbench(n) {
    var w = n.d.aiWorkbench;
    return vhead("Lesson " + n.d.number + " · Try it yourself", w.title, '<p class="muted">Use any AI tool that can read PDFs.</p>', "mid") +
      '<div class="spread"><ol class="steps card">' + w.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      '<div class="prompt" id="prompt">' + esc(w.prompt) + '<button class="copy" id="copy">Copy prompt</button></div>' +
      (w.ourResult ? '<div class="result"><b>What happened when we ran it</b><br>' + esc(w.ourResult) + "</div>" : "") +
      '<p class="muted small">More tested prompts: Prompt Book ' + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p></div>" + mini();
  }

  function vHomework(n) {
    return vhead("Lesson " + n.d.number + " · After the lesson", "Homework", '<p class="muted">Research these in the filings, with AI if you like. Always open the page it names.</p>', "mid") +
      '<ol class="take spread">' + n.d.homework.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol>" + mini();
  }

  function vChallenge(n) {
    var d = n.d, ans = null;
    MODULE.lessons.forEach(function (L) { var num = L.number || (DATA[L.id] && DATA[L.id].number); if (num === d.challenge.answerLesson) ans = L; });
    return vhead("Lesson " + d.number + " · After the lesson", "Your challenge", "", "mid") +
      '<div class="challenge spread"><div><div class="k">Think it through</div><p class="qq">' + esc(d.challenge.question) + "</p>" +
      '<p style="margin:0">Write your answer in the comments under ' + ext(d.video, "the lesson on YouTube") + ". " +
      (ans && ans.ready ? "The answer comes in " + link(ans.id, "Lesson " + d.challenge.answerLesson) + "." : "The answer comes in Lesson " + d.challenge.answerLesson + ".") + "</p></div></div>" + mini();
  }

  function vQuiz(n) {
    return vhead("Lesson " + n.d.number + " · Quick quiz", "Question 1 of " + n.d.quiz.length, "", "mid") +
      '<div class="qdots" id="qdots"></div><div id="qbox"></div>' + mini();
  }

  function vSources(n) {
    var d = n.d;
    return vhead("Lesson " + d.number + " · Reference", n.title, "", "mid") +
      '<div class="seg" role="tablist"><button class="on" data-p="pc">Video chapters</button><button data-p="ps">Filings and sources</button></div>' +
      '<div id="pc" class="panel"><ul class="chapters">' + (d.chapters || []).map(function (c) {
        return "<li>" + ext(at(d.video, c.t), "<code>" + mmss(c.t) + "</code> " + esc(c.label)) + "</li>";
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
      return link(it.n.key, "<span><b>" + esc(c.term) + "</b>" + (c.full && c.full !== c.term ? '<span class="sub">' + esc(c.full) + "</span>" : "") + "</span>" +
        [it.n].concat(it.more).map(function (x) { return '<span class="tag">L' + x.d.number + "</span>"; }).join("") + ic("right", "chev"),
        "grow", ' data-k="' + esc((c.term + " " + (c.full || "") + " " + c.plain).toLowerCase()) + '"');
    }).join("") + '</div><p id="none" class="muted" style="display:none">No term matches. Try another word.</p>';
    return h + footer();
  }

  function view(n) {
    var f = { home: vHome, hub: vHub, chapter: vChapter, concept: vConcept, step: vStep, notes: vNotes, recap: vRecap, takeaways: vTakeaways,
      workbench: vWorkbench, homework: vHomework, challenge: vChallenge, quiz: vQuiz, sources: vSources, glossary: vGlossary }[n.kind];
    return '<div class="view v-' + n.kind + '"><div class="wrap">' + f(n) + "</div></div>";
  }

  /* ---------- frame: trail on top, Prev / Next at the bottom ---------- */
  function frame(n) {
    var c = chain(n);
    document.title = (n.key ? n.label + " · " : "") + "Module 1 Revision · Fundamental Analysis with AI";
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      a.classList.toggle("on", a.getAttribute("data-nav") === (n.kind === "glossary" ? "glossary" : n.kind === "home" ? "home" : ""));
    });
    if (n.kind === "home") { crumbs.hidden = true; }
    else {
      crumbs.hidden = false;
      var p = NODES[n.parent];
      backBtn.setAttribute("href", "#" + p.key);
      backBtn.innerHTML = ic("left") + "<span>" + esc(p.kind === "home" ? "All lessons" : p.crumb) + "</span>";
      trail.innerHTML = c.map(function (x, i) {
        return "<li>" + (i < c.length - 1 ? '<a href="#' + x.key + '">' + esc(x.crumb) + "</a>" : "<span>" + esc(x.crumb) + "</span>") + "</li>";
      }).join("");
    }
    var pn = prevNext(n);
    if (pn[0] == null && pn[1] == null) { bbar.hidden = true; document.body.classList.remove("hasbb"); return; }
    bbar.hidden = false; document.body.classList.add("hasbb");
    function b(key, cls, k) {
      if (key == null) return '<span class="bb ' + cls + ' off"></span>';
      return '<a class="bb ' + cls + '" href="#' + key + '" data-dir="' + cls + '">' + (cls === "prev" ? ic("left") : "") + '<span class="bt"><span class="k">' + k + '</span><span class="t">' + esc(navLabel(key, n)) + "</span></span>" + (cls === "next" ? ic("right") : "") + "</a>";
    }
    bbar.innerHTML = '<div class="wrap">' + b(pn[0], "prev", "Previous") + b(pn[1], "next", "Next") + "</div>";
  }

  /* ---------- wiring ---------- */
  function spread(dir) {
    if (reduced || dir === "out") return;
    var head = app.querySelector(".vhead"); if (!head) return;
    var hr = head.getBoundingClientRect(), ox = hr.left + hr.width / 2, oy = hr.top + Math.min(hr.height, 140), i = 0;
    Array.prototype.forEach.call(app.querySelectorAll(".spread"), function (box) {
      var kids = box.children.length ? box.children : [box];
      Array.prototype.forEach.call(kids, function (el) {
        var r = el.getBoundingClientRect();
        var dx = Math.max(-220, Math.min(220, (ox - (r.left + r.width / 2)) * 0.5)), dy = Math.max(-240, Math.min(240, (oy - (r.top + r.height / 2)) * 0.5));
        el.style.setProperty("--dx", dx.toFixed(0) + "px"); el.style.setProperty("--dy", dy.toFixed(0) + "px"); el.style.setProperty("--i", Math.min(i++, 12));
      });
      box.classList.add("go");
    });
  }

  function wire(n, dir) {
    spread(dir);
    Array.prototype.forEach.call(app.querySelectorAll(".shot1"), function (b) { b.addEventListener("click", function () { openLb(+b.getAttribute("data-g")); }); });
    var on = app.querySelector(".chipsrow .on");
    if (on) { var row = on.parentNode; row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2; }
    if (n.kind === "workbench") wireCopy(n.d.aiWorkbench.prompt);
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

  function wireQuiz(n) {
    var d = n.d, box = document.getElementById("qbox"), dots = document.getElementById("qdots"), h1 = app.querySelector(".vhead h1"), res = [];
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
        box.innerHTML = '<div class="card qcard qin score-card"><div class="big">' + right + " / " + d.quiz.length + "</div><p>" +
          (right === d.quiz.length ? "Full marks. You have this lesson." : right >= d.quiz.length - 2 ? "Nearly there. Open the chapters behind the ones you missed." : "Worth another look at the chapters, then try again.") +
          '</p><p class="muted small">Your best: ' + best.score + " / " + best.of + " (kept on this device)</p>" +
          '<div class="btns" style="justify-content:center"><button class="btn ghost" id="retry">Try again</button>' + link(d.id, "Back to Lesson " + d.number, "btn primary") + "</div></div>";
        document.getElementById("retry").addEventListener("click", function () { res = []; draw(); });
        return;
      }
      var q = d.quiz[i];
      h1.textContent = "Question " + (i + 1) + " of " + d.quiz.length;
      box.innerHTML = '<div class="card qcard qin"><p class="qq">' + esc(q.q) + "</p>" +
        q.options.map(function (o, j) { return '<button class="opt" data-o="' + j + '">' + esc(o) + "</button>"; }).join("") +
        '<div class="why" hidden>' + esc(q.why) + '</div><div class="btns qnext" hidden><button class="btn primary" id="qn">' + (i < d.quiz.length - 1 ? "Next question" : "See your score") + " " + ic("right") + "</button></div></div>";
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
      app.innerHTML = html; frame(n); window.scrollTo(0, 0);
      curKey = key; markSeen(key);
      if (n.d && n.kind !== "hub") store("last." + n.d.id, key);
      wire(n, dir);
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
    vt.finished.then(done, done);
    function done() { document.documentElement.removeAttribute("data-dir"); if (toEl) toEl.style.viewTransitionName = ""; }
  }
  function goKey(key, dir) {
    if (key == null) return;
    pendingDir = dir;
    if (("#" + key) === location.hash || (!key && !location.hash)) { pendingDir = null; return; }
    location.hash = key ? "#" + key : "#";
  }

  window.addEventListener("hashchange", go);
  bbar.addEventListener("click", function (e) { var a = e.target.closest("a.bb"); if (a) pendingDir = a.getAttribute("data-dir"); });

  document.addEventListener("keydown", function (e) {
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
    if (e.touches.length !== 1 || lb.classList.contains("on") || e.target.closest(".hscroll,.prompt,input,.chapters,.src")) { tx = null; return; }
    tx = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!tx) return;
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

  /* ---------- start ---------- */
  Promise.all(MODULE.lessons.filter(function (l) { return l.ready; }).map(function (l) {
    return fetch("content/" + l.id + ".json").then(function (r) { if (!r.ok) throw new Error("load " + l.id); return r.json(); }).then(function (d) { DATA[l.id] = d; });
  })).then(function () { build(); go(); }).catch(function (e) {
    app.innerHTML = '<div class="wrap loading">Could not load this page. Please refresh.<br><small>' + esc(e && e.message) + "</small></div>";
  });
})();
