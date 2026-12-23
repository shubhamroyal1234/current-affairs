# Shubham Kumar · Current Affairs Notes

My own website - current affairs notes for every month, and short tests on the same topics.

## What is in here

| File | What it is |
|---|---|
| `index.html` | Home page |
| `notes.html` | List of all months' notes |
| `notes/may-2026.html` | May 2026 notes |
| `notes/apr-2026.html` | April 2026 notes |
| `quiz.html` | List of all tests |
| `quiz/may-2026.html` | 10-question test (one file, loads nothing from outside) |
| `about.html` | About me |
| `assets/style.css` | Styling for the whole site |
| `assets/mark.svg` | Small logo (favicon) |

## Adding a new month

1. **Notes:** copy `notes/may-2026.html` to `notes/jun-2026.html`, change the month at the top,
   and write your topics below. The note text is in Hindi; the page around it is in English.
2. **Quiz:** copy `quiz/may-2026.html` to `quiz/jun-2026.html`.
   Near the top of the script there is `var QS = [...]` - put your questions in it:
   `q` = question, `opts` = the four options, `ans` = number of the right option (0 = A, 1 = B, 2 = C, 3 = D),
   `point` = the main point. The timer, the palette, the scoring and the three tabs all keep working.
3. **List them:** add one card each to `notes.html` and `quiz.html`, like the ones already there.

## Publishing on GitHub Pages (one time)

1. Create a new repository on GitHub called `current-affairs`, set it to Public.
2. Upload all the files in this folder (or push them with `git push`).
3. In the repository open **Settings → Pages**, set Source to `Deploy from a branch`,
   Branch to `main` and folder to `/ (root)`, then Save.
4. In a minute or two the site is live at:
   `https://shubhamroyal1234.github.io/current-affairs/`

To add a month later, just upload the new file - the site updates on its own.

## Notes

- Every quiz is a separate, complete file - nothing is loaded from outside, it works offline too.
- Name, email and other details are in `about.html`; change them there.
