/* Sinh viên: đọc một bài học (văn bản mẫu có chú thích thuật ngữ) */
TL.boot(function (main, user) {
  var id = new URLSearchParams(location.search).get('id');
  var l = TL.lesson(id);
  if (!l || !l.published) {
    main.innerHTML = TL.stateBox('?', 'Không tìm thấy bài học', 'Bài học này không tồn tại hoặc chưa được xuất bản.', '<a class="btn primary" href="lessons.html">Về danh sách bài học</a>');
    return;
  }
  if (l.level > TL.unlockedLevel(user.id, l.topic)) {
    main.innerHTML = TL.stateBox('▣', 'Level này đang khóa', 'Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (l.level - 1) + ' để mở bài học này.',
      '<a class="btn primary" href="quiz.html?topic=' + l.topic + '&level=' + (l.level - 1) + '">Làm bài kiểm tra Level ' + (l.level - 1) + '</a>');
    return;
  }
  var p = TL.progress(user.id);
  function render() {
    var done = p.learned.indexOf(l.id) >= 0;
    var terms = l.termIds.map(TL.term).filter(Boolean).map(function (t) {
      return '<div class="prow" style="grid-template-columns:minmax(0,1fr)"><span><strong>' + TL.esc(t.en) + '</strong> ' + TL.ipaHtml(t.en) + ' <span class="muted">' + TL.esc(t.pos) + '</span> · ' + TL.esc(t.vi) + '<br><span class="small muted"><em>' + TL.esc(t.ex) + '</em></span></span></div>';
    }).join('');
    main.innerHTML = TL.head(l.title, TL.topic(l.topic).name + ' · Level ' + l.level + ' – ' + TL.levelName(l.level),
      '<a class="btn" href="lessons.html">‹ Danh sách bài</a>' + '<button class="btn ' + (done ? '' : 'primary') + '" id="mark">' + (done ? '✓ Đã học (bấm để bỏ)' : 'Đánh dấu đã học') + '</button>') +
      '<div class="split"><div class="card"><h2>Văn bản mẫu</h2><p class="hint mt-s">Bấm vào chữ có nền vàng để xem nghĩa và phiên âm IPA.</p><div class="sample mt-s">' + TL.annotate(l.text, l.notes) + '</div></div>' +
      '<div class="card"><h2>Thuật ngữ trong bài (' + l.termIds.length + ')</h2>' + (terms || '<p class="muted mt-s">Bài này chưa gắn thuật ngữ.</p>') + '</div></div>' +
      '<div class="card mt row between"><span class="muted">Học xong thì làm bài kiểm tra Level ' + l.level + ' để mở level tiếp theo.</span><a class="btn primary" href="quiz.html?topic=' + l.topic + '&level=' + l.level + '">Làm bài kiểm tra</a></div>';
    document.getElementById('mark').onclick = function () {
      var i = p.learned.indexOf(l.id);
      if (i >= 0) p.learned.splice(i, 1); else p.learned.push(l.id);
      TL.save(); render(); TL.toast(i >= 0 ? 'Đã bỏ đánh dấu' : 'Đã đánh dấu đã học', 'ok');
    };
  }
  render();
});
