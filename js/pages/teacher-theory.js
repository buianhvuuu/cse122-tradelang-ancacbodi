/* Giảng viên: Quản lý lý thuyết (bài học + văn bản mẫu + chú thích thuật ngữ)
   Khung giao diện và 4 hộp thoại nằm trong pages/teacher/theory.html.
   File này: vẽ cây chủ đề, hiện bài đang chọn, xử lý Thêm / Sửa / Xóa. */
(function () {
  var db = TL.db, sel;  // sel = id bài học đang chọn
  var noteIndex = -1;   // chú thích đang sửa (-1 = thêm mới)

  function $(id) { return document.getElementById(id); }
  function current() { return TL.lesson(sel); }
  function lessonTag(l) { return 'L' + l.level + ' · Bài ' + l.order + ': ' + l.title; }

  // Lưu dữ liệu, báo thông báo nhỏ, vẽ lại
  function saveAndDraw(msg) {
    TL.save();
    if (msg) TL.toast(msg, 'ok');
    if (!db.lessons.length) { TL.showState('empty'); return; }
    TL.showState('success');
    draw();
  }

  // ---------- Cột trái: cây chủ đề ----------
  function drawTree() {
    var cur = current();
    var topics = db.topics.map(function (t) {
      var all = TL.lessonsOf(t.id, null, true);
      var det = TL.fromTemplate('tpl-topic', { name: t.name, count: all.length + ' bài' });
      det.open = !!cur && cur.topic === t.id; // mở sẵn chủ đề chứa bài đang chọn

      var levels = [1, 2, 3].map(function (n) {
        var box = TL.fromTemplate('tpl-level', { label: 'Level ' + n + ' – ' + TL.levelName(n) });
        var items = all.filter(function (l) { return l.level === n; }).map(function (l) {
          var btn = TL.fromTemplate('tpl-lesson-btn', { label: lessonTag(l) });
          btn.dataset.sel = l.id;
          if (l.id === sel) { btn.classList.add('on'); btn.setAttribute('aria-current', 'true'); }
          btn.querySelector('.badge').hidden = l.published;
          return btn;
        });
        if (!items.length) {
          var none = document.createElement('p');
          none.className = 'small muted pad-chip m0';
          none.textContent = 'Chưa có bài';
          items = [none];
        }
        TL.fillList(box.querySelector('.tree-items'), items);
        return box;
      });
      TL.fillList(det.querySelector('.tree-levels'), levels);
      return det;
    });
    TL.fillList($('tree'), topics);
  }

  // ---------- Cột phải: bài học đang chọn ----------
  function drawDetail() {
    var l = current();
    $('lesson-title').textContent = lessonTag(l);
    $('lesson-meta').textContent = 'Chủ đề: ' + TL.topic(l.topic).name + ' · Level ' + l.level + ' – ' +
      TL.levelName(l.level) + ' · Cập nhật ' + TL.fmtDate(l.updated);
    // TL.annotate đã escape văn bản trước khi bọc thuật ngữ bằng <mark>, nên dùng innerHTML an toàn
    $('sample').innerHTML = TL.annotate(l.text, l.notes);
    TL.setBadge($('lesson-status'), l.published ? 'Đã xuất bản' : 'Bản nháp', l.published ? 'ok' : 'warn');

    $('note-count').textContent = l.notes.length;
    var text = l.text.toLowerCase();
    var rows = l.notes.map(function (n, i) {
      var li = TL.fromTemplate('tpl-note', { term: n.term, note: n.note });
      li.dataset.index = i;
      // Cảnh báo khi thuật ngữ không xuất hiện trong văn bản (sẽ không được tô vàng)
      li.querySelector('[data-f="missing"]').hidden = text.indexOf(n.term.toLowerCase()) >= 0;
      return li;
    });
    TL.fillList($('notes'), rows);
    $('notes-empty').hidden = rows.length > 0;
  }

  function draw() {
    if (!current()) sel = (db.lessons[0] || {}).id;
    drawTree();
    drawDetail();
  }

  // ---------- Mở các hộp thoại ----------
  function openNewLesson() {
    $('nl-topic').innerHTML = TL.topicOptions(current() ? current().topic : '');
    $('form-new-lesson').reset();
    TL.openDialog('dlg-new-lesson');
  }
  function openEditLesson() {
    var l = current();
    $('el-title').value = l.title;
    $('el-text').value = l.text;
    TL.openDialog('dlg-edit-lesson');
  }
  function openNote(i) {
    var n = i >= 0 ? current().notes[i] : { term: '', note: '' };
    noteIndex = i;
    $('h-dlg-note').textContent = i >= 0 ? 'Sửa chú thích' : 'Thêm chú thích';
    $('nt-term').value = n.term;
    $('nt-note').value = n.note;
    TL.openDialog('dlg-note');
  }

  // ---------- Gửi biểu mẫu trong hộp thoại (có kiểm tra dữ liệu) ----------
  $('form-edit-lesson').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('el-title').value.trim();
    if (!title) return TL.dialogError(this.parentNode, 'Nhập tên bài học.');
    var l = current();
    l.title = title;
    l.text = $('el-text').value;
    l.updated = TL.today();
    this.parentNode.close();
    saveAndDraw('Đã lưu thay đổi');
  });

  $('form-new-lesson').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('nl-title').value.trim();
    if (!title) return TL.dialogError(this.parentNode, 'Nhập tên bài học.');
    var topic = $('nl-topic').value, level = Number($('nl-level').value);
    var l = {
      id: TL.nextId('l-'), title: title, topic: topic, level: level,
      order: TL.lessonsOf(topic, level, true).length + 1,
      published: false, termIds: [], notes: [], updated: TL.today(),
      text: 'Nhập văn bản mẫu cho bài học này.'
    };
    db.lessons.push(l);
    sel = l.id;
    this.parentNode.close();
    saveAndDraw('Đã tạo bài học (bản nháp)');
  });

  $('form-topic').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('tp-name').value.trim();
    if (!name) return TL.dialogError(this.parentNode, 'Nhập tên chủ đề.');
    var dup = db.topics.some(function (t) { return t.name.toLowerCase() === name.toLowerCase(); });
    if (dup) return TL.dialogError(this.parentNode, 'Chủ đề này đã có.');
    db.topics.push({ id: 't-' + TL.slug(name) + '-' + Date.now().toString(36), name: name, short: name });
    this.reset();
    this.parentNode.close();
    saveAndDraw('Đã tạo chủ đề');
  });

  $('form-note').addEventListener('submit', function (e) {
    e.preventDefault();
    var term = $('nt-term').value.trim(), note = $('nt-note').value.trim();
    if (!term || !note) return TL.dialogError(this.parentNode, 'Nhập cả thuật ngữ và chú thích.');
    var l = current();
    if (noteIndex >= 0) l.notes[noteIndex] = { term: term, note: note };
    else l.notes.push({ term: term, note: note });
    l.updated = TL.today();
    this.parentNode.close();
    saveAndDraw('Đã lưu chú thích');
  });

  // ---------- Nút bấm trên trang ----------
  $('btn-add-lesson').addEventListener('click', openNewLesson);
  document.querySelector('[data-state="empty"] [data-open]').addEventListener('click', openNewLesson);
  document.querySelector('[data-open="dlg-topic"]').addEventListener('click', function () { TL.openDialog('dlg-topic'); });
  $('btn-edit').addEventListener('click', openEditLesson);
  $('btn-add-note').addEventListener('click', function () { openNote(-1); });

  $('btn-draft').addEventListener('click', function () {
    current().published = false; current().updated = TL.today(); saveAndDraw('Đã lưu bản nháp');
  });
  $('btn-publish').addEventListener('click', function () {
    current().published = true; current().updated = TL.today(); saveAndDraw('Đã xuất bản bài học');
  });
  $('btn-delete').addEventListener('click', function () {
    var l = current();
    TL.confirm({ title: 'Xóa bài học này?', message: '"' + l.title + '" sẽ bị xóa và sinh viên không còn thấy bài này.', ok: 'Xóa bài học', danger: true })
      .then(function (yes) {
        if (!yes) return;
        db.lessons.splice(db.lessons.indexOf(l), 1);
        sel = null;
        saveAndDraw('Đã xóa bài học');
      });
  });

  // Chọn bài trong cây (gắn 1 lần ở thẻ cha vì các nút được vẽ lại liên tục)
  $('tree').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-sel]');
    if (!btn) return;
    sel = btn.dataset.sel;
    draw();
  });

  // Sửa / Xóa chú thích
  $('notes').addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    var i = Number(li.dataset.index), l = current();
    if (e.target.closest('[data-edit-note]')) openNote(i);
    if (e.target.closest('[data-del-note]')) {
      TL.confirm({ title: 'Xóa chú thích?', message: 'Chú thích "' + l.notes[i].term + '" sẽ bị xóa.', ok: 'Xóa', danger: true })
        .then(function (yes) {
          if (!yes) return;
          l.notes.splice(i, 1);
          l.updated = TL.today();
          saveAndDraw('Đã xóa chú thích');
        });
    }
  });

  TL.page({
    isEmpty: function () { return TL.db.lessons.length === 0; },
    render: function () {
      db = TL.db;
      // Mặc định mở bài trong địa chỉ (?id=...), không có thì mở "Thư báo giá" như mockup
      sel = new URLSearchParams(location.search).get('id');
      if (!TL.lesson(sel)) sel = (db.lessons.filter(function (l) { return l.title === 'Thư báo giá'; })[0] || db.lessons[0]).id;
      draw();
    }
  });
})();
