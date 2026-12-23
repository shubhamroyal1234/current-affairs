// Site ka content index.
// Naya file add karna ho to file upload karo, phir neeche wali list mein ek line add kar do.
// month = jo dikhega, title = file ka naam, href = file ka path (ya Drive ka poora link),
// note = chhoti si line, added = kis din daala (Latest isi se banta hai).
// Bahar ka link (Drive) dena ho to href mein poora https:// link daal do.

window.CONTENT = {
  parcham: {
    monthlyNotes: [
      { month: "May 2026", title: "May 2026 current affairs", href: "files/parcham/monthly/may-2026.pdf", note: "6 sections · PDF", added: "2026-12-23" },
      { month: "April 2026", title: "April 2026 current affairs", href: "files/parcham/monthly/apr-2026.pdf", note: "4 sections · PDF", added: "2026-12-23" }
    ],
    dailyNotes: [],
    dailyQuiz: [],
    monthlyQuiz: [
      { month: "June 2026", title: "Full set · 485 questions", href: "parcham-quiz-jun-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" },
      { month: "May 2026", title: "Full set · 550 questions", href: "parcham-quiz-may-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" },
      { month: "April 2026", title: "Full set · 450 questions", href: "parcham-quiz-apr-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" },
      { month: "March 2026", title: "Full set · 420 questions", href: "parcham-quiz-mar-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" },
      { month: "February 2026", title: "Full set · 380 questions", href: "parcham-quiz-feb-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" },
      { month: "January 2026", title: "Full set · 399 questions", href: "parcham-quiz-jan-2026.html", note: "Every question from the book · one minute per question", added: "2026-12-23" }
    ]
  },
  utkarsh: {
    monthlyNotes: [],
    dailyNotes: [],
    dailyQuiz: [],
    monthlyQuiz: []
  }
};
