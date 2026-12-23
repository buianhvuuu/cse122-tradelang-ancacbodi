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

  function topicUsed(id) {
    return [db.lessons, db.terms, db.dialogs, db.assignments].some(function (list) {
      return list.some(function (x) { return x.topic === id; });
    });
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
      // Chủ đề tạo nhầm: xóa được khi chưa có nội dung nào dùng tới
      if (!topicUsed(t.id)) {
        var del = TL.fromTemplate('tpl-del-topic', {});
        del.dataset.delTopic = t.id;
        levels.push(del);
      }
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
    $('sample').innerHTML = TL.annotate(l.text, TL.notesOf(l));
    TL.setBadge($('lesson-status'), l.published ? 'Đã xuất bản' : 'Bản nháp', l.published ? 'ok' : 'warn');
    $('btn-publish').textContent = l.published ? 'Gỡ về nháp' : 'Xuất bản';
    $('btn-publish').className = 'btn' + (l.published ? '' : ' primary');

    var notes = TL.notesOf(l);
    $('note-count').textContent = notes.length;
    var rows = notes.map(function (n, i) {
      var li = TL.fromTemplate('tpl-note', { term: n.term, note: n.note });
      if (n.termId) li.dataset.termId = n.termId; else li.dataset.index = i; // chú thích tự viết luôn đứng trước
      li.querySelector('[data-f="auto"]').hidden = !n.termId;
      li.querySelector('[data-del-note]').textContent = n.termId ? 'Gỡ' : 'Xóa';
      // Cảnh báo khi thuật ngữ không xuất hiện trong văn bản (sẽ không được tô vàng)
      li.querySelector('[data-f="missing"]').hidden = TL.hasWord(l.text, n.term);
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
    $('el-text').value = TL.lessonBlank(l) ? '' : l.text; // chữ hướng dẫn thì khỏi phải xóa tay
    TL.openDialog('dlg-edit-lesson');
  }
  function openNote(i, from) { // from: thuật ngữ glossary cần viết chú thích riêng cho bài này
    var n = from || (i >= 0 ? current().notes[i] : { term: '', note: '' });
    noteIndex = i;
    $('h-dlg-note').textContent = i >= 0 || from ? 'Sửa chú thích' : 'Thêm chú thích';
    $('nt-term').value = n.term;
    $('nt-note').value = n.note;
    TL.openDialog('dlg-note');
  }

  // Đổi văn bản mẫu và tự gắn các thuật ngữ cùng chủ đề có trong đó. Trả về số từ vừa gắn.
  // Văn bản không đổi thì không gắn lại, để từ giảng viên đã gỡ không tự quay về.
  function setText(l, text) {
    text = text.trim() ? text : TL.BLANK_TEXT + '.';
    if (text === l.text) return 0;
    l.text = text;
    return TL.lessonBlank(l) ? 0 : TL.attachTerms(l);
  }
  function addedMsg(n) { return n ? ', tự gắn ' + n + ' thuật ngữ có trong văn bản' : ''; }

  // ---------- Gửi biểu mẫu trong hộp thoại (có kiểm tra dữ liệu) ----------
  $('form-edit-lesson').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('el-title').value.trim();
    if (!title) return TL.dialogError(this.parentNode, 'Nhập tên bài học.');
    var l = current();
    l.title = title;
    var added = setText(l, $('el-text').value);
    if (TL.lessonBlank(l)) l.published = false; // xóa hết văn bản thì bài tự về nháp
    l.updated = TL.today();
    this.parentNode.close();
    saveAndDraw('Đã lưu thay đổi' + addedMsg(added));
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
      text: TL.BLANK_TEXT + '.'
    };
    var added = setText(l, $('nl-text').value);
    db.lessons.push(l);
    sel = l.id;
    this.parentNode.close();
    saveAndDraw('Đã tạo bài học (bản nháp)' + addedMsg(added));
  });

  $('form-topic').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('tp-name').value.trim();
    if (!name) return TL.dialogError(this.parentNode, 'Nhập tên chủ đề.');
    var dup = db.topics.some(function (t) { return TL.fold(t.name) === TL.fold(name); });
    if (dup) return TL.dialogError(this.parentNode, 'Chủ đề này đã có.');
    db.topics.push({ id: 't-' + TL.slug(TL.noAccent(name)) + '-' + Date.now().toString(36), name: name, short: name });
    this.reset();
    this.parentNode.close();
    saveAndDraw('Đã tạo chủ đề');
  });

  // Chọn từ có sẵn trong glossary thì điền luôn nghĩa
  $('nt-term').addEventListener('change', function () {
    var t = TL.termByEn(this.value.trim());
    if (t && !$('nt-note').value.trim()) $('nt-note').value = t.vi;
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

  // Một nút hai việc: bản nháp thì Xuất bản, đã xuất bản thì Gỡ về nháp (hỏi lại vì sinh viên sẽ mất bài)
  $('btn-publish').addEventListener('click', function () {
    var l = current();
    if (!l.published) {
      if (TL.lessonBlank(l)) { TL.toast('Bài chưa có văn bản mẫu. Bấm "Sửa" để soạn trước khi xuất bản.', 'bad'); return; }
      l.published = true; l.updated = TL.today(); saveAndDraw('Đã xuất bản bài học');
      return;
    }
    TL.confirm({ title: 'Gỡ bài này về nháp?', message: 'Sinh viên sẽ không thấy "' + l.title + '" cho đến khi bạn xuất bản lại.', ok: 'Gỡ về nháp', danger: true })
      .then(function (yes) {
        if (!yes) return;
        l.published = false; l.updated = TL.today(); saveAndDraw('Đã gỡ bài về nháp');
      });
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
    var del = e.target.closest('[data-del-topic]');
    if (del) {
      var t = TL.topic(del.dataset.delTopic);
      TL.confirm({ title: 'Xóa chủ đề "' + t.name + '"?', message: 'Chủ đề này chưa có bài học, thuật ngữ, hội thoại hay bài tập nào.', ok: 'Xóa chủ đề', danger: true })
        .then(function (yes) {
          if (!yes) return;
          db.topics.splice(db.topics.indexOf(t), 1);
          saveAndDraw('Đã xóa chủ đề');
        });
      return;
    }
    var btn = e.target.closest('[data-sel]');
    if (!btn) return;
    sel = btn.dataset.sel;
    draw();
    // Điện thoại: nội dung bài nằm dưới cây chủ đề, cuộn xuống cho thấy
    if (window.innerWidth <= 1100) $('lesson-title').scrollIntoView({ block: 'start' });
  });

  // Sửa / Xóa chú thích
  $('notes').addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    var i = Number(li.dataset.index), l = current(), t = TL.term(li.dataset.termId);
    if (t) { // chú thích lấy từ glossary: Sửa = viết chú thích riêng cho bài này, Gỡ = bỏ từ khỏi bài
      if (e.target.closest('[data-edit-note]')) openNote(-1, { term: t.en, note: t.vi });
      if (e.target.closest('[data-del-note]')) {
        l.termIds = l.termIds.filter(function (id) { return id !== t.id; });
        l.updated = TL.today();
        saveAndDraw('Đã gỡ "' + t.en + '" khỏi bài. Từ này vẫn còn trong glossary.');
      }
      return;
    }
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
      TL.fillList($('nt-terms'), db.terms.map(function (t) { var o = document.createElement('option'); o.value = t.en; return o; }));
      // Mặc định mở bài trong địa chỉ (?id=...), không có thì mở "Thư báo giá" như mockup
      sel = new URLSearchParams(location.search).get('id');
      if (!TL.lesson(sel)) sel = (db.lessons.filter(function (l) { return l.title === 'Thư báo giá'; })[0] || db.lessons[0]).id;
      draw();
    }
  });
})();
