/* Sinh viên: flashcard lặp lại ngắt quãng.
   Lật thẻ -> chọn 1 trong 4 mức nhớ; mỗi nút hiện luôn thời gian sẽ ôn lại thẻ này (giống RemNote). */
TL.boot(function (main, user) {
  var NEW_LIMIT = 20;                 // mỗi lượt học tối đa 20 thẻ mới
  var S = { topic: '', level: '', mode: 'due', type: 'type' };   // type: 'type' = gõ từ rồi Enter, 'flip' = lật thẻ
  var run = null;                     // trạng thái 1 lượt học: { queue, total, flipped, counts }
  var onKey = null;

  var TYPES = [['type', 'Gõ từ tiếng Anh rồi Enter (như RemNote)'], ['flip', 'Lật thẻ rồi tự chấm']];
  var MODES = [['due', 'Cần ôn (đến hạn + thẻ mới)'], ['weak', 'Chưa vững (chưa nhớ lâu)'], ['all', 'Tất cả thẻ trong bộ']];

  // Thuật ngữ trong bộ đang chọn (chỉ level đã mở khóa)
  function pool() {
    return TL.db.terms.filter(function (t) {
      if (t.level > TL.unlockedLevel(user.id, t.topic)) return false;
      if (S.topic && t.topic !== S.topic) return false;
      if (S.level && t.level !== Number(S.level)) return false;
      return true;
    });
  }
  function counts(list) {
    var cards = TL.fc.store(user.id), c = { new: 0, due: 0, learning: 0, mature: 0 }, now = Date.now();
    list.forEach(function (t) { c[TL.fc.state(cards[t.id], now)]++; });
    return c;
  }
  // Xếp thứ tự học: đến hạn (cũ nhất trước) -> thẻ mới -> đang học -> vững
  function buildQueue() {
    var cards = TL.fc.store(user.id), now = Date.now(), rank = { due: 0, new: 1, learning: 2, mature: 3 };
    var items = pool().map(function (t, i) { var c = cards[t.id]; return { t: t, st: TL.fc.state(c, now), due: c ? c.due : 0, i: i }; });
    if (S.mode === 'due') items = items.filter(function (x) { return x.st === 'due' || x.st === 'new'; });
    if (S.mode === 'weak') items = items.filter(function (x) { return x.st !== 'mature'; });
    items.sort(function (a, b) { return rank[a.st] - rank[b.st] || a.due - b.due || a.i - b.i; });
    var n = 0;
    items = items.filter(function (x) { if (x.st !== 'new') return true; n++; return n <= NEW_LIMIT; });
    return items.map(function (x) { return x.t.id; });
  }
  function nextDue(list) {
    var cards = TL.fc.store(user.id), now = Date.now(), best = null;
    list.forEach(function (t) { var c = cards[t.id]; if (c && c.due > now && (best === null || c.due < best)) best = c.due; });
    return best === null ? null : Math.max(1, Math.round((best - now) / 60000));
  }

  // So khớp đáp án: không phân biệt hoa/thường, '-' coi như dấu cách, bỏ dấu câu thừa
  function norm(x) { return String(x || '').toLowerCase().replace(/[-_]+/g, ' ').replace(/[^a-z0-9\/ ]+/g, '').replace(/\s+/g, ' ').trim(); }
  // Che thuật ngữ (kể cả dạng biến đổi như "amends") trong câu ví dụ; nếu không che được thì không hiện ví dụ ở mặt trước
  function maskEx(t) {
    var re = new RegExp('\\b' + t.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]') + '\\w*', 'gi');
    var m = t.ex.replace(re, '_____');
    return m === t.ex ? '' : m;
  }
  function hintOf(t) {
    return t.en.split(' ').map(function (w) { return w.charAt(0) + new Array(w.length).join('_'); }).join('  ');
  }

  function stopKeys() { if (onKey) { document.removeEventListener('keydown', onKey); onKey = null; } }

  // ---------- Màn chọn bộ thẻ ----------
  function home() {
    stopKeys(); run = null;
    var list = pool(), c = counts(list), q = buildQueue();
    var nd = nextDue(list);
    var tip = q.length ? '' : '<p class="muted mt-s">' + (list.length ? 'Không còn thẻ nào cần ôn trong bộ này.' + (nd ? ' Thẻ kế tiếp đến hạn sau ' + TL.fc.fmt(nd) + '.' : '') : 'Bộ này chưa có thuật ngữ.') + '</p>';
    main.innerHTML = TL.head('Flashcard', 'Lật thẻ, tự chấm mức nhớ. Thẻ khó sẽ quay lại sớm, thẻ dễ ôn thưa dần.') +
      '<div class="card"><div class="filters">' +
      '<div class="field"><label for="tp">Chủ đề</label><select id="tp">' + TL.topicOptions(S.topic, true) + '</select></div>' +
      '<div class="field"><label for="lv">Level</label><select id="lv">' + TL.levelOptions(S.level, true) + '</select></div>' +
      '<div class="field"><label for="md">Học</label><select id="md">' + TL.options(MODES, S.mode) + '</select></div>' +
      '<div class="field"><label for="ty">Cách học</label><select id="ty">' + TL.options(TYPES, S.type) + '</select></div></div>' +
      '<p class="hint">Chỉ gồm thuật ngữ ở level đã mở khóa (' + list.length + ' thẻ).</p>' +
      '<div class="grid g4 mt"><div class="card stat"><div class="label">Thẻ mới</div><div class="value">' + c.new + '</div><div class="sub">chưa học lần nào</div></div>' +
      '<div class="card stat"><div class="label">Đến hạn</div><div class="value" style="color:var(--color-danger)">' + c.due + '</div><div class="sub">cần ôn bây giờ</div></div>' +
      '<div class="card stat"><div class="label">Đang học</div><div class="value" style="color:var(--color-warning)">' + c.learning + '</div><div class="sub">chưa đến hạn ôn</div></div>' +
      '<div class="card stat"><div class="label">Vững</div><div class="value" style="color:var(--color-success)">' + c.mature + '</div><div class="sub">nhớ từ 21 ngày</div></div></div>' +
      '<div class="row mt" style="gap:12px"><button class="btn primary" id="go"' + (q.length ? '' : ' disabled') + '>Bắt đầu học (' + q.length + ' thẻ)</button></div>' + tip + '</div>';
    document.getElementById('tp').onchange = function (e) { S.topic = e.target.value; home(); };
    document.getElementById('lv').onchange = function (e) { S.level = e.target.value; home(); };
    document.getElementById('md').onchange = function (e) { S.mode = e.target.value; home(); };
    document.getElementById('ty').onchange = function (e) { S.type = e.target.value; };
    document.getElementById('go').onclick = start;
  }

  function start() {
    var q = buildQueue();
    if (!q.length) return;
    run = { queue: q, total: q.length, flipped: false, c: [0, 0, 0, 0], typing: S.type === 'type', typed: '', ok: false, hint: false };
    onKey = function (e) {
      if (!run || e.target.closest('select,input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!run.flipped) {
        if (run.typing) return;                 // đang gõ từ: Enter xử lý trong ô nhập
        if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button:not(#fc)')) return; e.preventDefault(); flip(); }
      } else if (/^[1-4]$/.test(e.key)) { e.preventDefault(); rate(Number(e.key) - 1); }
    };
    document.addEventListener('keydown', onKey);
    study();
  }

  // ---------- Màn học ----------
  function remainingDistinct() { var seen = {}; run.queue.forEach(function (id) { seen[id] = 1; }); return Object.keys(seen).length; }

  function study() {
    var id = run.queue[0], t = TL.term(id);
    var card = TL.fc.store(user.id)[id], done = run.total - remainingDistinct();
    var ipa = TL.ipaHtml(t.en), pv = TL.fc.preview(card);
    var btns = TL.fc.GRADES.map(function (g, i) {
      return '<button class="fc-btn ' + g.key + '" data-g="' + i + '" title="' + TL.esc(g.hint) + '"><span class="fc-t">' + g.label + '</span><span class="fc-i">' + TL.fc.fmt(pv[i]) + '</span><kbd aria-hidden="true">' + (i + 1) + '</kbd></button>';
    }).join('');
    var back = '<div class="fc-face fc-back" aria-hidden="' + !run.flipped + '">' +
      (run.typing ? '<div class="fc-verdict ' + (run.ok ? 'ok' : 'bad') + '">' + (run.ok ? '✓ Đúng rồi' : (run.typed ? '✗ Chưa đúng. Bạn gõ: ' + TL.esc(run.typed) : '✗ Bạn chưa gõ gì')) + '</div>' : '') +
      '<div class="' + (run.typing ? 'fc-word' : 'fc-small') + '">' + TL.esc(t.en) + (run.typing ? '' : ' ' + ipa) + '</div>' +
      (run.typing ? '<div class="fc-ipa">' + ipa + '</div>' : '') +
      '<div class="fc-vi">' + TL.esc(t.vi) + '</div><div class="fc-ex"><em>' + TL.esc(t.ex) + '</em></div></div>';
    var front;
    if (run.typing) {
      var nWords = t.en.split(' ').length, nLetters = t.en.replace(/ /g, '').length, mx = maskEx(t);
      front = '<div class="fc-face fc-front" aria-hidden="' + run.flipped + '"><div class="fc-small">Gõ từ tiếng Anh có nghĩa:</div><div class="fc-vi">' + TL.esc(t.vi) + '</div>' +
        '<div class="muted">' + TL.esc(t.pos) + ' · ' + nWords + ' từ, ' + nLetters + ' chữ cái' + (run.hint ? ' · <span class="fc-hintline">' + TL.esc(hintOf(t)) + '</span>' : '') + '</div>' +
        (mx ? '<div class="fc-ex"><em>' + TL.esc(mx) + '</em></div>' : '') +
        (run.flipped ? '' : '<form id="tf" class="fc-type" autocomplete="off"><input id="ans" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Gõ từ tiếng Anh" placeholder="Gõ từ rồi nhấn Enter">' +
        '<button class="btn primary" type="submit">Kiểm tra</button></form>' +
        '<div class="fc-tip">Enter để kiểm tra · bỏ trống rồi Enter nếu không nhớ' + (run.hint ? '' : ' · <button type="button" class="link" id="hintbtn">Gợi ý chữ cái đầu</button>') + '</div>') + '</div>';
    } else {
      front = '<div class="fc-face fc-front" aria-hidden="' + run.flipped + '"><div class="fc-word">' + TL.esc(t.en) + '</div>' + (ipa ? '<div class="fc-ipa">' + ipa + '</div>' : '') + '<div class="muted">' + TL.esc(t.pos) + '</div><div class="fc-tip">Bấm vào thẻ hoặc nhấn Space để lật</div></div>';
    }
    main.innerHTML = TL.head('Flashcard', TL.topic(t.topic).name + ' · Level ' + t.level, '<button class="btn" id="end">Kết thúc</button>') +
      '<div class="fc-wrap"><div class="row between small muted"><span>Đã xong ' + done + ' / ' + run.total + ' thẻ</span><span>Còn ' + run.queue.length + ' lượt</span></div>' + TL.bar(done / run.total * 100) +
      '<div class="fc-scene mt"><div class="fc-card' + (run.flipped ? ' flipped' : '') + (run.typing ? ' typing' : '') + '" id="fc"' + (run.typing ? '' : ' tabindex="0" role="button" aria-label="' + (run.flipped ? 'Thẻ đã lật' : 'Bấm để lật thẻ') + '"') + '>' +
        front + back + '</div></div>' +
      (run.flipped ? '<p class="hint fc-ask">Bạn nhớ từ này đến mức nào?</p><div class="fc-rate">' + btns + '</div>'
                   : (run.typing ? '' : '<div class="fc-rate one"><button class="btn primary" id="flip">Lật thẻ</button></div>')) + '</div>';
    var fc = document.getElementById('fc');
    if (!run.typing) fc.onclick = function () { if (!run.flipped) flip(); };
    var fb = document.getElementById('flip'); if (fb) fb.onclick = flip;
    document.getElementById('end').onclick = finish;
    Array.prototype.forEach.call(document.querySelectorAll('.fc-btn'), function (b) { b.onclick = function () { rate_(Number(b.dataset.g)); }; });
    var tf = document.getElementById('tf');
    if (tf) {
      tf.onsubmit = function (e) {
        e.preventDefault();
        run.typed = document.getElementById('ans').value.trim();
        run.ok = !!run.typed && norm(run.typed) === norm(t.en);
        run.flipped = true; study();
      };
      var hb = document.getElementById('hintbtn'); if (hb) hb.onclick = function () { run.hint = true; study(); };
      document.getElementById('ans').focus({ preventScroll: true });
    } else if (run.flipped) {
      var first = document.querySelector('.fc-btn.' + (run.typing && !run.ok ? 'again' : 'good')); if (first) first.focus({ preventScroll: true });
    } else fc.focus({ preventScroll: true });
  }
  function rate_(g) { rate(g); }

  function flip() { if (!run || run.flipped) return; run.flipped = true; study(); }

  function rate(g) {
    if (!run || !run.flipped) return;
    var id = run.queue.shift();
    var c = TL.fc.answer(user.id, id, g);
    run.c[g]++;
    if (c.ivl < 20) run.queue.push(id);        // quên / nhớ một phần: thẻ quay lại ngay trong lượt học này
    run.flipped = false; run.typed = ''; run.ok = false; run.hint = false;
    if (run.queue.length) study(); else finish();
  }

  // ---------- Tổng kết ----------
  function finish() {
    stopKeys();
    var r = run || { c: [0, 0, 0, 0], total: 0 }, sum = r.c[0] + r.c[1] + r.c[2] + r.c[3];
    var nd = nextDue(pool()), more = buildQueue().length;
    run = null;
    main.innerHTML = TL.head('Flashcard', sum ? 'Kết quả lượt học này' : 'Bạn chưa chấm thẻ nào') +
      '<div class="card">' + (sum ? '<div class="grid g4"><div class="card stat"><div class="label">Quên</div><div class="value">' + r.c[0] + '</div></div>' +
        '<div class="card stat"><div class="label">Nhớ một phần</div><div class="value">' + r.c[1] + '</div></div>' +
        '<div class="card stat"><div class="label">Nhớ nhưng khó</div><div class="value">' + r.c[2] + '</div></div>' +
        '<div class="card stat"><div class="label">Nhớ dễ dàng</div><div class="value">' + r.c[3] + '</div></div></div>' +
        '<p class="mt">Đã chấm ' + sum + ' lượt.' + (nd ? ' Thẻ kế tiếp đến hạn sau ' + TL.fc.fmt(nd) + '.' : '') + '</p>' : '') +
      '<div class="row mt" style="gap:12px">' + (more ? '<button class="btn primary" id="again">Học tiếp (' + more + ' thẻ)</button>' : '') + '<button class="btn" id="back">Về trang Flashcard</button></div></div>';
    var a = document.getElementById('again'); if (a) a.onclick = start;
    document.getElementById('back').onclick = home;
  }

  home();
});
