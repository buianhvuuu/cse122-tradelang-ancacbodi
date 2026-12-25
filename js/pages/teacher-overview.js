/* Giảng viên: Tổng quan lớp học
   Khung giao diện nằm trong pages/teacher/overview.html.
   File này chỉ tính số liệu và đổ vào các phần tử có id. */
TL.page({
  // Rỗng khi lớp chưa có bài nộp nào
  isEmpty: function () { return !TL.db.submissions.some(function (s) { return TL.inClass(s.userId); }); },

  render: function () {
    var db = TL.db;
    var students = TL.students().length;
    var avg = TL.classAverage(), topics = TL.classReport().topics;

    // 1. Các ô số liệu
    document.getElementById('st-students').textContent = students;
    document.getElementById('st-pending').textContent = TL.pendingCount();
    document.getElementById('st-avg').textContent = avg === null ? '—' : avg + '%';
    document.getElementById('st-terms').textContent = db.terms.length;
    document.getElementById('st-dialogs').textContent = db.dialogs.length;
    document.getElementById('st-assign').textContent = db.assignments.length;
    document.getElementById('pass-score').textContent = TL.passScore();

    // 2. Tiến độ theo chủ đề: mỗi chủ đề nhân bản <template id="tpl-progress">
    var rows = topics.map(function (c) {
      var pct = students ? Math.round(c.done / students * 100) : 0;
      var li = TL.fromTemplate('tpl-progress', {
        topic: c.topic.name,
        pct: c.assignments ? c.done + ' / ' + students + ' · ' + pct + '%' : 'Chưa giao bài tập'
      });
      TL.setBar(li.querySelector('.bar'), pct, pct < 30 ? 'warn' : '', 'Tỉ lệ đạt ' + c.topic.name);
      return li;
    });
    TL.fillList(document.getElementById('progress-list'), rows);

    // 2b. Việc cần làm: bài chờ chấm + chủ đề có tỉ lệ đạt thấp (dưới 30%, cùng ngưỡng tô cam ở trên)
    var todos = [];
    var pending = TL.pendingCount();
    if (pending > 0) todos.push({ text: pending + ' bài nộp đang chờ chấm', cta: 'Chấm ngay', href: 'assignments.html?pending=1', kind: 'warn' });
    topics.forEach(function (c) {
      var pct = students ? Math.round(c.done / students * 100) : 0;
      if (!c.assignments) todos.push({ text: 'Chủ đề "' + c.topic.name + '" chưa có bài tập nào', cta: 'Soạn bài tập', href: 'assignments.html?new=1', kind: 'warn' });
      else if (pct < 30) todos.push({ text: 'Chủ đề "' + c.topic.name + '" mới có ' + pct + '% sinh viên đạt', cta: 'Xem phân tích', href: 'analytics.html', kind: 'warn' });
    });
    if (!todos.length) todos.push({ text: 'Không có việc gấp. Lớp đang theo kịp tiến độ.', kind: 'ok' });
    TL.fillList(document.getElementById('todo-list'), todos.map(function (t) {
      var li = TL.fromTemplate('tpl-todo', t);
      li.classList.add('is-' + t.kind);
      var a = li.querySelector('a');
      if (t.href) a.href = t.href; else a.remove();
      return li;
    }));

    // 3. Bốn bài nộp mới nhất
    var recent = db.submissions.filter(function (s) { return TL.inClass(s.userId); })
      .sort(function (a, b) { return a.at < b.at ? 1 : -1; })
      .slice(0, 4)
      .map(function (s) {
        var a = TL.assignment(s.assignmentId);
        var pending = s.score === null || s.score === undefined;
        var tr = TL.fromTemplate('tpl-recent', {
          student: s.studentName,
          assignment: a ? a.title : '',
          at: TL.fmtDM(s.at)
        });
        tr.querySelector('a').href = 'assignments.html?grade=' + encodeURIComponent(s.id);
        tr.querySelector('time').dateTime = s.at;
        TL.setBadge(tr.querySelector('.badge'), pending ? 'Chờ chấm' : 'Đã chấm', pending ? 'warn' : 'ok');
        return tr;
      });
    TL.fillList(document.getElementById('recent-body'), recent);
  }
});
