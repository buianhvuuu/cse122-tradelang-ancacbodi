/* ============================================================
   store.js - Bản dữ liệu trang đang dùng (TL.db), đọc và lưu qua js/api.js
   + các hàm tính toán (mở level, điểm, tiến độ...).
   Mọi trang đều đọc/ghi dữ liệu qua file này.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var KEY = TL.api.KEY;

  TL.persist = true;   // false nếu trình duyệt chặn localStorage
  TL.loadError = null; // lưu lỗi khi đọc dữ liệu (màn Admin dùng để hiện trạng thái lỗi)

  // ---------- Đọc / ghi ----------
  var lastRaw = null; // bản lưu lần cuối tab này đọc hoặc ghi
  TL.load = function () {
    TL.loadError = null;
    try {
      var raw = TL.api.peek();
      if (raw) {
        var parsed = JSON.parse(raw);
        if (!parsed || parsed.v !== 1) throw new Error('Dữ liệu cũ không dùng được');
        TL.db = parsed;
        lastRaw = raw;
        TL.refreshTexts(TL.db.lessons);
        TL.refreshContent(TL.db);
      } else {
        seed();
      }
    } catch (e) {
      TL.loadError = e;
      TL.db = TL.db || TL.buildSeed();
      if (e && e.name === 'SecurityError') TL.persist = false;
    }
    return TL.db;
  };

  function seed() {
    TL.db = TL.buildSeed();
    try { TL.api.seed(TL.db); lastRaw = TL.api.peek(); } catch (e) { TL.persist = false; }
  }

  // Các trang sửa thẳng TL.db rồi gọi TL.save(). Hàm này so với lần lưu trước, chỉ gửi những gì đã đổi.
  // Trả về Promise<true|false>: false là máy chủ không nhận, thay đổi vẫn còn trong TL.db và được gửi lại ở lần lưu sau.
  // Biểu mẫu thì dùng TL.commit() trong js/page.js, có khóa nút lúc chờ và báo lỗi.
  TL.save = function () {
    var calls;
    try {
      pull(TL.api.peek()); // tab khác vừa ghi thì gộp vào trước, không ghi đè mất
      calls = TL.api.diff(JSON.parse(lastRaw || '{}'), TL.db);
    } catch (e) {
      TL.persist = false; // trình duyệt chặn bộ nhớ: vẫn chạy được nhưng sẽ mất khi tải lại trang
      return Promise.resolve(true);
    }
    if (!calls.length) return Promise.resolve(true);
    var sent = TL.api.send(calls);
    lastRaw = TL.api.peek();
    return sent.then(function () { return true; }, function (e) {
      if (e.status) return false;
      TL.persist = false; // đầy bộ nhớ
      return true;
    });
  };
  // Bỏ các thay đổi chưa lưu được, đưa TL.db về đúng bản lưu gần nhất (sửa tại chỗ để biến ở các trang vẫn trỏ đúng)
  TL.undo = function () {
    if (!lastRaw) return;
    var saved = JSON.parse(lastRaw);
    merge(JSON.parse(JSON.stringify(TL.db)), TL.db, saved);
    Object.keys(saved).forEach(function (k) { // mục vừa bị xóa hụt phải về đúng chỗ cũ trong danh sách
      if (!Array.isArray(saved[k]) || !hasIds(saved[k])) return;
      var at = {};
      saved[k].forEach(function (x, i) { at[x.id] = i; });
      TL.db[k].sort(function (a, b) { return at[a.id] - at[b.id]; });
    });
  };

  // ---------- Mở nhiều tab cùng lúc ----------
  // Mỗi tab giữ một bản dữ liệu riêng. So 3 bản: gốc (lastRaw), của tab này, của tab kia.
  // Ai sửa chỗ nào thì giữ chỗ đó; cả hai cùng sửa một chỗ thì lấy bản của tab đang lưu.
  function isObj(x) { return x !== null && typeof x === 'object'; }
  function hasIds(list) { return list.length > 0 && list.every(function (x) { return isObj(x) && x.id !== undefined; }); }
  function same(a, b) { return a === b || (isObj(a) && isObj(b) && JSON.stringify(a) === JSON.stringify(b)); }
  function byId(list) { var m = {}; list.forEach(function (x) { m[x.id] = x; }); return m; }
  function mergeList(base, mine, theirs) {
    var b = byId(base), m = byId(mine), t = byId(theirs);
    var firstOld = theirs.findIndex(function (x) { return b[x.id]; });
    var front = [], back = [];
    theirs.forEach(function (x, i) { if (!b[x.id] && !m[x.id]) (i < firstOld ? front : back).push(x); });
    var kept = mine.filter(function (x) { return !b[x.id] || t[x.id]; }) // tab kia xóa thì bỏ
      .map(function (x) { return b[x.id] ? merge(b[x.id], x, t[x.id]) : x; });
    mine.splice.apply(mine, [0, mine.length].concat(front, kept, back));
    return mine;
  }
  function merge(base, mine, theirs) {
    if (same(theirs, base)) return mine;
    if (!isObj(base) || !isObj(mine) || !isObj(theirs)) return same(mine, base) ? theirs : mine;
    if (Array.isArray(mine)) {
      if (!Array.isArray(theirs) || !Array.isArray(base)) return mine;
      if ([base, mine, theirs].every(function (l) { return !l.length || hasIds(l); })) return mergeList(base, mine, theirs);
      if (same(mine, base)) { mine.splice.apply(mine, [0, mine.length].concat(theirs)); return mine; }
      if (mine.concat(theirs, base).some(function (x) { return typeof x !== 'string'; })) return mine;
      // danh sách mã (bài đã học, từ đã thuộc...): giữ phần cả hai cùng thêm
      theirs.forEach(function (x) { if (base.indexOf(x) < 0 && mine.indexOf(x) < 0) mine.push(x); });
      return mine;
    }
    Object.keys(Object.assign({}, base, mine, theirs)).forEach(function (k) {
      var v = merge(base[k], mine[k], theirs[k]);
      if (v === undefined) delete mine[k]; else mine[k] = v; // sửa tại chỗ để biến ở các trang vẫn trỏ đúng
    });
    return mine;
  }
  function pull(raw) {
    if (!raw || !lastRaw || raw === lastRaw) return;
    var theirs = JSON.parse(raw);
    if (theirs.v !== 1) return;
    merge(JSON.parse(lastRaw), TL.db, theirs);
    lastRaw = raw;
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    try { pull(e.newValue); } catch (err) { /* dữ liệu hỏng: lần tải trang sau sẽ báo lỗi */ }
  });

  TL.reset = function () {
    try { TL.api.clear(); } catch (e) { /* bỏ qua */ }
    lastRaw = null;
    setTab('');
    seed();
  };

  // Tài khoản của riêng tab này, để mở tab giảng viên cạnh tab sinh viên không bị lẫn.
  // null = tab mới chưa đăng nhập: dùng tài khoản đăng nhập gần nhất. '' = đã đăng xuất.
  function getTab() { try { return window.sessionStorage.getItem('tradelang.session'); } catch (e) { return null; } }
  function setTab(id) { try { window.sessionStorage.setItem('tradelang.session', id); } catch (e) { /* bỏ qua */ } }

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
    var tab = getTab(), id = tab === null ? TL.db.session : tab;
    var u = id ? TL.user(id) : null;
    return u && u.status === 'active' ? u : null; // bị khóa giữa chừng thì coi như đã đăng xuất
  };
  // Tài khoản tab này đang dùng nhưng đã bị khóa (hoặc chuyển về chờ duyệt); không có thì trả về null
  TL.blockedUser = function () {
    var tab = getTab(), id = tab === null ? TL.db.session : tab, u = id ? TL.user(id) : null;
    return u && u.status !== 'active' ? u : null;
  };
  TL.pinSession = function (id) { setTab(id); }; // giữ đúng tài khoản cho tab này, dù tab khác vừa đăng nhập người khác
  // Vì sao không vào được, để người dùng biết phải làm gì
  TL.blockReason = function (u) {
    if (u.status === 'locked') return 'Tài khoản này đang bị khóa.' + (u.lockReason ? ' Lý do: ' + u.lockReason + '.' : '') + ' Liên hệ ' + TL.db.settings.email + ' để được mở lại.';
    return 'Tài khoản đang chờ quản trị viên duyệt. Bạn sẽ đăng nhập được sau khi được duyệt.';
  };
  // Bỏ những người này ra thì còn quản trị viên nào đang hoạt động không
  TL.adminLeftWithout = function (users) {
    var ids = users.map(function (u) { return u.id; });
    return TL.db.users.some(function (u) { return u.role === 'admin' && u.status === 'active' && ids.indexOf(u.id) < 0; });
  };
  TL.home = function (role) {
    return { student: 'student/overview.html', teacher: 'teacher/overview.html', admin: 'admin/overview.html' }[role] || 'index.html';
  };
  TL.login = function (email, pass) {
    email = String(email || '').trim().toLowerCase();
    var u = null;
    TL.db.users.forEach(function (x) { if (x.email.toLowerCase() === email) u = x; });
    if (!u || u.pass !== pass) return { ok: false, error: 'Email hoặc mật khẩu chưa đúng.' };
    if (u.status !== 'active') return { ok: false, error: TL.blockReason(u) };
    setTab(u.id);
    TL.db.session = u.id;
    TL.save();
    return { ok: true, user: u };
  };
  TL.logout = function () { setTab(''); TL.db.session = null; TL.save(); };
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
    if (!needApprove) { setTab(u.id); TL.db.session = u.id; }
    return { ok: true, user: u, pending: needApprove }; // trang Đăng ký gọi TL.commit để lưu
  };

  // ---------- Tiến độ của một sinh viên ----------
  // terms[id] = [số lần đúng, số lần sai, lần gần nhất đúng (1) / sai (0)], talk[id] = [đúng, sai] của hội thoại,
  // tries[level] = các lượt kiểm tra, xem TL.startTry.
  // kept = các level đã qua được giữ lại khi quản trị viên tăng điểm đạt, unknown = từ sinh viên tự bỏ đánh dấu
  TL.progress = function (uid) {
    var all = TL.db.progress;
    var p = all[uid] = all[uid] || { learned: [], quiz: {}, dialogs: [], known: [], work: {} };
    if (!p.terms) p.terms = {};
    if (!p.talk) p.talk = {};
    if (!p.kept) p.kept = {};
    if (!p.unknown) p.unknown = [];
    if (!p.tries) p.tries = {};
    return p;
  };
  function drop(list, x) { var i = list.indexOf(x); if (i >= 0) list.splice(i, 1); }
  TL.markSeen = function (uid) { TL.progress(uid).seen = TL.today(); };

  TL.passScore = function () { return Number(TL.db.settings.passScore) || 70; };
  TL.quizKey = function (topic, level) { return topic + '-' + level; };
  TL.levelPassed = function (uid, topic, level) {
    var p = TL.progress(uid), key = TL.quizKey(topic, level), s = p.quiz[key];
    return !!p.kept[key] || (s !== undefined && s >= TL.passScore());
  };
  // Đổi điểm đạt: level ai đã qua thì giữ nguyên, chỉ bài kiểm tra sau này tính theo mức mới
  TL.setPassScore = function (score) {
    var old = TL.passScore();
    Object.keys(TL.db.progress).forEach(function (uid) {
      var p = TL.progress(uid);
      Object.keys(p.quiz).forEach(function (k) { if (p.quiz[k] >= old) p.kept[k] = true; });
    });
    TL.db.settings.passScore = score;
  };
  // Số sinh viên có ít nhất một level đạt theo mức cũ nhưng dưới mức mới
  TL.belowNewPass = function (score) {
    var old = TL.passScore();
    return Object.keys(TL.db.progress).filter(function (uid) {
      var q = TL.db.progress[uid].quiz;
      return Object.keys(q).some(function (k) { return q[k] >= old && q[k] < score; });
    }).length;
  };
  // Level cao nhất đang mở của một chủ đề (1..3)
  TL.unlockedLevel = function (uid, topic) {
    var lv = 1;
    while (lv < 3 && TL.levelPassed(uid, topic, lv)) lv++;
    return lv;
  };
  // Hoàn thành chủ đề = qua bài kiểm tra của level 3 VÀ đã học hết bài
  TL.topicDone = function (uid, topic) {
    var total = TL.lessonsOf(topic).length;
    return TL.levelPassed(uid, topic, 3) && TL.learnedIn(uid, topic).length === total;
  };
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
  // Từ đã thuộc = tự đánh dấu, hoặc đúng từ 2 lần và lần gần nhất đúng (đúng 1 lần có thể do đoán), hoặc flashcard đã nhớ.
  // Chỉ đọc bài thì chưa tính là thuộc.
  TL.knownTermIds = function (uid) {
    var p = TL.progress(uid), cards = p.cards || {};
    return TL.db.terms.filter(function (t) {
      if (p.unknown.indexOf(t.id) >= 0) return false;
      return p.known.indexOf(t.id) >= 0 || (p.terms[t.id] && p.terms[t.id][2] === 1 && p.terms[t.id][0] >= 2) || (cards[t.id] && cards[t.id].reps > 0);
    }).map(function (t) { return t.id; });
  };
  TL.setKnown = function (uid, termId, known) {
    var p = TL.progress(uid);
    drop(p.known, termId); drop(p.unknown, termId);
    (known ? p.known : p.unknown).push(termId);
    TL.save();
  };
  // Ghi kết quả từng từ sau một lượt kiểm tra. right = { mã từ: true/false }
  TL.recordTerms = function (uid, right) {
    var p = TL.progress(uid);
    Object.keys(right).forEach(function (id) {
      var t = p.terms[id] || [0, 0, 0];
      p.terms[id] = [t[0] + (right[id] ? 1 : 0), t[1] + (right[id] ? 0 : 1), right[id] ? 1 : 0];
      drop(p.unknown, id);
      if (!right[id]) TL.fc.fail(uid, id);
    });
    TL.markSeen(uid);
  };
  TL.recordTalk = function (uid, dialogId, right) {
    var p = TL.progress(uid), t = p.talk[dialogId] || [0, 0];
    p.talk[dialogId] = [t[0] + (right ? 1 : 0), t[1] + (right ? 0 : 1)];
    TL.markSeen(uid);
  };

  // ---------- Lượt làm bài kiểm tra ----------
  // tries['pay-1'] = { n: số lượt đã làm, quit: số lượt bỏ dở, open: lượt đang làm chưa nộp,
  //   first: điểm lượt nộp đầu tiên, at: lúc nộp gần nhất, wrong: từ sai phải ôn trước khi làm lại }
  TL.tryOf = function (uid, topic, level) {
    var all = TL.progress(uid).tries, key = TL.quizKey(topic, level);
    return all[key] = all[key] || { n: 0, quit: 0, open: false, at: 0, wrong: [] };
  };
  // Tính là một lượt từ câu trả lời đầu tiên. Lượt trước chưa nộp mà đã làm lượt mới (tải lại trang, đóng tab) là bỏ dở.
  TL.startTry = function (uid, topic, level) {
    var t = TL.tryOf(uid, topic, level);
    if (t.open) t.quit++;
    t.n++;
    t.open = true;
    TL.markSeen(uid);
    TL.save();
  };
  // right = { mã từ: true/false }, câu bỏ trống tính là sai
  TL.finishTry = function (uid, topic, level, pct, right) {
    var p = TL.progress(uid), t = TL.tryOf(uid, topic, level), key = TL.quizKey(topic, level);
    p.quiz[key] = Math.max(p.quiz[key] || 0, pct); // giữ điểm cao nhất
    if (t.first === undefined) t.first = pct;
    TL.recordTerms(uid, right);
    t.open = false;
    t.at = Date.now();
    t.wrong = pct >= TL.passScore() ? [] : Object.keys(right).filter(function (id) { return !right[id]; });
    TL.save();
  };
  // Từ sai ở lượt trước mà chưa nhớ lại được bằng flashcard kể từ lúc nộp
  TL.wrongToReview = function (uid, topic, level) {
    var t = TL.tryOf(uid, topic, level), cards = TL.fc.store(uid);
    return t.wrong.filter(function (id) { return TL.term(id) && !(cards[id] && cards[id].last > t.at && cards[id].reps > 0); });
  };
  // Vì sao chưa làm được bài kiểm tra này: null = làm được
  TL.quizGate = function (uid, topic, level) {
    if (level > TL.unlockedLevel(uid, topic)) return {
      title: 'Level này đang khóa', text: 'Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (level - 1) + ' để mở.',
      href: 'quiz.html?topic=' + encodeURIComponent(topic) + '&level=' + (level - 1), cta: 'Tới bài kiểm tra Level ' + (level - 1)
    };
    if (TL.levelPassed(uid, topic, level)) return null; // đã qua rồi thì làm lại lúc nào cũng được
    var learned = TL.progress(uid).learned;
    var left = TL.lessonsOf(topic, level).filter(function (l) { return learned.indexOf(l.id) < 0; });
    if (left.length) return {
      title: 'Học bài trước đã', text: 'Bạn còn ' + left.length + ' bài chưa học ở level này: ' + left.map(function (l) { return l.title; }).join(', ') + '.',
      href: 'lesson.html?id=' + encodeURIComponent(left[0].id), cta: 'Học: ' + left[0].title
    };
    var wrong = TL.wrongToReview(uid, topic, level);
    if (wrong.length) return {
      title: 'Ôn từ sai rồi làm lại', text: 'Lượt trước bạn sai ' + wrong.length + ' từ: ' + wrong.map(function (id) { return TL.term(id).en; }).join(', ') + '. Ôn hết bằng flashcard thì làm lại được.',
      href: 'flashcards.html?topic=' + encodeURIComponent(topic) + '&level=' + level, cta: 'Ôn ' + wrong.length + ' từ này'
    };
    return null;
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

  // Bài kế tiếp trong cùng chủ đề (null nếu đây là bài cuối)
  TL.lessonAfter = function (l) {
    var list = TL.lessonsOf(l.topic);
    return list[list.indexOf(l) + 1] || null;
  };
  // Chú thích để tô vàng = chú thích giảng viên viết + thuật ngữ đã gắn vào bài (lấy nghĩa từ glossary)
  TL.notesOf = function (l) {
    var has = {};
    l.notes.forEach(function (n) { has[n.term.toLowerCase()] = 1; });
    return l.notes.concat(l.termIds.map(TL.term).filter(function (t) { return t && !has[t.en.toLowerCase()]; })
      .map(function (t) { return { term: t.en, note: t.vi, termId: t.id }; }));
  };
  // Có nguyên từ (kể cả số nhiều thêm s/es) trong đoạn văn không. "CIF" không khớp với "specific".
  TL.wordRe = function (words, flags) {
    var list = words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    return new RegExp('(^|[^A-Za-z])(' + list.join('|') + ')(?=(?:e?s)?(?:[^A-Za-z]|$))', flags);
  };
  TL.hasWord = function (text, word) { return TL.wordRe([word], 'i').test(text); };
  // Gắn vào bài mọi thuật ngữ cùng chủ đề có mặt trong văn bản. Trả về số từ vừa gắn.
  TL.attachTerms = function (l) {
    var found = TL.db.terms.filter(function (t) {
      return t.topic === l.topic && l.termIds.indexOf(t.id) < 0 && TL.hasWord(l.text, t.en);
    });
    found.forEach(function (t) { l.termIds.push(t.id); });
    return found.length;
  };

  // ---------- Tìm kiếm ----------
  // Bỏ dấu và chữ hoa ở cả hai vế: gõ "hoa don" vẫn ra "hóa đơn"
  TL.fold = function (s) { return TL.noAccent(s == null ? '' : s).toLowerCase().trim().replace(/\s+/g, ' '); };
  TL.matches = function (text, q) { return TL.fold(text).indexOf(TL.fold(q)) >= 0; };

  // ---------- Bài kiểm tra từ vựng (tự sinh từ danh sách thuật ngữ) ----------
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
  function shuffle(list, r) {
    for (var k = list.length - 1; k > 0; k--) {
      var j = Math.floor(r() * (k + 1)), tmp = list[k]; list[k] = list[j]; list[j] = tmp;
    }
    return list;
  }
  TL.newSeed = function () { return Math.floor(Math.random() * 4294967296); };
  // Các từ gần nghĩa: không dùng làm đáp án nhiễu của nhau, vì chọn cái nào cũng có lý
  var NEAR = [['bank-transfer', 'wire-transfer', 'remittance', 'payment'], ['quotation', 'offer', 'firm-offer', 'price-list'],
    ['deal', 'contract', 'agree', 'negotiate', 'compromise'], ['greeting', 'regards'], ['lead-time', 'delivery-date'],
    ['deadline', 'due-date', 'delivery-date'], ['amount', 'balance'], ['formal', 'courtesy'], ['clause', 'condition', 'delivery-terms', 'payment-term']];
  function near(a, b) { return NEAR.some(function (g) { return g.indexOf(a.id) >= 0 && g.indexOf(b.id) >= 0; }); }
  // Một câu hỏi 4 đáp án về từ t. field = 'vi': hỏi nghĩa, 'en': hỏi từ tiếng Anh.
  // Đáp án nhiễu lấy từ gần nhất trước: cùng chủ đề và từ loại, rồi cùng chủ đề, rồi từ khác.
  TL.termQuestion = function (t, field, r) {
    var seen = {}, wrong = [];
    seen[t[field]] = 1;
    function far(x) { return (x.topic === t.topic ? 0 : 2) + (x.pos === t.pos ? 0 : 1); }
    shuffle(TL.db.terms.filter(function (x) { return !near(x, t); }), r).sort(function (a, b) { return far(a) - far(b); }).forEach(function (x) {
      if (wrong.length < 3 && !seen[x[field]]) { seen[x[field]] = 1; wrong.push(x[field]); }
    });
    var opts = shuffle(wrong.concat([t[field]]), r);
    return { term: t.id, text: field === 'vi' ? 'Từ "' + t.en + '" nghĩa là gì?' : '"' + t.vi + '" trong tiếng Anh là gì?', options: opts, answer: opts.indexOf(t[field]) };
  };
  // Đề = mọi từ của level + 4 từ của các level trước (để không quên). Mỗi từ chỉ hỏi một lần,
  // vì hỏi cả hai chiều thì câu này lộ đáp án của câu kia. Nửa đề hỏi nghĩa, nửa đề hỏi từ tiếng Anh.
  // seed khác nhau thì đề khác nhau. Không truyền seed: luôn ra cùng một đề.
  var REVIEW = 4;
  TL.quizQuestions = function (topic, level, seed) {
    var r = TL.rng(seed === undefined ? hash(topic + level) : seed);
    var mine = TL.db.terms.filter(function (t) { return t.topic === topic && t.level === level; });
    if (!mine.length) return [];
    var old = shuffle(TL.db.terms.filter(function (t) { return t.topic === topic && t.level < level; }), r).slice(0, REVIEW);
    return shuffle(mine.concat(old), r).map(function (t, i) { return TL.termQuestion(t, i % 2 ? 'en' : 'vi', r); });
  };
  // Thứ tự hiện đáp án riêng cho từng sinh viên: trả về mảng số thứ tự gốc
  TL.optionOrder = function (uid, a, q) {
    return shuffle(q.options.map(function (o, i) { return i; }), TL.rng(hash(uid + a.id + q.id)));
  };

  // ---------- Hội thoại ----------
  TL.dialogTerms = function (d) {
    var text = d.turns.map(function (t) { return t.en; }).join(' ').toLowerCase();
    return TL.db.terms.filter(function (t) { return text.indexOf(t.en.toLowerCase()) >= 0; });
  };
  // Câu nhiễu lấy từ lời cùng vai (mua hoặc bán) trong hội thoại khác cùng chủ đề, để phải đọc hiểu mới chọn được.
  // Bỏ các câu chung chung (cảm ơn, đồng ý...) vì đặt ở đâu cũng có thể đúng.
  var GENERIC = /^(thank|yes|no|of course|great|perfect|agreed|hello|that (sounds|is)|i am sorry)\b/i;
  function wrongLines(d, correct, role) {
    function lines(list) {
      var out = [];
      list.forEach(function (x) {
        x.turns.forEach(function (t) { if (t.r === role && t.en !== correct && !GENERIC.test(t.en) && out.indexOf(t.en) < 0) out.push(t.en); });
      });
      return out;
    }
    var others = TL.db.dialogs.filter(function (x) { return x.id !== d.id; });
    return [lines(others.filter(function (x) { return x.topic === d.topic; })), lines([d]), lines(others)];
  }
  // 3 lựa chọn cho một lượt của người học (1 đúng + 2 sai). Câu sai soạn sẵn ở js/replies.js,
  // lượt nào chưa soạn thì lấy câu nhiễu ở trên. seed đổi thì đổi thứ tự (và câu nhiễu).
  TL.dialogChoices = function (d, turnIndex, seed) {
    var r = TL.rng(hash(d.id + turnIndex) + (seed || 0)), correct = d.turns[turnIndex].en;
    var picked = ((TL.WRONG_REPLIES || {})[correct] || []).map(function (x) { return x[0]; });
    if (!picked.length) wrongLines(d, correct, d.turns[turnIndex].r).forEach(function (group) {
      shuffle(group, r).forEach(function (x) { if (picked.length < 2 && picked.indexOf(x) < 0) picked.push(x); });
    });
    return shuffle(picked.concat([correct]), r);
  };
  // Vì sao câu vừa chọn chưa hợp. Câu nhiễu lấy từ hội thoại khác thì cho biết nghĩa của nó.
  TL.whyWrongReply = function (d, turnIndex, text) {
    var known = ((TL.WRONG_REPLIES || {})[d.turns[turnIndex].en] || []).filter(function (x) { return x[0] === text; })[0];
    if (known) return known[1];
    var vi = '';
    TL.db.dialogs.forEach(function (x) { x.turns.forEach(function (t) { if (t.en === text) vi = t.vi; }); });
    return (vi ? 'Câu này nghĩa là "' + vi + '" ' : '') + (turnIndex ? 'Nó không trả lời điều ' + (d.turns[turnIndex].r === 'B' ? 'người bán' : 'người mua') + ' vừa nói.' : 'Nó không hợp để mở đầu tình huống này.');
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
  // Câu điền từ: bỏ qua hoa thường, dấu câu, dấu gạch nối và mạo từ đứng đầu ("a contract." = "contract")
  function plain(s) { return String(s).toLowerCase().replace(/[-_]+/g, ' ').replace(/[^a-z0-9\/ ]+/g, '').replace(/\s+/g, ' ').trim().replace(/^(an?|the) /, ''); }
  TL.sameAnswer = function (typed, answer) { return plain(typed || '') !== '' && plain(typed) === plain(answer); };
  TL.autoScore = function (a, answers) {
    var sum = 0;
    a.questions.forEach(function (q) {
      var v = answers[q.id];
      if (q.kind === 'mcq' && v !== undefined && Number(v) === Number(q.answer)) sum += Number(q.points) || 0;
      if (q.kind === 'fill' && TL.sameAnswer(v, q.answer)) sum += Number(q.points) || 0;
    });
    return sum;
  };
  // 'todo' | 'draft' | 'submitted' | 'graded'
  TL.workStatus = function (uid, a) {
    var s = TL.submissionOf(uid, a.id);
    if (s) return s.score === null || s.score === undefined ? 'submitted' : 'graded';
    return TL.progress(uid).work[a.id] ? 'draft' : 'todo';
  };
  // Bài tập còn phải nộp: đang giao, level đã mở, chưa nộp. Hạn gần nhất lên đầu.
  // Chủ đề chưa học bài nào thì chỉ nhắc khi hạn còn từ 7 ngày trở xuống, để người mới không thấy cả đống việc.
  TL.todoWork = function (uid) {
    var soon = new Date(Date.parse(TL.today()) + 7 * 86400000).toISOString().slice(0, 10);
    return TL.db.assignments.filter(function (a) {
      var ws = TL.workStatus(uid, a);
      return a.published && a.level <= TL.unlockedLevel(uid, a.topic) && (a.due <= soon || TL.learnedIn(uid, a.topic).length > 0) && (ws === 'todo' || ws === 'draft');
    }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  };
  TL.submitWork = function (uid, a, answers) {
    var u = TL.user(uid);
    var s = { id: TL.nextId('s-'), assignmentId: a.id, userId: uid, studentName: u.name, at: TL.nowIso(), score: null, feedback: '', answers: answers, auto: TL.autoScore(a, answers) };
    TL.db.submissions.unshift(s);
    delete TL.progress(uid).work[a.id];
    TL.markSeen(uid);
    return s; // trang làm bài gọi TL.commit để lưu
  };
  TL.isPending = function (s) { return s.score === null || s.score === undefined; };
  TL.pendingCount = function (aid) { // không truyền aid: đếm mọi bài tập
    return TL.db.submissions.filter(function (s) { return TL.isPending(s) && TL.inClass(s.userId) && (!aid || s.assignmentId === aid); }).length;
  };
  // ---------- Lớp học ----------
  // Lớp là một chữ ghi ở từng sinh viên (user.group), quản trị viên xếp ở trang Người dùng.
  // Giảng viên chọn lớp ở đầu trang; danh sách sinh viên, bài nộp, số liệu đều chỉ tính lớp đó. '' = tất cả, '-' = chưa xếp lớp.
  TL.classNames = function () {
    var seen = {};
    TL.db.users.forEach(function (u) { if (u.role === 'student' && u.group) seen[u.group] = 1; });
    return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b, 'vi', { numeric: true }); });
  };
  TL.noClass = function () { return TL.db.users.filter(function (u) { return u.role === 'student' && !u.group; }).length; };
  TL.classPicked = function () {
    if (!TL.me || TL.me.role !== 'teacher') return '';
    var c = '';
    try { c = window.sessionStorage.getItem('tradelang.class') || ''; } catch (e) { /* bỏ qua */ }
    return TL.classNames().indexOf(c) >= 0 || (c === '-' && TL.noClass()) ? c : ''; // lớp vừa bị xóa hết sinh viên: về tất cả
  };
  TL.pickClass = function (c) { try { window.sessionStorage.setItem('tradelang.class', c); } catch (e) { /* bỏ qua */ } };
  TL.inClass = function (uid) {
    var c = TL.classPicked(), u = c && TL.user(uid);
    return !c || (!!u && (u.group || '-') === c);
  };
  TL.students = function () {
    var c = TL.classPicked();
    return TL.db.users.filter(function (u) { return u.role === 'student' && (!c || (u.group || '-') === c); });
  };

  // ---------- Lời khen của giảng viên ----------
  TL.BADGES = ['Chăm chỉ', 'Tiến bộ', 'Hội thoại tốt', 'Điểm cao'];
  TL.kudosOf = function (uid) { return TL.db.kudos.filter(function (k) { return k.to === uid; }); };
  // Trả về câu báo lỗi, '' là được. Gọi xong thì lưu bằng TL.commit.
  TL.giveKudos = function (from, uid, badge, note) {
    if (TL.BADGES.indexOf(badge) < 0) return 'Chọn một lời khen.';
    var again = TL.kudosOf(uid).some(function (k) { return k.from === from.id && k.badge === badge && k.at.slice(0, 10) === TL.today(); });
    if (again) return 'Hôm nay bạn đã khen "' + badge + '" cho sinh viên này rồi.';
    TL.db.kudos.unshift({ id: TL.nextId('k-'), from: from.id, by: from.name, to: uid, badge: badge, note: note, at: TL.nowIso(), seen: false });
    return '';
  };

  // Ai nộp câu tự luận giống hệt (không kể hoa thường, dấu câu). Câu quá ngắn hoặc quá nhiều người trùng thì không báo,
  // vì khi đó giống nhau là chuyện bình thường. Chỉ để giảng viên xem lại, không tự trừ điểm.
  TL.sameWork = function (sub, q) {
    function key(s) { return s.answers ? TL.fold(s.answers[q.id]).replace(/[^a-z0-9]+/g, ' ').trim() : ''; }
    var mine = key(sub);
    if (q.kind !== 'manual' || (q.items && q.items.length) || mine.length < 12) return [];
    var list = TL.db.submissions.filter(function (s) { return s !== sub && s.assignmentId === sub.assignmentId && key(s) === mine; });
    return list.length > 5 ? [] : list;
  };
  // Chia lớp thành đã nộp / chưa nộp một bài tập
  TL.whoSubmitted = function (aid) {
    var done = {};
    TL.db.submissions.forEach(function (s) { if (s.assignmentId === aid) done[s.userId] = 1; });
    var all = TL.students();
    return { yes: all.filter(function (u) { return done[u.id]; }), no: all.filter(function (u) { return !done[u.id]; }) };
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
    var graded = TL.db.submissions.filter(function (s) { return TL.inClass(s.userId) && s.score !== null && s.score !== undefined; });
    if (!graded.length) return null;
    var sum = graded.reduce(function (x, s) {
      var a = TL.assignment(s.assignmentId);
      return x + s.score / ((a && TL.totalPoints(a)) || 10);
    }, 0);
    return Math.round(sum / graded.length * 100);
  };

  // ---------- Nhật ký thao tác của quản trị viên ----------
  TL.log = function (by, action, target, note) {
    if (!TL.db.logs) TL.db.logs = [];
    TL.db.logs.unshift({ id: TL.nextId('log-'), at: TL.nowIso(), by: by.name, action: action, target: target || '', note: note || '' });
    TL.db.logs.length = Math.min(TL.db.logs.length, 200); // chỉ giữ 200 dòng gần nhất
  };

  // ---------- Flashcard: lặp lại ngắt quãng (4 mức đánh giá, hiện thời gian ôn lại kế tiếp) ----------
  // Mỗi thẻ (1 thuật ngữ / 1 sinh viên) lưu: ivl = khoảng cách ôn kế tiếp (phút), due = mốc đến hạn (ms),
  // ease = hệ số giãn cách, reps = số lần nhớ liên tiếp (0 = đang học lại), lapses = số lần quên sau khi đã nhớ,
  // miss = tổng số lần quên (cả lúc mới học và khi sai trong bài kiểm tra), first = ngày học thẻ này lần đầu.
  var MIN_DAY = 1440, MATURE_DAYS = 21;
  TL.fc = {
    GRADES: [
      { key: 'again', label: 'Quên', hint: 'Không nhớ ra' },
      { key: 'hard', label: 'Nhớ một phần', hint: 'Nhớ không đủ' },
      { key: 'good', label: 'Nhớ nhưng khó', hint: 'Nhớ sau khi cố' },
      { key: 'easy', label: 'Nhớ dễ dàng', hint: 'Nhớ ngay' }
    ],
    store: function (uid) { var p = TL.progress(uid); if (!p.cards) p.cards = {}; return p.cards; },
    // Cách học sinh viên chọn: số thẻ mới mỗi ngày, gõ từ hay lật thẻ
    PER_DAY: [5, 10, 20, 30],
    settings: function (uid) { var p = TL.progress(uid); if (!p.fcSet) p.fcSet = { perDay: 10, type: 'type' }; return p.fcSet; },
    // Hôm nay còn được học thêm bao nhiêu thẻ mới (tính theo ngày, không theo lượt)
    newLeft: function (uid) {
      var cards = TL.fc.store(uid), today = TL.today();
      var done = Object.keys(cards).filter(function (id) { return cards[id].first === today; }).length;
      return Math.max(0, TL.fc.settings(uid).perDay - done);
    },
    // Mốc đến hạn thật: thẻ hẹn theo ngày thì đến hạn từ 0 giờ ngày đó, để tối học hôm nay sáng mai vẫn ôn được
    dueAt: function (card) {
      if (card.ivl < MIN_DAY) return card.due;
      var d = new Date(card.due); d.setHours(0, 0, 0, 0);
      return d.getTime();
    },
    // Ôn sớm: thẻ đang nhớ mà chưa đến hạn. Nhớ được thì giữ nguyên lịch, vì chưa kịp quên nên chưa chứng minh được gì
    isEarly: function (card, now) { return !!card && card.reps > 0 && TL.fc.dueAt(card) > (now || Date.now()); },
    // Từ khó: quên từ 3 lần. Nhớ đúng hạn 3 lần liên tiếp thì ra khỏi nhóm
    missOf: function (card) { return card.miss || card.lapses || 0; }, // thẻ lưu từ bản cũ chỉ có lapses
    isHard: function (card) { return !!card && TL.fc.missOf(card) >= 3 && card.reps < 3; },
    // Sai trong bài kiểm tra: đưa thẻ vào lượt ôn hôm nay (chưa có thẻ thì tạo, không tính vào thẻ mới trong ngày)
    fail: function (uid, termId, now) {
      var cards = TL.fc.store(uid);
      cards[termId] = TL.fc.next(cards[termId], 0, now);
      cards[termId].due = now || Date.now();
    },
    // Số thẻ phải ôn trong 7 ngày, bắt đầu từ hôm nay (hôm nay gồm cả thẻ quá hạn)
    forecast: function (uid, terms, now) {
      var cards = TL.fc.store(uid), start = new Date(now || Date.now()), days = [0, 0, 0, 0, 0, 0, 0];
      start.setHours(0, 0, 0, 0);
      terms.forEach(function (t) {
        if (!cards[t.id]) return;
        var i = Math.max(0, Math.floor((TL.fc.dueAt(cards[t.id]) - start) / 86400000));
        if (i < 7) days[i]++;
      });
      return days;
    },
    // Tính trạng thái thẻ sau khi chấm (không ghi đè thẻ cũ): trả về thẻ mới
    next: function (card, grade, now) {
      var c = card ? JSON.parse(JSON.stringify(card)) : { ease: 2.5, ivl: 0, reps: 0, lapses: 0, relearn: 0 };
      var days = function (d) { return Math.max(1, Math.round(d)) * MIN_DAY; };
      if (grade === 0) c.miss = TL.fc.missOf(c) + 1;
      if (grade > 0 && TL.fc.isEarly(card, now)) { c.last = now || Date.now(); return c; }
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
          c.ivl = Math.max(days(base * c.ease * 1.3 / MIN_DAY), days(base * c.ease / MIN_DAY) + MIN_DAY); // luôn xa hơn "Nhớ nhưng khó"
          c.reps++; c.ease = Math.min(3, c.ease + 0.15);
        }
      }
      c.due = (now || Date.now()) + c.ivl * 60000;
      c.last = now || Date.now();
      return c;
    },
    // Khoảng cách (phút) của cả 4 nút, để hiện cạnh từng nút
    preview: function (card, now) { now = now || Date.now(); return [0, 1, 2, 3].map(function (g) { return Math.round((TL.fc.next(card, g, now).due - now) / 60000); }); },
    fmt: function (min) {
      if (min < 1) return '<1 phút';
      if (min < 60) return Math.round(min) + ' phút';
      if (min < MIN_DAY - 30) return Math.round(min / 60) + ' giờ';
      var d = Math.round(min / MIN_DAY);
      if (d < 30) return d + ' ngày';
      if (d < 365) return Math.round(d / 30) + ' tháng';
      return (Math.round(d / 36.5) / 10) + ' năm';
    },
    // Phân loại: new | due | learning | mature
    state: function (card, now) {
      if (!card) return 'new';
      if (TL.fc.dueAt(card) <= (now || Date.now())) return 'due';
      return card.ivl >= MATURE_DAYS * MIN_DAY ? 'mature' : 'learning';
    },
    answer: function (uid, termId, grade, now) {
      var cards = TL.fc.store(uid), isNew = !cards[termId];
      cards[termId] = TL.fc.next(cards[termId], grade, now);
      if (isNew) cards[termId].first = TL.today();
      TL.save();
      return cards[termId];
    }
  };
  // Mức nhớ của 1 từ, dùng làm nhãn ở trang Thuật ngữ: [chữ, màu nhãn]
  TL.memoryOf = function (uid, termId, known) {
    var p = TL.progress(uid), card = (p.cards || {})[termId], st = TL.fc.state(card);
    if (st === 'due') return ['Cần ôn', 'warn'];
    if (known) return st === 'mature' ? ['Vững', 'ok'] : ['Đã thuộc', 'ok'];
    return card || p.terms[termId] ? ['Đang học', 'info'] : ['Mới', ''];
  };
  // Số thẻ đến hạn ôn, chỉ tính từ còn trong glossary và level đang mở
  TL.dueCards = function (uid) {
    var cards = TL.fc.store(uid), now = Date.now();
    return TL.db.terms.filter(function (t) {
      return cards[t.id] && t.level <= TL.unlockedLevel(uid, t.topic) && TL.fc.state(cards[t.id], now) === 'due';
    }).length;
  };

  // Dữ liệu lưu từ bản cũ còn dùng mức đạt mặc định 50%: đổi sang 70% một lần, level đã qua giữ nguyên.
  // Quản trị viên đã tự chọn mức khác 50 thì không đụng tới.
  if (TL.db.rules !== 2) {
    if (TL.passScore() === 50) TL.setPassScore(70);
    TL.db.rules = 2;
    TL.save();
  }
})();
