/* Sinh viên: Tổng quan */
TL.boot(function (main, user) {
  var st = TL.studentStats(user.id);
  var first = user.name.split(' ').slice(-2).join(' ');

  var rows = TL.db.topics.map(function (t) {
    var pct = TL.topicPercent(user.id, t.id);
    var lv = TL.unlockedLevel(user.id, t.id);
    var info;
    if (TL.topicDone(user.id, t.id)) info = 'Đã xong 3/3 level';
    else if (pct === 0 && !TL.learnedIn(user.id, t.id).length && lv === 1) info = 'Chưa bắt đầu';
    else info = 'Đang học Level ' + lv + ' – ' + TL.levelName(lv);
    return '<div class="prow"><span class="name">' + TL.esc(t.name) + ' <span class="muted">· ' + info + '</span></span><span class="pct">' + pct + '%</span>' +
      TL.bar(pct, pct === 100 ? 'ok' : '') + '</div>';
  }).join('');

  var next = TL.nextLesson(user.id);
  var cont = next
    ? '<a class="btn primary" href="lesson.html?id=' + next.id + '">Tiếp tục: ' + TL.esc(TL.topic(next.topic).short) + ' · Level ' + next.level + '</a>'
    : '<a class="btn primary" href="quiz.html">Làm bài kiểm tra</a>';

  var todo = TL.db.assignments.filter(function (a) { return a.published; })
    .sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 4).map(function (a) {
      var ws = TL.workStatus(user.id, a);
      var badge = ws === 'todo' || ws === 'draft' ? TL.badge(ws === 'draft' ? 'Bản nháp' : 'Chưa nộp', 'warn') : TL.badge(ws === 'graded' ? 'Đã chấm' : 'Đã nộp', 'ok');
      return '<a class="prow auto" style="text-decoration:none;color:inherit" href="assignment.html?id=' + a.id + '"><span><strong>Bài tập: ' + TL.esc(a.title) + '</strong><br><span class="small muted">Hạn nộp ' + TL.fmtDate(a.due) + '</span></span>' +
        '<span class="pct">' + badge + '</span></a>';
    }).join('');

  main.innerHTML =
    TL.head('Xin chào, ' + first, 'Tiếp tục từ chỗ bạn đã dừng lại.') +
    '<div class="grid g4">' +
    '<div class="card stat"><div class="label">Chủ đề đã hoàn thành</div><div class="value">' + st.topicsDone + ' / ' + TL.db.topics.length + '</div></div>' +
    '<div class="card stat"><div class="label">Điểm trung bình</div><div class="value">' + (st.avg === null ? '—' : st.avg + '%') + '</div></div>' +
    '<div class="card stat"><div class="label">Bài tập đã nộp</div><div class="value">' + st.submitted + '</div></div>' +
    '<div class="card stat"><div class="label">Từ vựng đã thuộc</div><div class="value">' + st.known + '</div></div></div>' +
    '<div class="split mt"><div class="card"><div class="card-head"><h2>Tiếp tục học</h2>' + cont + '</div>' + rows +
    '<p class="hint mt-s">Mỗi chủ đề có 3 level: Cơ bản → Trung cấp → Nâng cao. Đạt từ ' + TL.passScore() + '% bài kiểm tra của level để mở level tiếp theo.</p></div>' +
    '<div class="card"><div class="card-head"><h2>Bài tập sắp tới</h2><a class="link" href="assignments.html">Xem tất cả</a></div>' + (todo || '<p class="muted">Chưa có bài tập nào.</p>') + '</div></div>';
});
