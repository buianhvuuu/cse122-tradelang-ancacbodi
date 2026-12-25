/* Sinh viên: Tổng quan. Khung trang ở pages/student/overview.html */
(function () {
  function topicInfo(uid, t, pct) {
    var lv = TL.unlockedLevel(uid, t.id);
    if (TL.topicDone(uid, t.id)) return 'Đã hoàn thành';
    if (TL.levelPassed(uid, t.id, 3)) return 'Qua 3/3 level, còn ' + (TL.lessonsOf(t.id).length - TL.learnedIn(uid, t.id).length) + ' bài chưa học';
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

      // Người mới chưa làm gì thì chỉ đường, không chào như người cũ
      var p = TL.progress(user.id);
      if (!p.seen && !p.learned.length) {
        document.getElementById('hello-sub').textContent = 'Bắt đầu từ bài đầu tiên bên dưới. Mỗi bài có 3 từ mới; học hết bài của một level thì làm bài kiểm tra để mở level sau.';
      }

      // Tiến độ từng chủ đề
      var rows = TL.db.topics.map(function (t) {
        var pct = TL.topicPercent(user.id, t.id);
        var li = TL.fromTemplate('tpl-topic', { name: t.name, info: topicInfo(user.id, t, pct), pct: pct + '%' });
        TL.setBar(li.querySelector('.bar'), pct, pct === 100 ? 'ok' : '', 'Tiến độ ' + t.name);
        return li;
      });
      TL.fillList(document.getElementById('topic-progress'), rows);

      // Hôm nay, việc chính: bài học kế tiếp, học hết rồi thì đi làm kiểm tra
      var next = TL.nextLesson(user.id), cont = document.getElementById('continue');
      document.getElementById('next-title').textContent = next ? next.title : 'Bạn đã học hết bài đang mở';
      document.getElementById('next-sub').textContent = next
        ? 'Bài học tiếp theo · ' + TL.topic(next.topic).name + ' · Level ' + next.level
        : 'Làm bài kiểm tra để mở level mới';
      if (next) {
        cont.href = 'lesson.html?id=' + encodeURIComponent(next.id);
        cont.textContent = 'Học tiếp';
      }

      // Hôm nay, việc phụ: thẻ đến hạn ôn và bài tập trễ hoặc còn tối đa 7 ngày
      var work = TL.todoWork(user.id), due = TL.dueCards(user.id), extra = [];
      if (due) extra.push({ icon: 'card', text: due + ' flashcard đến hạn ôn', cta: 'Ôn ngay', href: 'flashcards.html' });
      if (work.length) {
        var left = Math.round((Date.parse(work[0].due) - Date.parse(TL.today())) / 86400000);
        if (left <= 7) extra.push({
          icon: 'work', cta: 'Làm bài', href: 'assignment.html?id=' + encodeURIComponent(work[0].id),
          text: work[0].title + (left < 0 ? ' đã quá hạn ' + -left + ' ngày' : left === 0 ? ' hết hạn hôm nay' : ' còn ' + left + ' ngày')
        });
      }
      var today = document.getElementById('today-list');
      today.hidden = !extra.length;
      TL.fillList(today, extra.map(function (x) {
        var li = TL.fromTemplate('tpl-today', x);
        li.querySelector('a').href = x.href;
        li.querySelector('.ico').classList.add('i-' + x.icon);
        return li;
      }));

      // Tối đa 4 bài còn phải làm
      var items = work.slice(0, 4).map(function (a) {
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
