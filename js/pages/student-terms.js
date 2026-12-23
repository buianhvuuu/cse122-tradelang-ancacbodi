/* Sinh viên: tra cứu thuật ngữ. Khung trang + hộp thoại chi tiết ở pages/student/terms.html */
(function () {
  var SIZE = 6;
  var state = { q: '', topic: '', level: '', page: 1 };
  var user, current = null; // current: thuật ngữ đang mở trong hộp thoại
  var form = document.getElementById('filters');

  function isOpen(t) { return t.level <= TL.unlockedLevel(user.id, t.topic); }
  function openTerms() { return TL.db.terms.filter(isOpen); }

  function filtered() {
    var q = state.q.trim();
    return TL.sortFront(TL.db.terms, TL.db.front.student).filter(function (t) {
      if (!isOpen(t)) return false;
      if (state.topic && t.topic !== state.topic) return false;
      if (state.level && t.level !== Number(state.level)) return false;
      return !q || TL.matches(t.en, q) || TL.matches(t.vi, q);
    });
  }

  function draw() {
    var list = filtered(), total = list.length, known = TL.knownTermIds(user.id);
    var rows = list.slice((state.page - 1) * SIZE, state.page * SIZE).map(function (t) {
      var li = TL.fromTemplate('tpl-term', { en: t.en, ipa: TL.ipa(t.en), pos: t.pos, vi: t.vi, ex: t.ex, topic: TL.topic(t.topic).short + ' · L' + t.level });
      li.querySelector('[data-known]').hidden = known.indexOf(t.id) < 0;
      li.querySelector('[data-term]').dataset.term = t.id;
      return li;
    });
    TL.fillList(document.getElementById('term-list'), rows);
    // TL.pager trả về HTML do mình tạo (chỉ có số), không chứa dữ liệu người dùng
    document.getElementById('pager').innerHTML = total ? TL.pager(total, state.page, SIZE, 'thuật ngữ') : '';
    document.getElementById('no-result').hidden = total > 0;

    var lockedN = TL.db.terms.length - openTerms().length, hint = document.getElementById('locked-hint');
    hint.hidden = !total || !lockedN;
    hint.textContent = 'Còn ' + lockedN + ' thuật ngữ ở level đang khóa. Đạt bài kiểm tra để mở thêm.';
  }

  // ---------- Hộp thoại chi tiết ----------
  function drawDialog() {
    var t = current, ipa = TL.ipa(t.en);
    document.getElementById('dt-en').textContent = t.en;
    document.getElementById('dt-pos').textContent = t.pos;
    var ipaEl = document.getElementById('dt-ipa');
    ipaEl.textContent = ipa || 'Chưa có phiên âm';
    ipaEl.classList.toggle('none', !ipa);
    document.getElementById('dt-vi').textContent = t.vi;
    document.getElementById('dt-ex').textContent = t.ex;
    document.getElementById('dt-topic').textContent = TL.topic(t.topic).name + ' · Level ' + t.level;
    var known = TL.knownTermIds(user.id).indexOf(t.id) >= 0;
    document.getElementById('dt-known').textContent = known ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc';
  }

  TL.page({
    isEmpty: function (u) { user = u; return openTerms().length === 0; },
    render: function (u) {
      user = u;
      form.elements.topic.innerHTML = TL.topicOptions('', true);
      form.elements.level.innerHTML = TL.levelOptions('', true);
      state.q = form.elements.q.value = new URLSearchParams(location.search).get('q') || ''; // từ màn kết quả kiểm tra
      draw();
    }
  });

  // ---------- Sự kiện (gắn 1 lần) ----------
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', function () {
    state.q = form.elements.q.value;
    state.topic = form.elements.topic.value;
    state.level = form.elements.level.value;
    state.page = 1;
    draw();
  });
  document.getElementById('clear').addEventListener('click', function () {
    form.reset();
    state = { q: '', topic: '', level: '', page: 1 };
    draw();
  });
  document.getElementById('pager').addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]');
    if (b && !b.disabled) { state.page = Number(b.dataset.page); draw(); }
  });
  document.getElementById('term-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-term]');
    if (!b) return;
    current = TL.term(b.dataset.term);
    drawDialog();
    TL.openDialog('dlg-term');
  });
  document.getElementById('dt-known').addEventListener('click', function () {
    TL.setKnown(user.id, current.id, TL.knownTermIds(user.id).indexOf(current.id) < 0);
    drawDialog();
  });
  document.getElementById('dlg-term').addEventListener('close', draw); // đóng hộp thoại: vẽ lại nhãn "Đã thuộc"
})();
