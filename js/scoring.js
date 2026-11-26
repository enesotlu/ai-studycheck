/*
 * AI StudyCheck — scoring (v0.1, Week 3)
 * ------------------------------------------------------------
 * Rules from Week 1 (Appendix C) and Week 2 (Appendix C):
 *  - 1 point for each correct answer, 8 points per test.
 *  - 2 questions per area, so each area score is 0–2.
 *  - Performance change = Post-test score − Pre-test score.
 *  - Unfinished tests are not used in the change calculation.
 *
 * These are pure functions (no screen, no storage), so they can be
 * tested on their own with `node --test` (see tests/).
 */
(function (root) {
  'use strict';

  /**
   * @param {Array} questions  question objects of one test, in order
   * @param {Object} answers   { questionId: { choice: 'A' } }
   * @returns {{correct:number,total:number,answered:number,complete:boolean,
   *            byCategory:Object, items:Array}}
   */
  function scoreTest(questions, answers) {
    answers = answers || {};
    var byCategory = {};
    var items = [];
    var correct = 0;
    var answered = 0;

    questions.forEach(function (q) {
      var a = answers[q.id];
      var choice = a && a.choice ? a.choice : null;
      var isCorrect = choice !== null && choice === q.answer;

      if (!byCategory[q.category]) byCategory[q.category] = { correct: 0, total: 0 };
      byCategory[q.category].total += 1;

      if (choice !== null) answered += 1;
      if (isCorrect) {
        correct += 1;
        byCategory[q.category].correct += 1;
      }

      items.push({ id: q.id, category: q.category, choice: choice, answer: q.answer, isCorrect: isCorrect });
    });

    return {
      correct: correct,
      total: questions.length,
      answered: answered,
      complete: answered === questions.length,
      byCategory: byCategory,
      items: items
    };
  }

  /**
   * Post − Pre. Returns null if one of the two tests is missing or
   * unfinished, so unfinished sessions never enter the comparison.
   */
  function performanceChange(preResult, postResult) {
    if (!preResult || !postResult) return null;
    if (!preResult.complete || !postResult.complete) return null;
    return postResult.correct - preResult.correct;
  }

  /** Short, neutral label for an area score (0, 1 or 2 out of 2). */
  function areaLabel(correct, total) {
    if (correct === total) return 'Both correct';
    if (correct === 0) return 'Needs a closer look';
    return 'Partly correct';
  }

  var api = { scoreTest: scoreTest, performanceChange: performanceChange, areaLabel: areaLabel };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AISC_Scoring = api;
})(this);
