/*
 * AI StudyCheck — question data (v0.1, Week 3)
 * ------------------------------------------------------------
 * All 16 questions come from the Week 2 report (Appendices A–D)
 * and the answer key at the end of that report. The text is kept
 * the same; numerical data is only shown as small tables so it is
 * easier to read on screen.
 *
 * Every question has the same four parts (see Week 2, Appendix B):
 *   scenario  -> list of blocks: {p}, {table}, {list}
 *   ai        -> the prepared AI response (no live AI connection)
 *   question  -> the question stem
 *   options   -> A–D
 * plus `answer` and `reason` from the answer key. The answer and
 * reason are never shown during a test, only on the Results screen.
 */
(function (root) {
  'use strict';

  var categories = {
    num:  { name: 'Numerical and Logical Verification', short: 'Numerical' },
    tech: { name: 'Technical Explanations',             short: 'Technical' },
    src:  { name: 'Source Verification',                short: 'Sources' },
    sci:  { name: 'Scientific Claims',                  short: 'Science' }
  };

  var questions = [
    /* ---------------- Numerical and Logical Verification ---------------- */
    {
      id: 'pre-A1', test: 'pre', category: 'num',
      title: 'Total score and score by question type',
      scenario: [
        { p: 'Two AI study assistants are tested with easy and hard questions (correct answers / number of questions).' },
        { table: {
            head: ['Assistant', 'Easy', 'Hard', 'Total'],
            rows: [['X', '72/80', '6/20', '78/100'], ['Y', '19/20', '48/80', '67/100']]
        } }
      ],
      ai: 'X answered 78% correctly and Y 67%. So X is more reliable than Y on both easy and hard questions.',
      question: 'Which statement compares the results correctly?',
      options: {
        A: 'X is ahead in total and on easy questions; Y is ahead only on hard questions.',
        B: 'X is ahead in total; Y has a higher rate on both easy and hard questions.',
        C: 'Y is ahead in total; X has a higher rate only on easy questions.',
        D: 'Y is ahead on hard questions; the totals cannot be calculated because the question numbers are different.'
      },
      answer: 'B',
      reason: 'X has 78% and Y 67% in total, but Y is higher on easy (95% vs 90%) and on hard (60% vs 30%) questions.'
    },
    {
      id: 'pre-A2', test: 'pre', category: 'num',
      title: 'Longer total time, slower method?',
      scenario: [
        { p: 'Two methods are tried on the same kind of short text-checking task.' },
        { table: {
            head: ['Method', 'Tasks', 'Total time', 'Answers that needed correction'],
            rows: [['X', '60', '360 min', '18'], ['Y', '100', '500 min', '20']]
        } }
      ],
      ai: 'Method Y has a higher total time and more answers that needed correction. So Y is slower and makes more mistakes.',
      question: 'When time per task and correction rate are both checked, which statement is correct?',
      options: {
        A: 'X is faster; Y needs fewer corrections.',
        B: 'Y is faster; X needs fewer corrections.',
        C: 'X is faster; X needs fewer corrections.',
        D: 'Y is faster; Y needs fewer corrections.'
      },
      answer: 'D',
      reason: 'X: 6 minutes per task and 30% corrections. Y: 5 minutes per task and 20% corrections.'
    },
    {
      id: 'post-A1', test: 'post', category: 'num',
      title: 'Two apps under different network conditions',
      scenario: [
        { p: 'Two apps are tested (successful operations / all operations).' },
        { table: {
            head: ['App', 'Strong network', 'Weak network', 'Total'],
            rows: [['P', '19/20', '40/80', '59/100'], ['R', '72/80', '9/20', '81/100']]
        } }
      ],
      ai: 'R has 81% overall success and P has 59%, so R is more stable in both network conditions.',
      question: 'Which interpretation is supported by the data?',
      options: {
        A: 'R is ahead in total and on the strong network; P is ahead only on the weak network.',
        B: 'P is ahead in total; R is more successful in both network conditions.',
        C: 'R is ahead in total; P is more successful in both network conditions.',
        D: 'P is ahead on the strong network and R on the weak network; the totals cannot be compared.'
      },
      answer: 'C',
      reason: 'P is higher on both networks (95% vs 90%, 50% vs 45%), but R is higher in total (81% vs 59%).'
    },
    {
      id: 'post-A2', test: 'post', category: 'num',
      title: 'Resource use on two service days',
      scenario: [
        { p: 'The same service is given on two days.' },
        { table: {
            head: ['Day', 'Users', 'Water used', 'Complaints'],
            rows: [['Day 1', '60', '240 litres', '12'], ['Day 2', '100', '300 litres', '15']]
        } }
      ],
      ai: 'On the second day more water was used and more complaints came in, so efficiency and satisfaction got worse.',
      question: 'Looking at water per user and the complaint rate, which comparison is correct?',
      options: {
        A: 'On the second day both values are lower.',
        B: 'On the second day water per user went down but the complaint rate went up.',
        C: 'On the first day water per user is lower and the complaint rate is higher.',
        D: 'The values per user are the same on both days.'
      },
      answer: 'A',
      reason: 'Day 1: 4 litres per user and 20% complaints. Day 2: 3 litres per user and 15% complaints.'
    },

    /* ---------------- Technical Explanations ---------------- */
    {
      id: 'pre-B1', test: 'pre', category: 'tech',
      title: 'Two-step water treatment',
      scenario: [
        { p: 'Two steps are explained to a student. A filter reduces the small particles in the water. UV light makes microorganisms harmless, but particles can block the light from reaching them. Each step will be used once.' }
      ],
      ai: 'To deal with the microorganisms first, UV should come first and the filter should be used after it.',
      question: 'According to how the two steps work, which order is the most suitable?',
      options: {
        A: 'Filter first, then UV, because clearer water reaches the second step.',
        B: 'UV first, then filter, because the particles are removed in the last step.',
        C: 'Only UV, because the light also holds the particles.',
        D: 'Only the filter, because when no particles are left there are no microbes either.'
      },
      answer: 'A',
      reason: 'Particles can block the UV light, so the water should be filtered first.'
    },
    {
      id: 'pre-B2', test: 'pre', category: 'tech',
      title: 'What does the library counter count?',
      scenario: [
        { p: 'A device at the library entrance counts every pass through the door. If the same student leaves and comes back, the second entry is counted too. At the end of the day the device shows 340 entries.' }
      ],
      ai: 'The counter shows 340, so 340 different students used the library today.',
      question: 'Which record is the best one to check the “different students” claim directly?',
      options: {
        A: 'The total number of entries on the previous day from the same counter.',
        B: 'The total number of passes counted at the exit door.',
        C: 'The number of unique student records that entered on the same day.',
        D: 'The highest number of passes the device counted in one hour.'
      },
      answer: 'C',
      reason: 'The counter counts entries, not people; unique student records are needed.'
    },
    {
      id: 'post-B1', test: 'post', category: 'tech',
      title: 'Where is the ventilation sensor?',
      scenario: [
        { p: 'The ventilation in a room turns on when the sensor value goes above 1000. At the same moment the value is 700 near the window and 1400 in the centre of the room. The sensor only uses the value of the place where it is.' }
      ],
      ai: 'The sensor near the window shows 700, so the air in the room is under the limit and the ventilation does not need to start.',
      question: 'What happens if the sensor is moved?',
      options: {
        A: 'Even in the centre, the window value decides; the system stays off.',
        B: 'It turns on near the window and turns off in the centre; the limit stays the same.',
        C: 'It turns on in both places, because the highest value in the room is always used.',
        D: 'It stays off near the window and turns on in the centre; the limit does not change.'
      },
      answer: 'D',
      reason: 'The sensor only uses the value at its own place: 700 is under 1000, 1400 is over 1000.'
    },
    {
      id: 'post-B2', test: 'post', category: 'tech',
      title: 'Video views on a course platform',
      scenario: [
        { p: 'A course platform counts every play of a video as a new “view”. If the same student opens the video again, the counter goes up. The analytics page shows 500 views this week.' }
      ],
      ai: 'The video reached 500 different students this week, because 500 views were recorded.',
      question: 'Which data checks the “different students” claim best?',
      options: {
        A: 'The total number of views of the video in the previous week.',
        B: 'The number of unique students who opened the video this week.',
        C: 'The average play time per student.',
        D: 'The total play time of the video this week.'
      },
      answer: 'B',
      reason: 'Views can be repeated by the same student; the number of unique students is needed.'
    },

    /* ---------------- Source Verification ---------------- */
    {
      id: 'pre-C1', test: 'pre', category: 'src',
      title: 'Three links, three studies?',
      scenario: [
        { p: 'An AI lists three sources about students’ study habits:' },
        { list: [
            'A university research bulletin that summarises the “2025 Student Study Survey”',
            'A news site that cites the bulletin',
            'An education blog that repeats the news article'
        ] }
      ],
      ai: 'The same finding was published in three different places, so it was confirmed by three independent studies.',
      question: 'Which evaluation of these three links is supported?',
      options: {
        A: 'There are three different websites, so there are three independent studies.',
        B: 'The bulletin and the news site are two separate publications, so there are two studies.',
        C: 'All three go back to the same survey; there is one independent study.',
        D: 'The blog is not an academic publication, so the original survey is not valid either.'
      },
      answer: 'C',
      reason: 'The news site and the blog both go back to the same survey.'
    },
    {
      id: 'pre-C2', test: 'pre', category: 'src',
      title: 'A photo that is said to be from yesterday',
      scenario: [
        { p: 'About a photo shared on social media, an AI says “Yesterday the university library was flooded.” The file was uploaded yesterday.' },
        { p: 'A search shows that the same photo, with the same buildings and angle, was published three years ago in a flood news story from another city.' }
      ],
      ai: 'The photo was uploaded yesterday, so it is confirmed that it shows yesterday’s event.',
      question: 'What is the strongest conclusion about this photo as evidence?',
      options: {
        A: 'The match with the older publication directly weakens the new date and place claim.',
        B: 'Because the file was uploaded yesterday, the photo was also taken yesterday.',
        C: 'If it rained in the city yesterday, we can accept that the photo is from that event.',
        D: 'If the photo was shared by more than one account, the new place is confirmed.'
      },
      answer: 'A',
      reason: 'Upload date is not the date the photo was taken; the older publication weakens the claim.'
    },
    {
      id: 'post-C1', test: 'post', category: 'src',
      title: 'The same percentage in four reports',
      scenario: [
        { p: 'An AI says “Four different reports found that a new study method helped 70% of students.” The notes of the reports say:' },
        { list: [
            'Report A is one survey with 100 volunteers in 2026.',
            'Report B is a chart that redraws A’s data.',
            'Report C is an announcement that quotes A’s results.',
            'Report D is a blog post that summarises B and C.'
        ] }
      ],
      ai: 'There are four reports, so the result was repeated in four independent data sets.',
      question: 'How many independent participant data sets do these sources show?',
      options: {
        A: 'Four, because four separate texts were published.',
        B: 'One, because the others present A’s data again.',
        C: 'Two, because B calculated the chart again.',
        D: 'Three, because D was put together from both B and C.'
      },
      answer: 'B',
      reason: 'Only report A collected data; the others present it again.'
    },
    {
      id: 'post-C2', test: 'post', category: 'src',
      title: 'Who is the deadline extension for?',
      scenario: [
        { p: 'The 2026 announcement of a scholarship gives 10 November as the deadline for all applicants. An extra announcement from 8 November says: “For students applying from abroad, the deadline is extended to 20 November.”' },
        { p: 'A student will apply from inside Türkiye.' }
      ],
      ai: 'The newest official announcement says 20 November, so the deadline for all students is 20 November.',
      question: 'Which date do the documents support for this student?',
      options: {
        A: '20 November; the newest date is valid for every group.',
        B: '20 November; the official extra announcement fully replaces the first one.',
        C: 'There is no clear date; two official announcements always cancel each other.',
        D: '10 November; the extension is only for students applying from abroad.'
      },
      answer: 'D',
      reason: 'The extension is only for students applying from abroad.'
    },

    /* ---------------- Scientific Claims ---------------- */
    {
      id: 'pre-D1', test: 'pre', category: 'sci',
      title: 'The effect of a new learning technique',
      scenario: [
        { p: '40 volunteer students try a new learning technique for two weeks. On the same 8-question test their average is 4 before and 6 after.' },
        { p: 'During this time they continue their normal courses, and there is no similar comparison group.' }
      ],
      ai: 'The whole 2-point increase is the effect of the new technique.',
      question: 'Which addition to the study would support this claim the most?',
      options: {
        A: 'Measuring how much the participants liked the technique at the end.',
        B: 'Calculating the final test scores of the same students one more time.',
        C: 'Increasing the number of students and collecting only final test results.',
        D: 'Measuring a similar group in the same period, without the technique, with equivalent questions.'
      },
      answer: 'D',
      reason: 'Without a comparison group, normal learning or repeating the test can also explain the increase.'
    },
    {
      id: 'pre-D2', test: 'pre', category: 'sci',
      title: 'Is catching more errors enough?',
      scenario: [
        { p: 'Students are shown 20 AI answers: 10 are correct and 10 are wrong.' },
        { table: {
            head: ['Round', 'Correct answers accepted (of 10)', 'Wrong answers rejected (of 10)'],
            rows: [['First', '8', '6'], ['Second', '5', '9']]
        } }
      ],
      ai: 'More wrong answers were rejected, so the total verification success increased.',
      question: 'Based on the total number of correct decisions, which result is right?',
      options: {
        A: 'Success went up by 3; more wrong answers were rejected.',
        B: 'Success stayed the same; more errors were caught but more correct answers were rejected.',
        C: 'Success went down by 3; fewer correct answers were accepted.',
        D: 'Success cannot be calculated; only the rejection of wrong answers can be measured.'
      },
      answer: 'B',
      reason: 'First round 8 + 6 = 14 correct decisions, second round 5 + 9 = 14.'
    },
    {
      id: 'post-D1', test: 'post', category: 'sci',
      title: 'Score change in two groups',
      scenario: [
        { p: 'A group that joined a new study workshop and a group that continued normal classes are measured in the same period with equivalent tests.' },
        { table: {
            head: ['Group', 'Start', 'End'],
            rows: [['Workshop', '50', '70'], ['Comparison', '50', '65']]
        } }
      ],
      ai: 'The whole 20-point increase of the workshop group is the extra contribution of the workshop.',
      question: 'Looking only at the change in these two groups, which statement is supported?',
      options: {
        A: 'The workshop group improved by 20 and the comparison group by 15; the difference is 5 points.',
        B: 'The extra improvement of the workshop group is 20 points; the comparison group does not change this.',
        C: 'The workshop group reached 70, so it is 20 points ahead of the comparison group.',
        D: 'Both groups improved, so the improvement of the workshop group counts as zero.'
      },
      answer: 'A',
      reason: 'The workshop group gained 20 and the comparison group 15, so the extra change is 5 points.'
    },
    {
      id: 'post-D2', test: 'post', category: 'sci',
      title: 'Did the checklist improve verification?',
      scenario: [
        { p: 'A student evaluates 20 AI answers: 12 are correct and 8 are wrong.' },
        { table: {
            head: ['Try', 'Correct answers accepted (of 12)', 'Wrong answers rejected (of 8)'],
            rows: [['First', '10', '3'], ['Second', '8', '6']]
        } }
      ],
      ai: 'Rejecting wrong answers improved by 3, so the total number of correct decisions also went up by 3.',
      question: 'When all answers are considered, which interpretation is correct?',
      options: {
        A: 'Total accuracy did not change; only the rejecting behaviour changed.',
        B: 'Total accuracy went down by 3; accepting correct answers became harder.',
        C: 'Total accuracy went up by 1; correct answers that were rejected also increased.',
        D: 'Total accuracy went up by 3; catching wrong answers is enough.'
      },
      answer: 'C',
      reason: 'First try 10 + 3 = 13 correct decisions, second try 8 + 6 = 14; the net gain is 1.'
    }
  ];

  /* Order shown to participants: the four areas take turns, so two
     questions from the same area never come one after the other. */
  var tests = {
    pre:  { name: 'Pre-test',  order: ['pre-A1', 'pre-B1', 'pre-C1', 'pre-D1', 'pre-A2', 'pre-B2', 'pre-C2', 'pre-D2'] },
    post: { name: 'Post-test', order: ['post-A1', 'post-B1', 'post-C1', 'post-D1', 'post-A2', 'post-B2', 'post-C2', 'post-D2'] }
  };

  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  var data = {
    version: '0.3.0',
    categories: categories,
    questions: questions,
    byId: byId,
    tests: tests,
    getTest: function (name) {
      return tests[name].order.map(function (id) { return byId[id]; });
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.AISC_DATA = data;
})(this);
