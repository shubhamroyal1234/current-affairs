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

  // cache-busting: har note/quiz link ke aage assets version, taaki phone purani PDF cache se na dikhaye
  var ASSET_V = "";
  function bust(href) {
    if (!href || isExternal(href) || !ASSET_V) return href;
    return href + (href.indexOf("?") >= 0 ? "&" : "?") + "v=" + ASSET_V;
  }

  function itemHtml(item, cls, quizHref, mode) {
    // every Read opens in its own tab, PDFs included, so the notes page stays behind it
    // and the back gesture lands on the notes rather than the browser's start page
    var attrs = ' target="_blank" rel="noopener"';
    var actions;
    if (mode === "quiz") {
      actions = '<a class="act act-start" href="' + esc(bust(item.href)) + '">Start quiz</a>';
    } else {
      var quiz = quizHref
        ? '<a class="act act-quiz" href="' + esc(bust(quizHref)) + '">Quiz</a>'
        : '<span class="act act-quiz is-off" aria-disabled="true" title="No quiz for this one yet">Quiz</span>';
      actions = '<a class="act act-read" href="' + esc(bust(item.href)) + '"' + attrs + ">Read</a>" + quiz;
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
    ASSET_V = (C && C.assetsVersion) || "";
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
