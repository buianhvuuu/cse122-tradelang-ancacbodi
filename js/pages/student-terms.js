/* Sinh viên: tra cứu thuật ngữ. Khung trang + hộp thoại chi tiết ở pages/student/terms.html */
(function () {
  var SIZE = 6;
  var state = { q: '', topic: '', level: '', known: '', page: 1 };
  var user, current = null; // current: thuật ngữ đang mở trong hộp thoại
  var form = document.getElementById('filters');

  function isOpen(t) { return t.level <= TL.unlockedLevel(user.id, t.topic); }
  function openTerms() { return TL.db.terms.filter(isOpen); }

  function filtered() {
    var q = state.q.trim(), known = TL.knownTermIds(user.id);
    return TL.sortFront(TL.db.terms, TL.db.front.student).filter(function (t) {
      if (!isOpen(t)) return false;
      if (state.topic && t.topic !== state.topic) return false;
      if (state.level && t.level !== Number(state.level)) return false;
      if (state.known === 'due') { if (TL.memoryOf(user.id, t.id)[0] !== 'Cần ôn') return false; }
      else if (state.known && (known.indexOf(t.id) >= 0) !== (state.known === '1')) return false;
      return !q || TL.matches(t.en, q) || TL.matches(t.vi, q);
    });
  }

  function draw() {
    var list = filtered(), total = list.length, known = TL.knownTermIds(user.id);
    state.page = Math.min(state.page, Math.max(1, Math.ceil(total / SIZE))); // đang ở trang cuối mà danh sách ngắn lại
    var rows = list.slice((state.page - 1) * SIZE, state.page * SIZE).map(function (t) {
      var li = TL.fromTemplate('tpl-term', { en: t.en, ipa: TL.ipa(t.en), pos: t.pos, vi: t.vi, ex: t.ex, topic: TL.topic(t.topic).short + ' · L' + t.level });
      var mem = TL.memoryOf(user.id, t.id, known.indexOf(t.id) >= 0);
      TL.setBadge(li.querySelector('.badge'), mem[0], mem[1]);
      li.querySelector('[data-term]').dataset.term = t.id;
      li.querySelector('[data-say]').dataset.say = t.en;
      return li;
    });
    TL.fillList(document.getElementById('term-list'), rows);
    // TL.pager trả về HTML do mình tạo (chỉ có số), không chứa dữ liệu người dùng
    document.getElementById('pager').innerHTML = total ? TL.pager(total, state.page, SIZE, 'thuật ngữ') : '';
    document.getElementById('no-result').hidden = total > 0;

    var active = !!(state.q.trim() || state.topic || state.level || state.known), all = openTerms().length;
    document.getElementById('count').textContent = active ? total + ' / ' + all + ' thuật ngữ khớp bộ lọc' : all + ' thuật ngữ';
    document.querySelector('.result-bar [data-clear]').hidden = !active || !total; // không có kết quả thì đã có nút ở khối bên dưới
    TL.setQuery({ q: state.q.trim(), topic: state.topic, level: state.level, known: state.known, page: state.page > 1 ? state.page : '' });

    var lockedN = TL.db.terms.length - openTerms().length, hint = document.getElementById('locked-hint');
    hint.hidden = !total || !lockedN;
    hint.textContent = 'Còn ' + lockedN + ' thuật ngữ ở level đang khóa. Đạt bài kiểm tra để mở thêm.';
  }

  // ---------- Hộp thoại chi tiết ----------
  function openTerm(id) {
    current = TL.term(id);
    drawDialog();
    TL.openDialog('dlg-term');
  }
  function drawDialog() {
    var t = current, ipa = TL.ipa(t.en);
    document.getElementById('dt-say').dataset.say = t.en;
    document.getElementById('dt-en').textContent = t.en;
    document.getElementById('dt-pos').textContent = t.pos;
    var ipaEl = document.getElementById('dt-ipa');
    ipaEl.textContent = ipa || 'Chưa có phiên âm';
    ipaEl.classList.toggle('none', !ipa);
    document.getElementById('dt-vi').textContent = t.vi;
    document.getElementById('dt-ex').textContent = t.ex;
    document.getElementById('dt-topic').textContent = TL.topic(t.topic).name + ' · Level ' + t.level;
    var known = TL.knownTermIds(user.id).indexOf(t.id) >= 0;
    var mem = TL.memoryOf(user.id, t.id, known), card = TL.fc.store(user.id)[t.id];
    TL.setBadge(document.getElementById('dt-mem'), mem[0], mem[1]);
    document.getElementById('dt-next').textContent = !card ? 'Chưa học bằng flashcard'
      : TL.fc.state(card) === 'due' ? 'Flashcard đang đến hạn ôn'
      : 'Flashcard ôn lại sau ' + TL.fc.fmt(Math.max(1, (TL.fc.dueAt(card) - Date.now()) / 60000));
    document.getElementById('dt-known').textContent = known ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc';
  }

  TL.page({
    isEmpty: function (u) { user = u; return openTerms().length === 0; },
    render: function (u) {
      user = u;
      form.elements.topic.innerHTML = TL.topicOptions('', true);
      // Đọc bộ lọc từ địa chỉ trang; giá trị lạ thì ô nhập tự về "Tất cả"
      ['q', 'topic', 'level', 'known'].forEach(function (k) { form.elements[k].value = TL.query(k); });
      if (!form.elements.topic.value) form.elements.topic.value = '';
      ['level', 'known'].forEach(function (k) { if (!form.querySelector('[name=' + k + ']:checked')) form.elements[k].value = ''; });
      read();
      state.page = Math.max(1, parseInt(TL.query('page'), 10) || 1);
      var id = TL.query('open'), t = id && TL.term(id); // từ ô tìm nhanh: mở luôn chi tiết
      TL.setQuery({ open: '' });
      draw();
      if (t && isOpen(t)) setTimeout(function () { openTerm(t.id); }, 0); // chờ khối nội dung hiện ra

    }
  });

  // ---------- Sự kiện (gắn 1 lần) ----------
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  function read() {
    ['q', 'topic', 'level', 'known'].forEach(function (k) { state[k] = form.elements[k].value; });
    state.page = 1;
  }
  form.addEventListener('input', function () { read(); draw(); });
  document.querySelectorAll('[data-clear]').forEach(function (b) {
    b.addEventListener('click', function () { form.reset(); read(); draw(); form.elements.q.focus(); });
  });
  document.getElementById('pager').addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]');
    if (b && !b.disabled) { state.page = Number(b.dataset.page); draw(); }
  });
  document.getElementById('term-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-term]');
    if (b) openTerm(b.dataset.term);
  });
  document.getElementById('dt-known').addEventListener('click', function () {
    TL.setKnown(user.id, current.id, TL.knownTermIds(user.id).indexOf(current.id) < 0);
    drawDialog();
  });
  document.getElementById('dlg-term').addEventListener('close', draw); // đóng hộp thoại: vẽ lại nhãn "Đã thuộc"
})();
