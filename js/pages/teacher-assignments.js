/* Giảng viên: Soạn đề và chấm bài tập
   Khung giao diện, biểu mẫu và hộp thoại câu hỏi nằm trong pages/teacher/assignments.html.
   File này: chọn bài tập, sửa thông tin đề, thêm/sửa/xóa câu hỏi, chấm điểm bài nộp. */
(function () {
  var db = TL.db;
  var S = { aid: null, page: 1, onlyPending: false, q: '', gid: null }; // aid: bài đang soạn, gid: bài nộp đang chấm
  var qIndex = -1;  // câu hỏi đang sửa trong hộp thoại (-1 = thêm mới)
  var dirty = false; // thông tin đề đã sửa mà chưa lưu
  var SUB_SIZE = 8; // số bài nộp mỗi trang
  var KIND = { mcq: 'Trắc nghiệm', fill: 'Điền từ', manual: 'Tự luận · chấm tay' };

  function $(id) { return document.getElementById(id); }
  function current() { return TL.assignment(S.aid); }
  var isPending = TL.isPending;
  function subsOf(a) {
    return db.submissions.filter(function (s) { return s.assignmentId === a.id; })
      .sort(function (x, y) { return x.at < y.at ? 1 : -1; });
  }

  // Hạn nộp mặc định: 7 ngày sau hôm nay
  function nextWeek() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    d.setDate(d.getDate() + 7);
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  // Trên màn hình hẹp phần soạn đề nằm dưới danh sách, nên cuộn xuống cho người dùng thấy
  function scrollToEditor() { if (window.innerWidth <= 1100) $('h-editor').scrollIntoView({ block: 'start' }); }

  function newAssignment() {
    var a = { id: TL.nextId('a-'), title: 'Bài tập mới', topic: db.topics[0].id, type: 'vocab', level: 1, due: nextWeek(),
      published: false, questions: [], updated: TL.today() };
    db.assignments.push(a);
    TL.commit().then(function (ok) { if (ok) openNew(a); });
  }
  function openNew(a) {
    S.aid = a.id; S.gid = null; S.page = 1; S.q = '';
    TL.showState('success');
    draw();
    TL.toast('Đã tạo bài tập mới (bản nháp)', 'ok');
    $('a-title').focus();
    $('a-title').select(); // gõ là thay luôn chữ "Bài tập mới"
  }

  // ---------- Cột trái: danh sách bài tập ----------
  function drawList() {
    var n = TL.students().length;
    var items = db.assignments.map(function (a) {
      var li = TL.fromTemplate('tpl-assign', { title: a.title, count: TL.whoSubmitted(a.id).yes.length + '/' + n });
      var btn = li.querySelector('button');
      btn.dataset.id = a.id;
      if (a.id === S.aid) btn.setAttribute('aria-current', 'true');
      li.querySelector('[data-f="draft"]').hidden = a.published;
      var pend = TL.pendingCount(a.id), tag = li.querySelector('[data-f="pend"]');
      tag.hidden = !pend;
      tag.textContent = pend + ' chờ chấm';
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
    dirty = false;
    // Nút theo trạng thái: bản nháp = Lưu nháp + Giao bài; đã giao = Gỡ về nháp + Lưu thay đổi
    $('btn-draft').textContent = a.published ? 'Gỡ về nháp' : 'Lưu nháp';
    $('btn-publish').textContent = a.published ? 'Lưu thay đổi' : 'Giao bài';
    drawQuestions();
  }

  // Tách riêng khỏi drawEditor: thêm/sửa/xóa câu hỏi không được ghi đè tên, hạn nộp đang gõ dở
  function drawQuestions() {
    var a = current();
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
    dirty = false;
    a.topic = $('a-topic').value; a.level = Number($('a-level').value); a.updated = TL.today();
    return '';
  }

  // ---------- Chấm bài ----------
  function drawGrading() {
    var a = current(), all = subsOf(a).filter(function (s) { return TL.inClass(s.userId); });
    var list = all.filter(function (s) { return (!S.onlyPending || isPending(s)) && (!S.q || TL.matches(s.studentName, S.q)); });
    var pend = all.filter(isPending).length, total = TL.totalPoints(a);
    var pages = Math.max(1, Math.ceil(list.length / SUB_SIZE));
    if (S.page > pages) S.page = pages;

    $('gr-title').textContent = a.title;
    TL.setBadge($('gr-pending'), pend + ' bài chờ chấm', pend ? 'warn' : 'ok');
    $('only-pending').checked = S.onlyPending;
    $('gr-q').value = S.q;
    drawMissing(a);

    var rows = list.slice((S.page - 1) * SUB_SIZE, S.page * SUB_SIZE).map(function (s) {
      var p = isPending(s);
      var tr = TL.fromTemplate('tpl-sub', { student: s.studentName, at: TL.fmtDM(s.at) + (TL.isLate(s, a) ? ' · muộn' : ''), score: p ? '—' : s.score + '/' + total, action: p ? 'Chấm' : 'Sửa điểm' });
      tr.dataset.id = s.id;
      tr.querySelector('time').dateTime = s.at;
      if (s.id === S.gid) tr.classList.add('sel');
      return tr;
    });
    TL.fillList($('sub-body'), rows);
    $('sub-pager').outerHTML = TL.pager(list.length, S.page, SUB_SIZE, 'bài nộp').replace('class="pager"', 'class="pager" id="sub-pager"');
    $('gr-table').hidden = !list.length;
    $('gr-none').hidden = list.length > 0;
    $('gr-none-title').textContent = S.q ? 'Không tìm thấy sinh viên nào' : !all.length ? 'Chưa có ai nộp bài' : 'Không có bài nào cần chấm';
    $('gr-none-text').textContent = S.q ? 'Người này có thể chưa nộp: xem danh sách "Chưa nộp" bên dưới.' : !all.length ? 'Bài nộp của sinh viên sẽ hiện ở đây.' : 'Tất cả bài nộp của bài tập này đã được chấm.';
    drawGradeForm();
  }

  // Ai chưa nộp: chỉ có nghĩa khi đề đã giao
  function drawMissing(a) {
    var no = a.published ? TL.whoSubmitted(a.id).no : [];
    $('missing').hidden = !no.length;
    $('missing-count').textContent = no.length;
    $('missing-due').textContent = a.due < TL.today() ? 'đã quá hạn ' + TL.fmtDate(a.due) : 'hạn nộp ' + TL.fmtDate(a.due);
    TL.fillList($('missing-list'), no.map(function (u) {
      var li = TL.fromTemplate('tpl-missing', { name: u.name, email: u.email });
      li.querySelector('.badge').hidden = u.status !== 'locked';
      return li;
    }));
  }

  function drawGradeForm() {
    var a = current(), g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    $('form-grade').hidden = !g;
    if (!g) return;
    var total = TL.totalPoints(a);
    $('g-student').textContent = g.studentName;
    $('g-max').textContent = total;
    $('g-score').max = total;
    // Đề toàn câu chấm tự động: điền sẵn điểm máy chấm, giảng viên chỉ cần bấm Lưu
    var allAuto = g.answers && a.questions.every(function (q) { return q.kind !== 'manual'; });
    $('g-score').value = !isPending(g) ? g.score : allAuto ? g.auto : '';
    $('g-feedback').value = g.feedback || '';
    $('g-err').textContent = '';

    // Bài làm của sinh viên (dữ liệu mẫu cũ không có chi tiết thì báo)
    var lines;
    if (g.answers) {
      var copies = [];
      lines = a.questions.map(function (q, i) {
        var same = TL.sameWork(g, q).map(function (s) { return s.studentName; });
        if (same.length) copies.push('Câu ' + (i + 1) + ' giống hệt bài của ' + same.join(', ') + '. Xem lại trước khi cho điểm.');
        var v = g.answers[q.id];
        if (q.kind === 'mcq' && v !== undefined) v = q.options[v];
        var text = v === undefined || v === '' ? '(bỏ trống)' : v;
        if (q.kind !== 'manual') { // ghi luôn đúng/sai và đáp án để khỏi phải kéo lên xem đề
          var right = q.kind === 'mcq' ? q.options[q.answer] : q.answer;
          var ok = q.kind === 'mcq' ? text === right : TL.sameAnswer(text, right);
          text += ok ? '  ✓ đúng' : '  ✗ sai (đáp án: ' + right + ')';
        }
        return TL.fromTemplate('tpl-answer', { label: 'Câu ' + (i + 1) + ' (' + q.points + ' điểm):', value: text });
      });
      lines.push(TL.fromTemplate('tpl-answer', { label: 'Phần tự động chấm:', value: g.auto + ' điểm' }));
      copies.forEach(function (c) { lines.push(TL.fromTemplate('tpl-copy', { text: c })); });
    } else {
      lines = [TL.fromTemplate('tpl-answer', { label: '', value: 'Bài này chỉ có điểm mẫu, không có chi tiết bài làm.' })];
    }
    TL.fillList($('g-answers'), lines);
  }

  function draw() { drawList(); drawEditor(); drawGrading(); }

  // Điểm cao nhất đã chấm của đề này. Tổng điểm đề không được nhỏ hơn số này (tránh ra điểm kiểu 9/7).
  function maxGiven(a) {
    return subsOf(a).reduce(function (m, s) { return isPending(s) ? m : Math.max(m, s.score); }, 0);
  }
  // Đề đổi thì phần chấm tự động của các bài đã nộp phải tính lại
  function rescore(a) {
    subsOf(a).forEach(function (s) { if (s.answers) s.auto = TL.autoScore(a, s.answers); });
  }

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
    var newTotal = TL.totalPoints(a) - (old ? Number(old.points) : 0) + q.points, max = maxGiven(a);
    if (newTotal < max) return TL.dialogError(dlg, 'Đã có bài được chấm ' + max + ' điểm, tổng điểm đề không thể xuống ' + newTotal + '.');
    if (old) a.questions[qIndex] = q; else a.questions.push(q);
    rescore(a);
    a.updated = TL.today();
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      TL.toast('Đã lưu câu hỏi', 'ok');
      drawQuestions(); drawGrading(); // tổng điểm đổi thì cột Điểm cũng đổi
    });
  });

  // ---------- Gắn sự kiện ----------
  $('btn-new').addEventListener('click', function () {
    TL.confirmDiscard(dirty).then(function (yes) { if (yes) newAssignment(); });
  });
  $('form-meta').addEventListener('input', function () { dirty = true; });
  TL.warnUnsaved(function () { return dirty; });
  document.querySelector('[data-empty-new]').addEventListener('click', newAssignment);

  $('assign-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]');
    if (!b) return;
    TL.confirmDiscard(dirty).then(function (yes) {
      if (!yes) return;
      S.aid = b.dataset.id; S.page = 1; S.gid = null; S.q = '';
      draw();
      scrollToEditor();
    });
  });

  // Nút submit: "Giao bài" (bản nháp) hoặc "Lưu thay đổi" (đã giao)
  $('form-meta').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = current(), was = a.published;
    if (!a.questions.length) { $('meta-err').textContent = 'Thêm ít nhất một câu hỏi trước khi giao bài.'; return; }
    if (!was && $('a-due').value && $('a-due').value < TL.today()) { $('meta-err').textContent = 'Hạn nộp đã qua. Chọn ngày từ hôm nay trở đi.'; return; }
    var err = readMeta(a);
    if (err) { $('meta-err').textContent = err; return; }
    a.published = true;
    saveMeta(was ? 'Đã lưu thay đổi' : 'Đã giao bài cho lớp');
  });
  $('btn-draft').addEventListener('click', function () {
    var a = current();
    if (!a.published) { saveDraft(a, 'Đã lưu nháp'); return; }
    TL.confirm({ title: 'Gỡ bài này về nháp?', message: 'Sinh viên sẽ không thấy "' + a.title + '" nữa cho đến khi bạn giao lại. Bài đã nộp vẫn được giữ.', ok: 'Gỡ về nháp', danger: true })
      .then(function (yes) { if (yes) saveDraft(a, 'Đã gỡ bài về nháp'); });
  });
  function saveMeta(msg) {
    TL.commit($('form-meta')).then(function (ok) {
      if (!ok) { dirty = true; return; } // chữ trong ô vẫn là bản đang sửa
      draw();
      TL.toast(msg, 'ok');
    });
  }
  function saveDraft(a, msg) {
    var err = readMeta(a);
    if (err) { $('meta-err').textContent = err; return; }
    a.published = false;
    saveMeta(msg);
  }

  // Xóa cả đề: xóa luôn bài nộp và bản nháp của đề đó
  $('btn-del').addEventListener('click', function () {
    var a = current(), n = subsOf(a).length;
    TL.confirm({ title: 'Xóa bài tập "' + a.title + '"?', message: (n ? n + ' bài nộp và điểm của đề này cũng bị xóa. ' : '') + 'Thao tác này không hoàn tác được.', ok: 'Xóa bài tập', danger: true }).then(function (yes) {
      if (!yes) return;
      db.assignments.splice(db.assignments.indexOf(a), 1);
      db.submissions = db.submissions.filter(function (s) { return s.assignmentId !== a.id; });
      Object.keys(db.progress).forEach(function (uid) { if (db.progress[uid].work) delete db.progress[uid].work[a.id]; });
      TL.commit().then(function (ok) {
        if (!ok) return;
        dirty = false; S.gid = null; S.page = 1; S.q = '';
        TL.toast('Đã xóa bài tập', 'ok');
        if (!db.assignments.length) { TL.showState('empty'); return; }
        S.aid = db.assignments[0].id;
        draw();
      });
    });
  });

  $('btn-add-q').addEventListener('click', function () { openQuestion(-1); });
  $('q-list').addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    var i = Number(li.dataset.index), a = current();
    if (e.target.closest('[data-edit-q]')) openQuestion(i);
    if (e.target.closest('[data-del-q]')) {
      var n = subsOf(a).length, max = maxGiven(a);
      if (TL.totalPoints(a) - Number(a.questions[i].points) < max) {
        TL.toast('Không xóa được: đã có bài được chấm ' + max + ' điểm, cao hơn tổng điểm còn lại của đề.', 'bad');
        return;
      }
      TL.confirm({ title: 'Xóa câu hỏi ' + (i + 1) + '?', message: 'Câu hỏi sẽ bị xóa khỏi đề.' + (n ? ' Đề đã có ' + n + ' bài nộp, tổng điểm sẽ thay đổi.' : ''), ok: 'Xóa', danger: true }).then(function (yes) {
        if (!yes) return;
        a.questions.splice(i, 1); rescore(a);
        TL.commit().then(function () { drawQuestions(); drawGrading(); });
      });
    }
  });

  $('only-pending').addEventListener('change', function () { S.onlyPending = this.checked; S.page = 1; drawGrading(); });
  $('gr-q').addEventListener('input', function () { S.q = this.value; S.page = 1; drawGrading(); });
  $('gr-table').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-grade]'))) {
      openGrade(b.closest('tr').dataset.id);
    } else if ((b = e.target.closest('[data-page]')) && !b.disabled) {
      S.page = Number(b.dataset.page); drawGrading();
    }
  });

  function openGrade(id) {
    S.gid = id;
    drawGrading();
    $('form-grade').scrollIntoView({ block: 'center' });
    $('g-score').focus({ preventScroll: true });
  }

  $('form-grade').addEventListener('submit', function (e) {
    e.preventDefault();
    var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    var total = TL.totalPoints(current()), v = $('g-score').value;
    if (v === '' || isNaN(Number(v)) || Number(v) < 0 || Number(v) > total) {
      $('g-err').textContent = 'Nhập điểm từ 0 đến ' + total + '.';
      return;
    }
    var wasPending = isPending(g);
    g.score = Number(v);
    g.feedback = $('g-feedback').value.trim();
    TL.commit($('form-grade')).then(function (ok) { if (ok) afterGrade(wasPending); });
  });
  function afterGrade(wasPending) {
    S.gid = null;
    drawList();
    // Vừa chấm một bài đang chờ: mở luôn bài chờ kế tiếp, khỏi phải quay lại bảng tìm
    var left = subsOf(current()).filter(function (s) { return isPending(s) && TL.inClass(s.userId); });
    if (wasPending && left.length) {
      TL.toast('Đã lưu điểm. Còn ' + left.length + ' bài chờ chấm', 'ok');
      openGrade(left[0].id);
    } else {
      drawGrading();
      TL.toast(wasPending ? 'Đã chấm hết bài của đề này' : 'Đã lưu điểm và phản hồi', 'ok');
    }
  }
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
      // ?grade=<id bài nộp>: từ Tổng quan mở thẳng bài đó. ?pending=1: mở đề có nhiều bài chờ chấm nhất
      var params = new URLSearchParams(location.search);
      var sub = db.submissions.filter(function (s) { return s.id === params.get('grade'); })[0];
      var start = TL.assignment(params.get('id')) || TL.assignment('a-quote-vocab') || db.assignments[0]; // ?id=: từ ô tìm nhanh
      if (sub && TL.assignment(sub.assignmentId)) start = TL.assignment(sub.assignmentId);
      else if (params.get('pending') === '1') {
        S.onlyPending = true;
        start = db.assignments.slice().sort(function (a, b) { return TL.pendingCount(b.id) - TL.pendingCount(a.id); })[0];
      }
      S.aid = start.id;
      draw();
      // Chờ khối nội dung hiện ra (page.js gọi showState sau render) rồi mới cuộn
      if (sub) setTimeout(function () { openGrade(sub.id); }, 0);
      else if (S.onlyPending) setTimeout(function () { $('h-grade').scrollIntoView({ block: 'start' }); }, 0);
    }
  });
})();
