/*
 * AI StudyCheck — answer recording (v0.1, Week 3)
 * ------------------------------------------------------------
 * Data rules (Week 2, Appendix C):
 *  - No user accounts, no names, no emails, no student numbers.
 *  - Each participant gets a random anonymous session code.
 *  - Every answer is saved the moment it is selected, so closing the
 *    browser does not lose the session; it can be continued.
 *  - Unfinished sessions are kept but marked, and are left out of
 *    the exported results.
 *
 * In this first version the data is kept in the browser
 * (localStorage). Moving it to a shared online sheet/database is a
 * later step; the session format below stays the same.
 */
(function (root) {
  'use strict';

  var KEY = 'aisc.sessions.v1';
  var CURRENT = 'aisc.current.v1';

  /* Some browsers block localStorage for files opened from disk or in
     private mode. Then we keep the data in memory, so the app still
     works (answers are lost when the tab is closed). */
  var localStorage = (function () {
    try {
      var ls = root.localStorage;
      ls.setItem('aisc.test', '1');
      ls.removeItem('aisc.test');
      return ls;
    } catch (e) {
      var mem = {};
      return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
        setItem: function (k, v) { mem[k] = String(v); },
        removeItem: function (k) { delete mem[k]; }
      };
    }
  })();

  function readAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function writeAll(all) { localStorage.setItem(KEY, JSON.stringify(all)); }

  function newCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I
    var out = '';
    var rnd = new Uint32Array(6);
    (root.crypto || window.crypto).getRandomValues(rnd);
    for (var i = 0; i < 6; i++) out += chars[rnd[i] % chars.length];
    return 'S-' + out;
  }

  function create(appVersion) {
    var now = new Date().toISOString();
    var s = {
      id: newCode(),
      appVersion: appVersion,
      createdAt: now,
      updatedAt: now,
      consent: true,
      background: { faculty: null, department: null },
      pre: { index: 0, answers: {}, timeMs: {}, startedAt: null, completedAt: null }
    };
    save(s);
    localStorage.setItem(CURRENT, s.id);
    return s;
  }

  function save(s) {
    var all = readAll();
    s.updatedAt = new Date().toISOString();
    all[s.id] = s;
    writeAll(all);
  }

  function current() {
    var id = localStorage.getItem(CURRENT);
    if (!id) return null;
    return readAll()[id] || null;
  }

  function clearCurrent() { localStorage.removeItem(CURRENT); }

  function list() {
    var all = readAll();
    return Object.keys(all).map(function (k) { return all[k]; })
      .sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }

  function removeAll() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(CURRENT);
  }

  /** One row per finished session; answers + score per area. */
  function toCSV(sessions, data, scoring) {
    var pre = data.getTest('pre');
    var cats = Object.keys(data.categories);
    var head = ['session', 'faculty', 'department', 'started', 'finished', 'pre_total']
      .concat(cats.map(function (c) { return 'pre_' + c; }))
      .concat(pre.map(function (q) { return q.id; }))
      .concat(['pre_time_sec']);
    var rows = [head];

    sessions.filter(function (s) { return s.pre && s.pre.completedAt; }).forEach(function (s) {
      var r = scoring.scoreTest(pre, s.pre.answers);
      var time = Object.keys(s.pre.timeMs || {}).reduce(function (t, k) { return t + s.pre.timeMs[k]; }, 0);
      rows.push([s.id, s.background.faculty, s.background.department, s.createdAt, s.pre.completedAt, r.correct]
        .concat(cats.map(function (c) { return r.byCategory[c] ? r.byCategory[c].correct : 0; }))
        .concat(pre.map(function (q) { return (s.pre.answers[q.id] || {}).choice || ''; }))
        .concat([Math.round(time / 1000)]));
    });

    return rows.map(function (row) {
      return row.map(function (v) {
        v = v === null || v === undefined ? '' : String(v);
        return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(',');
    }).join('\n');
  }

  root.AISC_Store = {
    create: create, save: save, current: current, clearCurrent: clearCurrent,
    list: list, removeAll: removeAll, toCSV: toCSV
  };
})(this);
