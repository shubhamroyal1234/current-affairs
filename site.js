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
  function keyOf(item) { return (item.month || "").trim().toLowerCase(); }

  function quizMap(C, cls, quizKey) {
    var map = {};
    list(C, cls, quizKey).forEach(function (q) { map[keyOf(q)] = q.href; });
    return map;
  }

  function itemHtml(item, cls, quizHref, mode) {
    var ext = isExternal(item.href) || isPdf(item.href);
    var attrs = ext ? ' target="_blank" rel="noopener"' : "";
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
        : '<li class="item is-empty">Nothing added yet.</li>';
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
      el.innerHTML = label ? 'Latest · <b>' + esc(label) + "</b>" : "";
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-card-count]"), function (el) {
      var cls = el.getAttribute("data-card-count");
      var notes = list(C, cls, "monthlyNotes").length + list(C, cls, "dailyNotes").length;
      var tests = list(C, cls, "dailyQuiz").length + list(C, cls, "monthlyQuiz").length;
      var bits = [];
      if (notes) bits.push(notes + (notes === 1 ? " note" : " notes"));
      if (tests) bits.push(tests + (tests === 1 ? " test" : " tests"));
      el.textContent = bits.length ? bits.join(" · ") : "0 notes · 0 tests";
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
    Array.prototype.forEach.call(document.querySelectorAll("[data-list], [data-latest], [data-daily-videos]"), function (el) {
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

  // Daily videos: one row per day, carrying that day's video (and notes when they come)
  var DAYS_PER = 12;
  var MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  var MON_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var VIDEO_SKIP = /weekly|revision|complete|month|maha|special|live/i;

  // the current-affairs date a daily video carries, e.g. "24 Dec 2026"
  function dayOfTitle(title) {
    var t = String(title || "");
    if (!/daily current affairs/i.test(t) || VIDEO_SKIP.test(t)) return null;
    var m = /(\d{1,2})\s+([A-Za-z]{3,9})/.exec(t);
    if (!m) return null;
    var mi = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (mi == null) return null;
    var at = m.index + m[0].length;
    var y = /(20\d{2})/.exec(t.slice(at, at + 40));
    if (!y) return null;
    return parseInt(m[1], 10) + " " + MON_SHORT[mi] + " " + y[1];
  }

  function dateOf(label) {
    var m = /^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})$/.exec(String(label || "").trim());
    if (!m) return null;
    var mi = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (mi == null) return null;
    return Date.UTC(+m[3], mi, +m[1]);
  }

  function watchBtn(id) {
    return '<a class="act act-watch" href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 7.5v9l7.5-4.5Z"/></svg>Watch</a>';
  }

  function dailyRow(r, cls) {
    var actions = "";
    if (r.href) {
      var attrs = (isExternal(r.href) || isPdf(r.href)) ? ' target="_blank" rel="noopener"' : "";
      actions += '<a class="act act-read" href="' + esc(r.href) + '"' + attrs + ">Read</a>";
    }
    if (r.video) actions += watchBtn(r.video);
    var title = r.title || "Daily current affairs";
    return '<li class="item" data-cls="' + esc(cls) + '" data-title="' + esc(title) + '">' +
      '<span class="item-main">' +
        '<span class="item-when">' + esc(r.month) + "</span>" +
        '<span class="item-title">' + esc(title) + "</span>" +
      "</span>" +
      '<span class="item-actions">' + actions + "</span></li>";
  }

  function paintDaily(C, V) {
    var ul = document.querySelector("[data-daily-videos]");
    if (!ul) return;
    var cls = ul.getAttribute("data-daily-videos") || "crazyxyz";
    var more = document.querySelector("[data-video-more]");
    var rows = {}, order = [];

    ((C && C[cls] && C[cls].dailyNotes) || []).forEach(function (n) {
      var key = String(n.month || "").trim();
      if (!key || rows[key]) return;
      rows[key] = { month: key, title: n.title, href: n.href, video: null };
      order.push(key);
    });

    var pack = (V && V[cls]) || null;
    ((pack && pack.videos) || []).forEach(function (v) {
      var key = dayOfTitle(v.title);
      if (!key) return;
      if (!rows[key]) {
        rows[key] = { month: key, title: "Daily current affairs", href: "", video: v.id };
        order.push(key);
      } else if (!rows[key].video) {
        rows[key].video = v.id;
      }
    });

    order.sort(function (a, b) { return (dateOf(b) || 0) - (dateOf(a) || 0); });

    var badge = document.querySelector("[data-video-count]");
    if (badge) badge.textContent = order.length;
    if (!order.length) {
      ul.innerHTML = '<li class="item is-empty">Nothing added yet.</li>';
      return;
    }

    var shown = 0;
    function batch() {
      var next = order.slice(shown, shown + DAYS_PER);
      ul.insertAdjacentHTML("beforeend", next.map(function (k) { return dailyRow(rows[k], cls); }).join(""));
      shown += next.length;
      if (!more) return;
      if (shown >= order.length) {
        more.hidden = true;
      } else {
        more.hidden = false;
        more.textContent = "Show " + Math.min(DAYS_PER, order.length - shown) + " more days";
      }
    }
    batch();
    if (more) more.addEventListener("click", batch);
  }

  var contentP = fetch("content.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  var videosP = document.querySelector("[data-daily-videos]")
    ? fetch("videos.json", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    : Promise.resolve(null);

  Promise.all([contentP, videosP])
    .then(function (res) { paint(res[0]); paintDaily(res[0], res[1]); })
    .catch(fail);
})();
