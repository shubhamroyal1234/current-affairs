(function () {
  var C = window.CONTENT || {};
  var LABELS = {
    monthlyNotes: "Notes",
    dailyNotes: "Notes",
    dailyQuiz: "Test",
    monthlyQuiz: "Test"
  };
  var TITLES = {
    monthlyNotes: "Monthly notes",
    dailyNotes: "Daily notes",
    dailyQuiz: "Daily quiz",
    monthlyQuiz: "Monthly quiz"
  };

  function list(cls, key) {
    return (C[cls] && C[cls][key]) || [];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function isExternal(href) { return /^https?:/i.test(href || ""); }
  function isPdf(href) { return /\.pdf($|\?)/i.test(href || ""); }

  function rowHtml(item, when) {
    var ext = isExternal(item.href) || isPdf(item.href);
    var attrs = ext ? ' target="_blank" rel="noopener"' : "";
    return '<li><a class="row" href="' + esc(item.href) + '"' + attrs + ">" +
      '<span class="row-when">' + esc(when || item.month || "") + "</span>" +
      "<span><span class=\"row-title\">" + esc(item.title) + "</span>" +
      (item.note ? '<span class="row-sub">' + esc(item.note) + "</span>" : "") +
      "</span>" +
      '<span class="row-go">→</span></a></li>';
  }

  // Lists: <ul data-list="parcham.monthlyNotes">
  Array.prototype.forEach.call(document.querySelectorAll("[data-list]"), function (ul) {
    var parts = ul.getAttribute("data-list").split(".");
    var items = list(parts[0], parts[1]);
    var countEl = document.querySelector('[data-count="' + ul.getAttribute("data-list") + '"]');
    if (countEl) countEl.textContent = items.length;
    ul.innerHTML = items.length
      ? items.map(function (it) { return rowHtml(it); }).join("")
      : '<li class="empty-row">Nothing added yet.</li>';
  });

  // Counts on the home cards: data-card-count="parcham"
  Array.prototype.forEach.call(document.querySelectorAll("[data-card-count]"), function (el) {
    var cls = el.getAttribute("data-card-count");
    var notes = list(cls, "monthlyNotes").length + list(cls, "dailyNotes").length;
    var tests = list(cls, "dailyQuiz").length + list(cls, "monthlyQuiz").length;
    var bits = [];
    if (notes) bits.push(notes + (notes === 1 ? " note" : " notes"));
    if (tests) bits.push(tests + (tests === 1 ? " test" : " tests"));
    el.textContent = bits.length ? bits.join(" · ") : "No files yet";
  });

  // Latest: <ul data-latest="3">
  Array.prototype.forEach.call(document.querySelectorAll("[data-latest]"), function (ul) {
    var n = parseInt(ul.getAttribute("data-latest"), 10) || 3;
    var all = [];
    ["parcham", "utkarsh"].forEach(function (cls) {
      Object.keys(TITLES).forEach(function (key) {
        list(cls, key).forEach(function (it) {
          all.push({ cls: cls, key: key, it: it });
        });
      });
    });
    all.sort(function (a, b) {
      return String(b.it.added || "").localeCompare(String(a.it.added || ""));
    });
    all = all.slice(0, n);
    ul.innerHTML = all.map(function (x) {
      var when = (x.cls === "parcham" ? "Parcham" : "Utkarsh") + " · " + LABELS[x.key];
      return rowHtml(x.it, when);
    }).join("");
  });
})();
