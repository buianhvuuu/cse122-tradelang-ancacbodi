/* Sinh viên: danh sách bài tập. Khung bảng ở pages/student/assignments.html */
(function () {
  var LABEL = { todo: ['Chưa nộp', 'warn'], draft: ['Bản nháp', 'warn'], submitted: ['Đã nộp · chờ chấm', 'info'], graded: ['Đã chấm', 'ok'] };
  var ACTION = { todo: 'Làm bài', draft: 'Làm tiếp', submitted: 'Xem bài', graded: 'Xem bài' };
  function lockedFor(u, a) { return !TL.submissionOf(u.id, a.id) && a.level > TL.unlockedLevel(u.id, a.topic); }
  // Việc phải làm lên đầu, rồi bài đã nộp, bài chưa mở khóa xuống cuối. Trong mỗi nhóm hạn gần nhất đứng trước.
  function rank(u, a) { return lockedFor(u, a) ? 2 : TL.submissionOf(u.id, a.id) ? 1 : 0; }
  function mine(u) { // bài đang giao + bài đã nộp (đề gỡ về nháp thì vẫn xem lại được điểm)
    return TL.db.assignments.filter(function (a) { return a.published || TL.submissionOf(u.id, a.id); })
      .sort(function (a, b) { return rank(u, a) - rank(u, b) || (a.due < b.due ? -1 : 1); });
  }

  TL.page({
    isEmpty: function (u) { return mine(u).length === 0; },
    render: function (user) {
      TL.fillList(document.getElementById('rows'), mine(user).map(function (a) {
        var ws = TL.workStatus(user.id, a), s = TL.submissionOf(user.id, a.id);
        var locked = lockedFor(user, a);
        var hasScore = s && s.score !== null && s.score !== undefined;
        var tr = TL.fromTemplate('tpl-row', {
          title: a.title, level: 'Level ' + a.level, due: TL.fmtDate(a.due),
          score: hasScore ? s.score + ' / ' + TL.totalPoints(a) : '—'
        });
        tr.querySelector('time').dateTime = a.due;
        tr.querySelector('[data-late]').hidden = !(a.due < TL.today() && (ws === 'todo' || ws === 'draft'));
        if (locked) TL.setBadge(tr.querySelector('[data-f="status"]'), 'Đang khóa', 'muted');
        else TL.setBadge(tr.querySelector('[data-f="status"]'), LABEL[ws][0] + (s && TL.isLate(s, a) ? ' · nộp muộn' : ''), LABEL[ws][1]);

        var open = tr.querySelector('[data-open]'), lockText = tr.querySelector('[data-lock-text]');
        if (locked) {
          open.remove();
          lockText.hidden = false;
          lockText.textContent = 'Mở khi qua Level ' + (a.level - 1);
        } else {
          open.href = 'assignment.html?id=' + encodeURIComponent(a.id);
          open.textContent = ACTION[ws];
          if (ws === 'todo' || ws === 'draft') open.classList.add('primary');
        }
        return tr;
      }));
    }
  });
})();
