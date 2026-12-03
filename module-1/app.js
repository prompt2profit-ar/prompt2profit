/* Module 1 revision site · Fundamental Analysis with AI (Prompt 2 Profit)
   Content lives in content/<lesson>.json; this file only renders it. */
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
    },
    intro_video: "https://youtu.be/2FYqasqu1E4"
  };

  var cache = {};
  var app = document.getElementById("app");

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
  function watch(video, t, text) { return ext(at(video, t), esc(text || ("Watch this part · " + mmss(t))), "watch"); }
  function load(id) {
    if (cache[id]) return Promise.resolve(cache[id]);
    return fetch("content/" + id + ".json").then(function (r) {
      if (!r.ok) throw new Error("load " + id);
      return r.json();
    }).then(function (d) { cache[id] = d; return d; });
  }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("p2pfa." + k)); localStorage.setItem("p2pfa." + k, JSON.stringify(v)); } catch (e) { return null; } }
  function setNav(which) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      a.classList.toggle("on", a.getAttribute("data-nav") === which);
    });
  }
  function footer() {
    return '<footer><div class="wrap">' +
      '<p class="disc"><b>For education only.</b> Nothing here is investment advice or a recommendation to buy, sell or hold any security. Every company is a teaching example. Numbers are from the company filings named under each example, for the periods stated; always check the original filing yourself.</p>' +
      "<p>Questions on a lesson? Ask in that lesson's YouTube comments. Apurv answers every question there, in the comments.</p>" +
      "<p>Prompt Book: " + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p>" +
      "<p>Fundamental Analysis with AI · by Apurv Raj · Prompt 2 Profit</p>" +
      "</div></footer>";
  }

  /* ---------- home ---------- */
  function home() {
    setNav("home");
    Promise.all(MODULE.lessons.filter(function (l) { return l.ready; }).map(function (l) { return load(l.id); }))
      .then(function () {
        var h = '<div class="wrap"><section class="hero">' +
          '<div class="eyebrow">Module ' + MODULE.number + " · Revision</div>" +
          "<h1>" + esc(MODULE.title) + "</h1>" +
          '<p class="lead">' + esc(MODULE.intro) + "</p>" +
          '<p class="muted">For each lesson: the key ideas, every company example with screenshots from its own annual report, what we inferred, things to note, the AI prompt and a short quiz. Tap any lesson to start.</p>' +
          '</section><div class="lessons">';
        MODULE.lessons.forEach(function (l) {
          if (!l.ready) {
            h += '<div class="card lcard soon"><div class="band"><div class="lnum">L' + l.number + '</div><div><span class="pill soon">Coming soon</span><h3 style="margin:6px 0 0">' + esc(l.title) + '</h3></div></div>' +
              '<div class="body"><p class="muted" style="margin:0">' + esc(l.teaser) + "</p></div></div>";
            return;
          }
          var d = cache[l.id], best = store("quiz." + l.id), nCases = 0;
          d.sections.forEach(function (s) { nCases += s.cases.length; });
          h += '<a class="card lcard" href="#' + d.id + '"><div class="band"><div class="lnum">L' + d.number + '</div><div><span class="pill">Lesson ' + d.number + "</span>" +
            '<h3 style="margin:6px 0 0">' + esc(d.title) + "</h3></div></div>" +
            '<div class="body"><p style="margin:0 0 10px">' + esc(d.bigIdea) + "</p>" +
            '<p class="rl">“' + esc(d.rule.hi) + '”<small>' + esc(d.rule.en) + "</small></p>" +
            '<p class="muted" style="margin:10px 0 0;font-size:14px">' + d.sections.length + " parts · " + nCases + " examples · " + d.quiz.length + " quiz questions" +
            (best ? ' · <span class="score">Your best: ' + best.score + "/" + best.of + "</span>" : "") + "</p></div></a>";
        });
        h += "</div>" +
          '<div class="grid two">' +
          '<a class="card" href="#glossary" style="text-decoration:none;color:inherit"><h3>Glossary</h3><p class="muted" style="margin:0">Every term from the module in one searchable list, each with the line where the lesson explains it.</p></a>' +
          '<div class="card"><h3>Prompt Book</h3><p class="muted" style="margin:0 0 8px">Every tested AI prompt from the lessons.</p>' + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</div>" +
          "</div></div>" + footer();
        app.innerHTML = h;
        window.scrollTo(0, 0);
      }).catch(fail);
  }

  /* ---------- lesson ---------- */
  var GALLERY = [];

  function concepts(list) {
    if (!list.length) return "";
    return '<div class="label">Key concepts</div><div class="concepts">' + list.map(function (c) {
      return '<details class="concept"><summary><span><b>' + esc(c.term) + "</b>" +
        (c.full && c.full !== c.term ? '<span class="full">' + esc(c.full) + "</span>" : "") + "</span></summary>" +
        '<div class="cbody"><p>' + esc(c.plain) + "</p>" +
        (c.formula ? '<div class="formula">' + esc(c.formula) + "</div>" : "") +
        (c.hi ? '<div class="said"><b>In the lesson</b>“' + esc(c.hi) + '”</div>' : "") +
        "</div></details>";
    }).join("") + "</div>";
  }

  function caseCard(d, c) {
    var h = '<article class="card case"><div class="ch"><div class="co">' + esc(c.company) + '</div><p class="q">' + esc(c.question) + "</p></div><div class=\"cb\">";
    h += '<div class="label" style="margin-top:0">What we found</div><p class="found">' + esc(c.found) + "</p>";
    if (c.numbers && c.numbers.length) {
      h += '<table class="nums"><thead><tr><th>Number</th><th>Value</th><th>Period · source</th></tr></thead><tbody>' +
        c.numbers.map(function (n) {
          return "<tr><td>" + esc(n.label) + '</td><td class="v">' + esc(n.value) + "</td><td><small>" + esc(n.period) + (n.source ? " · " + esc(n.source) : "") + "</small></td></tr>";
        }).join("") + "</tbody></table>";
    }
    if (c.evidence && c.evidence.length) {
      h += '<div class="label">From the filing</div><div class="gallery">' + c.evidence.map(function (e) {
        GALLERY.push(e);
        return '<button class="shot" data-g="' + (GALLERY.length - 1) + '"><img loading="lazy" src="' + esc(e.img) + '" width="' + e.w + '" height="' + e.h + '" alt="' + esc(e.caption) + '"><span>' + esc(e.caption) + "</span></button>";
      }).join("") + "</div>";
    }
    if (c.inference) h += '<div class="infer"><b>What we inferred</b><p>' + esc(c.inference) + "</p></div>";
    if (c.watch != null) h += '<p style="margin:14px 0 0">' + watch(d.video, c.watch, "Watch this example · " + mmss(c.watch)) + "</p>";
    return h + "</div></article>";
  }

  function quiz(d) {
    return '<section class="block" id="quiz"><h2>Quick quiz</h2><p class="muted">Tap an answer to see why. Your best score stays on this device.</p>' +
      d.quiz.map(function (q, i) {
        return '<div class="qz" data-q="' + i + '"><div class="qn">Question ' + (i + 1) + " of " + d.quiz.length + '</div><p class="qq">' + esc(q.q) + "</p>" +
          q.options.map(function (o, j) { return '<button class="opt" data-o="' + j + '">' + esc(o) + "</button>"; }).join("") +
          '<div class="why">' + esc(q.why) + "</div></div>";
      }).join("") +
      '<div class="card scorebar" id="scorebar"><span id="scoretxt">Answered 0 of ' + d.quiz.length + '</span><button class="btn ghost" id="retry" style="margin-left:auto;padding:6px 14px">Try again</button></div></section>';
  }

  function lesson(id, anchor) {
    setNav("");
    load(id).then(function (d) {
      GALLERY = [];
      var i = MODULE.lessons.map(function (l) { return l.id; }).indexOf(id);
      var h = '<div class="wrap"><section class="hero">' +
        '<div class="eyebrow">Module ' + d.module + " · Lesson " + d.number + "</div>" +
        "<h1>" + esc(d.title) + "</h1>" +
        '<p class="lead">' + esc(d.hook) + "</p>" +
        '<p><b>The big idea:</b> ' + esc(d.bigIdea) + "</p>" +
        '<div class="rule"><div class="k">The rule</div><div class="hi">“' + esc(d.rule.hi) + '”</div><div class="en">' + esc(d.rule.en) + "</div></div>" +
        '<div class="btns">' + ext(d.video, "▶ Watch the full lesson", "btn primary") + '<a class="btn ghost" href="#' + id + '-quiz">Jump to the quiz</a></div>' +
        "</section></div>";

      h += '<nav class="chips" aria-label="Parts of this lesson"><div class="wrap">' +
        d.sections.map(function (s) { return '<a class="chip" href="#' + id + "-" + s.id + '" data-s="' + s.id + '">' + esc(s.chapter.replace(/^Chapter \d+\s*[:·]\s*/, "")) + "</a>"; }).join("") +
        '<a class="chip" href="#' + id + '-takeaways" data-s="takeaways">Takeaways</a>' +
        '<a class="chip" href="#' + id + '-workbench" data-s="workbench">AI Workbench</a>' +
        '<a class="chip" href="#' + id + '-quiz" data-s="quiz">Quiz</a></div></nav><div class="wrap">';

      if (d.recapOfL1) {
        h += '<div class="recap"><div class="k">Lesson 1\'s challenge, answered</div><p style="font-weight:700;margin:6px 0">' + esc(d.recapOfL1.challenge) + "</p><p style=\"margin:0\">" + esc(d.recapOfL1.answer) + "</p></div>";
      }

      d.sections.forEach(function (s) {
        h += '<section class="sec" id="' + s.id + '"><div class="sechead"><h2>' + esc(s.chapter) + "</h2>" + watch(d.video, s.watch) + "</div>" +
          "<p>" + esc(s.summary) + "</p>" + concepts(s.concepts || []);
        if (s.cases && s.cases.length) {
          h += '<div class="label">' + (s.cases.length > 1 ? "The examples" : "The example") + "</div>" + s.cases.map(function (c) { return caseCard(d, c); }).join("");
        }
        if (s.notes && s.notes.length) {
          h += '<div class="label">Things to note</div><ul class="notes">' + s.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
        }
        h += "</section>";
      });

      h += '<section class="block sec" id="takeaways"><h2>Key takeaways</h2><ol class="take">' + d.takeaways.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></section>";

      var w = d.aiWorkbench;
      h += '<section class="block sec" id="workbench"><h2>' + esc(w.title) + '</h2><p class="muted">Try it yourself with any AI tool that can read PDFs.</p><ol class="steps">' +
        w.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
        '<div class="prompt" id="prompt">' + esc(w.prompt) + '<button class="copy" id="copy">Copy prompt</button></div>' +
        (w.ourResult ? '<div class="result"><b>What happened when we ran it</b><br>' + esc(w.ourResult) + "</div>" : "") +
        '<p class="muted" style="font-size:14px;margin-top:12px">More tested prompts: Prompt Book ' + ext(MODULE.promptBook.en, "English") + " · " + ext(MODULE.promptBook.hi, "Hindi (Hinglish)") + "</p></section>";

      if (d.homework && d.homework.length) {
        h += '<section class="block"><h2>Homework</h2><p class="muted">Research these with the filings, and AI if you like. Always open the page it names.</p><ol class="steps">' +
          d.homework.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol></section>";
      }

      var ans = MODULE.lessons.filter(function (l) { return (l.number || (cache[l.id] && cache[l.id].number)) === d.challenge.answerLesson; })[0];
      h += '<section class="block"><div class="challenge"><div class="k">Your challenge</div><p class="qq">' + esc(d.challenge.question) + "</p>" +
        '<p style="margin:0">Write your answer in the comments under ' + ext(d.video, "the lesson on YouTube") + ". " +
        (ans && ans.ready ? 'The answer comes in <a href="#' + ans.id + '">Lesson ' + d.challenge.answerLesson + "</a>." : "The answer comes in Lesson " + d.challenge.answerLesson + ".") + "</p></div></section>";

      h += quiz(d);

      h += '<section class="block"><h2>Sources</h2><ul class="src">' + d.sources.map(function (s) {
        return "<li>" + (s.link ? ext(s.link, esc(s.doc)) : esc(s.doc)) + (s.period ? " · " + esc(s.period) : "") + (s.pages ? "<small>" + esc(s.pages) + "</small>" : "") + "</li>";
      }).join("") + "</ul></section>";

      if (d.chapters && d.chapters.length) {
        h += '<section class="block"><h2>Video chapters</h2><ul class="chapters">' + d.chapters.map(function (c) {
          return "<li>" + ext(at(d.video, c.t), "<code>" + mmss(c.t) + "</code> " + esc(c.label)) + "</li>";
        }).join("") + "</ul></section>";
      }

      var prev = MODULE.lessons[i - 1], next = MODULE.lessons[i + 1];
      h += '<div class="pager">' +
        (prev ? '<a class="btn ghost" href="#' + prev.id + '">‹ Lesson ' + (i) + "</a>" : '<a class="btn ghost" href="#">‹ All lessons</a>') +
        (next && next.ready ? '<a class="btn primary" href="#' + next.id + '">Lesson ' + (i + 2) + " ›</a>" : next ? '<span class="btn ghost" style="opacity:.6">Lesson ' + (i + 2) + " · coming soon</span>" : "") +
        "</div></div>" + footer();

      app.innerHTML = h;
      wireLesson(d);
      window.scrollTo(0, 0);
      if (anchor) [60, 450].forEach(function (ms) { setTimeout(function () { var el = document.getElementById(anchor); if (el) el.scrollIntoView({ behavior: "instant" }); }, ms); });
    }).catch(fail);
  }

  function wireLesson(d) {
    Array.prototype.forEach.call(document.querySelectorAll(".shot"), function (b) {
      b.addEventListener("click", function () { openLb(+b.getAttribute("data-g")); });
    });
    var copy = document.getElementById("copy");
    copy.addEventListener("click", function () {
      var text = d.aiWorkbench.prompt;
      function ok() { copy.textContent = "Copied ✓"; setTimeout(function () { copy.textContent = "Copy prompt"; }, 1800); }
      function fallback() {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) { copy.textContent = "Select and copy"; }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
    // quiz
    var answered = {}, right = 0;
    function upd() {
      var n = Object.keys(answered).length;
      document.getElementById("scoretxt").textContent = n < d.quiz.length ? "Answered " + n + " of " + d.quiz.length + " · " + right + " right" : "Score: " + right + " / " + d.quiz.length + (right === d.quiz.length ? " · full marks!" : "");
      if (n === d.quiz.length) {
        var best = store("quiz." + d.id);
        if (!best || right > best.score) store("quiz." + d.id, { score: right, of: d.quiz.length });
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll(".qz"), function (box) {
      var qi = +box.getAttribute("data-q"), q = d.quiz[qi];
      Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (b) {
        b.addEventListener("click", function () {
          if (answered[qi] != null) return;
          var j = +b.getAttribute("data-o"); answered[qi] = j;
          if (j === q.answer) right++;
          Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (o) {
            var k = +o.getAttribute("data-o"); o.disabled = true;
            if (k === q.answer) o.classList.add("right"); else if (k === j) o.classList.add("wrong");
          });
          box.classList.add("done"); upd();
        });
      });
    });
    document.getElementById("retry").addEventListener("click", function () {
      answered = {}; right = 0;
      Array.prototype.forEach.call(document.querySelectorAll(".qz"), function (box) {
        box.classList.remove("done");
        Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (o) { o.disabled = false; o.classList.remove("right", "wrong"); });
      });
      upd(); document.getElementById("quiz").scrollIntoView();
    });
    // highlight the chip of the section in view
    var chips = {};
    Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) { chips[c.getAttribute("data-s")] = c; });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && chips[e.target.id]) {
            Object.keys(chips).forEach(function (k) { chips[k].classList.toggle("on", k === e.target.id); });
            var c = chips[e.target.id], bar = c.parentNode;
            bar.scrollTo({ left: c.offsetLeft - bar.clientWidth / 2 + c.clientWidth / 2, behavior: "smooth" });
          }
        });
      }, { rootMargin: "-130px 0px -60% 0px" });
      Array.prototype.forEach.call(document.querySelectorAll(".sec"), function (s) { io.observe(s); });
    }
  }

  /* ---------- glossary ---------- */
  function glossary() {
    setNav("glossary");
    Promise.all(MODULE.lessons.filter(function (l) { return l.ready; }).map(function (l) { return load(l.id); })).then(function (ds) {
      var items = [], seen = {};
      ds.forEach(function (d) {
        d.sections.forEach(function (s) {
          (s.concepts || []).forEach(function (c) {
            var key = c.term.toLowerCase();
            if (seen[key]) { seen[key].more.push({ l: d, s: s }); return; }
            var it = { c: c, l: d, s: s, more: [] }; seen[key] = it; items.push(it);
          });
        });
      });
      items.sort(function (a, b) { return a.c.term.localeCompare(b.c.term); });
      var h = '<div class="wrap"><section class="hero"><div class="eyebrow">Module 1 · Glossary</div><h1>Every term, in one place</h1>' +
        '<p class="lead">' + items.length + " terms from the lessons. Tap a lesson tag to jump to the part where it is explained.</p>" +
        '<input class="search" id="q" type="search" placeholder="Search a term, e.g. P/E, dilution, market cap" autocomplete="off"></section><div class="concepts" id="gl">' +
        items.map(function (it) {
          var c = it.c, tags = [it].concat(it.more).map(function (x) { return '<a class="tag" href="#' + x.l.id + "-" + x.s.id + '">L' + x.l.number + "</a>"; }).join("");
          return '<details class="concept" data-k="' + esc((c.term + " " + c.full + " " + c.plain).toLowerCase()) + '"><summary><span><b>' + esc(c.term) + "</b>" + tags +
            (c.full && c.full !== c.term ? '<span class="full">' + esc(c.full) + "</span>" : "") + '</span></summary><div class="cbody"><p>' + esc(c.plain) + "</p>" +
            (c.formula ? '<div class="formula">' + esc(c.formula) + "</div>" : "") +
            (c.hi ? '<div class="said"><b>In the lesson</b>“' + esc(c.hi) + '”</div>' : "") + "</div></details>";
        }).join("") + '</div><p id="none" class="muted" style="display:none">No term matches. Try another word.</p></div>' + footer();
      app.innerHTML = h;
      window.scrollTo(0, 0);
      var q = document.getElementById("q");
      q.addEventListener("input", function () {
        var v = q.value.trim().toLowerCase(), shown = 0;
        Array.prototype.forEach.call(document.querySelectorAll("#gl .concept"), function (el) {
          var hit = !v || el.getAttribute("data-k").indexOf(v) >= 0; el.style.display = hit ? "" : "none"; if (hit) shown++;
          if (v && hit && shown <= 3) el.open = true;
        });
        document.getElementById("none").style.display = shown ? "none" : "";
      });
    }).catch(fail);
  }

  /* ---------- lightbox ---------- */
  var lb = document.getElementById("lb"), lbImg = document.getElementById("lbImg"), lbCap = document.getElementById("lbCap"),
      lbStage = document.getElementById("lbStage"), lbCount = document.getElementById("lbCount"), cur = 0;
  function openLb(i) {
    cur = (i + GALLERY.length) % GALLERY.length; var e = GALLERY[cur];
    lbImg.src = e.img; lbImg.alt = e.caption; lbStage.classList.remove("big");
    lbCap.innerHTML = "<b>" + esc(e.caption) + "</b><br>" + esc(e.source) + (e.link ? " · " + ext(e.link, "Open the filing") : "");
    lbCount.textContent = (cur + 1) + " / " + GALLERY.length;
    lb.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function closeLb() { lb.classList.remove("on"); document.body.style.overflow = ""; }
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", function () { openLb(cur - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { openLb(cur + 1); });
  lbImg.addEventListener("click", function () { lbStage.classList.toggle("big"); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbStage) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") openLb(cur - 1); else if (e.key === "ArrowRight") openLb(cur + 1);
  });

  /* ---------- router ---------- */
  function fail(e) {
    app.innerHTML = '<div class="wrap loading">Could not load this page. Please refresh.<br><small>' + esc(e && e.message) + "</small></div>";
  }
  function route() {
    closeLb();
    var p = parts();
    if (p[0] === "glossary") return glossary();
    if (/^l\d+$/.test(p[0]) && MODULE.lessons.some(function (l) { return l.id === p[0] && l.ready; })) return lesson(p[0], p[1]);
    home();
  }
  function parts() { var h = location.hash.replace(/^#\/?/, ""), i = h.indexOf("-"); return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]; }
  var lastLesson = null;
  window.addEventListener("hashchange", function () {
    var p = parts();
    // jumping between parts of the same lesson: just scroll
    if (p[0] === lastLesson && p[1] && document.getElementById(p[1])) { document.getElementById(p[1]).scrollIntoView(); return; }
    lastLesson = p[0]; route();
  });
  lastLesson = (parts())[0];
  route();
})();
