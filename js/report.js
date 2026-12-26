/* ============================================================
   report.js - Số liệu cả lớp cho giảng viên (trang Tổng quan và Phân tích lớp).
   Tính lại từ bài kiểm tra, bài tập đã chấm và hội thoại của sinh viên mỗi lần mở trang.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var WEAK = 60;       // trung bình dưới mức này thì cần hỗ trợ
  var AWAY = 14;       // từng này ngày không học thì báo giảng viên
  var MANY = 4;        // làm lại một bài kiểm tra từ số lượt này thì đáng để ý
  var MIN_TRIES = 3;   // từ / hội thoại có ít lượt trả lời hơn thì chưa đủ để kết luận

  function avg(list) {
    return list.length ? Math.round(list.reduce(function (x, y) { return x + y; }, 0) / list.length) : null;
  }
  function daysAgo(iso) { return Math.round((Date.parse(TL.today()) - Date.parse(iso.slice(0, 10))) / 86400000); }
  TL.agoText = function (iso) {
    if (!iso) return 'Chưa học';
    var d = daysAgo(iso);
    return d <= 0 ? 'Hôm nay' : d === 1 ? 'Hôm qua' : d + ' ngày trước';
  };

  // Câu hỏi đang hỏi thuật ngữ nào: có ghi sẵn (đề mẫu), đáp án điền từ, hoặc từ trong ngoặc kép
  function termOf(q) {
    if (q.term) return q.term;
    var quoted = /["“]([^"”]+)["”]/.exec(q.text || '');
    var t = (q.kind === 'fill' && TL.termByEn(String(q.answer).trim())) || (q.kind === 'mcq' && quoted && TL.termByEn(quoted[1]));
    return t ? t.id : null;
  }

  TL.classReport = function () {
    var db = TL.db, students = TL.students(), pass = TL.passScore();
    var info = {}, byTopic = {}, terms = {}, talks = {}, assigns = {}, autoQs = {}, recent = [], before = [];
    db.topics.forEach(function (t) { byTopic[t.id] = []; });
    students.forEach(function (u) { info[u.id] = { user: u, quiz: [], byTopic: {}, first: [], tries: 0, quit: 0, most: 0, marks: [], work: {}, topicWork: {}, last: '' }; });
    db.assignments.forEach(function (a) {
      assigns[a.id] = a;
      autoQs[a.id] = a.questions.filter(function (q) { return q.kind !== 'manual' && termOf(q); });
    });
    function addTerm(id, ok, bad) {
      var t = terms[id] = terms[id] || [0, 0];
      t[0] += ok; t[1] += bad;
    }

    // 1. Bài kiểm tra + hội thoại
    students.forEach(function (u) {
      var p = db.progress[u.id], me = info[u.id];
      if (!p) return;
      me.last = p.seen || '';
      Object.keys(p.quiz).forEach(function (k) {
        var topic = k.slice(0, k.lastIndexOf('-'));
        me.quiz.push(p.quiz[k]);
        (me.byTopic[topic] = me.byTopic[topic] || []).push(p.quiz[k]);
        if (!p.tries || !p.tries[k]) me.tries++; // dữ liệu cũ không ghi số lượt: tính là 1
        if (byTopic[topic]) byTopic[topic].push(p.quiz[k]);
      });
      Object.keys(p.tries || {}).forEach(function (k) {
        var t = p.tries[k];
        me.tries += t.n;
        me.quit += t.quit;
        me.most = Math.max(me.most, t.n);
        if (t.first !== undefined) me.first.push(t.first);
      });
      Object.keys(p.terms || {}).forEach(function (id) { addTerm(id, p.terms[id][0], p.terms[id][1]); });
      Object.keys(p.talk || {}).forEach(function (id) {
        var t = talks[id] = talks[id] || [0, 0];
        t[0] += p.talk[id][0]; t[1] += p.talk[id][1];
      });
    });

    // 2. Bài tập đã nộp
    db.submissions.forEach(function (s) {
      var me = info[s.userId], a = assigns[s.assignmentId];
      if (!me || !a) return;
      me.work[a.id] = s;
      if (s.at.slice(0, 10) > me.last) me.last = s.at.slice(0, 10);
      if (s.answers) autoQs[a.id].forEach(function (q) {
        var one = { questions: [q] }, ok = TL.autoScore(one, s.answers) > 0;
        addTerm(termOf(q), ok ? 1 : 0, ok ? 0 : 1);
      });
      if (TL.isPending(s)) return;
      var pct = s.score / (TL.totalPoints(a) || 10) * 100;
      me.marks.push(pct);
      (me.topicWork[a.topic] = me.topicWork[a.topic] || []).push(pct);
      if (byTopic[a.topic]) byTopic[a.topic].push(pct);
      (daysAgo(s.at) < 7 ? recent : before).push(pct);
    });

    // 3. Từng sinh viên. Điểm bài kiểm tra (làm lại được) và điểm bài tập (giảng viên chấm) để riêng,
    // vì gộp lại thì quiz làm lại nhiều lần sẽ che mất bài tập yếu.
    var given = db.assignments.filter(function (a) { return a.published; });
    var today = TL.today();
    var people = students.map(function (u) {
      var me = info[u.id];
      var missing = given.filter(function (a) { return !me.work[a.id] && a.due >= u.created; }); // hạn trước ngày đăng ký thì không tính
      var x = {
        user: u, quizAvg: avg(me.quiz), workAvg: avg(me.marks), avg: avg(me.quiz.concat(me.marks)), firstAvg: avg(me.first),
        topicQuiz: db.topics.map(function (t) { return avg(me.byTopic[t.id] || []); }), // null: chưa làm bài kiểm tra nào của chủ đề
        work: me.work, last: me.last, missing: missing.length, tries: me.tries, quit: me.quit,
        learned: db.progress[u.id] ? db.progress[u.id].learned.length : 0,
        overdue: missing.filter(function (a) { return a.due < today; }).length
      };
      // Lý do cần để ý, việc nặng đứng trước
      var why = [];
      if (x.workAvg !== null && x.workAvg < WEAK) why.push('Bài tập yếu');
      if (x.quizAvg !== null && x.quizAvg < WEAK) why.push('Kiểm tra yếu');
      if (x.quizAvg !== null && !x.learned) why.push('Có điểm nhưng chưa học bài nào');
      if (x.overdue >= 2) why.push(x.overdue + ' bài quá hạn');
      if (me.most >= MANY) why.push('Làm lại 1 bài kiểm tra ' + me.most + ' lượt');
      if (x.quit >= MANY) why.push('Bỏ dở ' + x.quit + ' lượt kiểm tra');
      if (daysAgo(x.last || u.created) >= AWAY) why.push(x.last ? 'Nghỉ học ' + daysAgo(x.last) + ' ngày' : 'Chưa học buổi nào');
      x.why = why;
      return x;
    });
    function low(x) { return Math.min(x.workAvg === null ? 101 : x.workAvg, x.quizAvg === null ? 101 : x.quizAvg); }
    var help = people.filter(function (x) { return x.user.status === 'active' && x.why.length; })
      .sort(function (a, b) { return low(a) - low(b) || b.overdue - a.overdue; });

    // 4. Từ và hội thoại
    function wrongPct(t) { return Math.round(t[1] / (t[0] + t[1]) * 100); }
    function enough(t) { return t && t[0] + t[1] >= MIN_TRIES; }
    var rated = db.terms.filter(function (t) { return enough(terms[t.id]); })
      .map(function (t) { return { en: t.en, v: wrongPct(terms[t.id]) }; })
      .sort(function (a, b) { return b.v - a.v; });
    var dialogErrors = db.dialogs.filter(function (d) { return enough(talks[d.id]); })
      .map(function (d) { return { label: d.name, v: wrongPct(talks[d.id]) }; })
      .sort(function (a, b) { return b.v - a.v; });

    var now = avg(recent), old = avg(before);
    return {
      people: people, help: help,
      avg: avg(people.filter(function (x) { return x.avg !== null; }).map(function (x) { return x.avg; })),
      delta: now === null || old === null ? null : now - old,
      rated: rated.length,
      solid: rated.filter(function (t) { return t.v <= 20; }).length,
      hard: rated.filter(function (t) { return t.v >= 40; }),
      worstTerms: rated.filter(function (t) { return t.v > 0; }).slice(0, 5),
      dialogErrors: dialogErrors.slice(0, 5),
      topics: db.topics.map(function (t) {
        return {
          topic: t, avg: avg(byTopic[t.id]),
          assignments: given.filter(function (a) { return a.topic === t.id; }).length,
          // đã nộp ít nhất 1 bài tập được chấm và trung bình đạt mức qua level
          done: students.filter(function (u) { var w = info[u.id].topicWork[t.id]; return w && avg(w) >= pass; }).length
        };
      })
    };
  };
})();
