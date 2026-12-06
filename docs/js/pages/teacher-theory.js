/* Giảng viên: Quản lý lý thuyết (bài học + văn bản mẫu + chú thích thuật ngữ) */
TL.boot(function (main) {
  var db = TL.db;
  var sel = new URLSearchParams(location.search).get('id');
  if (!TL.lesson(sel)) { var d = db.lessons.filter(function (l) { return l.title === 'Thư báo giá'; })[0]; sel = (d || db.lessons[0] || {}).id; }

  function save(msg) { TL.save(); if (msg) TL.toast(msg, 'ok'); draw(); }
  function lessonTag(l) { return 'L' + l.level + ' · Bài ' + l.order + ': ' + l.title; }

  function tree() {
    var cur = TL.lesson(sel);
    return db.topics.map(function (t) {
      var all = TL.lessonsOf(t.id, null, true);
      var lv = [1, 2, 3].map(function (n) {
        var ls = all.filter(function (l) { return l.level === n; });
        return '<div class="tree-lvl"><span class="small muted">Level ' + n + ' – ' + TL.levelName(n) + '</span>' +
          (ls.map(function (l) { return '<button data-sel="' + l.id + '" class="' + (l.id === sel ? 'on' : '') + '">' + TL.esc(lessonTag(l)) + (l.published ? '' : ' <span class="badge">Nháp</span>') + '</button>'; }).join('') || '<div class="small muted" style="padding:4px 8px">Chưa có bài</div>') + '</div>';
      }).join('');
      return '<details class="tree-topic"' + (cur && cur.topic === t.id ? ' open' : '') + '><summary><span>' + TL.esc(t.name) + '</span><span class="muted small">' + all.length + ' bài</span></summary>' + lv + '</details>';
    }).join('');
  }

  function detail() {
    var l = TL.lesson(sel);
    if (!l) return '<div class="card">' + TL.stateBox('□', 'Chưa có bài học nào', 'Bấm "+ Thêm bài học" để soạn bài đầu tiên.') + '</div>';
    var found = function (n) { return l.text.toLowerCase().indexOf(String(n.term).toLowerCase()) >= 0; };
    var notes = l.notes.map(function (n, i) {
      return '<div class="note-row"><span><span class="term-pill">' + TL.esc(n.term) + '</span>' + (found(n) ? '' : '<br><span class="badge warn" title="Từ này chưa có trong văn bản mẫu">Chưa có trong văn bản</span>') + '</span><span>' + TL.esc(n.note) + '</span>' +
        '<span class="row"><button class="link" data-note="' + i + '">Sửa</button><button class="link bad" data-delnote="' + i + '">Xóa</button></span></div>';
    }).join('') || '<p class="muted">Chưa có chú thích nào.</p>';
    return '<div class="card"><div class="card-head"><div><h2>' + TL.esc(lessonTag(l)) + '</h2><p class="muted">Chủ đề: ' + TL.esc(TL.topic(l.topic).name) + ' · Level ' + l.level + ' – ' + TL.levelName(l.level) + ' · Cập nhật ' + TL.fmtDate(l.updated) + '</p></div>' +
      '<div class="row"><button class="btn sm" id="edit">Sửa</button><button class="btn sm danger" id="del">Xóa</button></div></div>' +
      '<h3>Văn bản mẫu</h3><p class="hint">Sinh viên bấm vào thuật ngữ màu vàng để xem nghĩa và phiên âm IPA (bấm thử ngay bên dưới)</p><div class="sample mt-s">' + TL.annotate(l.text, l.notes) + '</div>' +
      '<div class="card-head mt"><h3>Chú thích thuật ngữ (' + l.notes.length + ')</h3><button class="btn sm" id="addnote">+ Thêm chú thích</button></div>' + notes +
      '<div class="row between mt"><span>' + TL.badge(l.published ? 'Đã xuất bản' : 'Bản nháp', l.published ? 'ok' : 'warn') + '</span><div class="row"><button class="btn" id="draft">Lưu bản nháp</button><button class="btn primary" id="publish">Xuất bản</button></div></div></div>';
  }

  function draw() {
    var scroll = window.scrollY;
    main.innerHTML = TL.head('Quản lý lý thuyết', 'Soạn bài học theo chủ đề và level (mỗi level 2 bài), kèm văn bản mẫu có chú thích thuật ngữ.', '<button class="btn primary" id="addlesson">+ Thêm bài học</button>') +
      '<div class="split" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><div class="card"><div class="card-head"><h2>Chủ đề &amp; bài học</h2></div>' + tree() + '<button class="btn block mt-s" id="addtopic">+ Thêm chủ đề</button></div>' + detail() + '</div>';
    window.scrollTo(0, scroll);
  }

  main.addEventListener('click', function (e) {
    var t = e.target, l = TL.lesson(sel);
    var s = t.closest('[data-sel]');
    if (s) { sel = s.dataset.sel; draw(); return; }
    if (t.closest('#draft') && l) { l.published = false; l.updated = TL.today(); save('Đã lưu bản nháp'); }
    else if (t.closest('#publish') && l) { l.published = true; l.updated = TL.today(); save('Đã xuất bản bài học'); }
    else if (t.closest('#del') && l) {
      TL.confirm({ title: 'Xóa bài học này?', message: '"' + l.title + '" sẽ bị xóa khỏi hệ thống và sinh viên không còn thấy bài này.', ok: 'Xóa bài học', danger: true }).then(function (y) {
        if (!y) return; db.lessons.splice(db.lessons.indexOf(l), 1); sel = (db.lessons[0] || {}).id; save('Đã xóa bài học');
      });
    }
    else if (t.closest('#edit') && l) editLesson(l);
    else if (t.closest('#addlesson')) addLesson();
    else if (t.closest('#addtopic')) addTopic();
    else if (t.closest('#addnote') && l) noteModal(l, -1);
    else if (t.closest('[data-note]') && l) noteModal(l, Number(t.closest('[data-note]').dataset.note));
    else if (t.closest('[data-delnote]') && l) {
      var i = Number(t.closest('[data-delnote]').dataset.delnote);
      TL.confirm({ title: 'Xóa chú thích?', message: 'Chú thích "' + l.notes[i].term + '" sẽ bị xóa.', ok: 'Xóa', danger: true }).then(function (y) { if (y) { l.notes.splice(i, 1); l.updated = TL.today(); save('Đã xóa chú thích'); } });
    }
  });

  function editLesson(l) {
    var m = TL.modal('<h2>Sửa bài học</h2><div class="field"><label for="m-t">Tên bài học</label><input id="m-t" type="text" value="' + TL.esc(l.title) + '"></div>' +
      '<div class="field"><label for="m-x">Văn bản mẫu</label><textarea id="m-x" rows="9">' + TL.esc(l.text) + '</textarea><span class="hint">Mỗi dòng là một dòng trong văn bản. Chú thích thuật ngữ thêm ở bên dưới bài.</span></div><div class="err" id="m-e" role="alert"></div>' +
      '<div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="m-ok">Lưu thay đổi</button></div>', { cls: 'wide' });
    m.el.querySelector('#m-ok').onclick = function () {
      var t = m.el.querySelector('#m-t').value.trim(), x = m.el.querySelector('#m-x').value;
      if (!t) { m.el.querySelector('#m-e').textContent = 'Nhập tên bài học.'; return; }
      l.title = t; l.text = x; l.updated = TL.today(); m.close(); save('Đã lưu thay đổi');
    };
  }
  function addLesson() {
    var m = TL.modal('<h2>Thêm bài học</h2><div class="field"><label for="m-t">Tên bài học</label><input id="m-t" type="text"></div>' +
      '<div class="form-grid"><div class="field"><label for="m-p">Chủ đề</label><select id="m-p">' + TL.topicOptions(TL.lesson(sel) ? TL.lesson(sel).topic : '') + '</select></div><div class="field"><label for="m-l">Level</label><select id="m-l">' + TL.levelOptions(1) + '</select></div></div>' +
      '<div class="err" id="m-e" role="alert"></div><div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="m-ok">Tạo bài học</button></div>');
    m.el.querySelector('#m-ok').onclick = function () {
      var t = m.el.querySelector('#m-t').value.trim(); if (!t) { m.el.querySelector('#m-e').textContent = 'Nhập tên bài học.'; return; }
      var tp = m.el.querySelector('#m-p').value, lv = Number(m.el.querySelector('#m-l').value);
      var n = TL.lessonsOf(tp, lv, true).length + 1;
      var l = { id: TL.nextId('l-'), title: t, topic: tp, level: lv, order: n, published: false, termIds: [], text: 'Nhập văn bản mẫu cho bài học này.', notes: [], updated: TL.today() };
      db.lessons.push(l); sel = l.id; m.close(); save('Đã tạo bài học (bản nháp)');
    };
  }
  function addTopic() {
    var m = TL.modal('<h2>Thêm chủ đề</h2><div class="field"><label for="m-t">Tên chủ đề</label><input id="m-t" type="text" placeholder="Ví dụ: Vận chuyển và hải quan"></div><p class="hint">Chủ đề mới có sẵn 3 level, bạn thêm bài học cho từng level sau.</p>' +
      '<div class="err" id="m-e" role="alert"></div><div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="m-ok">Tạo chủ đề</button></div>');
    m.el.querySelector('#m-ok').onclick = function () {
      var t = m.el.querySelector('#m-t').value.trim(); if (!t) { m.el.querySelector('#m-e').textContent = 'Nhập tên chủ đề.'; return; }
      if (db.topics.some(function (x) { return x.name.toLowerCase() === t.toLowerCase(); })) { m.el.querySelector('#m-e').textContent = 'Chủ đề này đã có.'; return; }
      db.topics.push({ id: 't-' + TL.slug(t) + '-' + Date.now().toString(36), name: t, short: t }); m.close(); save('Đã tạo chủ đề');
    };
  }
  function noteModal(l, i) {
    var n = i >= 0 ? l.notes[i] : { term: '', note: '' };
    var m = TL.modal('<h2>' + (i >= 0 ? 'Sửa chú thích' : 'Thêm chú thích') + '</h2><div class="field"><label for="m-t">Thuật ngữ</label><input id="m-t" type="text" value="' + TL.esc(n.term) + '"><span class="hint">Gõ đúng như trong văn bản mẫu để được tô vàng.</span></div>' +
      '<div class="field"><label for="m-n">Chú thích</label><textarea id="m-n" rows="3">' + TL.esc(n.note) + '</textarea></div><div class="err" id="m-e" role="alert"></div>' +
      '<div class="modal-actions"><button class="btn" data-close="x">Hủy</button><button class="btn primary" id="m-ok">Lưu chú thích</button></div>', { cls: 'small' });
    m.el.querySelector('#m-ok').onclick = function () {
      var t = m.el.querySelector('#m-t').value.trim(), c = m.el.querySelector('#m-n').value.trim();
      if (!t || !c) { m.el.querySelector('#m-e').textContent = 'Nhập cả thuật ngữ và chú thích.'; return; }
      if (i >= 0) { n.term = t; n.note = c; } else l.notes.push({ term: t, note: c });
      l.updated = TL.today(); m.close(); save('Đã lưu chú thích');
    };
  }
  draw();
});
