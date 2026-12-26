/* Giảng viên: Quản lý glossary (thuật ngữ), bài học và hội thoại mẫu
   Khung giao diện (3 tab, 3 bảng, 3 biểu mẫu) nằm trong pages/teacher/glossary.html.
   File này: lọc + phân trang bảng, mở biểu mẫu Thêm / Sửa, kiểm tra dữ liệu, Xóa. */
(function () {
  var db = TL.db;
  var SIZE = { terms: 11, lessons: 10, dialogs: 10 };          // số dòng mỗi trang (theo mockup)
  var UNIT = { terms: 'thuật ngữ', lessons: 'bài học', dialogs: 'hội thoại' };
  var ADD = { terms: '+ Thêm thuật ngữ', lessons: '+ Thêm bài học', dialogs: '+ Thêm hội thoại' };
  var SEARCH = { terms: 'Tìm thuật ngữ hoặc nghĩa…', lessons: 'Tìm bài học hoặc chủ đề…', dialogs: 'Tìm hội thoại hoặc chủ đề…' };

  // Trạng thái của trang: tab đang mở, bộ lọc, trang số mấy, mục đang sửa
  var S = { tab: 'terms', q: '', topic: '', level: '', page: 1, ed: null };

  var recent = { topic: '', level: 1 }; // chủ đề + level vừa dùng: thêm từ liên tiếp khỏi phải chọn lại
  var flash = null; // mục vừa lưu, tô sáng trong bảng
  var dirty = false; // biểu mẫu bên phải có thay đổi chưa lưu

  function $(id) { return document.getElementById(id); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function listOf(tab) { return tab === 'terms' ? db.terms : tab === 'lessons' ? db.lessons : db.dialogs; }
  function find(id) { return listOf(S.tab).filter(function (x) { return x.id === id; })[0]; }

  // ---------- Lọc dữ liệu theo ô tìm kiếm, chủ đề, level ----------
  function filtered() {
    var q = S.q.trim();
    var list = S.tab === 'terms' ? TL.sortFront(db.terms, db.front.teacher) : listOf(S.tab);
    return list.filter(function (x) {
      if (S.topic && x.topic !== S.topic) return false;
      if (S.level && x.level !== Number(S.level)) return false;
      if (!q) return true;
      var text = S.tab === 'terms' ? x.en + ' ' + x.vi : S.tab === 'lessons' ? x.title : x.name;
      return TL.matches(text + ' ' + TL.topic(x.topic).name, q);
    });
  }

  // Tạo 1 dòng bảng từ <template> tương ứng với tab
  function makeRow(x) {
    var tr;
    if (S.tab === 'terms') {
      tr = TL.fromTemplate('tpl-term-row', { en: TL.cap(x.en), vi: TL.cap(x.vi), topic: TL.topic(x.topic).name, level: 'L' + x.level });
    } else if (S.tab === 'lessons') {
      tr = TL.fromTemplate('tpl-lesson-row', { title: x.title, topic: TL.topic(x.topic).short + ' · L' + x.level, terms: x.termIds.length });
      TL.setBadge(tr.querySelector('.badge'), x.published ? 'Đã xuất bản' : 'Bản nháp', x.published ? 'ok' : 'warn');
    } else {
      tr = TL.fromTemplate('tpl-dialog-row', { name: x.name, topic: TL.topic(x.topic).name, turns: x.turns.length, terms: TL.dialogTerms(x).length });
    }
    tr.dataset.id = x.id;
    if (x.id === flash || (S.ed && S.ed.id === x.id)) tr.classList.add('sel'); // tô dòng đang sửa
    return tr;
  }

  // ---------- Vẽ tab, bảng, phân trang ----------
  function drawTabs() {
    ['terms', 'lessons', 'dialogs'].forEach(function (t) {
      var on = t === S.tab;
      var btn = $('tab-' + t);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-selected', on);
      $('panel-' + t).hidden = !on;
      document.querySelector('[data-count="' + t + '"]').textContent = listOf(t).length;
    });
    $('btn-add').textContent = ADD[S.tab];
    $('f-q').placeholder = SEARCH[S.tab];
  }

  function drawTable() {
    var list = filtered(), size = SIZE[S.tab];
    var maxPage = Math.max(1, Math.ceil(list.length / size));
    if (S.page > maxPage) S.page = maxPage;
    var rows = list.slice((S.page - 1) * size, S.page * size).map(makeRow);

    var panel = $('panel-' + S.tab);
    TL.fillList($('body-' + S.tab), rows);
    // Không có kết quả thì ẩn bảng, hiện hộp "Không tìm thấy"
    // TL.pager (ui.js) trả về HTML chỉ gồm số và nút, không có dữ liệu người dùng
    panel.querySelector('[data-pager]').outerHTML = TL.pager(list.length, S.page, size, UNIT[S.tab]).replace('class="pager"', 'class="pager" data-pager');
    panel.querySelector('[data-has-rows]').hidden = !list.length;
    panel.querySelector('[data-pager]').hidden = !list.length;
    panel.querySelector('[data-no-result]').hidden = list.length > 0;

    // Dòng kết quả: "72 thuật ngữ" hoặc "5 / 72 thuật ngữ khớp bộ lọc" + nút Xóa bộ lọc
    var active = !!(S.q.trim() || S.topic || S.level), total = listOf(S.tab).length;
    $('f-count').textContent = active ? list.length + ' / ' + total + ' ' + UNIT[S.tab] + ' khớp bộ lọc' : total + ' ' + UNIT[S.tab];
    $('f-clear').hidden = !active || !list.length; // không có kết quả thì đã có nút ở khối bên dưới
    TL.setQuery({ tab: S.tab === 'terms' ? '' : S.tab, q: S.q.trim(), topic: S.topic, level: S.level, page: S.page > 1 ? S.page : '' });
  }

  // ---------- Biểu mẫu bên phải ----------
  function form() { return $('form-' + S.tab); }

  function drawEditor() {
    ['terms', 'lessons', 'dialogs'].forEach(function (t) { $('form-' + t).hidden = !(S.ed && S.ed.tab === t); });
    $('editor-hint').hidden = !!S.ed;
    if (!S.ed) return;
    var f = form(), d = S.ed.data, isNew = S.ed.isNew;
    var noun = { terms: 'thuật ngữ', lessons: 'bài học', dialogs: 'hội thoại' }[S.tab];
    f.querySelector('[data-form-title]').textContent = (isNew ? 'Thêm ' : 'Sửa ') + noun;
    f.querySelector('[data-editing]').textContent = isNew ? '' : 'Đang sửa: ' + (d.en ? TL.cap(d.en) : d.title || d.name);
    f.querySelector('[data-editing]').hidden = isNew;
    f.querySelector('[data-delete-box]').hidden = isNew;
    f.querySelector('[data-delete]').textContent = 'Xóa ' + noun + ' này';
    f.querySelector('[data-err]').textContent = '';
    $('t-more').hidden = !(isNew && S.tab === 'terms');

    if (S.tab === 'terms') {
      $('t-en').value = d.en; $('t-vi').value = d.vi; $('t-pos').value = d.pos;
      $('t-ipa').value = d.ipa != null ? d.ipa : (TL.IPA[String(d.en).toLowerCase()] || '');
      $('t-level').value = d.level; $('t-topic').value = d.topic; $('t-ex').value = d.ex || '';
    } else if (S.tab === 'lessons') {
      $('l-title').value = d.title; $('l-topic').value = d.topic; $('l-level').value = d.level;
      $('l-pub').value = d.published ? '1' : '0';
      $('l-text-link').hidden = isNew;
      if (!isNew) $('l-text-link').querySelector('a').href = 'theory.html?id=' + encodeURIComponent(S.ed.id);
      drawLessonTerms();
    } else {
      $('d-name').value = d.name; $('d-topic').value = d.topic; $('d-level').value = d.level; $('d-sit').value = d.situation || '';
      drawTurns();
    }
  }

  // Danh sách thuật ngữ trong bài học + ô chọn thuật ngữ để thêm
  function drawLessonTerms() {
    var ids = S.ed.data.termIds;
    var items = ids.map(TL.term).filter(Boolean).map(function (t) {
      var li = TL.fromTemplate('tpl-lesson-term', { en: TL.cap(t.en), vi: t.vi });
      li.dataset.id = t.id;
      return li;
    });
    TL.fillList($('l-terms'), items);
    $('l-term-count').textContent = items.length;
    // Từ cùng chủ đề (cùng level trước) xếp lên đầu, từ chủ đề khác ở nhóm dưới
    var topic = $('l-topic').value, level = Number($('l-level').value);
    var free = db.terms.filter(function (t) { return ids.indexOf(t.id) < 0; });
    var near = free.filter(function (t) { return t.topic === topic; })
      .sort(function (a, b) { return Math.abs(a.level - level) - Math.abs(b.level - level) || (a.en < b.en ? -1 : 1); });
    var far = free.filter(function (t) { return t.topic !== topic; }).sort(function (a, b) { return a.en < b.en ? -1 : 1; });
    function group(label, list) {
      return list.length ? '<optgroup label="' + TL.esc(label) + '">' + TL.options(list.map(function (t) { return [t.id, t.en + ' (' + t.vi + ')']; }), '') + '</optgroup>' : '';
    }
    $('l-add').innerHTML = group('Cùng chủ đề', near) + group('Chủ đề khác', far);
  }

  // Các lượt thoại trong biểu mẫu hội thoại
  function drawTurns() {
    var items = S.ed.data.turns.map(function (t, i) {
      var li = TL.fromTemplate('tpl-turn', {});
      li.dataset.index = i;
      li.querySelector('[data-k="r"]').value = t.r;
      li.querySelector('[data-k="en"]').value = t.en;
      li.querySelector('[data-k="vi"]').value = t.vi;
      li.querySelectorAll('[aria-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('aria-label') + ' lượt ' + (i + 1)); });
      return li;
    });
    TL.fillList($('d-turns'), items);
    $('d-turn-count').textContent = items.length;
  }

  function drawAll() { drawTabs(); drawTable(); drawEditor(); }

  // Đưa bộ lọc về mặc định (form.reset() cũng chọn lại radio "Tất cả")
  function clearFilters() { $('filters').reset(); S.q = S.topic = S.level = ''; S.page = 1; drawTable(); $('f-q').focus(); }

  // ---------- Bắt đầu sửa / thêm ----------
  // Trên màn hình hẹp biểu mẫu nằm dưới bảng, nên cuộn xuống cho người dùng thấy
  function scrollToForm() { if (window.innerWidth <= 1100) form().scrollIntoView({ block: 'start' }); }
  function startEdit(id) { dirty = false; flash = null; S.ed = { tab: S.tab, isNew: false, id: id, data: copy(find(id)) }; drawTable(); drawEditor(); scrollToForm(); }
  function startNew() {
    dirty = false;
    var t = S.topic || (TL.topic(recent.topic) ? recent.topic : db.topics[0].id), lv = Number(S.level) || recent.level;
    flash = null;
    var blank = {
      terms: { en: '', vi: '', pos: 'n.', ex: '', topic: t, level: lv },
      lessons: { title: '', topic: t, level: lv, published: false, termIds: [] },
      dialogs: { name: '', topic: t, level: lv, situation: '', turns: [{ r: 'S', en: '', vi: '' }, { r: 'B', en: '', vi: '' }] }
    };
    S.ed = { tab: S.tab, isNew: true, id: null, data: blank[S.tab] };
    drawTable(); drawEditor(); scrollToForm();
    form().querySelector('input').focus();
  }

  // Đọc giá trị các ô nhập vào S.ed.data
  function readForm() {
    var d = S.ed.data, v = function (id) { return $(id).value; };
    if (S.tab === 'terms') { d.en = v('t-en').trim(); d.vi = v('t-vi').trim(); d.ipa = v('t-ipa').trim(); d.pos = v('t-pos'); d.level = Number(v('t-level')); d.topic = v('t-topic'); d.ex = v('t-ex').trim(); }
    if (S.tab === 'lessons') { d.title = v('l-title').trim(); d.topic = v('l-topic'); d.level = Number(v('l-level')); d.published = v('l-pub') === '1'; }
    if (S.tab === 'dialogs') { d.name = v('d-name').trim(); d.topic = v('d-topic'); d.level = Number(v('d-level')); d.situation = v('d-sit').trim(); }
  }

  // ---------- Lưu (có kiểm tra hợp lệ) ----------
  function fail(msg) { form().querySelector('[data-err]').textContent = msg; }

  // Chạy fn, nhưng nếu đang nhập dở thì hỏi trước khi bỏ
  function leave(fn) {
    TL.confirmDiscard(dirty).then(function (yes) { if (yes) { dirty = false; fn(); } });
  }

  // Mở đúng trang có mục vừa lưu. Bộ lọc đang giấu mục đó thì xóa bộ lọc.
  function reveal(id) {
    flash = id;
    function at() { return filtered().findIndex(function (x) { return x.id === id; }); }
    if (at() < 0) { $('filters').reset(); S.q = S.topic = S.level = ''; }
    S.page = Math.floor(at() / SIZE[S.tab]) + 1;
  }

  function save(more) { // more: lưu xong mở luôn biểu mẫu trống để thêm từ kế tiếp
    readForm();
    var ed = S.ed, d = ed.data;
    if (ed.tab === 'terms') {
      if (!d.en || !d.vi) return fail('Nhập cả thuật ngữ tiếng Anh và nghĩa tiếng Việt.');
      var dup = db.terms.some(function (t) { return t.id !== ed.id && t.en.toLowerCase() === d.en.toLowerCase(); });
      if (dup) return fail('Thuật ngữ "' + d.en + '" đã có trong glossary.');
      if (ed.isNew) {
        var id = TL.slug(d.en) || TL.nextId('t');
        while (TL.term(id)) id += '-2';
        d.id = id; db.terms.push(d);
      } else Object.assign(find(ed.id), d);
    } else if (ed.tab === 'lessons') {
      if (!d.title) return fail('Nhập tên bài học.');
      if (d.published && (ed.isNew || TL.lessonBlank(find(ed.id)))) return fail('Bài chưa có văn bản mẫu nên chưa xuất bản được. Lưu bản nháp, rồi soạn văn bản ở Quản lý lý thuyết.');
      if (ed.isNew) {
        d.id = TL.nextId('l-'); d.order = TL.lessonsOf(d.topic, d.level, true).length + 1;
        d.text = TL.BLANK_TEXT + ' (ở màn Quản lý lý thuyết).'; d.notes = []; d.updated = TL.today();
        db.lessons.push(d);
      } else {
        var l = find(ed.id), moved = l.topic !== d.topic || l.level !== d.level;
        Object.assign(l, { title: d.title, topic: d.topic, level: d.level, published: d.published, termIds: d.termIds, updated: TL.today() });
        if (moved) l.order = TL.lessonsOf(d.topic, d.level, true).length;
      }
    } else {
      if (!d.name) return fail('Nhập tên hội thoại.');
      if (d.turns.length < 2) return fail('Hội thoại cần ít nhất 2 lượt.');
      for (var i = 0; i < d.turns.length; i++) {
        if (!d.turns[i].en.trim() || !d.turns[i].vi.trim()) return fail('Lượt ' + (i + 1) + ' còn trống. Nhập cả tiếng Anh và tiếng Việt.');
      }
      if (!d.turns.some(function (t) { return t.r === 'B'; })) return fail('Cần ít nhất một lượt của Người mua để sinh viên luyện.');
      if (ed.isNew) { d.id = TL.nextId('d-'); db.dialogs.push(d); } else Object.assign(find(ed.id), d);
    }
    TL.commit(form()).then(function (ok) {
      if (!ok) return;
      TL.toast(ed.isNew ? 'Đã thêm mới' : 'Đã lưu thay đổi', 'ok');
      recent = { topic: d.topic, level: d.level };
      S.ed = null; dirty = false;
      reveal(ed.id || d.id);
      if (more) startNew();
      flash = ed.id || d.id;
      drawAll();
    });
  }

  // ---------- Xóa (luôn hỏi xác nhận) ----------
  function remove(id) {
    var o = find(id), name = o.en || o.title || o.name;
    TL.confirm({ title: 'Xóa "' + name + '"?', message: S.tab === 'terms' ? 'Từ này cũng được gỡ khỏi các bài học đang dùng nó.' : 'Sinh viên sẽ không thấy mục này nữa.', ok: 'Xóa', danger: true }).then(function (yes) {
      if (!yes) return;
      var list = listOf(S.tab), at = list.indexOf(o), used = []; // used: từ nằm ở bài nào, vị trí mấy, để hoàn tác
      if (S.tab === 'terms') db.lessons.forEach(function (l) { if (l.termIds.indexOf(id) >= 0) used.push([l.id, l.termIds.indexOf(id)]); });
      list.splice(at, 1);
      // Xóa thuật ngữ thì bỏ luôn thuật ngữ đó khỏi các bài học
      if (S.tab === 'terms') db.lessons.forEach(function (l) { l.termIds = l.termIds.filter(function (t) { return t !== id; }); });
      if (S.ed && S.ed.id === id) { S.ed = null; dirty = false; }
      var tab = S.tab;
      TL.commit().then(function (ok) {
      if (!ok) { drawAll(); return; }
      TL.toast('Đã xóa "' + name + '"', '', { label: 'Hoàn tác', run: function () {
        list.splice(at, 0, o);
        used.forEach(function (u) { var l = TL.lesson(u[0]); if (l) l.termIds.splice(u[1], 0, id); });
        TL.commit().then(function () {
          TL.showState('success');
          if (S.tab === tab && find(id)) reveal(id);
          drawAll();
        });
      } });
      if (!db.terms.length) { TL.showState('empty'); return; }
      drawAll();
      });
    });
  }

  function switchTab(tab) {
    S = { tab: tab, q: '', topic: '', level: '', page: 1, ed: null };
    $('filters').reset();
    drawAll();
  }

  // ---------- Gắn sự kiện ----------
  document.querySelector('[role="tablist"]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (b && b.dataset.tab !== S.tab) leave(function () { switchTab(b.dataset.tab); });
  });
  $('btn-add').addEventListener('click', function () { leave(startNew); });
  document.addEventListener('terms-imported', function () { TL.showState('success'); drawTabs(); drawTable(); }); // js/pages/glossary-import.js
  TL.warnUnsaved(function () { return dirty; });
  document.querySelector('[data-empty-add]').addEventListener('click', function () {
    TL.showState('success'); S.tab = 'terms'; drawAll(); startNew();
  });

  // Bộ lọc: gõ hoặc đổi lựa chọn là lọc ngay, không cần bấm nút
  $('filters').addEventListener('submit', function (e) { e.preventDefault(); });
  $('f-q').addEventListener('input', function () { S.q = this.value; S.page = 1; drawTable(); });
  $('f-topic').addEventListener('change', function () { S.topic = this.value; S.page = 1; drawTable(); });
  // Level là nhóm radio: nghe "change" trên cả form rồi lọc theo radio vừa chọn
  $('filters').addEventListener('change', function (e) {
    if (e.target.name === 'f-level') { S.level = e.target.value; S.page = 1; drawTable(); }
  });
  $('f-clear').addEventListener('click', clearFilters);

  // Bảng + phân trang + "Xóa bộ lọc": 1 listener cho cả vùng bảng
  $('tables').addEventListener('click', function (e) {
    var t = e.target, tr = t.closest('tr'), b;
    if (t.closest('[data-edit]')) leave(function () { startEdit(tr.dataset.id); });
    else if (t.closest('[data-del]')) remove(tr.dataset.id);
    else if ((b = t.closest('[data-page]')) && !b.disabled) { S.page = Number(b.dataset.page); drawTable(); }
    else if (t.closest('[data-clear-filter]')) clearFilters();
  });

  // 3 biểu mẫu dùng chung cách xử lý Lưu / Hủy / Xóa
  ['terms', 'lessons', 'dialogs'].forEach(function (t) {
    var f = $('form-' + t);
    f.addEventListener('input', function () { dirty = true; });
    f.addEventListener('submit', function (e) { e.preventDefault(); save(!!e.submitter && e.submitter.id === 't-more'); });
    f.querySelector('[data-cancel]').addEventListener('click', function () { leave(function () { S.ed = null; drawTable(); drawEditor(); }); });
    f.querySelector('[data-delete]').addEventListener('click', function () { remove(S.ed.id); });
  });

  // Bài học: thêm / bỏ thuật ngữ. Đổi chủ đề thì xếp lại danh sách từ để chọn
  ['l-topic', 'l-level'].forEach(function (id) { $(id).addEventListener('change', drawLessonTerms); });
  $('l-add-btn').addEventListener('click', function () {
    readForm();
    dirty = true;
    if ($('l-add').value) S.ed.data.termIds.push($('l-add').value);
    drawLessonTerms();
  });
  $('l-terms').addEventListener('click', function (e) {
    if (!e.target.closest('[data-remove-term]')) return;
    var id = e.target.closest('li').dataset.id;
    dirty = true;
    S.ed.data.termIds = S.ed.data.termIds.filter(function (x) { return x !== id; });
    drawLessonTerms();
  });

  // Hội thoại: thêm / xóa lượt, gõ vào lượt nào thì cập nhật lượt đó
  $('d-add-turn').addEventListener('click', function () {
    var turns = S.ed.data.turns;
    dirty = true;
    turns.push({ r: turns.length % 2 ? 'B' : 'S', en: '', vi: '' });
    drawTurns();
  });
  $('d-turns').addEventListener('click', function (e) {
    if (!e.target.closest('[data-remove-turn]')) return;
    dirty = true;
    S.ed.data.turns.splice(Number(e.target.closest('li').dataset.index), 1);
    drawTurns();
  });
  function onTurnInput(e) {
    var el = e.target, li = el.closest('li');
    if (!el.dataset.k || !li) return;
    S.ed.data.turns[Number(li.dataset.index)][el.dataset.k] = el.value;
  }
  $('d-turns').addEventListener('input', onTurnInput);
  $('d-turns').addEventListener('change', onTurnInput);

  TL.page({
    isEmpty: function () { return TL.db.terms.length === 0; },
    render: function () {
      db = TL.db;
      var tab = TL.query('tab'), edit = TL.query('edit');
      if (['terms', 'lessons', 'dialogs'].indexOf(tab) >= 0) S.tab = tab;
      // Đổ danh sách chủ đề vào bộ lọc và các ô "Chủ đề" của biểu mẫu
      $('f-topic').innerHTML = TL.topicOptions('', true);
      document.querySelectorAll('[data-topic-select]').forEach(function (sel) { sel.innerHTML = TL.topicOptions(''); });
      // Bộ lọc nhớ trên địa chỉ trang; giá trị lạ thì bỏ qua
      S.q = $('f-q').value = TL.query('q');
      S.topic = TL.topic(TL.query('topic')) ? TL.query('topic') : '';
      S.level = /^[1-3]$/.test(TL.query('level')) ? TL.query('level') : '';
      S.page = Math.max(1, parseInt(TL.query('page'), 10) || 1);
      $('f-topic').value = S.topic;
      document.querySelector('[name="f-level"][value="' + S.level + '"]').checked = true;
      TL.setQuery({ edit: '' });
      if (edit && find(edit)) { // từ ô tìm nhanh: mở đúng mục đó để sửa
        reveal(edit);
        setTimeout(function () { drawTabs(); startEdit(edit); }, 0);
      }
      drawAll();
    }
  });
})();
