/* Sinh viên: kiểm tra từ vựng theo level */
TL.boot(function (main, user) {
  var q = new URLSearchParams(location.search);
  var topic = q.get('topic'), level = Number(q.get('level'));
  var p = TL.progress(user.id);

  if (!TL.topic(topic) || !(level >= 1 && level <= 3)) { drawPicker(); return; }
  if (level > TL.unlockedLevel(user.id, topic)) {
    main.innerHTML = TL.stateBox('▣', 'Level này đang khóa', 'Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (level - 1) + ' để mở.', '<a class="btn primary" href="quiz.html?topic=' + topic + '&level=' + (level - 1) + '">Làm bài kiểm tra Level ' + (level - 1) + '</a>');
    return;
  }
  var qs = TL.quizQuestions(topic, level);
  if (!qs.length) { main.innerHTML = TL.stateBox('?', 'Level này chưa có thuật ngữ', 'Giảng viên cần thêm thuật ngữ trước khi làm bài kiểm tra.', '<a class="btn" href="quiz.html">Chọn level khác</a>'); return; }

  var need = Math.ceil(qs.length * TL.passScore() / 100);
  var cur = 0, ans = qs.map(function () { return -1; }), checked = qs.map(function () { return false; });

  function correctCount() { return qs.filter(function (x, i) { return checked[i] && ans[i] === x.answer; }).length; }
  function draw() {
    var x = qs[cur], c = checked[cur];
    var nav = qs.map(function (y, i) {
      var cls = i === cur ? 'on' : '';
      if (checked[i]) cls += ans[i] === y.answer ? ' ok' : ' bad';
      return '<button class="' + cls + '" data-q="' + i + '" aria-label="Câu ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    var opts = x.options.map(function (o, i) {
      var cls = '';
      if (c) cls = i === x.answer ? 'ok' : (i === ans[cur] ? 'bad' : '');
      else if (i === ans[cur]) cls = 'sel';
      return '<button class="opt ' + cls + '" data-o="' + i + '"' + (c ? ' disabled' : '') + '><span class="key">' + 'ABCD'[i] + '</span>' + TL.esc(o) + '</button>';
    }).join('');
    var last = cur === qs.length - 1;
    main.innerHTML = TL.head('Kiểm tra từ vựng', 'Kiểm tra Level ' + level + ' · ' + TL.topic(topic).name + '. Đạt từ ' + TL.passScore() + '% (' + need + '/' + qs.length + ' câu)' + (level < 3 ? ' để mở Level ' + (level + 1) + '.' : ' để hoàn thành chủ đề.')) +
      '<div class="card"><div class="card-head"><strong>Câu ' + (cur + 1) + ' / ' + qs.length + '</strong><span class="muted">Đã đúng ' + correctCount() + ' câu</span></div>' +
      TL.bar((cur + 1) / qs.length * 100) + '<h2 class="mt">' + TL.esc(x.text) + '</h2><div class="opts mt">' + opts + '</div>' +
      (c ? '<div class="notice ' + (ans[cur] === x.answer ? 'ok' : 'bad') + ' mt">' + (ans[cur] === x.answer ? 'Chính xác!' : 'Chưa đúng. Đáp án đúng là: ' + TL.esc(x.options[x.answer])) + '</div>' : '') +
      '<div class="row between mt"><button class="btn" id="prev"' + (cur === 0 ? ' disabled' : '') + '>Câu trước</button>' +
      '<button class="btn" id="chk"' + (c || ans[cur] < 0 ? ' disabled' : '') + '>Kiểm tra</button>' +
      (last ? '<button class="btn primary" id="fin">Nộp bài kiểm tra</button>' : '<button class="btn primary" id="next">Câu tiếp</button>') + '</div>' +
      '<div class="qnav mt">' + nav + '</div></div>';
  }
  main.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-o]')) { ans[cur] = Number(t.closest('[data-o]').dataset.o); draw(); }
    else if (t.closest('[data-q]')) { cur = Number(t.closest('[data-q]').dataset.q); draw(); }
    else if (t.closest('#chk')) { checked[cur] = true; draw(); }
    else if (t.closest('#prev')) { cur--; draw(); }
    else if (t.closest('#next')) { cur++; draw(); }
    else if (t.closest('#fin')) finish();
  });
  function finish() {
    var right = qs.filter(function (x, i) { return ans[i] === x.answer; }).length;
    var pct = Math.round(right / qs.length * 100);
    var key = TL.quizKey(topic, level), was = p.quiz[key];
    p.quiz[key] = Math.max(was === undefined ? 0 : was, pct);
    TL.save();
    var pass = pct >= TL.passScore();
    var nextBtn = pass && level < 3 ? '<a class="btn primary" href="quiz.html?topic=' + topic + '&level=' + (level + 1) + '">Làm kiểm tra Level ' + (level + 1) + '</a>' : '<a class="btn primary" href="lessons.html">Về bài học</a>';
    main.innerHTML = TL.head('Kết quả kiểm tra', 'Level ' + level + ' · ' + TL.topic(topic).name) +
      '<div class="card state"><div class="state-icon" style="background:' + (pass ? 'var(--ok-soft)' : 'var(--warn-soft)') + '">' + (pass ? '✓' : '!') + '</div><h2>Bạn đúng ' + right + ' / ' + qs.length + ' câu (' + pct + '%)</h2>' +
      '<p class="muted">' + (pass ? (level < 3 ? 'Đã mở Level ' + (level + 1) + '.' : 'Bạn đã hoàn thành chủ đề này.') : 'Cần từ ' + TL.passScore() + '% để qua level. Ôn lại bài học rồi thử lại.') + '</p>' +
      '<div class="row" style="justify-content:center">' + nextBtn + '<a class="btn" href="quiz.html?topic=' + topic + '&level=' + level + '">Làm lại</a></div></div>';
  }
  function drawPicker() {
    var cards = TL.db.topics.map(function (t) {
      var btns = [1, 2, 3].map(function (lv) {
        var s = TL.levelStatus(user.id, t.id, lv), best = p.quiz[TL.quizKey(t.id, lv)];
        if (s === 'locked') return '<span class="btn" aria-disabled="true">▣ Level ' + lv + '</span>';
        return '<a class="btn' + (s === 'done' ? '' : ' primary') + '" href="quiz.html?topic=' + t.id + '&level=' + lv + '">Level ' + lv + (best !== undefined ? ' · ' + best + '%' : '') + '</a>';
      }).join('');
      return '<div class="card"><h3>' + TL.esc(t.name) + '</h3><div class="row mt-s">' + btns + '</div></div>';
    }).join('');
    main.innerHTML = TL.head('Kiểm tra từ vựng', 'Chọn level để làm bài. Đạt từ ' + TL.passScore() + '% thì mở level tiếp theo.') + '<div class="grid g2">' + cards + '</div>';
  }
  draw();
});
