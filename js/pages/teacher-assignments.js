/* Giảng viên: Soạn đề và chấm bài tập
   Khung giao diện, biểu mẫu và hộp thoại câu hỏi nằm trong pages/teacher/assignments.html.
   File này: chọn bài tập, sửa thông tin đề, thêm/sửa/xóa câu hỏi, chấm điểm bài nộp. */
(function () {
  var db = TL.db;
  var S = { aid: null, page: 1, onlyPending: false, gid: null }; // aid: bài đang soạn, gid: bài nộp đang chấm
  var qIndex = -1;  // câu hỏi đang sửa trong hộp thoại (-1 = thêm mới)
  var SUB_SIZE = 8; // số bài nộp mỗi trang
  var KIND = { mcq: 'Trắc nghiệm', fill: 'Điền từ', manual: 'Tự luận · chấm tay' };

  function $(id) { return document.getElementById(id); }
  function current() { return TL.assignment(S.aid); }
  function students() { return db.users.filter(function (u) { return u.role === 'student'; }).length; }
  function isPending(s) { return s.score === null || s.score === undefined; }
  function subsOf(a) {
    return db.submissions.filter(function (s) { return s.assignmentId === a.id; })
      .sort(function (x, y) { return x.at < y.at ? 1 : -1; });
  }

  function newAssignment() {
    var a = { id: TL.nextId('a-'), title: 'Bài tập mới', topic: db.topics[0].id, type: 'vocab', level: 1, due: TL.today(),
      published: false, questions: [], classSubmitted: 0, pending: 0, updated: TL.today() };
    db.assignments.push(a);
    TL.save();
    S.aid = a.id; S.gid = null; S.page = 1;
    TL.showState('success');
    draw();
    TL.toast('Đã tạo bài tập mới (bản nháp)', 'ok');
    $('a-title').focus();
  }

  // ---------- Cột trái: danh sách bài tập ----------
  function drawList() {
    var n = students();
    var items = db.assignments.map(function (a) {
      var li = TL.fromTemplate('tpl-assign', { title: a.title, count: (a.classSubmitted || 0) + '/' + n });
      var btn = li.querySelector('button');
      btn.dataset.id = a.id;
      if (a.id === S.aid) btn.setAttribute('aria-current', 'true');
      li.querySelector('[data-f="draft"]').hidden = a.published;
      return li;
    });
    TL.fillList($('assign-list'), items);
    $('pending-total').textContent = TL.pendingCount() + ' bài đang chờ chấm';
  }

  // ---------- Soạn đề ----------
  function drawEditor() {
    var a = current();
    $('ed-title').textContent = a.title;
    TL.setBadge($('ed-status'), a.published ? 'Đã giao' : 'Bản nháp', a.published ? 'ok' : 'warn');
    $('a-title').value = a.title;
    $('a-type').value = a.type;
    $('a-due').value = a.due;
    $('a-topic').value = a.topic;
    $('a-level').value = a.level;
    $('meta-err').textContent = '';

    var rows = a.questions.map(function (q, i) {
      var li = TL.fromTemplate('tpl-question', { no: (i + 1) + '.', text: q.text, kind: KIND[q.kind], points: q.points + ' điểm' });
      li.dataset.index = i;
      return li;
    });
    TL.fillList($('q-list'), rows);
    $('q-count').textContent = rows.length;
    $('q-empty').hidden = rows.length > 0;
    var manual = a.questions.filter(function (q) { return q.kind === 'manual'; }).length;
    $('q-total').textContent = 'Tổng ' + TL.totalPoints(a) + ' điểm' + (manual
      ? ' · câu trắc nghiệm và điền từ chấm tự động, ' + manual + ' câu giảng viên chấm tay'
      : ' · tất cả câu chấm tự động');
  }

  // Đọc ô nhập thông tin đề vào đối tượng bài tập. Trả về chuỗi lỗi nếu dữ liệu sai.
  function readMeta(a) {
    var title = $('a-title').value.trim(), due = $('a-due').value;
    if (!title) return 'Nhập tên bài tập.';
    if (!due) return 'Chọn hạn nộp.';
    a.title = title; a.type = $('a-type').value; a.due = due;
    a.topic = $('a-topic').value; a.level = Number($('a-level').value); a.updated = TL.today();
    return '';
  }

  // ---------- Chấm bài ----------
  function drawGrading() {
    var a = current(), all = subsOf(a);
    var list = S.onlyPending ? all.filter(isPending) : all;
    var pend = all.filter(isPending).length, total = TL.totalPoints(a);
    var pages = Math.max(1, Math.ceil(list.length / SUB_SIZE));
    if (S.page > pages) S.page = pages;

    $('gr-title').textContent = a.title;
    TL.setBadge($('gr-pending'), pend + ' bài chờ chấm', pend ? 'warn' : 'ok');
    $('only-pending').checked = S.onlyPending;

    var rows = list.slice((S.page - 1) * SUB_SIZE, S.page * SUB_SIZE).map(function (s) {
      var p = isPending(s);
      var tr = TL.fromTemplate('tpl-sub', { student: s.studentName, at: TL.fmtDM(s.at), score: p ? '—' : s.score + '/' + total, action: p ? 'Chấm' : 'Sửa điểm' });
      tr.dataset.id = s.id;
      tr.querySelector('time').dateTime = s.at;
      if (s.id === S.gid) tr.classList.add('sel');
      return tr;
    });
    TL.fillList($('sub-body'), rows);
    $('sub-pager').outerHTML = TL.pager(list.length, S.page, SUB_SIZE, 'bài nộp').replace('class="pager"', 'class="pager" id="sub-pager"');
    $('gr-table').hidden = !list.length;
    $('gr-none').hidden = list.length > 0;
    drawGradeForm();
  }

  function drawGradeForm() {
    var a = current(), g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    $('form-grade').hidden = !g;
    if (!g) return;
    var total = TL.totalPoints(a);
    $('g-student').textContent = g.studentName;
    $('g-max').textContent = total;
    $('g-score').max = total;
    $('g-score').value = isPending(g) ? '' : g.score;
    $('g-feedback').value = g.feedback || '';
    $('g-err').textContent = '';

    // Bài làm của sinh viên (dữ liệu mẫu cũ không có chi tiết thì báo)
    var lines;
    if (g.answers) {
      lines = a.questions.map(function (q, i) {
        var v = g.answers[q.id];
        if (q.kind === 'mcq' && v !== undefined) v = q.options[v];
        return TL.fromTemplate('tpl-answer', { label: 'Câu ' + (i + 1) + ':', value: v === undefined || v === '' ? '(bỏ trống)' : v });
      });
      lines.push(TL.fromTemplate('tpl-answer', { label: 'Phần tự động chấm:', value: g.auto + ' điểm' }));
    } else {
      lines = [TL.fromTemplate('tpl-answer', { label: '', value: 'Bài này chỉ có điểm mẫu, không có chi tiết bài làm.' })];
    }
    TL.fillList($('g-answers'), lines);
  }

  function draw() { drawList(); drawEditor(); drawGrading(); }

  // ---------- Hộp thoại câu hỏi ----------
  function showKindFields(kind) {
    document.querySelectorAll('#form-question [data-kind]').forEach(function (fs) { fs.hidden = fs.dataset.kind !== kind; });
  }
  function openQuestion(i) {
    var q = i >= 0 ? current().questions[i] : { kind: 'mcq', text: '', options: ['', '', ''], answer: 0, points: 2 };
    qIndex = i;
    $('h-dlg-q').textContent = i >= 0 ? 'Sửa câu hỏi' : 'Thêm câu hỏi';
    $('q-kind').value = q.kind;
    $('q-points').value = q.points;
    $('q-text').value = q.text;
    $('q-options').value = (q.options || []).join('\n');
    $('q-answer').value = q.kind === 'mcq' ? Number(q.answer) + 1 : 1;
    $('q-fill').value = q.kind === 'fill' ? q.answer : '';
    $('q-items').value = (q.items || []).join('\n');
    $('q-hint').value = q.hint || '';
    showKindFields(q.kind);
    TL.openDialog('dlg-question');
  }
  $('q-kind').addEventListener('change', function () { showKindFields(this.value); });

  $('form-question').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-question'), a = current(), old = qIndex >= 0 ? a.questions[qIndex] : null;
    var q = { id: old ? old.id : 'q' + Date.now().toString(36), kind: $('q-kind').value, text: $('q-text').value.trim(), points: Number($('q-points').value) };
    if (!q.text) return TL.dialogError(dlg, 'Nhập nội dung câu hỏi.');
    if (!(q.points > 0)) return TL.dialogError(dlg, 'Điểm phải lớn hơn 0.');
    if (q.kind === 'mcq') {
      q.options = $('q-options').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      q.answer = Number($('q-answer').value) - 1;
      if (q.options.length < 2) return TL.dialogError(dlg, 'Cần ít nhất 2 đáp án.');
      if (!(q.answer >= 0 && q.answer < q.options.length)) return TL.dialogError(dlg, 'Đáp án đúng phải là một dòng trong danh sách (1 đến ' + q.options.length + ').');
    }
    if (q.kind === 'fill') {
      q.answer = $('q-fill').value.trim();
      if (!q.answer) return TL.dialogError(dlg, 'Nhập đáp án đúng.');
    }
    if (q.kind === 'manual') {
      q.items = $('q-items').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      q.hint = $('q-hint').value.trim();
    }
    if (old) a.questions[qIndex] = q; else a.questions.push(q);
    a.updated = TL.today();
    TL.save();
    dlg.close();
    TL.toast('Đã lưu câu hỏi', 'ok');
    drawEditor(); drawGrading(); // tổng điểm đổi thì cột Điểm cũng đổi
  });

  // ---------- Gắn sự kiện ----------
  $('btn-new').addEventListener('click', newAssignment);
  document.querySelector('[data-empty-new]').addEventListener('click', newAssignment);

  $('assign-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]');
    if (!b) return;
    S.aid = b.dataset.id; S.page = 1; S.gid = null;
    draw();
  });

  // "Giao bài" = submit biểu mẫu; "Lưu nháp" = lưu nhưng không giao
  $('form-meta').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = current(), err = readMeta(a);
    if (err) { $('meta-err').textContent = err; return; }
    if (!a.questions.length) { $('meta-err').textContent = 'Thêm ít nhất một câu hỏi trước khi giao bài.'; return; }
    a.published = true; TL.save(); draw(); TL.toast('Đã giao bài cho lớp', 'ok');
  });
  $('btn-draft').addEventListener('click', function () {
    var a = current(), err = readMeta(a);
    if (err) { $('meta-err').textContent = err; return; }
    a.published = false; TL.save(); draw(); TL.toast('Đã lưu nháp', 'ok');
  });

  $('btn-add-q').addEventListener('click', function () { openQuestion(-1); });
  $('q-list').addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    var i = Number(li.dataset.index), a = current();
    if (e.target.closest('[data-edit-q]')) openQuestion(i);
    if (e.target.closest('[data-del-q]')) {
      TL.confirm({ title: 'Xóa câu hỏi ' + (i + 1) + '?', message: 'Câu hỏi sẽ bị xóa khỏi đề.', ok: 'Xóa', danger: true }).then(function (yes) {
        if (!yes) return;
        a.questions.splice(i, 1); TL.save(); drawEditor(); drawGrading();
      });
    }
  });

  $('only-pending').addEventListener('change', function () { S.onlyPending = this.checked; S.page = 1; drawGrading(); });
  $('gr-table').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-grade]'))) {
      S.gid = b.closest('tr').dataset.id;
      drawGrading();
      $('g-score').scrollIntoView({ block: 'center' });
      $('g-score').focus();
    } else if ((b = e.target.closest('[data-page]')) && !b.disabled) {
      S.page = Number(b.dataset.page); drawGrading();
    }
  });

  $('form-grade').addEventListener('submit', function (e) {
    e.preventDefault();
    var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    var total = TL.totalPoints(current()), v = $('g-score').value;
    if (v === '' || isNaN(Number(v)) || Number(v) < 0 || Number(v) > total) {
      $('g-err').textContent = 'Nhập điểm từ 0 đến ' + total + '.';
      return;
    }
    g.score = Number(v);
    g.feedback = $('g-feedback').value.trim();
    S.gid = null;
    TL.save(); draw(); TL.toast('Đã lưu điểm và phản hồi', 'ok');
  });
  $('g-cancel').addEventListener('click', function () { S.gid = null; drawGrading(); });

  TL.page({
    isEmpty: function () { return TL.db.assignments.length === 0; },
    render: function () {
      db = TL.db;
      $('a-topic').innerHTML = TL.topicOptions('');
      // Lối tắt "Soạn bài tập mới" ở trang Tổng quan mở trang này với ?new=1
      if (new URLSearchParams(location.search).get('new') === '1') {
        history.replaceState(null, '', location.pathname); // tránh tạo thêm bài khi tải lại trang
        newAssignment();
        return;
      }
      S.aid = (TL.assignment('a-quote-vocab') || db.assignments[0]).id;
      draw();
    }
  });
})();
