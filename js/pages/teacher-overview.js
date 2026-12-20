/* Giảng viên: Tổng quan lớp học
   Khung giao diện nằm trong pages/teacher/overview.html.
   File này chỉ tính số liệu và đổ vào các phần tử có id. */
TL.page({
  // Rỗng khi lớp chưa có bài nộp nào
  isEmpty: function () { return TL.db.submissions.length === 0; },

  render: function () {
    var db = TL.db;
    var students = db.users.filter(function (u) { return u.role === 'student'; }).length;
    var avg = TL.classAverage();

    // 1. Các ô số liệu
    document.getElementById('st-students').textContent = students;
    document.getElementById('st-pending').textContent = TL.pendingCount();
    document.getElementById('st-avg').textContent = avg === null ? '—' : avg + '%';
    document.getElementById('st-terms').textContent = db.terms.length;
    document.getElementById('st-dialogs').textContent = db.dialogs.length;
    document.getElementById('st-assign').textContent = db.assignments.length;
    document.getElementById('pass-score').textContent = TL.passScore();

    // 2. Tiến độ theo chủ đề: mỗi chủ đề nhân bản <template id="tpl-progress">
    var rows = db.analytics.classProgress.map(function (c) {
      var pct = Math.round(c.done / students * 100);
      var li = TL.fromTemplate('tpl-progress', {
        topic: TL.topic(c.topic).name,
        pct: c.done + ' / ' + students + ' · ' + pct + '%'
      });
      TL.setBar(li.querySelector('.bar'), pct, pct < 30 ? 'warn' : '');
      return li;
    });
    TL.fillList(document.getElementById('progress-list'), rows);

    // 3. Bốn bài nộp mới nhất
    var recent = db.submissions.slice()
      .sort(function (a, b) { return a.at < b.at ? 1 : -1; })
      .slice(0, 4)
      .map(function (s) {
        var a = TL.assignment(s.assignmentId);
        var pending = s.score === null || s.score === undefined;
        var tr = TL.fromTemplate('tpl-recent', {
          student: s.studentName,
          assignment: a ? TL.topic(a.topic).name : '',
          at: TL.fmtDM(s.at)
        });
        tr.querySelector('time').dateTime = s.at;
        TL.setBadge(tr.querySelector('.badge'), pending ? 'Chờ chấm' : 'Đã chấm', pending ? 'warn' : 'ok');
        return tr;
      });
    TL.fillList(document.getElementById('recent-body'), recent);
  }
});
