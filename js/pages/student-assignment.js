/* Sinh viên: làm và nộp một bài tập */
TL.boot(function (main, user) {
  var a = TL.assignment(new URLSearchParams(location.search).get('id'));
  if (!a || !a.published) { main.innerHTML = TL.stateBox('?', 'Không tìm thấy bài tập', 'Bài tập không tồn tại hoặc giảng viên chưa giao.', '<a class="btn primary" href="assignments.html">Về danh sách bài tập</a>'); return; }
  if (a.level > TL.unlockedLevel(user.id, a.topic)) { main.innerHTML = TL.stateBox('▣', 'Level này đang khóa', 'Đạt bài kiểm tra Level ' + (a.level - 1) + ' để làm bài tập này.', '<a class="btn primary" href="assignments.html">Về danh sách bài tập</a>'); return; }

  var p = TL.progress(user.id), sub = TL.submissionOf(user.id, a.id);
  var answers = sub ? sub.answers || {} : (p.work[a.id] || {});
  var total = TL.totalPoints(a);

  function qHtml(q, i) {
    var v = answers[q.id], dis = sub ? ' disabled' : '', body = '';
    if (q.kind === 'mcq') {
      body = '<div class="opts">' + q.options.map(function (o, k) {
        var cls = String(v) === String(k) ? 'sel' : '';
        if (sub && sub.score !== null && Number(q.answer) === k) cls += ' ok';
        return '<button class="opt ' + cls + '" data-q="' + q.id + '" data-v="' + k + '"' + dis + '><span class="key">' + (String(v) === String(k) ? '●' : '○') + '</span>' + TL.esc(o) + '</button>';
      }).join('') + '</div>';
    } else if (q.kind === 'fill') {
      body = '<div class="field"><label for="f-' + q.id + '">Đáp án của bạn</label><input id="f-' + q.id + '" type="text" data-f="' + q.id + '" value="' + TL.esc(v || '') + '"' + dis + '></div>';
    } else {
      body = (q.items ? '<div class="order-items">' + q.items.map(function (it, k) { return '<span>(' + (k + 1) + ') ' + TL.esc(it) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="field"><label for="f-' + q.id + '">Bài làm của bạn</label>' + (q.items ? '<input type="text"' : '<textarea') + ' id="f-' + q.id + '" data-f="' + q.id + '" placeholder="' + TL.esc(q.hint || '') + '"' + dis +
        (q.items ? ' value="' + TL.esc(v || '') + '">' : '>' + TL.esc(v || '') + '</textarea>') + '</div>';
    }
    return '<div class="question"><div class="qh"><span>Câu ' + (i + 1) + '</span><span class="muted">' + q.points + ' điểm</span></div><p>' + TL.esc(q.text) + '</p><div class="mt-s">' + body + '</div></div>';
  }
  function answered() { return a.questions.filter(function (q) { return answers[q.id] !== undefined && String(answers[q.id]).trim() !== ''; }).length; }

  function draw() {
    var status = '';
    if (sub) {
      status = sub.score === null || sub.score === undefined
        ? '<div class="notice info">Bạn đã nộp lúc ' + TL.fmtDM(sub.at) + '. Đang chờ giảng viên chấm. Phần tự động chấm được ' + sub.auto + ' điểm.</div>'
        : '<div class="notice ok"><strong>Điểm: ' + sub.score + ' / ' + total + '</strong>' + (sub.feedback ? '<br>Phản hồi của giảng viên: ' + TL.esc(sub.feedback) : '') + '</div>';
    }
    main.innerHTML = TL.head('Bài tập: ' + a.title.replace(' – ', ' · Level ' + a.level + ' – '), 'Làm hết các câu rồi bấm Nộp bài.', '<span class="badge warn">Hạn nộp ' + TL.fmtDate(a.due) + '</span><a class="btn" href="assignments.html">‹ Danh sách</a>') +
      status + '<div class="split"><div class="card">' + a.questions.map(qHtml).join('') +
      '<p class="muted mt">Đã làm ' + answered() + ' / ' + a.questions.length + ' câu. Bài tập này chỉ được nộp một lần.</p>' +
      (sub ? '' : '<div class="row mt"><button class="btn primary" id="submit">Nộp bài tập</button><button class="btn" id="draft">Lưu bản nháp</button></div>') + '</div>' +
      '<div class="notice warn"><strong>Lưu ý</strong><br>Hãy kiểm tra lại câu trả lời trước khi nộp. Bạn có thể lưu bản nháp để hoàn thành sau.<br><br>Tổng ' + total + ' điểm. Câu trắc nghiệm và điền từ chấm tự động, câu tự luận do giảng viên chấm.</div></div>';
  }
  main.addEventListener('input', function (e) { if (e.target.dataset.f) answers[e.target.dataset.f] = e.target.value; });
  main.addEventListener('click', function (e) {
    var o = e.target.closest('[data-v]');
    if (o && !sub) { answers[o.dataset.q] = Number(o.dataset.v); draw(); return; }
    if (e.target.closest('#draft')) { p.work[a.id] = answers; TL.save(); TL.toast('Đã lưu bản nháp', 'ok'); return; }
    if (e.target.closest('#submit')) {
      var n = answered(), left = a.questions.length - n;
      TL.confirm({ title: 'Nộp bài tập?', message: (left ? 'Bạn còn ' + left + ' câu chưa làm. ' : '') + 'Sau khi nộp bạn không sửa được nữa.', ok: 'Nộp bài' }).then(function (yes) {
        if (!yes) return;
        sub = TL.submitWork(user.id, a, answers); draw(); TL.toast('Đã nộp bài', 'ok'); window.scrollTo(0, 0);
      });
    }
  });
  draw();
});
