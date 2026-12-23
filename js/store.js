/* ============================================================
   store.js - "Cơ sở dữ liệu" nằm trong localStorage của trình duyệt
   + các hàm tính toán (mở level, điểm, tiến độ...).
   Mọi trang đều đọc/ghi dữ liệu qua file này.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var KEY = 'tradelang.db.v1';

  TL.persist = true;   // false nếu trình duyệt chặn localStorage
  TL.loadError = null; // lưu lỗi khi đọc dữ liệu (màn Admin dùng để hiện trạng thái lỗi)

  // ---------- Đọc / ghi ----------
  TL.load = function () {
    TL.loadError = null;
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (!parsed || parsed.v !== 1) throw new Error('Dữ liệu cũ không dùng được');
        TL.db = parsed;
      } else {
        TL.db = TL.buildSeed();
        TL.save();
      }
    } catch (e) {
      TL.loadError = e;
      TL.db = TL.db || TL.buildSeed();
      if (e && e.name === 'SecurityError') TL.persist = false;
    }
    return TL.db;
  };

  TL.save = function () {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(TL.db));
    } catch (e) {
      TL.persist = false; // đầy bộ nhớ hoặc bị chặn: vẫn chạy được nhưng sẽ mất khi tải lại trang
    }
  };

  TL.reset = function () {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
    TL.db = TL.buildSeed();
    TL.save();
  };

  TL.load();

  // ---------- Tra cứu nhanh ----------
  function find(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  TL.topic = function (id) { return find(TL.db.topics, id); };
  TL.term = function (id) { return find(TL.db.terms, id); };
  TL.lesson = function (id) { return find(TL.db.lessons, id); };
  TL.dialog = function (id) { return find(TL.db.dialogs, id); };
  TL.assignment = function (id) { return find(TL.db.assignments, id); };
  TL.user = function (id) { return find(TL.db.users, id); };
  TL.nextId = function (prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); };
  TL.levelName = function (n) { return ['', 'Cơ bản', 'Trung cấp', 'Nâng cao'][n] || ''; };
  TL.nowIso = function () {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  TL.today = function () { return TL.nowIso().slice(0, 10); };

  // Đưa các phần tử có id nằm trong "front" lên đầu, giữ nguyên thứ tự còn lại
  TL.sortFront = function (list, front) {
    var rank = {};
    front.forEach(function (id, i) { rank[id] = i; });
    function rankOf(x) { return rank[x.id] === undefined ? 1e6 : rank[x.id]; }
    return list.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
      return rankOf(a.x) - rankOf(b.x) || a.i - b.i;
    }).map(function (o) { return o.x; });
  };

  // ---------- Đăng nhập (giả lập, chỉ để demo) ----------
  TL.session = function () {
    var id = TL.db.session;
    var u = id ? TL.user(id) : null;
    return u && u.status === 'active' ? u : null; // bị khóa giữa chừng thì coi như đã đăng xuất
  };
  TL.home = function (role) {
    return { student: 'student/overview.html', teacher: 'teacher/overview.html', admin: 'admin/overview.html' }[role] || 'index.html';
  };
  TL.login = function (email, pass) {
    email = String(email || '').trim().toLowerCase();
    var u = null;
    TL.db.users.forEach(function (x) { if (x.email.toLowerCase() === email) u = x; });
    if (!u || u.pass !== pass) return { ok: false, error: 'Email hoặc mật khẩu chưa đúng.' };
    if (u.status === 'locked') return { ok: false, error: 'Tài khoản này đang bị khóa. Liên hệ ' + TL.db.settings.email + ' để được mở lại.' };
    if (u.status === 'pending') return { ok: false, error: 'Tài khoản đang chờ quản trị viên duyệt. Bạn sẽ đăng nhập được sau khi được duyệt.' };
    TL.db.session = u.id;
    TL.save();
    return { ok: true, user: u };
  };
  TL.logout = function () { TL.db.session = null; TL.save(); };
  TL.register = function (f) {
    var email = String(f.email || '').trim().toLowerCase();
    if (!TL.db.settings.allowRegister) return { ok: false, error: 'Hệ thống đang tạm đóng đăng ký tài khoản mới.' };
    if (!f.name || !f.name.trim()) return { ok: false, error: 'Nhập họ tên của bạn.' };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'Email chưa đúng định dạng, ví dụ ten@example.com.' };
    if (String(f.pass || '').length < 6) return { ok: false, error: 'Mật khẩu cần ít nhất 6 ký tự.' };
    if (TL.db.users.some(function (u) { return u.email.toLowerCase() === email; })) return { ok: false, error: 'Email này đã có tài khoản. Hãy đăng nhập.' };
    var needApprove = f.role === 'teacher' && TL.db.settings.teacherNeedsApproval;
    var u = { id: TL.nextId('u-'), name: f.name.trim(), email: email, role: f.role === 'teacher' ? 'teacher' : 'student', status: needApprove ? 'pending' : 'active', created: TL.today(), pass: f.pass };
    TL.db.users.unshift(u);
    if (!needApprove) TL.db.session = u.id;
    TL.save();
    return { ok: true, user: u, pending: needApprove };
  };

  // ---------- Tiến độ của một sinh viên ----------
  TL.progress = function (uid) {
    var all = TL.db.progress;
    if (!all[uid]) all[uid] = { learned: [], quiz: {}, dialogs: [], known: [], work: {} };
    return all[uid];
  };

  TL.passScore = function () { return Number(TL.db.settings.passScore) || 50; };
  TL.quizKey = function (topic, level) { return topic + '-' + level; };
  TL.levelPassed = function (uid, topic, level) {
    var s = TL.progress(uid).quiz[TL.quizKey(topic, level)];
    return s !== undefined && s >= TL.passScore();
  };
  // Level cao nhất đang mở của một chủ đề (1..3)
  TL.unlockedLevel = function (uid, topic) {
    var lv = 1;
    while (lv < 3 && TL.levelPassed(uid, topic, lv)) lv++;
    return lv;
  };
  TL.topicDone = function (uid, topic) { return TL.levelPassed(uid, topic, 3); };
  TL.lessonsOf = function (topic, level, includeDraft) {
    return TL.db.lessons.filter(function (l) {
      return l.topic === topic && (level == null || l.level === level) && (includeDraft || l.published);
    }).sort(function (a, b) { return a.level - b.level || a.order - b.order; });
  };
  // Bài học vừa tạo, chưa soạn văn bản mẫu: không cho xuất bản
  TL.BLANK_TEXT = 'Nhập văn bản mẫu cho bài học này';
  TL.lessonBlank = function (l) { return !l.text || !l.text.trim() || l.text.indexOf(TL.BLANK_TEXT) === 0; };
  TL.learnedIn = function (uid, topic, level) {
    var learned = TL.progress(uid).learned;
    return TL.lessonsOf(topic, level).filter(function (l) { return learned.indexOf(l.id) >= 0; });
  };
  // 'done' | 'learning' | 'new' | 'locked'
  TL.levelStatus = function (uid, topic, level) {
    if (level > TL.unlockedLevel(uid, topic)) return 'locked';
    if (TL.levelPassed(uid, topic, level)) return 'done';
    return TL.learnedIn(uid, topic, level).length ? 'learning' : 'new';
  };
  TL.topicPercent = function (uid, topic) {
    var total = TL.lessonsOf(topic).length;
    if (!total) return TL.topicDone(uid, topic) ? 100 : 0;
    return Math.round(TL.learnedIn(uid, topic).length / total * 100);
  };
  TL.knownTermIds = function (uid) {
    var p = TL.progress(uid), set = {};
    p.known.forEach(function (id) { set[id] = 1; });
    p.learned.forEach(function (lid) {
      var l = TL.lesson(lid);
      if (l) l.termIds.forEach(function (id) { set[id] = 1; });
    });
    return Object.keys(set).filter(function (id) { return TL.term(id); });
  };

  // Bài học tiếp theo nên học: bài chưa học đầu tiên ở level đã mở
  TL.nextLesson = function (uid) {
    var learned = TL.progress(uid).learned;
    for (var i = 0; i < TL.db.topics.length; i++) {
      var t = TL.db.topics[i], max = TL.unlockedLevel(uid, t.id);
      var list = TL.lessonsOf(t.id).filter(function (l) { return l.level <= max && learned.indexOf(l.id) < 0; });
      if (list.length) return list[0];
    }
    return null;
  };

  // ---------- Bài kiểm tra từ vựng (tự sinh từ danh sách thuật ngữ) ----------
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
  TL.quizQuestions = function (topic, level) {
    var pool = TL.db.terms.filter(function (t) { return t.topic === topic && t.level === level; });
    var others = TL.db.terms;
    var r = TL.rng(hash(topic + level));
    function pick(correct, field) {
      var cands = others.filter(function (t) { return t[field] !== correct[field]; });
      var chosen = [];
      while (chosen.length < 3 && cands.length) {
        var i = Math.floor(r() * cands.length);
        chosen.push(cands.splice(i, 1)[0][field]);
      }
      var opts = chosen.concat([correct[field]]);
      for (var k = opts.length - 1; k > 0; k--) {
        var j = Math.floor(r() * (k + 1)), tmp = opts[k]; opts[k] = opts[j]; opts[j] = tmp;
      }
      return { options: opts, answer: opts.indexOf(correct[field]) };
    }
    var qs = [];
    pool.forEach(function (t) {
      var o = pick(t, 'vi');
      qs.push({ text: 'Từ "' + t.en + '" nghĩa là gì?', options: o.options, answer: o.answer });
    });
    pool.slice(0, 4).forEach(function (t) {
      var o = pick(t, 'en');
      qs.push({ text: '"' + t.vi + '" trong tiếng Anh là gì?', options: o.options, answer: o.answer });
    });
    return qs;
  };

  // ---------- Hội thoại ----------
  TL.dialogTerms = function (d) {
    var text = d.turns.map(function (t) { return t.en; }).join(' ').toLowerCase();
    return TL.db.terms.filter(function (t) { return text.indexOf(t.en.toLowerCase()) >= 0; });
  };
  TL.wrongReplies = ['I do not know your name.', 'The invoice is on the table.', 'My cat likes fish.',
    'See you at the zoo.', 'The meeting room is green.', 'I am sorry, it is raining today.'];
  // 3 lựa chọn cho một lượt của người mua (1 đúng + 2 sai), thứ tự cố định theo hội thoại
  TL.dialogChoices = function (d, turnIndex) {
    var r = TL.rng(hash(d.id + turnIndex));
    var wrong = TL.wrongReplies.slice(), picked = [];
    while (picked.length < 2) picked.push(wrong.splice(Math.floor(r() * wrong.length), 1)[0]);
    var correct = d.turns[turnIndex].en;
    var opts = picked.concat([correct]);
    for (var k = opts.length - 1; k > 0; k--) {
      var j = Math.floor(r() * (k + 1)), tmp = opts[k]; opts[k] = opts[j]; opts[j] = tmp;
    }
    return opts;
  };

  // ---------- Bài tập ----------
  TL.totalPoints = function (a) { return a.questions.reduce(function (s, q) { return s + (Number(q.points) || 0); }, 0); };
  TL.submissionOf = function (uid, aid) {
    for (var i = 0; i < TL.db.submissions.length; i++) {
      var s = TL.db.submissions[i];
      if (s.userId === uid && s.assignmentId === aid) return s;
    }
    return null;
  };
  TL.autoScore = function (a, answers) {
    var sum = 0;
    a.questions.forEach(function (q) {
      var v = answers[q.id];
      if (q.kind === 'mcq' && v !== undefined && Number(v) === Number(q.answer)) sum += Number(q.points) || 0;
      if (q.kind === 'fill' && v && String(v).trim().toLowerCase() === String(q.answer).trim().toLowerCase()) sum += Number(q.points) || 0;
    });
    return sum;
  };
  // 'todo' | 'draft' | 'submitted' | 'graded'
  TL.workStatus = function (uid, a) {
    var s = TL.submissionOf(uid, a.id);
    if (s) return s.score === null || s.score === undefined ? 'submitted' : 'graded';
    return TL.progress(uid).work[a.id] ? 'draft' : 'todo';
  };
  TL.submitWork = function (uid, a, answers) {
    var u = TL.user(uid);
    var s = { id: TL.nextId('s-'), assignmentId: a.id, userId: uid, studentName: u.name, at: TL.nowIso(), score: null, feedback: '', answers: answers, auto: TL.autoScore(a, answers) };
    TL.db.submissions.unshift(s);
    a.classSubmitted = (a.classSubmitted || 0) + 1;
    delete TL.progress(uid).work[a.id];
    TL.save();
    return s;
  };
  TL.isPending = function (s) { return s.score === null || s.score === undefined; };
  TL.pendingCount = function (aid) { // không truyền aid: đếm cả lớp
    return TL.db.submissions.filter(function (s) { return TL.isPending(s) && (!aid || s.assignmentId === aid); }).length;
  };
  // Nộp sau ngày hạn (hạn tính hết ngày)
  TL.isLate = function (s, a) { return !!a && s.at.slice(0, 10) > a.due; };

  // ---------- Thống kê sinh viên ----------
  TL.studentStats = function (uid) {
    var p = TL.progress(uid);
    var vals = Object.keys(p.quiz).map(function (k) { return p.quiz[k]; });
    var mine = TL.db.submissions.filter(function (s) { return s.userId === uid; });
    mine.forEach(function (s) {
      var a = TL.assignment(s.assignmentId);
      if (a && s.score !== null && s.score !== undefined) vals.push(s.score / (TL.totalPoints(a) || 10) * 100);
    });
    var avg = vals.length ? Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length) : null;
    var done = TL.db.topics.filter(function (t) { return TL.topicDone(uid, t.id); }).length;
    return { avg: avg, submitted: mine.length, known: TL.knownTermIds(uid).length, topicsDone: done };
  };
  TL.classAverage = function () {
    var graded = TL.db.submissions.filter(function (s) { return s.score !== null && s.score !== undefined; });
    if (!graded.length) return null;
    var sum = graded.reduce(function (x, s) {
      var a = TL.assignment(s.assignmentId);
      return x + s.score / ((a && TL.totalPoints(a)) || 10);
    }, 0);
    return Math.round(sum / graded.length * 100);
  };

  // ---------- Flashcard: lặp lại ngắt quãng (4 mức đánh giá, hiện thời gian ôn lại kế tiếp) ----------
  // Mỗi thẻ (1 thuật ngữ / 1 sinh viên) lưu: ivl = khoảng cách ôn kế tiếp (phút), due = mốc đến hạn (ms),
  // ease = hệ số giãn cách, reps = số lần nhớ liên tiếp (0 = đang học lại), lapses = số lần quên.
  var MIN_DAY = 1440, MATURE_DAYS = 21;
  TL.fc = {
    GRADES: [
      { key: 'again', label: 'Quên', hint: 'Không nhớ ra' },
      { key: 'hard', label: 'Nhớ một phần', hint: 'Nhớ không đủ' },
      { key: 'good', label: 'Nhớ nhưng khó', hint: 'Nhớ sau khi cố' },
      { key: 'easy', label: 'Nhớ dễ dàng', hint: 'Nhớ ngay' }
    ],
    store: function (uid) { var p = TL.progress(uid); if (!p.cards) p.cards = {}; return p.cards; },
    // Tính trạng thái thẻ sau khi chấm (không ghi đè thẻ cũ): trả về thẻ mới
    next: function (card, grade, now) {
      var c = card ? JSON.parse(JSON.stringify(card)) : { ease: 2.5, ivl: 0, reps: 0, lapses: 0, relearn: 0 };
      var days = function (d) { return Math.max(1, Math.round(d)) * MIN_DAY; };
      if (c.reps === 0) {                       // thẻ mới hoặc đang học lại
        var back = c.relearn || MIN_DAY;        // sau khi quên, quay lại với khoảng cách đã rút ngắn
        if (grade === 0) { c.ivl = 1; }
        else if (grade === 1) { c.ivl = 10; }
        else if (grade === 2) { c.ivl = back; c.reps = 1; c.relearn = 0; }
        else { c.ivl = Math.max(back * 1.5, 4 * MIN_DAY); c.reps = 1; c.relearn = 0; c.ease = Math.min(3, c.ease + 0.15); }
      } else {
        var base = Math.max(c.ivl, MIN_DAY);
        if (grade === 0) {
          c.lapses++; c.reps = 0; c.relearn = days(base * 0.4 / MIN_DAY); c.ivl = 1; c.ease = Math.max(1.3, c.ease - 0.2);
        } else if (grade === 1) {
          c.ivl = days(base * 1.2 / MIN_DAY); c.reps++; c.ease = Math.max(1.3, c.ease - 0.15);
        } else if (grade === 2) {
          c.ivl = days(base * c.ease / MIN_DAY); c.reps++;
        } else {
          c.ivl = days(base * c.ease * 1.3 / MIN_DAY); c.reps++; c.ease = Math.min(3, c.ease + 0.15);
        }
      }
      c.due = (now || Date.now()) + c.ivl * 60000;
      c.last = now || Date.now();
      return c;
    },
    // Khoảng cách (phút) của cả 4 nút, để hiện cạnh từng nút
    preview: function (card, now) { return [0, 1, 2, 3].map(function (g) { return TL.fc.next(card, g, now).ivl; }); },
    fmt: function (min) {
      if (min < 1) return '<1 phút';
      if (min < 60) return Math.round(min) + ' phút';
      if (min < MIN_DAY) return Math.round(min / 60) + ' giờ';
      var d = Math.round(min / MIN_DAY);
      if (d < 30) return d + ' ngày';
      if (d < 365) return Math.round(d / 30) + ' tháng';
      return (Math.round(d / 36.5) / 10) + ' năm';
    },
    // Phân loại: new | due | learning | mature
    state: function (card, now) {
      if (!card) return 'new';
      if (card.due <= (now || Date.now())) return 'due';
      return card.ivl >= MATURE_DAYS * MIN_DAY ? 'mature' : 'learning';
    },
    answer: function (uid, termId, grade, now) {
      var cards = TL.fc.store(uid);
      cards[termId] = TL.fc.next(cards[termId], grade, now);
      TL.save();
      return cards[termId];
    }
  };

  // Chỉ chạy được trên cùng một tab: nếu mở TradeLang ở tab khác và đổi dữ liệu, tải lại trang để thấy.
})();
