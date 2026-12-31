(function () {
  var LABELS = { monthlyNotes: "Notes", dailyNotes: "Notes", dailyQuiz: "Test", monthlyQuiz: "Test" };
  var TITLES = { monthlyNotes: "Monthly notes", dailyNotes: "Daily notes", dailyQuiz: "Daily quiz", monthlyQuiz: "Monthly quiz" };
  // a note list pairs with the quiz list of the same shape
  var QUIZ_FOR = { monthlyNotes: "monthlyQuiz", dailyNotes: "dailyQuiz" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function isExternal(href) { return /^https?:/i.test(href || ""); }
  function isPdf(href) { return /\.pdf($|\?)/i.test(href || ""); }
  function list(C, cls, key) { return (C[cls] && C[cls][key]) || []; }
  // a channel marked ready:false in content.json shows "Coming soon" instead of an empty list
  function isSoon(C, cls) { return !!(C[cls] && C[cls].ready === false); }
  function keyOf(item) { return (item.month || "").trim().toLowerCase(); }

  function quizMap(C, cls, quizKey) {
    var map = {};
    list(C, cls, quizKey).forEach(function (q) { map[keyOf(q)] = q.href; });
    return map;
  }

  function itemHtml(item, cls, quizHref, mode) {
    // every Read opens in its own tab, PDFs included, so the notes page stays behind it
    // and the back gesture lands on the notes rather than the browser's start page
    var attrs = ' target="_blank" rel="noopener"';
    var actions;
    if (mode === "quiz") {
      actions = '<a class="act act-start" href="' + esc(item.href) + '">Start quiz</a>';
    } else {
      var quiz = quizHref
        ? '<a class="act act-quiz" href="' + esc(quizHref) + '">Quiz</a>'
        : '<span class="act act-quiz is-off" aria-disabled="true" title="No quiz for this one yet">Quiz</span>';
      actions = '<a class="act act-read" href="' + esc(item.href) + '"' + attrs + ">Read</a>" + quiz;
    }
    return '<li class="item" data-cls="' + esc(cls) + '" data-title="' + esc(item.title) + '">' +
      '<span class="item-main">' +
        '<span class="item-when">' + esc(item.month || "") + "</span>" +
        '<span class="item-title">' + esc(item.title) + "</span>" +
        (item.note ? '<span class="item-sub">' + esc(item.note) + "</span>" : "") +
      "</span>" +
      '<span class="item-actions">' + actions + "</span></li>";
  }

  function paint(C) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-list]"), function (ul) {
      var parts = ul.getAttribute("data-list").split(".");
      var cls = parts[0], key = parts[1];
      var items = list(C, cls, key);
      var countEl = document.querySelector('[data-count="' + cls + "." + key + '"]');
      if (countEl) countEl.textContent = items.length;

      var quizKey = QUIZ_FOR[key];
      var quizzes = quizKey ? quizMap(C, cls, quizKey) : {};
      var mode = (key === "monthlyQuiz" || key === "dailyQuiz") ? "quiz" : "note";

      ul.innerHTML = items.length
        ? items.map(function (it) { return itemHtml(it, cls, quizzes[keyOf(it)], mode); }).join("")
        : '<li class="item is-empty">' + (isSoon(C, cls) ? 'Coming soon.' : 'Nothing added yet.') + '</li>';
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-card-latest]"), function (el) {
      var cls = el.getAttribute("data-card-latest");
      var newest = null;
      list(C, cls, "monthlyNotes").concat(list(C, cls, "dailyNotes")).forEach(function (it) {
        var t = Date.parse(it.month || "");
        if (!newest || (!isNaN(t) && t > newest.t)) { newest = { t: isNaN(t) ? -Infinity : t, month: it.month }; }
      });
      var label = newest && newest.month ? newest.month : "";
      var daily = /^\d+\s+([A-Za-z]+)\s+(\d{4})$/.exec(label);
      if (daily) {
        var full = { Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June",
                     Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December" };
        label = (full[daily[1]] || daily[1]) + " " + daily[2];
      }
      el.innerHTML = isSoon(C, cls) ? "" : (label ? 'Latest · <b>' + esc(label) + "</b>" : "");
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-card-count]"), function (el) {
      var cls = el.getAttribute("data-card-count");
      var notes = list(C, cls, "monthlyNotes").length + list(C, cls, "dailyNotes").length;
      var tests = list(C, cls, "dailyQuiz").length + list(C, cls, "monthlyQuiz").length;
      var bits = [];
      if (notes) bits.push(notes + (notes === 1 ? " note" : " notes"));
      if (tests) bits.push(tests + (tests === 1 ? " test" : " tests"));
      el.textContent = isSoon(C, cls) ? "Coming soon" : (bits.length ? bits.join(" · ") : "0 notes · 0 tests");
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-latest]"), function (ul) {
      var n = parseInt(ul.getAttribute("data-latest"), 10) || 4;
      var all = [];
      ["parcham", "utkarsh"].forEach(function (cls) {
        Object.keys(TITLES).forEach(function (key) {
          list(C, cls, key).forEach(function (it) {
            if (key === "monthlyQuiz" || key === "dailyQuiz") return; // Latest shows notes only
            var quizKey = QUIZ_FOR[key];
            var quizzes = quizKey ? quizMap(C, cls, quizKey) : {};
            all.push({ cls: cls, key: key, it: it, quiz: quizzes[keyOf(it)] });
          });
        });
      });
      all.sort(function (a, b) { return String(b.it.added || "").localeCompare(String(a.it.added || "")); });
      ul.innerHTML = all.slice(0, n).map(function (x) { return itemHtml(x.it, x.cls, x.quiz, "note"); }).join("");
    });
  }

  function fail() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-list], [data-latest]"), function (el) {
      el.innerHTML = '<li class="item is-empty">The list could not load. Refresh the page.</li>';
    });
  }

  // analytics: a note was opened from a Read button
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest(".act-read") : null;
    if (!a) { return; }
    var li = a.closest(".item");
    var cls = li ? (li.getAttribute("data-cls") || "") : "";
    if (window.gaEvent) {
      window.gaEvent("note_opened", {
        note_title: li ? (li.getAttribute("data-title") || "") : "",
        class_name: cls ? cls.charAt(0).toUpperCase() + cls.slice(1) : ""
      });
    }
  });

  fetch("content.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(paint)
    .catch(fail);

  // offline shell
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();

/* ---- New Year 2027 greeting overlay ----
   Everything is switched from the NEWYEAR block below; nothing else needs editing.
     on:false    -> the overlay never shows at all (that is the off switch)
     demo:true   -> shows right now, whatever today's date (this is the demo)
     demo:false  -> shows only between `from` and `to` (Indian dates, Asia/Kolkata), on every page load
*/
(function () {
  var NEWYEAR = { on: true, demo: false, from: "2027-01-01", to: "2027-01-02" };

  // the dates below are Indian dates: compare the day in Asia/Kolkata (UTC+5:30, no daylight
  // saving), never the browser's own clock or UTC, so it turns on at midnight IST wherever it is opened
  function ymd(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || ""));
    return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : NaN;
  }
  function istToday() {
    var d = new Date(Date.now() + 19800000); // UTC + 5:30
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function inWindow() {
    var today = istToday(), from = ymd(NEWYEAR.from), to = ymd(NEWYEAR.to);
    if (!isNaN(from) && today < from) return false;
    if (!isNaN(to) && today > to) return false;
    return true;
  }

  function show() {
    var overlay = document.createElement("div");
    overlay.className = "ny";
    overlay.id = "ny-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "ny-title");
    overlay.setAttribute("tabindex", "-1");
    // popup ka apna CSS: style.css cached ho to bhi design wahi rahe
    if (!document.getElementById('ny-style')) {
      var st = document.createElement('style');
      st.id = 'ny-style';
      st.textContent = "\n.ny{background:#fffdf7;color:#111}\n.ny-scrim{display:none}\n.ny-card{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;\n  padding:24px 28px calc(24px + env(safe-area-inset-bottom));position:relative;z-index:3;width:100%;max-width:520px;margin:0 auto}\n.ny-yr{font-size:58px;font-weight:850;letter-spacing:-.04em;line-height:1;color:#111}\n.ny-yr span{color:#e11d48}\n.ny-title{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#111;-webkit-text-fill-color:#111;\n  font-size:28px;font-weight:750;letter-spacing:-.02em;line-height:1.2;margin:12px 0 10px}\n.ny-line{color:#5b5b66;font-size:14.5px;line-height:1.6;max-width:28ch;margin:0 auto;text-shadow:none}\n.ny-btn{background:#111;color:#fff;border-radius:999px;box-shadow:0 14px 30px rgba(0,0,0,.18);font-size:15px;font-weight:650;\n  margin-top:26px;padding:13px 26px;width:auto;min-width:0}\n.ny-btn:hover{filter:none;box-shadow:0 18px 34px rgba(0,0,0,.22);transform:translateY(-1px)}\n.ny-close{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:0;cursor:pointer;\n  background:rgba(0,0,0,.08);color:#333;font-size:18px;line-height:1;display:grid;place-items:center;z-index:6;font-family:inherit}\n.ny-close:hover{background:rgba(0,0,0,.14)}\n.ny-c{position:absolute;width:10px;height:16px;border-radius:2px;opacity:.9;z-index:1;pointer-events:none}\n@media(min-width:641px){.ny-yr{font-size:74px}.ny-title{font-size:34px}.ny-card{padding:32px 32px 40px}}\n";
      document.head.appendChild(st);
    }
    overlay.innerHTML = '<button class="ny-close" id="ny-close" type="button" aria-label="Close">\u00d7</button>' +
      '<div class="ny-card">' +
        '<div class="ny-yr">20<span>2</span>7</div>' +
        '<h2 class="ny-title" id="ny-title">Happy New Year</h2>' +
        '<p class="ny-line">Wishing you a year of steady prep and big results.</p>' +
        '<button class="ny-btn" id="ny-continue" type="button">Click here to continue</button>' +
      '</div>';
    // confetti: only in the top and bottom bands, so the text stays clear
    var COLORS = ['#e11d48', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
    for (var ci = 0; ci < 46; ci++) {
      var piece = document.createElement('span');
      piece.className = 'ny-c';
      piece.style.left = (Math.random() * 96 + 2) + '%';
      piece.style.top = (Math.random() < 0.55 ? (Math.random() * 22 + 2) : (Math.random() * 22 + 74)) + '%';
      piece.style.background = COLORS[ci % COLORS.length];
      piece.style.transform = 'rotate(' + Math.floor(Math.random() * 180) + 'deg)';
      piece.style.opacity = (0.55 + Math.random() * 0.45).toFixed(2);
      piece.style.height = (8 + Math.random() * 12).toFixed(0) + 'px';
      overlay.appendChild(piece);
    }
    document.body.appendChild(overlay);

    var root = document.documentElement;
    var prevOverflow = root.style.overflow;
    var prevPad = document.body.style.paddingRight;
    var gap = window.innerWidth - root.clientWidth; // scrollbar width, so the page behind does not jump
    root.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = gap + "px";

    var btn = document.getElementById("ny-continue");
    function onKey(e) { if (e.key === "Escape" || e.key === "Esc") close(); }
    function close() {
      root.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPad;
      document.removeEventListener("keydown", onKey);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
    btn.addEventListener("click", close);
    var x = document.getElementById("ny-close");
    if (x) x.addEventListener("click", close);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.addEventListener("keydown", onKey);
    // focus the dialog itself, so the keyboard lands here without ringing the button
    try { overlay.focus({ preventScroll: true }); } catch (e) { try { overlay.focus(); } catch (e2) {} }
  }

  function start() {
    try {
      if (!NEWYEAR.on) return;
      if (window.top !== window.self) return; // never inside an embedded frame
      // no session gate: the greeting shows on every page load inside the window
      if (!NEWYEAR.demo && !inWindow()) return;
      show();
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
