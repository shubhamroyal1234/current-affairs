(function () {
  var LABELS = { monthlyNotes: "Notes", dailyNotes: "Notes", dailyQuiz: "Test", monthlyQuiz: "Test" };
  var TITLES = { monthlyNotes: "Monthly notes", dailyNotes: "Daily notes", dailyQuiz: "Daily quiz", monthlyQuiz: "Monthly quiz" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function isExternal(href) { return /^https?:/i.test(href || ""); }
  function isPdf(href) { return /\.pdf($|\?)/i.test(href || ""); }
  function target(href) {
    if (isPdf(href)) return "pdf.html?f=" + encodeURIComponent(href);
    return href;
  }
  function rowHtml(item, when) {
    var ext = isExternal(item.href);
    var attrs = ext ? ' target="_blank" rel="noopener"' : "";
    return '<li><a class="row" href="' + esc(target(item.href)) + '"' + attrs + ">" +
      '<span class="row-when">' + esc(when || item.month || "") + "</span>" +
      '<span><span class="row-title">' + esc(item.title) + "</span>" +
      (item.note ? '<span class="row-sub">' + esc(item.note) + "</span>" : "") +
      "</span>" +
      '<span class="row-go">→</span></a></li>';
  }
  function list(C, cls, key) { return (C[cls] && C[cls][key]) || []; }

  function paint(C) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-list]"), function (ul) {
      var parts = ul.getAttribute("data-list").split(".");
      var items = list(C, parts[0], parts[1]);
      var countEl = document.querySelector('[data-count="' + ul.getAttribute("data-list") + '"]');
      if (countEl) countEl.textContent = items.length;
      ul.innerHTML = items.length
        ? items.map(function (it) { return rowHtml(it); }).join("")
        : '<li class="empty">Nothing added yet.</li>';
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-card-count]"), function (el) {
      var cls = el.getAttribute("data-card-count");
      var notes = list(C, cls, "monthlyNotes").length + list(C, cls, "dailyNotes").length;
      var tests = list(C, cls, "dailyQuiz").length + list(C, cls, "monthlyQuiz").length;
      var bits = [];
      if (notes) bits.push(notes + (notes === 1 ? " note" : " notes"));
      if (tests) bits.push(tests + (tests === 1 ? " test" : " tests"));
      el.textContent = bits.length ? bits.join(" · ") : "No files yet";
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-latest]"), function (ul) {
      var n = parseInt(ul.getAttribute("data-latest"), 10) || 4;
      var all = [];
      ["parcham", "utkarsh"].forEach(function (cls) {
        Object.keys(TITLES).forEach(function (key) {
          list(C, cls, key).forEach(function (it) { all.push({ cls: cls, key: key, it: it }); });
        });
      });
      all.sort(function (a, b) { return String(b.it.added || "").localeCompare(String(a.it.added || "")); });
      ul.innerHTML = all.slice(0, n).map(function (x) {
        return rowHtml(x.it, (x.cls === "parcham" ? "Parcham" : "Utkarsh") + " · " + LABELS[x.key]);
      }).join("");
    });
  }

  function fail() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-list], [data-latest]"), function (el) {
      el.innerHTML = '<li class="empty">The list could not load. Refresh the page.</li>';
    });
  }

  fetch("content.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(paint)
    .catch(fail);
})();
