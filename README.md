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

## Run it

Open `index.html` in a browser. Nothing to install.

Or with a local server:

```
python -m http.server 8765
```

then go to http://localhost:8765.

## Tests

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
```

## Next steps

- Short Learning Section screens (4 annotated scenarios from Week 3 content)
- Post-test screen (same question screen, `post` data) and Pre/Post change on Results
- Shared online storage for the pilot (now data stays in one browser)
- Free hosting (GitHub Pages / Netlify) so volunteers can open a link
