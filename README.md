# Shubham Kumar · Current Affairs

My own site: current affairs notes and tests for two classes - Parcham and Utkarsh.
Each class has monthly notes, daily notes, monthly quizzes and daily quizzes.

## Files

| File / folder | What it is |
|---|---|
| `index.html` | Home page |
| `parcham.html`, `utkarsh.html` | The two class sections |
| `about.html` | About me |
| `style.css` | Styling for the whole site |
| `mark.svg` | Small logo (favicon) |
| `content.js` | **The list of every note and test.** Add a file here and it shows up on the site |
| `site.js` | Draws those lists on the pages (no need to touch) |
| `files/parcham/monthly/` | Parcham monthly notes, as PDF |
| `files/parcham/daily/` | Parcham daily notes, as PDF |
| `files/utkarsh/monthly/`, `files/utkarsh/daily/` | Same for Utkarsh |
| `parcham-quiz-*.html` | The full-set tests, one file per month |

## Adding a note (PDF)

1. Upload the PDF into the right folder, for example `files/parcham/monthly/jun-2026.pdf`.
   On GitHub: open that folder, **Add file → Upload files**, drop the PDF, **Commit changes**.
2. Open `content.js` and add one line to the right list:

```js
{ month: "June 2026", title: "June 2026 current affairs", href: "files/parcham/monthly/jun-2026.pdf", note: "PDF", added: "2026-12-28" }
```

That is all - the file appears on the class page and in Latest.

A PDF opens in the browser for reading (tap it and it reads in the tab). If a month gets old
and the repo gets heavy, upload that PDF to Google Drive instead and put the Drive link in `href`.

## Adding a test

Upload the quiz HTML file to the top folder (e.g. `parcham-quiz-jul-2026.html`) and add a line
to `monthlyQuiz` in `content.js` with its path as `href`.

## Size

GitHub Pages allows about 1 GB per site. Each monthly PDF is about 10 MB, so a full year of both
classes is roughly 240 MB plus the tests. When it gets close, move the oldest months to Drive and
change their `href` to the Drive link - nothing else on the site has to change.

## Publishing

Settings → Pages → Source: `Deploy from a branch`, Branch `main`, folder `/ (root)`, Save.
The site is live at `https://shubhamroyal1234.github.io/current-affairs/`.
