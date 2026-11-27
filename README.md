# AI StudyCheck — v0.3 (Week 3 prototype)

GLB300 · Project Group 5. A short web app that measures how students check
AI-generated answers. This is the **first working version**.

## Design

Modern, calm and easy to read, with one light theme. The AI response is shown as a
chat message marked "Not checked yet", and the chosen answer is marked with a
highlighter, like a student marks a line in their notes.

Small handwritten notes are **neutral during the Pre-test** (e.g. "read the claim word
by word"), so they do not give away a strategy or an answer. Area tips
("compare rates, not totals") appear only on the Results screen.

Fonts: Instrument Sans and Caveat (handwriting) from Google Fonts, with system fallbacks
when offline.

## What works

| Screen | What it does |
|---|---|
| Welcome | Explains the study, four verification areas, consent checkbox |
| About you | Faculty → department (only these two are asked) |
| Pre-test | 8 Week 2 questions: situation, AI response, question, 4 options |
| Results | Total score, score per area (0–2), each question with the best answer and the reason |
| Team view (`#sessions`) | All saved sessions, average score, CSV export of finished sessions |

- Every answer is saved the moment it is chosen (localStorage), with time spent and answer changes.
- If the browser is closed, the session can be continued from the same question.
- Anonymous session code (`S-XXXXXX`); no names, emails or student numbers.
- Unfinished sessions are listed but not exported.
- Keyboard: `1–4` / `A–D` choose, `Enter` goes on. Works on phones.
- Learning Section and Post-test are shown in the step bar as "next version".
  The 8 Post-test questions are already in `js/questions.js`.

## Getting started

You only need a web browser (Chrome, Edge, Firefox or Safari). There is nothing to
install: the app is plain HTML, CSS and JavaScript, with no build step and no server code.

### 1. Get the code

**Option A: download a ZIP (no Git needed)**

1. On this GitHub page, click the green **Code** button → **Download ZIP**.
2. Unzip the file (right-click → **Extract All** on Windows).
   Do not open the files from inside the ZIP, or the CSS and JavaScript will not load.

**Option B: with Git**

```
git clone https://github.com/enesotlu/ai-studycheck.git
cd ai-studycheck
```

### 2. Open the app

Double-click `index.html`. The app opens in your browser and works offline
(only the fonts need the internet; without it the app uses system fonts).

If your browser blocks saving for files opened from disk, run a small local server
instead (needs [Python 3](https://www.python.org/downloads/)):

```
python -m http.server 8765
```

Then open http://localhost:8765 in your browser. Stop the server with `Ctrl + C`.

### 3. Try the flow

1. **Welcome**: tick the consent box and press **Start**.
2. **About you**: choose a faculty and department.
3. **Pre-test**: answer the 8 questions (keys `1–4` or `A–D`, `Enter` for next).
   Close the tab in the middle and open it again: the app offers to continue.
4. **Results**: see the score per area and open each question to read the reason.
5. **Saved sessions**: click **Saved sessions (team)** at the bottom of the page
   (or add `#sessions` to the address) to see all sessions and export them as CSV.

### 4. Reset the data

Answers are saved in your own browser (localStorage). To start clean, open
**Saved sessions (team)** and press **Delete all**. Clearing the browser's site data
for this page does the same.

### 5. Share the app as one file

To send the app on WhatsApp or by e-mail as a single file:

```
python build_single_file.py
```

This creates `dist/AI_StudyCheck.html`, with all CSS and JavaScript inside it.
The receiver only double-clicks it. Run the command again after every change.

### 6. Change the questions

All questions are in `js/questions.js`. Each question has `scenario`, `ai`, `question`,
`options` (A–D), `answer` and `reason`. The order in each test is set in `tests.pre.order`
and `tests.post.order`. After a change, run the tests (below) to check that every test
still has 8 questions, 2 per area, and a valid answer key.

### 7. Put it online (optional)

The app is a static site, so any free static host works:

- **GitHub Pages**: repository **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
  The link appears on the same page after a minute.
- **Netlify Drop**: drag the project folder onto https://app.netlify.com/drop.

Note: in this version each visitor's answers stay in their own browser.
Collecting answers from many people needs shared storage (see *Next steps*).

## Tests

You need [Node.js](https://nodejs.org/) 18 or newer.

```
node --test tests/scoring.test.js
```

Checks: 8 questions per test and 2 per area, answer key equal to the Week 2 report,
scoring for all-correct / all-wrong / mixed / blank answers, and Post − Pre change
(only for finished tests).

## Files

```
index.html          page shell
css/style.css       design (no framework)
js/questions.js     all 16 Week 2 questions + answer key   (data)
js/scoring.js       scoring rules, pure functions          (data and scoring)
js/storage.js       answer recording, sessions, CSV export (data and scoring)
js/app.js           screens and flow                       (user interface)
tests/              node tests for data and scoring
build_single_file.py  makes dist/AI_StudyCheck.html (one shareable file)
```

## Next steps

- Short Learning Section screens (4 annotated scenarios from Week 3 content)
- Post-test screen (same question screen, `post` data) and Pre/Post change on Results
- Shared online storage for the pilot (now data stays in one browser)
- Free hosting (GitHub Pages / Netlify) so volunteers can open a link
