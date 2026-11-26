/*
 * AI StudyCheck — screens and flow (v0.3, Week 3)
 * ------------------------------------------------------------
 * Design: modern and calm. The AI response is shown as a chat
 * message marked "Not checked yet", and the chosen answer is marked
 * with a highlighter, like a student marks a line in their notes.
 *
 * Screen flow from Week 1 (Appendix B):
 *   Welcome + consent -> Background -> Pre-test -> [Learning] -> [Post-test] -> Results
 *
 * Handwritten notes: during the Pre-test they are neutral (they never
 * point to a strategy or an answer, so they do not change what the
 * Pre-test measures). Area-specific tips appear only on the Results
 * screen.
 */
(function () {
  'use strict';

  var DATA = window.AISC_DATA;
  var Scoring = window.AISC_Scoring;
  var Store = window.AISC_Store;

  var app = document.getElementById('app');
  var flowEl = document.getElementById('flow');
  var LETTERS = ['A', 'B', 'C', 'D'];

  /* Draft list for the Background Questionnaire (Week 1, Appendix E).
     Only faculty and department are asked. To be confirmed by the team. */
  var FACULTIES = {
    'Engineering': ['Civil Engineering', 'Computer Engineering', 'Electrical and Electronics Engineering',
      'Industrial Engineering', 'Materials Science and Nanotechnology Engineering', 'Mechanical Engineering'],
    'Architecture': ['Architecture'],
    'Managerial Sciences': ['Business Administration', 'Economics', 'Political Science and International Relations'],
    'Life and Natural Sciences': ['Bioengineering', 'Molecular Biology and Genetics'],
    'Humanities and Social Sciences': ['Psychology']
  };

  var AREA_LINES = {
    num: 'Totals, rates and calculations',
    tech: 'How a system really works',
    src: 'Where the evidence comes from',
    sci: 'Change, cause and comparison'
  };

  /* Neutral notes for the Pre-test (one per question). */
  var NOTES = [
    'read the claim word by word',
    'everything you need is on this page',
    'sounding sure ≠ being right',
    'halfway there!',
    'compare the claim with the facts',
    'no department knowledge needed',
    'almost done',
    'last one, trust your own check'
  ];

  /* Area tips, shown only on the Results screen. */
  var TIPS = {
    num: 'tip: compare rates, not totals',
    tech: 'tip: ask what it really measures',
    src: 'tip: trace it back to the original',
    sci: 'tip: look for a comparison group'
  };

  var STEPS = [
    { key: 'welcome', label: 'Welcome' },
    { key: 'background', label: 'About you' },
    { key: 'pre', label: 'Pre-test' },
    { key: 'learning', label: 'Learning', soon: true },
    { key: 'post', label: 'Post-test', soon: true },
    { key: 'results', label: 'Results' }
  ];

  var session = null;
  var screen = null;
  var qStartedAt = 0;

  /* ---------------- helpers ---------------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function preQuestions() { return DATA.getTest('pre'); }

  function render(html, stepKey) {
    app.innerHTML = html;
    renderFlow(stepKey);
    window.scrollTo(0, 0);
    var h = app.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  function renderFlow(stepKey) {
    var idx = STEPS.findIndex(function (s) { return s.key === stepKey; });
    flowEl.parentElement.hidden = stepKey === 'sessions';
    flowEl.innerHTML = STEPS.map(function (s, i) {
      var state = s.soon ? 'soon' : i < idx ? 'done' : i === idx ? 'current' : 'next';
      if (s.soon && i < idx) state = 'skipped';
      return '<li class="flow__step is-' + state + '"' + (state === 'current' ? ' aria-current="step"' : '') +
        (s.soon ? ' title="Coming in the next version"' : '') + '>' +
        '<span class="flow__dot" aria-hidden="true">' + (state === 'done' ? '✓' : i + 1) + '</span>' +
        '<span class="flow__label">' + s.label + (s.soon ? ' <small>· soon</small>' : '') + '</span></li>';
    }).join('');
  }

  function aiBubble(text, extraTag) {
    return '<div class="bubble-row">' +
      '<span class="avatar" aria-hidden="true">AI</span>' +
      '<div class="bubble">' +
        '<div class="bubble__name"><span>AI assistant</span><span class="tag">' + (extraTag || 'Not checked yet') + '</span></div>' +
        '<p>' + esc(text) + '</p>' +
      '</div></div>';
  }

  function flushTime() {
    if (screen !== 'question' || !session || !qStartedAt) return;
    var q = preQuestions()[session.pre.index];
    session.pre.timeMs[q.id] = (session.pre.timeMs[q.id] || 0) + (Date.now() - qStartedAt);
    qStartedAt = Date.now();
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  function confirmDialog(title, text, okLabel) {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog');
      d.className = 'dialog';
      d.innerHTML = '<form method="dialog"><h2 class="dialog__title">' + esc(title) + '</h2>' +
        '<p class="muted">' + esc(text) + '</p><div class="dialog__actions">' +
        '<button class="btn btn--ghost" value="cancel">Go back</button>' +
        '<button class="btn btn--primary" value="ok" autofocus>' + esc(okLabel) + '</button></div></form>';
      document.body.appendChild(d);
      d.addEventListener('close', function () { resolve(d.returnValue === 'ok'); d.remove(); });
      d.showModal();
    });
  }

  /* ---------------- Welcome ---------------- */

  function showWelcome() {
    screen = 'welcome';
    var cur = Store.current();
    var resumable = cur && !cur.pre.completedAt;
    var finished = cur && cur.pre.completedAt;

    var areas = Object.keys(DATA.categories).map(function (k, i) {
      return '<li><b>Area ' + (i + 1) + '</b><span>' + esc(DATA.categories[k].name) + '</span><em>' + AREA_LINES[k] + '</em></li>';
    }).join('');

    var resumeBox = '';
    if (resumable) {
      var done = Object.keys(cur.pre.answers).length;
      resumeBox = '<section class="card card--notice" aria-labelledby="resume-h">' +
        '<h2 id="resume-h" class="card__title">Welcome back</h2>' +
        '<p class="muted">Your session <span class="code">' + esc(cur.id) + '</span> has ' + done + ' of 8 answers saved.</p>' +
        '<div class="row"><button class="btn btn--primary" data-action="resume">Continue where I left off</button>' +
        '<button class="btn btn--ghost" data-action="discard">Start over</button></div></section>';
    } else if (finished) {
      resumeBox = '<section class="card card--notice">' +
        '<h2 class="card__title">You already finished the Pre-test</h2>' +
        '<p class="muted">Session <span class="code">' + esc(cur.id) + '</span> is saved.</p>' +
        '<div class="row"><button class="btn btn--primary" data-action="see-results">See my results</button>' +
        '<button class="btn btn--ghost" data-action="new">Start a new session</button></div></section>';
    }

    render(
      '<section class="hero">' +
        '<div>' +
          '<p class="eyebrow">GLB300 · Group 5</p>' +
          '<h1>Can you check an AI answer <span class="mark">before you trust it?</span></h1>' +
          '<p class="lead">AI tools often sound sure, even when they are only partly right. ' +
          'Read short situations from student life, see what an AI said, and decide what the facts really support.</p>' +
          '<ul class="facts">' +
            '<li><strong>8</strong> short questions</li>' +
            '<li><strong>~10</strong> minutes</li>' +
            '<li><strong>Anonymous</strong>, no name or email</li>' +
          '</ul>' +
        '</div>' +
        '<div class="demo" aria-hidden="true">' +
          aiBubble('This study app has 4.8 stars from 10,000 reviews, so it will definitely raise your grades.') +
          '<p class="hand demo__note">hmm… do stars measure grades?</p>' +
        '</div>' +
      '</section>' +
      resumeBox +
      '<h2 class="section-title">Four ways to check an AI answer <span class="muted small">2 questions each</span></h2>' +
      '<ul class="areas">' + areas + '</ul>' +
      (resumable || finished ? '' :
      '<section class="card" aria-labelledby="consent-h" style="margin-top:28px">' +
        '<h2 id="consent-h" class="card__title">Before you start</h2>' +
        '<ul class="ticks">' +
          '<li>Taking part is voluntary. You can stop at any time.</li>' +
          '<li>We only ask for your faculty and department.</li>' +
          '<li>Your answers are saved under a random code, like <span class="code">S-7KQ2MD</span>.</li>' +
          '<li>Results are reported only as group totals; small groups are not shown separately.</li>' +
          '<li>There are no trick questions and no department knowledge is needed.</li>' +
        '</ul>' +
        '<label class="check"><input type="checkbox" id="consent"> ' +
          '<span>I have read this and I agree to take part.</span></label>' +
        '<div class="row row--end"><button class="btn btn--primary btn--lg" id="start" disabled>Start</button></div>' +
      '</section>'),
      'welcome'
    );

    var c = document.getElementById('consent');
    if (c) {
      var startBtn = document.getElementById('start');
      c.addEventListener('change', function () { startBtn.disabled = !c.checked; });
      startBtn.addEventListener('click', function () {
        session = Store.create(DATA.version);
        showBackground();
      });
    }
  }

  /* ---------------- Background ---------------- */

  function showBackground() {
    screen = 'background';
    var bg = session.background;
    var facOpts = Object.keys(FACULTIES).map(function (f) {
      return '<option' + (bg.faculty === f ? ' selected' : '') + '>' + esc(f) + '</option>';
    }).join('');

    render(
      '<section class="card narrow" style="margin-top:24px">' +
        '<p class="eyebrow">Step 2</p>' +
        '<h2 class="h-lg">A little about you</h2>' +
        '<p class="muted">This helps us see if the questions are fair for every department. Nothing else is asked.</p>' +
        '<form id="bg-form" class="form" novalidate>' +
          '<label class="field"><span>Faculty</span>' +
            '<select id="faculty" required><option value="">Choose your faculty</option>' + facOpts + '</select></label>' +
          '<label class="field"><span>Department</span>' +
            '<select id="department" required disabled><option value="">Choose your faculty first</option></select></label>' +
          '<div class="row row--between" style="margin-top:6px">' +
            '<button type="button" class="btn btn--ghost" data-action="home">Back</button>' +
            '<button type="submit" class="btn btn--primary" id="bg-next" disabled>Continue to the Pre-test</button>' +
          '</div>' +
        '</form>' +
      '</section>',
      'background'
    );

    var fac = document.getElementById('faculty');
    var dep = document.getElementById('department');
    var next = document.getElementById('bg-next');

    function fillDeps() {
      var list = FACULTIES[fac.value];
      if (!list) {
        dep.innerHTML = '<option value="">Choose your faculty first</option>';
        dep.disabled = true;
      } else {
        dep.innerHTML = '<option value="">Choose your department</option>' +
          list.concat(['Other']).map(function (d) {
            return '<option' + (bg.department === d ? ' selected' : '') + '>' + esc(d) + '</option>';
          }).join('');
        dep.disabled = false;
      }
      next.disabled = !(fac.value && dep.value);
    }
    fac.addEventListener('change', function () { bg.department = null; fillDeps(); });
    dep.addEventListener('change', function () { next.disabled = !(fac.value && dep.value); });
    fillDeps();

    document.getElementById('bg-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!fac.value || !dep.value) return;
      bg.faculty = fac.value;
      bg.department = dep.value;
      if (!session.pre.startedAt) session.pre.startedAt = new Date().toISOString();
      Store.save(session);
      showQuestion(session.pre.index || 0);
    });
  }

  /* ---------------- Question screen ---------------- */

  function renderScenario(blocks) {
    return blocks.map(function (b) {
      if (b.p) return '<p>' + esc(b.p) + '</p>';
      if (b.list) return '<ol class="scenario__list">' + b.list.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ol>';
      if (b.table) {
        return '<div class="table-wrap"><table class="data-table"><thead><tr>' +
          b.table.head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          b.table.rows.map(function (r) {
            return '<tr>' + r.map(function (c, i) {
              return i === 0 ? '<th scope="row">' + esc(c) + '</th>' : '<td>' + esc(c) + '</td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div>';
      }
      return '';
    }).join('');
  }

  function showQuestion(i) {
    flushTime();
    screen = 'question';
    var qs = preQuestions();
    session.pre.index = i;
    Store.save(session);

    var q = qs[i];
    var cat = DATA.categories[q.category];
    var saved = session.pre.answers[q.id];
    var isLast = i === qs.length - 1;

    var segs = qs.map(function (qq, k) {
      var cls = 'progress__seg' + (k === i ? ' is-current' : '') + (session.pre.answers[qq.id] ? ' is-answered' : '');
      return '<span class="' + cls + '"></span>';
    }).join('');

    var opts = LETTERS.map(function (L, k) {
      var checked = saved && saved.choice === L;
      return '<label class="option' + (checked ? ' is-selected' : '') + '">' +
        '<input type="radio" name="answer" value="' + L + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="option__key" aria-hidden="true">' + L + '</span>' +
        '<span class="option__text">' + esc(q.options[L]) + '</span>' +
        '<kbd class="option__kbd" aria-hidden="true">' + (k + 1) + '</kbd>' +
      '</label>';
    }).join('');

    render(
      '<div class="qhead">' +
        '<div class="qhead__meta">' +
          '<span class="qhead__count">' + (i + 1) + ' / ' + qs.length + '</span>' +
          '<span>' + esc(cat.name) + '</span>' +
        '</div>' +
        '<div class="progress" role="progressbar" aria-label="Pre-test progress" aria-valuemin="0" aria-valuemax="' + qs.length +
          '" aria-valuenow="' + Object.keys(session.pre.answers).length + '">' + segs + '</div>' +
      '</div>' +

      '<article class="question">' +
        '<h2 class="question__title">' + esc(q.title) + '</h2>' +
        '<section class="facts-box" aria-label="Situation">' + renderScenario(q.scenario) + '</section>' +

        '<section class="ai-block" aria-label="AI response">' +
          aiBubble(q.ai) +
          '<p class="hand ai-note" aria-hidden="true">' + esc(NOTES[i] || '') + '</p>' +
        '</section>' +

        '<form id="q-form" class="answer">' +
          '<fieldset><legend class="answer__q">' + esc(q.question) + '</legend>' +
            '<div class="options">' + opts + '</div>' +
          '</fieldset>' +
          '<p class="hint"><span id="saved" class="saved" aria-live="polite">' + (saved ? 'Saved' : '') + '</span>' +
            '<span>Choose one answer. You will see the correct answers at the end. ' +
            '<span class="hint__keys">Keys: 1–4 or A–D, Enter for next.</span></span></p>' +
          '<div class="row row--between nav">' +
            '<button type="button" class="btn btn--ghost" id="prev"' + (i === 0 ? ' disabled' : '') + '>Previous</button>' +
            '<button type="submit" class="btn btn--primary" id="next"' + (saved ? '' : ' disabled') + '>' +
              (isLast ? 'Finish Pre-test' : 'Next question') + '</button>' +
          '</div>' +
        '</form>' +
      '</article>',
      'pre'
    );

    qStartedAt = Date.now();

    var form = document.getElementById('q-form');
    var nextBtn = document.getElementById('next');
    var savedEl = document.getElementById('saved');

    function markSelected(L) {
      form.querySelectorAll('.option').forEach(function (o) {
        var inp = o.querySelector('input');
        inp.checked = inp.value === L;
        o.classList.toggle('sweep', inp.checked);
        o.classList.toggle('is-selected', inp.checked);
      });
    }

    form.addEventListener('change', function (e) {
      if (e.target.name !== 'answer') return;
      choose(e.target.value);
    });

    function choose(L) {
      var prev = session.pre.answers[q.id];
      if (prev && prev.choice === L) return;
      session.pre.answers[q.id] = {
        choice: L,
        changes: prev ? (prev.changes || 0) + 1 : 0,
        answeredAt: new Date().toISOString()
      };
      flushTime();
      Store.save(session);

      markSelected(L);
      nextBtn.disabled = false;
      savedEl.textContent = 'Saved';
      savedEl.classList.remove('pulse'); void savedEl.offsetWidth; savedEl.classList.add('pulse');
      var seg = app.querySelectorAll('.progress__seg')[i];
      if (seg) seg.className = 'progress__seg is-current is-answered';
      app.querySelector('.progress').setAttribute('aria-valuenow', Object.keys(session.pre.answers).length);
    }

    document.getElementById('prev').addEventListener('click', function () { if (i > 0) showQuestion(i - 1); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!session.pre.answers[q.id]) return;
      if (!isLast) return showQuestion(i + 1);
      finishPre();
    });

    // keyboard: 1–4 or A–D selects, Enter goes on
    showQuestion.keys = function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      var k = e.key.toUpperCase();
      if (k === 'ENTER') {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'button' && tag !== 'input' && tag !== 'a' && !nextBtn.disabled) { e.preventDefault(); nextBtn.click(); }
        return;
      }
      var idx = ['1', '2', '3', '4'].indexOf(k);
      if (idx === -1) idx = LETTERS.indexOf(k);
      if (idx > -1) {
        e.preventDefault();
        choose(LETTERS[idx]);
        form.querySelectorAll('input')[idx].focus();
      }
    };
  }

  function finishPre() {
    var qs = preQuestions();
    var r = Scoring.scoreTest(qs, session.pre.answers);
    if (!r.complete) {
      var firstEmpty = qs.findIndex(function (q) { return !session.pre.answers[q.id]; });
      return showQuestion(firstEmpty);
    }
    confirmDialog('Submit your Pre-test?', 'You answered all 8 questions. After you submit, the answers cannot be changed.', 'Submit')
      .then(function (ok) {
        if (!ok) return;
        flushTime();
        session.pre.completedAt = new Date().toISOString();
        Store.save(session);
        showResults();
      });
  }

  /* ---------------- Results ---------------- */

  function showResults() {
    screen = 'results';
    var qs = preQuestions();
    var r = Scoring.scoreTest(qs, session.pre.answers);
    var totalSec = Math.round(Object.keys(session.pre.timeMs).reduce(function (t, k) { return t + session.pre.timeMs[k]; }, 0) / 1000);
    var mins = Math.floor(totalSec / 60), secs = totalSec % 60;

    var title, note;
    if (r.correct >= 6) { title = 'Great start! You spotted most of the weak AI claims.'; note = 'sharp eye!'; }
    else if (r.correct >= 3) { title = 'Good start! Some AI claims slipped through.'; note = 'the next part helps with these'; }
    else { title = 'The AI was convincing today.'; note = 'that is what the learning part is for'; }

    var areas = Object.keys(DATA.categories).map(function (k) {
      var a = r.byCategory[k] || { correct: 0, total: 0 };
      var bars = '';
      for (var n = 0; n < a.total; n++) bars += '<span' + (n < a.correct ? ' class="is-on"' : '') + '></span>';
      return '<li class="area-row">' +
        '<span class="area-row__name">' + esc(DATA.categories[k].name) + '</span>' +
        '<span class="area-row__bar" aria-hidden="true">' + bars + '</span>' +
        '<span class="area-row__score"><strong>' + a.correct + '/' + a.total + '</strong> · ' + Scoring.areaLabel(a.correct, a.total) + '</span></li>';
    }).join('');

    var review = qs.map(function (q, k) {
      var it = r.items[k];
      return '<details class="review">' +
        '<summary><span class="review__no">' + (k + 1) + '</span>' +
          '<span class="review__title">' + esc(q.title) + '<small>' + esc(DATA.categories[q.category].name) + '</small></span>' +
          (it.isCorrect ? '<span class="pill pill--ok">Correct</span>' : '<span class="pill pill--no">Not quite</span>') +
        '</summary>' +
        '<div class="review__body">' +
          '<p class="review__ai">The AI said: “' + esc(q.ai) + '”</p>' +
          '<p><span class="muted">Your answer:</span> <strong>' + it.choice + ')</strong> ' + esc(q.options[it.choice]) + '</p>' +
          (it.isCorrect ? '' : '<p><span class="muted">Best answer:</span> <strong>' + q.answer + ')</strong> ' + esc(q.options[q.answer]) + '</p>') +
          '<p class="review__why"><strong>Why:</strong> ' + esc(q.reason) + '</p>' +
          '<p class="hand review__tip">' + TIPS[q.category] + '</p>' +
        '</div></details>';
    }).join('');

    render(
      '<section class="card result-hero">' +
        '<div class="score" id="score" style="--p:0" role="img" aria-label="' + r.correct + ' out of ' + r.total + ' correct">' +
          '<div class="score__inner"><div class="score__num"><span id="score-num">0</span><small>/' + r.total + '</small></div>' +
          '<div class="score__cap">correct</div></div>' +
        '</div>' +
        '<div>' +
          '<p class="eyebrow">Pre-test complete · answers saved</p>' +
          '<h2>' + title + '</h2>' +
          '<p class="hand result-hero__note">' + note + '</p>' +
          '<div class="meta-line">' +
            '<span>Code <span class="code">' + esc(session.id) + '</span></span>' +
            '<span>' + mins + ' min ' + secs + ' s</span>' +
            '<span>' + esc(session.background.department) + '</span>' +
          '</div>' +
          '<p class="muted small" style="margin:8px 0 0">Keep your code if you later want us to delete your answers.</p>' +
        '</div>' +
      '</section>' +

      '<h2 class="section-title">Score by area <span class="muted small">a Pre-test shows where you start, not a grade</span></h2>' +
      '<ul class="area-rows">' + areas + '</ul>' +

      '<h2 class="section-title">Look at each question again <button class="linkbtn" data-action="toggle-all">Open all</button></h2>' +
      '<div class="reviews">' + review + '</div>' +

      '<section class="card card--soft" style="margin-top:28px">' +
        '<h2 class="card__title">Coming in the next version</h2>' +
        '<ol class="next-steps">' +
          '<li><strong>Short Learning Section</strong>: four worked examples, one for each area.</li>' +
          '<li><strong>Post-test</strong>: eight new questions that test the same skills in new situations.</li>' +
          '<li><strong>Your change</strong>: Post-test score − Pre-test score, for each area.</li>' +
        '</ol>' +
      '</section>' +

      '<div class="row row--between" style="margin-top:20px">' +
        '<button class="btn btn--ghost" data-action="download-me">Download my answers (.json)</button>' +
        '<button class="btn btn--primary" data-action="new">Start a new session</button>' +
      '</div>',
      'results'
    );

    // animate the score ring and number
    var ring = document.getElementById('score');
    var numEl = document.getElementById('score-num');
    var target = r.total ? (r.correct / r.total) * 100 : 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { ring.style.setProperty('--p', target); numEl.textContent = r.correct; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / 900, 1);
      var e = 1 - Math.pow(1 - t, 3);
      ring.style.setProperty('--p', (target * e).toFixed(2));
      numEl.textContent = Math.round(r.correct * e);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- Team view: saved sessions ---------------- */

  function showSessions() {
    flushTime();
    screen = 'sessions';
    var all = Store.list();
    var qs = preQuestions();
    var finished = all.filter(function (s) { return s.pre.completedAt; });
    var avg = finished.length ? (finished.reduce(function (t, s) {
      return t + Scoring.scoreTest(qs, s.pre.answers).correct;
    }, 0) / finished.length).toFixed(1) : '—';

    var rows = all.map(function (s) {
      var r = Scoring.scoreTest(qs, s.pre.answers);
      return '<tr><th scope="row"><code>' + esc(s.id) + '</code></th>' +
        '<td>' + esc(s.background.department || '—') + '</td>' +
        '<td>' + fmtDate(s.createdAt) + '</td>' +
        '<td>' + (s.pre.completedAt ? '<span class="status status--ok">Finished</span>' :
          '<span class="status status--open">Unfinished ' + r.answered + '/8</span>') + '</td>' +
        '<td class="num">' + (s.pre.completedAt ? r.correct + '/8' : '—') + '</td></tr>';
    }).join('');

    render(
      '<section class="card" style="margin-top:24px">' +
        '<p class="eyebrow">Team view</p>' +
        '<h2 class="h-lg">Saved sessions</h2>' +
        '<p class="muted">In this version sessions are saved in this browser only. Unfinished sessions are listed but not exported.</p>' +
        '<ul class="stats">' +
          '<li><strong>' + all.length + '</strong><span>sessions</span></li>' +
          '<li><strong>' + finished.length + '</strong><span>finished</span></li>' +
          '<li><strong>' + avg + '</strong><span>average Pre-test score</span></li>' +
        '</ul>' +
        (all.length ? '<div class="table-wrap"><table class="data-table"><thead><tr>' +
          '<th scope="col">Session</th><th scope="col">Department</th><th scope="col">Started</th>' +
          '<th scope="col">Status</th><th scope="col" class="num">Pre-test</th></tr></thead><tbody>' + rows +
          '</tbody></table></div>' : '<p class="empty">No sessions yet. Finished sessions will appear here.</p>') +
        '<div class="row row--between" style="margin-top:20px">' +
          '<button class="btn btn--ghost" data-action="home">Back to the app</button>' +
          '<span class="row">' +
            '<button class="btn btn--danger" data-action="wipe"' + (all.length ? '' : ' disabled') + '>Delete all</button>' +
            '<button class="btn btn--primary" data-action="export"' + (finished.length ? '' : ' disabled') + '>Export finished (.csv)</button>' +
          '</span>' +
        '</div>' +
      '</section>',
      'sessions'
    );
  }

  /* ---------------- global actions ---------------- */

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action]');
    if (!t) return;
    var a = t.getAttribute('data-action');

    if (a === 'home') {
      e.preventDefault(); flushTime(); if (session) Store.save(session);
      if (location.hash) { location.hash = ''; return; }
      showWelcome();
    }
    if (a === 'resume') { session = Store.current(); session.background.faculty ? showQuestion(session.pre.index || 0) : showBackground(); }
    if (a === 'discard' || a === 'new') { Store.clearCurrent(); session = null; showWelcome(); }
    if (a === 'see-results') { session = Store.current(); showResults(); }
    if (a === 'toggle-all') {
      var ds = app.querySelectorAll('details.review');
      var open = Array.prototype.some.call(ds, function (d) { return !d.open; });
      ds.forEach(function (d) { d.open = open; });
      t.textContent = open ? 'Close all' : 'Open all';
    }
    if (a === 'download-me') download(session.id + '.json', JSON.stringify(session, null, 2), 'application/json');
    if (a === 'export') {
      var stamp = new Date().toISOString().slice(0, 10);
      download('aistudycheck-pretest-' + stamp + '.csv', Store.toCSV(Store.list(), DATA, Scoring), 'text/csv');
    }
    if (a === 'wipe') {
      confirmDialog('Delete all saved sessions?', 'This removes every session saved in this browser. It cannot be undone.', 'Delete all')
        .then(function (ok) { if (ok) { Store.removeAll(); session = null; showSessions(); } });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (screen !== 'question' || !showQuestion.keys) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'select' || tag === 'textarea' || (tag === 'input' && e.target.type === 'text')) return;
    showQuestion.keys(e);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && session) { flushTime(); Store.save(session); }
  });

  function route() {
    if (location.hash === '#sessions') return showSessions();
    session = Store.current();
    showWelcome();
  }
  window.addEventListener('hashchange', route);
  route();
})();
