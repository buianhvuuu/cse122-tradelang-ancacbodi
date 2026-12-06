/* Sinh viên: tra cứu thuật ngữ */
TL.boot(function (main, user) {
  var state = { q: '', topic: '', level: '', page: 1 };
  var SIZE = 6;
  main.innerHTML = TL.head('Thuật ngữ thương mại', 'Tra cứu từ vựng tiếng Anh theo chủ đề và level.') +
    '<div class="card"><div class="filters"><div class="field"><label for="q">Tìm thuật ngữ</label><input id="q" type="search" placeholder="Ví dụ: invoice"></div>' +
    '<div class="field"><label for="tp">Chủ đề</label><select id="tp">' + TL.topicOptions('', true) + '</select></div>' +
    '<div class="field"><label for="lv">Level</label><select id="lv">' + TL.levelOptions('', true) + '</select></div></div>' +
    '<div id="list"></div></div>';

  function visible() {
    var q = state.q.trim().toLowerCase(), known = TL.knownTermIds(user.id);
    var list = TL.sortFront(TL.db.terms, TL.db.front.student).filter(function (t) {
      if (t.level > TL.unlockedLevel(user.id, t.topic)) return false;
      if (state.topic && t.topic !== state.topic) return false;
      if (state.level && t.level !== Number(state.level)) return false;
      return !q || t.en.toLowerCase().indexOf(q) >= 0 || t.vi.toLowerCase().indexOf(q) >= 0;
    });
    return { list: list, known: known };
  }
  function draw() {
    var v = visible(), total = v.list.length;
    var hiddenN = TL.db.terms.length - TL.db.terms.filter(function (t) { return t.level <= TL.unlockedLevel(user.id, t.topic); }).length;
    var rows = v.list.slice((state.page - 1) * SIZE, state.page * SIZE).map(function (t) {
      return '<div class="card" style="padding:14px 16px"><div class="row between"><div><strong style="font-size:17px">' + TL.esc(t.en) + '</strong> ' + TL.ipaHtml(t.en) + ' <span class="muted">' + TL.esc(t.pos) + ' ' + TL.esc(t.vi) + '</span> ' +
        (v.known.indexOf(t.id) >= 0 ? TL.badge('Đã thuộc', 'ok') : '') + '</div>' +
        '<div class="row">' + TL.badge(TL.topic(t.topic).short + ' · L' + t.level, 'info') + '<button class="btn sm" data-term="' + t.id + '">Xem chi tiết</button></div></div>' +
        '<p class="muted mt-s"><em>' + TL.esc(t.ex) + '</em></p></div>';
    }).join('');
    document.getElementById('list').innerHTML = total
      ? '<div class="stack tight">' + rows + '</div>' + TL.pager(total, state.page, SIZE, 'thuật ngữ') + (hiddenN ? '<p class="hint mt-s">Còn ' + hiddenN + ' thuật ngữ ở level đang khóa. Đạt bài kiểm tra để mở thêm.</p>' : '')
      : TL.stateBox('⌕', 'Không tìm thấy thuật ngữ nào', 'Thử đổi từ khóa hoặc bộ lọc.', '<button class="btn" id="clr">Xóa bộ lọc</button>');
  }
  var list = document.getElementById('list');
  document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; state.page = 1; draw(); });
  document.getElementById('tp').addEventListener('change', function (e) { state.topic = e.target.value; state.page = 1; draw(); });
  document.getElementById('lv').addEventListener('change', function (e) { state.level = e.target.value; state.page = 1; draw(); });
  TL.on(list, 'click', '[data-page]', function (b) { if (!b.disabled) { state.page = Number(b.dataset.page); draw(); } });
  TL.on(list, 'click', '#clr', function () { state = { q: '', topic: '', level: '', page: 1 }; document.getElementById('q').value = ''; document.getElementById('tp').value = ''; document.getElementById('lv').value = ''; draw(); });
  TL.on(list, 'click', '[data-term]', function (b) {
    var t = TL.term(b.dataset.term), p = TL.progress(user.id);
    function body() {
      var known = TL.knownTermIds(user.id).indexOf(t.id) >= 0;
      return '<h2>' + TL.esc(t.en) + ' <span class="muted" style="font-weight:400">' + TL.esc(t.pos) + '</span></h2><p style="margin:0">' + (TL.ipaHtml(t.en) || '<span class="ipa none">Chưa có phiên âm</span>') + '</p><p><strong>' + TL.esc(t.vi) + '</strong></p>' +
        '<p class="muted"><em>' + TL.esc(t.ex) + '</em></p><p>' + TL.badge(TL.topic(t.topic).name + ' · Level ' + t.level, 'info') + '</p>' +
        '<div class="modal-actions"><button class="btn" data-close="x">Đóng</button><button class="btn primary" id="knw">' + (known ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc') + '</button></div>';
    }
    var m = TL.modal(body(), { cls: 'small', onClose: draw });
    m.el.addEventListener('click', function (e) {
      if (!e.target.closest('#knw')) return;
      var i = p.known.indexOf(t.id);
      if (i >= 0) p.known.splice(i, 1); else p.known.push(t.id);
      // thuật ngữ thuộc bài đã học vẫn tính là đã thuộc
      TL.save(); m.el.innerHTML = body();
    });
  });
  draw();
});
