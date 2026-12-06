/* Giảng viên: Quản lý glossary (thuật ngữ), bài học và hội thoại mẫu */
TL.boot(function (main) {
  var db = TL.db;
  var P = new URLSearchParams(location.search);
  var S = { tab: ['terms', 'lessons', 'dialogs'].indexOf(P.get('tab')) >= 0 ? P.get('tab') : 'terms', q: '', topic: '', level: '', page: 1, ed: null };
  var SIZE = { terms: 11, lessons: 10, dialogs: 10 };
  var UNIT = { terms: 'thuật ngữ', lessons: 'bài học', dialogs: 'hội thoại' };
  var ADD = { terms: '+ Thêm thuật ngữ', lessons: '+ Thêm bài học', dialogs: '+ Thêm hội thoại' };
  var copy = function (o) { return JSON.parse(JSON.stringify(o)); };

  function rows() {
    var q = S.q.trim().toLowerCase();
    var list = S.tab === 'terms' ? TL.sortFront(db.terms, db.front.teacher) : S.tab === 'lessons' ? db.lessons : db.dialogs;
    return list.filter(function (x) {
      if (S.topic && x.topic !== S.topic) return false;
      if (S.level && x.level !== Number(S.level)) return false;
      if (!q) return true;
      var txt = S.tab === 'terms' ? x.en + ' ' + x.vi : S.tab === 'lessons' ? x.title : x.name;
      return (txt + ' ' + TL.topic(x.topic).name).toLowerCase().indexOf(q) >= 0;
    });
  }

  function shell() {
    var tabs = [['terms', 'Thuật ngữ · ' + db.terms.length], ['lessons', 'Bài học · ' + db.lessons.length], ['dialogs', 'Hội thoại mẫu · ' + db.dialogs.length]].map(function (t) {
      return '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '" role="tab" aria-selected="' + (S.tab === t[0]) + '">' + t[1] + '</button>';
    }).join('');
    main.innerHTML = TL.head('Quản lý glossary & hội thoại', 'Dựng bộ từ vựng, bài học và hội thoại mẫu cho lớp Tiếng Anh thương mại.', '<button class="btn primary" id="add">' + ADD[S.tab] + '</button>') +
      '<div class="tabs" role="tablist">' + tabs + '</div>' +
      '<div class="filters"><div class="field"><label for="q">Tìm</label><input id="q" type="search" value="' + TL.esc(S.q) + '" placeholder="' + (S.tab === 'terms' ? 'Tìm thuật ngữ hoặc nghĩa…' : S.tab === 'lessons' ? 'Tìm bài học hoặc chủ đề…' : 'Tìm hội thoại hoặc chủ đề…') + '"></div>' +
      '<div class="field"><label for="tp">Chủ đề</label><select id="tp">' + TL.topicOptions(S.topic, true) + '</select></div>' +
      '<div class="field"><label for="lv">Level</label><select id="lv">' + TL.levelOptions(S.level, true) + '</select></div></div>' +
      '<div class="split"><div class="card" id="tbl"></div><div id="ed"></div></div>';
    table(); editor();
  }

  function table() {
    var list = rows(), total = list.length;
    var maxPage = Math.max(1, Math.ceil(total / SIZE[S.tab])); if (S.page > maxPage) S.page = maxPage;
    var slice = list.slice((S.page - 1) * SIZE[S.tab], S.page * SIZE[S.tab]);
    var head, body;
    var act = function (id) { return '<td><div class="actions"><button class="link" data-edit="' + id + '">Sửa</button><button class="link bad" data-del="' + id + '">Xóa</button></div></td>'; };
    var cls = function (id) { return S.ed && S.ed.id === id ? ' class="sel"' : ''; };
    if (S.tab === 'terms') {
      head = '<th>Thuật ngữ (EN)</th><th>Nghĩa tiếng Việt</th><th>Chủ đề</th><th>Level</th><th>Thao tác</th>';
      body = slice.map(function (t) { return '<tr' + cls(t.id) + '><td><strong>' + TL.esc(TL.cap(t.en)) + '</strong></td><td>' + TL.esc(TL.cap(t.vi)) + '</td><td>' + TL.esc(TL.topic(t.topic).name) + '</td><td>L' + t.level + '</td>' + act(t.id) + '</tr>'; }).join('');
    } else if (S.tab === 'lessons') {
      head = '<th>Tên bài học</th><th>Chủ đề · Level</th><th>Thuật ngữ</th><th>Trạng thái</th><th>Thao tác</th>';
      body = slice.map(function (l) { return '<tr' + cls(l.id) + '><td><strong>' + TL.esc(l.title) + '</strong></td><td>' + TL.esc(TL.topic(l.topic).short) + ' · L' + l.level + '</td><td>' + l.termIds.length + '</td><td>' + TL.badge(l.published ? 'Đã xuất bản' : 'Bản nháp', l.published ? 'ok' : 'warn') + '</td>' + act(l.id) + '</tr>'; }).join('');
    } else {
      head = '<th>Tên hội thoại</th><th>Chủ đề</th><th>Lượt thoại</th><th>Thuật ngữ</th><th>Thao tác</th>';
      body = slice.map(function (d) { return '<tr' + cls(d.id) + '><td><strong>' + TL.esc(d.name) + '</strong></td><td>' + TL.esc(TL.topic(d.topic).name) + '</td><td>' + d.turns.length + '</td><td>' + TL.dialogTerms(d).length + '</td>' + act(d.id) + '</tr>'; }).join('');
    }
    document.getElementById('tbl').innerHTML = total
      ? '<div class="table-wrap"><table class="t"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' + TL.pager(total, S.page, SIZE[S.tab], UNIT[S.tab])
      : TL.stateBox('⌕', 'Không tìm thấy kết quả nào', 'Thử đổi từ khóa hoặc bộ lọc.', '<button class="btn" id="clr">Xóa bộ lọc</button>');
  }

  // ---------- Bảng sửa bên phải ----------
  function editor() {
    var box = document.getElementById('ed'), ed = S.ed;
    if (!ed) { box.innerHTML = '<div class="card muted">Chọn <strong>Sửa</strong> ở một dòng, hoặc bấm <strong>' + ADD[S.tab] + '</strong> để bắt đầu.</div>'; return; }
    var d = ed.data, h = '';
    if (ed.tab === 'terms') {
      h = '<h2>' + (ed.isNew ? 'Thêm thuật ngữ' : 'Sửa thuật ngữ') + '</h2>' + (ed.isNew ? '' : '<p class="muted">Đang sửa: ' + TL.esc(TL.cap(d.en)) + '</p>') +
        '<div class="stack tight mt-s"><div class="field"><label for="e-en">Thuật ngữ (tiếng Anh)</label><input id="e-en" type="text" value="' + TL.esc(d.en) + '"></div>' +
        '<div class="field"><label for="e-ipa">Phiên âm IPA</label><input id="e-ipa" type="text" placeholder="vd: ˈɡriːtɪŋ (để trống thì dùng phiên âm có sẵn)" value="' + TL.esc(d.ipa != null ? d.ipa : (TL.IPA[String(d.en).toLowerCase()] || '')) + '"></div>' +
        '<div class="field"><label for="e-vi">Nghĩa tiếng Việt</label><input id="e-vi" type="text" value="' + TL.esc(d.vi) + '"></div>' +
        '<div class="form-grid"><div class="field"><label for="e-pos">Từ loại</label><select id="e-pos">' + TL.options([['n.', 'Danh từ (n.)'], ['v.', 'Động từ (v.)'], ['adj.', 'Tính từ (adj.)'], ['adv.', 'Trạng từ (adv.)']], d.pos) + '</select></div>' +
        '<div class="field"><label for="e-lv">Level</label><select id="e-lv">' + TL.levelOptions(d.level) + '</select></div></div>' +
        '<div class="field"><label for="e-tp">Chủ đề</label><select id="e-tp">' + TL.topicOptions(d.topic) + '</select></div>' +
        '<div class="field"><label for="e-ex">Câu ví dụ</label><textarea id="e-ex" rows="2">' + TL.esc(d.ex) + '</textarea></div></div>';
    } else if (ed.tab === 'lessons') {
      var inList = d.termIds.map(TL.term).filter(Boolean);
      var free = db.terms.filter(function (t) { return d.termIds.indexOf(t.id) < 0; }).map(function (t) { return [t.id, t.en]; });
      h = '<h2>' + (ed.isNew ? 'Thêm bài học' : 'Sửa bài học') + '</h2>' + (ed.isNew ? '' : '<p class="muted">Đang sửa: ' + TL.esc(d.title) + '</p>') +
        '<div class="stack tight mt-s"><div class="field"><label for="e-ti">Tên bài học</label><input id="e-ti" type="text" value="' + TL.esc(d.title) + '"></div>' +
        '<div class="form-grid"><div class="field"><label for="e-tp">Chủ đề</label><select id="e-tp">' + TL.topicOptions(d.topic) + '</select></div><div class="field"><label for="e-lv">Level</label><select id="e-lv">' + TL.levelOptions(d.level) + '</select></div></div>' +
        '<div class="field"><label for="e-pub">Trạng thái</label><select id="e-pub">' + TL.options([['1', 'Đã xuất bản'], ['0', 'Bản nháp']], d.published ? '1' : '0') + '</select></div>' +
        '<div><div class="label-s">Thuật ngữ trong bài (' + inList.length + ')</div>' +
        (inList.map(function (t) { return '<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--color-border)"><span>' + TL.esc(TL.cap(t.en)) + ' <span class="muted">· ' + TL.esc(t.vi) + '</span></span><button class="link bad" data-rmterm="' + t.id + '">Bỏ</button></div>'; }).join('') || '<p class="muted small">Chưa có thuật ngữ nào.</p>') +
        '<div class="row mt-s"><select id="e-add" aria-label="Chọn thuật ngữ để thêm" style="flex:1">' + TL.options(free, '') + '</select><button class="btn sm" data-addterm="1">+ Thêm thuật ngữ</button></div></div></div>';
    } else {
      h = '<h2>' + (ed.isNew ? 'Thêm hội thoại' : 'Sửa hội thoại') + '</h2>' + (ed.isNew ? '' : '<p class="muted">Đang sửa: ' + TL.esc(d.name) + '</p>') +
        '<div class="stack tight mt-s"><div class="field"><label for="e-na">Tên hội thoại</label><input id="e-na" type="text" value="' + TL.esc(d.name) + '"></div>' +
        '<div class="form-grid"><div class="field"><label for="e-tp">Chủ đề</label><select id="e-tp">' + TL.topicOptions(d.topic) + '</select></div><div class="field"><label for="e-lv">Level</label><select id="e-lv">' + TL.levelOptions(d.level) + '</select></div></div>' +
        '<div class="field"><label for="e-si">Tình huống (hiện cho sinh viên)</label><textarea id="e-si" rows="2">' + TL.esc(d.situation) + '</textarea></div>' +
        '<div class="row between"><span class="label-s">Lượt thoại (' + d.turns.length + ')</span><button class="btn sm" data-addturn="1">+ Thêm lượt</button></div>' +
        d.turns.map(function (t, i) {
          return '<div class="card" style="padding:10px;background:var(--color-background)"><div class="row between"><select data-turn="' + i + '" data-k="r" aria-label="Vai lượt ' + (i + 1) + '" style="max-width:150px">' + TL.options([['S', 'Người bán'], ['B', 'Người mua']], t.r) + '</select><button class="link bad" data-rmturn="' + i + '">Xóa lượt</button></div>' +
            '<input type="text" class="mt-s" data-turn="' + i + '" data-k="en" value="' + TL.esc(t.en) + '" placeholder="Câu tiếng Anh" aria-label="Tiếng Anh lượt ' + (i + 1) + '"><input type="text" class="mt-s" data-turn="' + i + '" data-k="vi" value="' + TL.esc(t.vi) + '" placeholder="Nghĩa tiếng Việt" aria-label="Tiếng Việt lượt ' + (i + 1) + '"></div>';
        }).join('') + '<p class="hint">Câu của "Người mua" là các lượt sinh viên phải chọn đáp án.</p></div>';
    }
    box.innerHTML = '<div class="card editor">' + h + '<div class="err mt-s" id="e-err" role="alert"></div>' +
      '<div class="row"><button class="btn primary" id="save">Lưu thay đổi</button><button class="btn" id="cancel">Hủy</button></div>' +
      (ed.isNew ? '' : '<div class="mt"><button class="btn danger" data-del="' + ed.id + '">Xóa ' + { terms: 'thuật ngữ', lessons: 'bài học', dialogs: 'hội thoại' }[ed.tab] + ' này</button><p class="hint mt-s">Xóa sẽ hiện hộp thoại xác nhận trước khi thực hiện.</p></div>') + '</div>';
  }

  function find(id) { return (S.tab === 'terms' ? db.terms : S.tab === 'lessons' ? db.lessons : db.dialogs).filter(function (x) { return x.id === id; })[0]; }
  function startEdit(id) { var o = find(id); S.ed = { tab: S.tab, isNew: false, id: id, data: copy(o) }; table(); editor(); }
  function startNew() {
    var t = S.topic || db.topics[0].id, lv = Number(S.level) || 1;
    var blank = { terms: { en: '', vi: '', pos: 'n.', ex: '', topic: t, level: lv }, lessons: { title: '', topic: t, level: lv, published: false, termIds: [] },
      dialogs: { name: '', topic: t, level: lv, situation: '', turns: [{ r: 'S', en: '', vi: '' }, { r: 'B', en: '', vi: '' }] } };
    S.ed = { tab: S.tab, isNew: true, id: null, data: blank[S.tab] }; table(); editor();
    var f = document.querySelector('#ed input'); if (f) f.focus();
  }
  function readForm() { // đọc các ô nhập ở bảng bên phải vào S.ed.data
    var d = S.ed.data, v = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
    if (S.ed.tab === 'terms') { d.en = v('e-en').trim(); d.vi = v('e-vi').trim(); d.ipa = v('e-ipa').trim(); d.pos = v('e-pos'); d.level = Number(v('e-lv')); d.topic = v('e-tp'); d.ex = v('e-ex').trim(); }
    if (S.ed.tab === 'lessons') { d.title = v('e-ti').trim(); d.topic = v('e-tp'); d.level = Number(v('e-lv')); d.published = v('e-pub') === '1'; }
    if (S.ed.tab === 'dialogs') { d.name = v('e-na').trim(); d.topic = v('e-tp'); d.level = Number(v('e-lv')); d.situation = v('e-si').trim(); }
  }
  function fail(msg) { document.getElementById('e-err').textContent = msg; }

  function save() {
    readForm();
    var ed = S.ed, d = ed.data, target, list;
    if (ed.tab === 'terms') {
      if (!d.en || !d.vi) return fail('Nhập cả thuật ngữ tiếng Anh và nghĩa tiếng Việt.');
      if (db.terms.some(function (t) { return t.id !== ed.id && t.en.toLowerCase() === d.en.toLowerCase(); })) return fail('Thuật ngữ "' + d.en + '" đã có trong glossary.');
      if (ed.isNew) { var id = TL.slug(d.en) || TL.nextId('t'); while (TL.term(id)) id += '-2'; d.id = id; db.terms.push(d); } else { Object.assign(find(ed.id), d); }
    } else if (ed.tab === 'lessons') {
      if (!d.title) return fail('Nhập tên bài học.');
      if (ed.isNew) { d.id = TL.nextId('l-'); d.order = TL.lessonsOf(d.topic, d.level, true).length + 1; d.text = 'Nhập văn bản mẫu cho bài học này (ở màn Quản lý lý thuyết).'; d.notes = []; d.updated = TL.today(); db.lessons.push(d); }
      else { var l = find(ed.id), moved = l.topic !== d.topic || l.level !== d.level; Object.assign(l, { title: d.title, topic: d.topic, level: d.level, published: d.published, termIds: d.termIds, updated: TL.today() }); if (moved) l.order = TL.lessonsOf(d.topic, d.level, true).length; }
    } else {
      if (!d.name) return fail('Nhập tên hội thoại.');
      if (d.turns.length < 2) return fail('Hội thoại cần ít nhất 2 lượt.');
      for (var i = 0; i < d.turns.length; i++) if (!d.turns[i].en.trim() || !d.turns[i].vi.trim()) return fail('Lượt ' + (i + 1) + ' còn trống. Nhập cả tiếng Anh và tiếng Việt.');
      if (!d.turns.some(function (t) { return t.r === 'B'; })) return fail('Cần ít nhất một lượt của Người mua để sinh viên luyện.');
      if (ed.isNew) { d.id = TL.nextId('d-'); db.dialogs.push(d); } else Object.assign(find(ed.id), d);
    }
    TL.save(); TL.toast(ed.isNew ? 'Đã thêm mới' : 'Đã lưu thay đổi', 'ok'); S.ed = null; shell();
  }

  function remove(id) {
    var o = find(id), name = o.en || o.title || o.name;
    TL.confirm({ title: 'Xóa "' + name + '"?', message: 'Thao tác này không hoàn tác được.', ok: 'Xóa', danger: true }).then(function (yes) {
      if (!yes) return;
      var list = S.tab === 'terms' ? db.terms : S.tab === 'lessons' ? db.lessons : db.dialogs;
      list.splice(list.indexOf(o), 1);
      if (S.tab === 'terms') db.lessons.forEach(function (l) { l.termIds = l.termIds.filter(function (t) { return t !== id; }); });
      if (S.ed && S.ed.id === id) S.ed = null;
      TL.save(); TL.toast('Đã xóa', 'ok'); shell();
    });
  }

  // ---------- Sự kiện ----------
  main.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-tab]'))) { S = { tab: b.dataset.tab, q: '', topic: '', level: '', page: 1, ed: null }; shell(); }
    else if (t.closest('#add')) startNew();
    else if ((b = t.closest('[data-edit]'))) startEdit(b.dataset.edit);
    else if ((b = t.closest('[data-del]'))) remove(b.dataset.del);
    else if ((b = t.closest('[data-page]'))) { if (!b.disabled) { S.page = Number(b.dataset.page); table(); } }
    else if (t.closest('#clr')) { S.q = ''; S.topic = ''; S.level = ''; shell(); }
    else if (t.closest('#save')) save();
    else if (t.closest('#cancel')) { S.ed = null; table(); editor(); }
    else if ((b = t.closest('[data-rmterm]'))) { readForm(); S.ed.data.termIds = S.ed.data.termIds.filter(function (x) { return x !== b.dataset.rmterm; }); editor(); }
    else if (t.closest('[data-addterm]')) { readForm(); var v = document.getElementById('e-add').value; if (v) S.ed.data.termIds.push(v); editor(); }
    else if (t.closest('[data-addturn]')) { readForm(); S.ed.data.turns.push({ r: S.ed.data.turns.length % 2 ? 'S' : 'B', en: '', vi: '' }); editor(); }
    else if ((b = t.closest('[data-rmturn]'))) { readForm(); S.ed.data.turns.splice(Number(b.dataset.rmturn), 1); editor(); }
  });
  main.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'q') { S.q = el.value; S.page = 1; table(); }
    if (el.dataset.turn !== undefined && S.ed) S.ed.data.turns[Number(el.dataset.turn)][el.dataset.k] = el.value;
  });
  main.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'tp' && el.closest('.filters')) { S.topic = el.value; S.page = 1; table(); }
    if (el.id === 'lv' && el.closest('.filters')) { S.level = el.value; S.page = 1; table(); }
    if (el.dataset.turn !== undefined && S.ed) S.ed.data.turns[Number(el.dataset.turn)][el.dataset.k] = el.value;
  });
  shell();
});
