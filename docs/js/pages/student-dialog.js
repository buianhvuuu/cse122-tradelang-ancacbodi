/* Sinh viên: luyện hội thoại (đóng vai người mua, chọn câu trả lời đúng) */
TL.boot(function (main, user) {
  var p = TL.progress(user.id);
  var usable = TL.db.dialogs.filter(function (d) { return d.level <= TL.unlockedLevel(user.id, d.topic); });
  var qid = new URLSearchParams(location.search).get('id');
  var d = TL.dialog(qid) && usable.indexOf(TL.dialog(qid)) >= 0 ? TL.dialog(qid) : usable[0];
  if (!d) { main.innerHTML = TL.stateBox('□', 'Chưa có hội thoại nào để luyện', 'Giảng viên chưa thêm hội thoại cho level bạn đang mở.'); return; }

  var step, shown, hint, msg;
  function start() { step = 0; shown = []; hint = false; msg = ''; advance(); draw(); }
  // Tự phát các lượt của người bán cho tới khi tới lượt người mua (hoặc hết hội thoại)
  function advance() {
    while (step < d.turns.length && d.turns[step].r === 'S') { shown.push(step); step++; }
  }
  function draw() {
    var done = step >= d.turns.length;
    var chat = shown.map(function (i) {
      var t = d.turns[i], me = t.r === 'B';
      return '<div class="bubble-row' + (me ? ' me' : '') + '"><span class="who-l">' + (me ? 'Người mua (bạn)' : 'Người bán') + '</span><div class="bubble">' + TL.esc(t.en) + '<span class="vi">' + TL.esc(t.vi) + '</span></div></div>';
    }).join('');
    var answer = '';
    if (done) {
      answer = '<div class="notice ok mt">Bạn đã hoàn thành hội thoại này.</div><div class="row mt"><button class="btn primary" id="again">Luyện lại</button></div>';
    } else {
      var opts = TL.dialogChoices(d, step);
      answer = '<div class="mt"><h3>Chọn câu trả lời của bạn</h3><div class="opts mt-s" id="opts">' +
        opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '"><span class="key">' + 'ABC'[i] + '</span>' + TL.esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="err" role="alert" id="msg">' + TL.esc(msg) + '</div>' +
        (hint ? '<div class="notice info">Gợi ý: nghĩa của câu đúng là "' + TL.esc(d.turns[step].vi) + '"</div>' : '') +
        '<div class="row"><button class="btn primary" id="send" disabled>Gửi câu trả lời</button><button class="btn" id="hint">Xem gợi ý</button></div></div>';
    }
    var wl = TL.dialogTerms(d);
    TL.db.terms.forEach(function (t) { if (wl.length < 4 && t.topic === d.topic && wl.indexOf(t) < 0) wl.push(t); });
    var words = wl.slice(0, 6).map(function (t) { return '<li>' + TL.esc(t.en) + ' ' + TL.ipaHtml(t.en) + '</li>'; }).join('') || '<li class="muted">—</li>';
    main.innerHTML = TL.head('Mô phỏng hội thoại', 'Chủ đề: ' + TL.topic(d.topic).name + ' · Level ' + d.level + ' – ' + TL.levelName(d.level) + '. Chọn câu trả lời đúng để tiếp tục cuộc trò chuyện.',
      '<select id="pick" aria-label="Chọn hội thoại">' + TL.options(usable.map(function (x) { return [x.id, x.name + ' · L' + x.level]; }), d.id) + '</select>') +
      '<div class="split"><div class="card"><div class="chat">' + chat + '</div>' + answer + '</div>' +
      '<div class="stack"><div class="card"><h3>Tình huống</h3><p class="muted mt-s">' + TL.esc(d.situation) + '</p></div>' +
      '<div class="card"><h3>Tiến độ</h3><p class="mt-s"><strong>' + Math.min(step, d.turns.length) + ' / ' + d.turns.length + ' lượt</strong></p>' + TL.bar(step / d.turns.length * 100) + '</div>' +
      '<div class="card"><h3>Từ cần nhớ</h3><ul class="mt-s" style="margin:0;padding-left:20px">' + words + '</ul></div></div></div>';
    document.getElementById('pick').onchange = function (e) { location.search = '?id=' + e.target.value; };
    var again = document.getElementById('again'); if (again) again.onclick = start;
  }
  var chosen = -1;
  document.addEventListener('click', function (e) {
    var o = e.target.closest('#opts .opt');
    if (o) {
      chosen = Number(o.dataset.i);
      document.querySelectorAll('#opts .opt').forEach(function (b) { b.classList.toggle('sel', b === o); });
      document.getElementById('send').disabled = false;
    }
    if (e.target.closest('#hint')) { hint = true; draw(); }
    if (e.target.closest('#send')) {
      var opts = TL.dialogChoices(d, step);
      if (opts[chosen] === d.turns[step].en) {
        shown.push(step); step++; msg = ''; hint = false; chosen = -1; advance();
        if (step >= d.turns.length && p.dialogs.indexOf(d.id) < 0) { p.dialogs.push(d.id); TL.save(); }
        draw();
      } else {
        msg = 'Chưa đúng. Đọc lại câu của người bán và thử chọn lại.'; chosen = -1; draw();
      }
    }
  });
  start();
});
