/* Sinh viên: Tổng quan. Khung trang ở pages/student/overview.html */
(function () {
  function topicInfo(uid, t, pct) {
    var lv = TL.unlockedLevel(uid, t.id);
    if (TL.topicDone(uid, t.id)) return 'Đã xong 3/3 level';
    if (pct === 0 && !TL.learnedIn(uid, t.id).length && lv === 1) return 'Chưa bắt đầu';
    return 'Đang học Level ' + lv + ' – ' + TL.levelName(lv);
  }
  var WORK = { todo: ['Chưa nộp', 'warn'], draft: ['Bản nháp', 'warn'] };

  TL.page({
    isEmpty: function () { return TL.db.topics.length === 0; },
    render: function (user) {
      var st = TL.studentStats(user.id);
      document.getElementById('hello-name').textContent = user.name.split(' ').slice(-2).join(' ');
      document.getElementById('st-topics').textContent = st.topicsDone + ' / ' + TL.db.topics.length;
      document.getElementById('st-avg').textContent = st.avg === null ? '—' : st.avg + '%';
      document.getElementById('st-submitted').textContent = st.submitted;
      document.getElementById('st-known').textContent = st.known;

      // Tiến độ từng chủ đề
      var rows = TL.db.topics.map(function (t) {
        var pct = TL.topicPercent(user.id, t.id);
        var li = TL.fromTemplate('tpl-topic', { name: t.name, info: topicInfo(user.id, t, pct), pct: pct + '%' });
        TL.setBar(li.querySelector('.bar'), pct, pct === 100 ? 'ok' : '');
        return li;
      });
      TL.fillList(document.getElementById('topic-progress'), rows);

      // Nút "Tiếp tục": bài học kế tiếp, học hết rồi thì đi làm kiểm tra
      var next = TL.nextLesson(user.id), cont = document.getElementById('continue');
      if (next) {
        cont.href = 'lesson.html?id=' + encodeURIComponent(next.id);
        cont.textContent = 'Tiếp tục: ' + TL.topic(next.topic).short + ' · Level ' + next.level;
      }

      // Tối đa 4 bài còn phải làm (đã mở level, chưa nộp), hạn gần nhất lên đầu
      var list = TL.db.assignments.filter(function (a) {
        var ws = TL.workStatus(user.id, a);
        return a.published && a.level <= TL.unlockedLevel(user.id, a.topic) && (ws === 'todo' || ws === 'draft');
      })
        .sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 4);
      var items = list.map(function (a) {
        var w = a.due < TL.today() ? ['Quá hạn', 'bad'] : WORK[TL.workStatus(user.id, a)];
        var li = TL.fromTemplate('tpl-todo', { title: a.title, due: TL.fmtDate(a.due) });
        li.querySelector('a').href = 'assignment.html?id=' + encodeURIComponent(a.id);
        li.querySelector('time').dateTime = a.due;
        TL.setBadge(li.querySelector('.badge'), w[0], w[1]);
        return li;
      });
      TL.fillList(document.getElementById('todo-list'), items);
      document.getElementById('todo-empty').hidden = items.length > 0;
    }
  });
})();
