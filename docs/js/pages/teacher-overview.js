/* Giảng viên: Tổng quan lớp học */
TL.boot(function (main, user) {
  var db = TL.db, students = db.users.filter(function (u) { return u.role === 'student'; }).length;
  var avg = TL.classAverage();
  var recent = db.submissions.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 4).map(function (s) {
    var a = TL.assignment(s.assignmentId), pend = s.score === null || s.score === undefined;
    return '<tr><td>' + TL.esc(s.studentName) + '</td><td>' + TL.esc(a ? TL.topic(a.topic).name : '') + '</td><td>' + TL.fmtDM(s.at) + '</td><td>' + TL.badge(pend ? 'Chờ chấm' : 'Đã chấm', pend ? 'warn' : 'ok') + '</td></tr>';
  }).join('');
  var prog = db.analytics.classProgress.map(function (c) {
    var pct = Math.round(c.done / students * 100);
    return '<div class="prow"><span class="name">' + TL.esc(TL.topic(c.topic).name) + '</span><span class="pct">' + c.done + ' / ' + students + ' · ' + pct + '%</span>' + TL.bar(pct, pct < 30 ? 'warn' : '') + '</div>';
  }).join('');
  main.innerHTML = TL.head('Tổng quan lớp học', 'Tình hình học tập của lớp Tiếng Anh thương mại. Dữ liệu mẫu.') +
    '<div class="grid g3">' +
    '<div class="card stat"><div class="label">Sinh viên trong lớp</div><div class="value">' + students + '</div><div class="sub">Lớp Tiếng Anh thương mại</div></div>' +
    '<div class="card stat"><div class="label">Bài nộp chờ chấm</div><div class="value">' + TL.pendingCount() + '</div><div class="sub">Cần giảng viên chấm</div></div>' +
    '<div class="card stat"><div class="label">Điểm trung bình lớp</div><div class="value">' + (avg === null ? '—' : avg + '%') + '</div><div class="sub">Trên các bài đã chấm</div></div></div>' +
    '<div class="split mt"><div class="stack"><div class="card"><div class="card-head"><div><h2>Tiến độ lớp theo chủ đề</h2><p class="muted">Tỉ lệ sinh viên đã nộp bài và đạt từ ' + TL.passScore() + '% điểm của chủ đề</p></div><a class="link" href="analytics.html">Xem phân tích chi tiết</a></div>' + prog + '</div>' +
    '<div class="card"><div class="card-head"><h2>Bài nộp gần đây</h2><a class="link" href="assignments.html">Xem tất cả</a></div><div class="table-wrap"><table class="t"><thead><tr><th>Sinh viên</th><th>Bài tập</th><th>Nộp lúc</th><th>Trạng thái</th></tr></thead><tbody>' + recent + '</tbody></table></div></div></div>' +
    '<div class="stack"><div class="card"><h2>Lối tắt</h2><div class="stack tight mt-s"><a class="btn primary block" href="assignments.html?new=1">Soạn bài tập mới</a><a class="btn block" href="glossary.html">Mở glossary &amp; hội thoại</a><a class="btn block" href="theory.html">Mở quản lý lý thuyết</a></div></div>' +
    '<div class="card stat"><div class="label">Thuật ngữ glossary</div><div class="value">' + db.terms.length + '</div><div class="sub">+ ' + db.dialogs.length + ' hội thoại · ' + db.assignments.length + ' bài tập</div></div></div></div>';
});
