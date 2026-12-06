/* Giảng viên: soạn đề và chấm bài tập */
TL.boot(function (main) {
  var db = TL.db;
  var P = new URLSearchParams(location.search);
  var S = { aid: null, page: 1, only: '', gid: null };
  var copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  var students = db.users.filter(function (u) { return u.role === 'student'; }).length;

  function current() { return TL.assignment(S.aid); }
  function newAssignment() {
    var a = { id: TL.nextId('a-'), title: 'Bài tập mới', topic: db.topics[0].id, type: 'vocab', level: 1, due: TL.today(), published: false, questions: [], classSubmitted: 0, pending: 0, updated: TL.today() };
    db.assignments.push(a); TL.save(); S.aid = a.id; S.gid = null; return a;
  }
  if (P.get('new') === '1') newAssignment(); else S.aid = (db.assignments.filter(function (a) { return a.id === 'a-quote-vocab'; })[0] || db.assignments[0] || {}).id;

  function subsOf(a) { return db.submissions.filter(function (s) { return s.assignmentId === a.id; }).sort(function (x, y) { return x.at < y.at ? 1 : -1; }); }
  function pendingOf(a) { return subsOf(a).filter(function (s) { return s.score === null || s.score === undefined; }).length; }

  function listCard() {
    var rows = db.assignments.map(function (a) {
      var n = a.classSubmitted || 0, pct = Math.round(n / students * 100);
      return '<tr class="' + (a.id === S.aid ? 'sel' : '') + '"><td><strong>' + TL.esc(a.title) + '</strong> ' + (a.published ? '' : TL.badge('Nháp', 'warn')) + '</td><td style="min-width:140px">' + n + '/' + students + TL.bar(pct, pct < 40 ? 'warn' : '') + '</td><td>' + TL.fmtDate(a.due) + '</td><td>' + pendingOf(a) + '</td>' +
        '<td><div class="actions"><button class="link" data-pick="' + a.id + '">Soạn &amp; chấm</button></div></td></tr>';
    }).join('');
    return '<div class="card"><div class="card-head"><h2>Bài tập của lớp</h2>' + TL.badge(TL.pendingCount() + ' bài đang chờ chấm', 'warn') + '</div><div class="table-wrap"><table class="t"><thead><tr><th>Bài tập</th><th>Đã nộp</th><th>Hạn nộp</th><th>Chờ chấm</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function editorCard(a) {
    var qs = a.questions.map(function (q, i) {
      var kind = { mcq: 'Trắc nghiệm', fill: 'Điền từ', manual: 'Tự luận · chấm tay' }[q.kind];
      return '<div class="note-row" style="grid-template-columns:minmax(0,1fr) 70px auto"><span><strong>' + (i + 1) + '.</strong> ' + TL.esc(q.text) + '<br><span class="badge">' + kind + '</span></span><span class="muted">' + q.points + ' điểm</span>' +
        '<span class="row"><button class="link" data-q="' + i + '">Sửa</button><button class="link bad" data-dq="' + i + '">Xóa</button></span></div>';
    }).join('') || '<p class="muted">Chưa có câu hỏi nào.</p>';
    var manual = a.questions.filter(function (q) { return q.kind === 'manual'; }).length;
    return '<div class="card"><div class="card-head"><h2>Soạn đề: ' + TL.esc(a.title) + '</h2><div class="row">' + TL.badge(a.published ? 'Đã giao' : 'Bản nháp', a.published ? 'ok' : 'warn') + '<button class="btn" id="draft">Lưu nháp</button><button class="btn primary" id="publish">Giao bài</button></div></div>' +
      '<div class="form-grid"><div class="field"><label for="a-t">Tên bài tập</label><input id="a-t" type="text" value="' + TL.esc(a.title) + '"></div>' +
      '<div class="field"><label for="a-ty">Loại đề</label><select id="a-ty">' + TL.options([['vocab', 'Từ vựng'], ['dialog', 'Hội thoại']], a.type) + '</select></div>' +
      '<div class="field"><label for="a-tp">Chủ đề</label><select id="a-tp">' + TL.topicOptions(a.topic) + '</select></div>' +
      '<div class="field"><label for="a-lv">Level</label><select id="a-lv">' + TL.levelOptions(a.level) + '</select></div>' +
      '<div class="field"><label for="a-d">Hạn nộp</label><input id="a-d" type="date" value="' + TL.esc(a.due) + '"></div></div>' +
      '<div class="card-head mt"><h3>Câu hỏi (' + a.questions.length + ')</h3><button class="btn sm" id="addq">+ Thêm câu hỏi</button></div>' + qs +
      '<p class="hint mt-s">Tổng ' + TL.totalPoints(a) + ' điểm' + (manual ? ' · câu trắc nghiệm và điền từ chấm tự động, ' + manual + ' câu giảng viên chấm tay' : ' · tất cả câu chấm tự động') + '</p></div>';
  }

  function gradeCard(a) {
    var all = subsOf(a), list = all.filter(function (s) { return !S.only || s.score === null || s.score === undefined; });
    var pend = pendingOf(a), size = 8, pages = Math.max(1, Math.ceil(list.length / size)); if (S.page > pages) S.page = pages;
    var slice = list.slice((S.page - 1) * size, S.page * size), total = TL.totalPoints(a);
    var rows = slice.map(function (s) {
      var pending = s.score === null || s.score === undefined;
      return '<tr class="' + (s.id === S.gid ? 'sel' : '') + '"><td>' + TL.esc(s.studentName) + '</td><td>' + TL.fmtDM(s.at) + '</td><td>' + (pending ? '—' : '<strong>' + s.score + '/' + total + '</strong>') + '</td><td><button class="link" data-grade="' + s.id + '">' + (pending ? 'Chấm' : 'Sửa điểm') + '</button></td></tr>';
    }).join('');
    var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    var panel = '';
    if (g) {
      var ans = g.answers ? a.questions.map(function (q, i) {
        var v = g.answers[q.id]; if (q.kind === 'mcq' && v !== undefined) v = q.options[v];
        return '<div class="small"><strong>Câu ' + (i + 1) + ':</strong> ' + (v === undefined || v === '' ? '<span class="muted">Bỏ trống</span>' : TL.esc(v)) + '</div>';
      }).join('') + '<div class="small muted">Phần tự động chấm: ' + g.auto + ' điểm</div>' : '<p class="muted small">Bài này chỉ có điểm mẫu, không có chi tiết bài làm.</p>';
      panel = '<div class="card mt" style="background:var(--color-background)"><h3>Đang chấm: ' + TL.esc(g.studentName) + '</h3><div class="stack tight mt-s">' + ans +
        '<div class="field" style="max-width:160px"><label for="g-s">Điểm (tối đa ' + total + ')</label><input id="g-s" type="number" min="0" max="' + total + '" step="0.5" value="' + (g.score === null || g.score === undefined ? '' : g.score) + '"></div>' +
        '<div class="field"><label for="g-f">Phản hồi cho sinh viên</label><textarea id="g-f" rows="3">' + TL.esc(g.feedback || '') + '</textarea></div><div class="err" id="g-e" role="alert"></div>' +
        '<div><button class="btn primary" id="gsave">Lưu điểm &amp; phản hồi</button></div></div></div>';
    }
    return '<div class="card"><div class="card-head"><h2>Chấm bài: ' + TL.esc(a.title) + '</h2><div class="row">' + TL.badge(pend + ' bài chờ chấm', pend ? 'warn' : 'ok') +
      '<label class="switch" style="padding:0"><input type="checkbox" id="only"' + (S.only ? ' checked' : '') + '> Chỉ bài chờ chấm</label></div></div>' +
      (list.length ? '<div class="table-wrap"><table class="t"><thead><tr><th>Sinh viên</th><th>Nộp lúc</th><th>Điểm</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' + TL.pager(list.length, S.page, size, 'bài nộp')
        : TL.stateBox('✓', 'Không có bài nào cần chấm', 'Tất cả bài nộp của bài tập này đã được chấm.')) + panel + '</div>';
  }

  function draw() {
    var a = current();
    main.innerHTML = TL.head('Soạn & chấm bài tập', 'Tạo đề từ vựng hoặc hội thoại, chấm điểm và gửi phản hồi cho sinh viên.', '<button class="btn primary" id="new">+ Tạo bài tập mới</button>') +
      '<div class="stack">' + listCard() + (a ? editorCard(a) + gradeCard(a) : '') + '</div>';
  }

  function readMeta(a) {
    var v = function (id) { return document.getElementById(id).value; };
    a.title = v('a-t').trim() || a.title; a.type = v('a-ty'); a.topic = v('a-tp'); a.level = Number(v('a-lv')); a.due = v('a-d') || a.due; a.updated = TL.today();
  }
  function qModal(a, i) {
    var q = i >= 0 ? copy(a.questions[i]) : { id: 'q' + Date.now().toString(36), kind: 'mcq', text: '', options: ['', '', ''], answer: 0, points: 2 };
    function body() {
      return '<h2>' + (i >= 0 ? 'Sửa câu hỏi' : 'Thêm câu hỏi') + '</h2><div class="form-grid"><div class="field"><label for="q-k">Dạng câu</label><select id="q-k">' + TL.options([['mcq', 'Trắc nghiệm'], ['fill', 'Điền từ'], ['manual', 'Tự luận (chấm tay)']], q.kind) + '</select></div>' +
        '<div class="field"><label for="q-p">Điểm</label><input id="q-p" type="number" min="0.5" step="0.5" value="' + q.points + '"></div></div>' +
        '<div class="field"><label for="q-t">Nội dung câu hỏi</label><textarea id="q-t" rows="2">' + TL.esc(q.text) + '</textarea></div>' +
        (q.kind === 'mcq' ? '<div class="field"><label for="q-o">Các đáp án (mỗi dòng một đáp án)</label><textarea id="q-o" rows="4">' + TL.esc((q.options || []).join('\n')) + '</textarea></div><div class="field"><label for="q-a">Đáp án đúng là dòng số</label><input id="q-a" type="number" min="1" value="' + (Number(q.answer) + 1) + '"></div>' : '') +
        (q.kind === 'fill' ? '<div class="field"><label for="q-f">Đáp án đúng</label><input id="q-f" type="text" value="' + TL.esc(q.answer || '') + '"><span class="hint">Không phân biệt chữ hoa, chữ thường.</span></div>' : '') +
        (q.kind === 'manual' ? '<div class="field"><label for="q-i">Các câu cần sắp xếp (mỗi dòng một câu, bỏ trống nếu không cần)</label><textarea id="q-i" rows="3">' + TL.esc((q.items || []).join('\n')) + '</textarea></div><div class="field"><label for="q-h">Gợi ý cho sinh viên</label><input id="q-h" type="text" value="' + TL.esc(q.hint || '') + '"></div>' : '') +
        '<div class="err" id="q-e" role="alert"></div><div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="q-ok">Lưu câu hỏi</button></div>';
    }
    var m = TL.modal(body(), { cls: 'wide' });
    function sync() {
      var g = function (id) { var el = m.el.querySelector('#' + id); return el ? el.value : null; };
      q.text = g('q-t') || ''; q.points = Number(g('q-p')) || 0;
      if (g('q-o') !== null) q.options = g('q-o').split('\n'); if (g('q-a') !== null) q.answer = Number(g('q-a')) - 1;
      if (g('q-f') !== null) q.answer = g('q-f'); if (g('q-i') !== null) q.items = g('q-i').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      if (g('q-h') !== null) q.hint = g('q-h');
    }
    m.el.addEventListener('change', function (e) {
      if (e.target.id !== 'q-k') return;
      sync(); q.kind = e.target.value;
      if (q.kind === 'mcq') { q.options = (q.options && q.options.length ? q.options : ['', '', '']); q.answer = Number(q.answer) >= 0 && typeof q.answer !== 'string' ? q.answer : 0; } else if (q.kind === 'fill') { q.answer = typeof q.answer === 'string' ? q.answer : ''; }
      m.el.innerHTML = body();
    });
    m.el.addEventListener('click', function (e) {
      if (!e.target.closest('#q-ok')) return; sync();
      var err = function (t) { m.el.querySelector('#q-e').textContent = t; };
      if (!q.text.trim()) return err('Nhập nội dung câu hỏi.'); if (!(q.points > 0)) return err('Điểm phải lớn hơn 0.');
      if (q.kind === 'mcq') { q.options = q.options.map(function (x) { return x.trim(); }).filter(Boolean); if (q.options.length < 2) return err('Cần ít nhất 2 đáp án.'); if (!(q.answer >= 0 && q.answer < q.options.length)) return err('Đáp án đúng phải là một dòng trong danh sách.'); }
      if (q.kind === 'fill' && !String(q.answer).trim()) return err('Nhập đáp án đúng.');
      if (i >= 0) a.questions[i] = q; else a.questions.push(q);
      a.updated = TL.today(); TL.save(); m.close(); TL.toast('Đã lưu câu hỏi', 'ok'); draw();
    });
  }

  main.addEventListener('click', function (e) {
    var t = e.target, b, a = current();
    if (t.closest('#new')) { newAssignment(); draw(); window.scrollTo(0, 0); TL.toast('Đã tạo bài tập mới (bản nháp)', 'ok'); }
    else if ((b = t.closest('[data-pick]'))) { S.aid = b.dataset.pick; S.page = 1; S.gid = null; draw(); }
    else if (!a) return;
    else if (t.closest('#draft')) { readMeta(a); a.published = false; TL.save(); draw(); TL.toast('Đã lưu nháp', 'ok'); }
    else if (t.closest('#publish')) {
      readMeta(a);
      if (!a.questions.length) { TL.toast('Thêm ít nhất một câu hỏi trước khi giao bài', 'bad'); return; }
      a.published = true; TL.save(); draw(); TL.toast('Đã giao bài cho lớp', 'ok');
    }
    else if (t.closest('#addq')) { readMeta(a); qModal(a, -1); }
    else if ((b = t.closest('[data-q]'))) { readMeta(a); qModal(a, Number(b.dataset.q)); }
    else if ((b = t.closest('[data-dq]'))) {
      var i = Number(b.dataset.dq);
      TL.confirm({ title: 'Xóa câu hỏi ' + (i + 1) + '?', message: 'Câu hỏi sẽ bị xóa khỏi đề.', ok: 'Xóa', danger: true }).then(function (y) { if (y) { a.questions.splice(i, 1); TL.save(); draw(); } });
    }
    else if ((b = t.closest('[data-grade]'))) { S.gid = b.dataset.grade; draw(); var f = document.getElementById('g-s'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); } }
    else if ((b = t.closest('[data-page]'))) { if (!b.disabled) { S.page = Number(b.dataset.page); draw(); } }
    else if (t.closest('#gsave')) {
      var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0], total = TL.totalPoints(a), v = document.getElementById('g-s').value;
      if (v === '' || isNaN(Number(v)) || Number(v) < 0 || Number(v) > total) { document.getElementById('g-e').textContent = 'Nhập điểm từ 0 đến ' + total + '.'; return; }
      g.score = Number(v); g.feedback = document.getElementById('g-f').value.trim(); S.gid = null; TL.save(); draw(); TL.toast('Đã lưu điểm và phản hồi', 'ok');
    }
  });
  main.addEventListener('change', function (e) { if (e.target.id === 'only') { S.only = e.target.checked ? '1' : ''; S.page = 1; draw(); } });
  if (P.get('new') === '1') TL.toast('Đã tạo bài tập mới (bản nháp)', 'ok');
  draw();
});
