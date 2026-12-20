/* Sinh viên: danh sách bài tập */
TL.boot(function (main, user) {
  var rows = TL.db.assignments.filter(function (a) { return a.published; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }).map(function (a) {
    var ws = TL.workStatus(user.id, a), s = TL.submissionOf(user.id, a.id);
    var locked = a.level > TL.unlockedLevel(user.id, a.topic);
    var label = { todo: ['Chưa nộp', 'warn'], draft: ['Bản nháp', 'warn'], submitted: ['Đã nộp · chờ chấm', 'info'], graded: ['Đã chấm', 'ok'] }[ws];
    var late = a.due < TL.today() && (ws === 'todo' || ws === 'draft');
    return '<tr><td><strong>' + TL.esc(a.title) + '</strong><br><span class="small muted">Level ' + a.level + '</span></td>' +
      '<td>' + TL.fmtDate(a.due) + (late ? ' <span class="badge bad">Quá hạn</span>' : '') + '</td><td>' + TL.badge(label[0], label[1]) + (locked ? ' ' + TL.badge('Level khóa') : '') + '</td>' +
      '<td>' + (s && s.score !== null && s.score !== undefined ? '<strong>' + s.score + ' / ' + TL.totalPoints(a) + '</strong>' : '—') + '</td>' +
      '<td>' + (locked ? '<span class="muted small">Mở khi qua Level ' + (a.level - 1) + '</span>' : '<a class="btn sm' + (ws === 'todo' || ws === 'draft' ? ' primary' : '') + '" href="assignment.html?id=' + a.id + '">' + (ws === 'todo' ? 'Làm bài' : ws === 'draft' ? 'Làm tiếp' : 'Xem bài') + '</a>') + '</td></tr>';
  }).join('');
  main.innerHTML = TL.head('Bài tập', 'Làm bài, nộp cho giảng viên chấm. Mỗi bài chỉ được nộp một lần.') +
    '<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Bài tập</th><th>Hạn nộp</th><th>Trạng thái</th><th>Điểm</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="5" class="muted">Chưa có bài tập nào.</td></tr>') + '</tbody></table></div></div>';
});
