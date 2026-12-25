/* Sinh viên: Tổng quan. Khung trang ở pages/student/overview.html */
(function () {
  var WORK = { todo: ['Chưa nộp', 'warn'], draft: ['Bản nháp', 'warn'] };

  function todoRow(title, sub, badge, href) {
    var li = TL.fromTemplate('tpl-todo', { title: title, sub: sub });
    li.querySelector('a').href = href;
    TL.setBadge(li.querySelector('.badge'), badge[0], badge[1]);
    return li;
  }

  // kind: 'done' đã xong | 'now' nên làm ngay | '' chưa làm
  function step(title, state, kind, href) {
    var li = TL.fromTemplate('tpl-step', { title: title, state: state }), a = li.querySelector('a');
    a.href = href;
    if (kind) a.classList.add(kind);
    return li;
  }

  function levelNode(uid, focus, lv) {
    var name = 'Level ' + lv + ' – ' + TL.levelName(lv);
    if (TL.levelStatus(uid, focus.topic, lv) === 'locked') {
      return TL.fromTemplate('tpl-locked', { name: name, info: 'Mở khi học hết bài và đạt ' + TL.passScore() + '% bài kiểm tra Level ' + (lv - 1) });
    }
    var learned = TL.progress(uid).learned, lessons = TL.lessonsOf(focus.topic, lv), n = 0;
    var rows = lessons.map(function (l) {
      var done = learned.indexOf(l.id) >= 0, now = !!focus.lesson && focus.lesson.id === l.id;
      if (done) n += 1;
      return step(l.title, done ? 'Đã học' : now ? 'Học bài này' : 'Chưa học', done ? 'done' : now ? 'now' : '', 'lesson.html?id=' + encodeURIComponent(l.id));
    });
    var best = TL.progress(uid).quiz[TL.quizKey(focus.topic, lv)], passed = TL.levelPassed(uid, focus.topic, lv);
    var ready = !passed && n === lessons.length;
    rows.push(step('Bài kiểm tra Level ' + lv, best === undefined ? (passed ? 'Đã đạt' : ready ? 'Làm bài này' : 'Học hết bài trước') : 'Điểm cao nhất ' + best + '%',
      passed ? 'done' : ready ? 'now' : '', 'quiz.html?topic=' + encodeURIComponent(focus.topic) + '&level=' + lv));
    var node = TL.fromTemplate('tpl-level', { name: name, info: 'Đã học ' + n + '/' + lessons.length + ' bài' });
    node.open = lv === focus.level;
    TL.fillList(node.querySelector('[data-lessons]'), rows);
    return node;
  }

  // Lời khen chưa xem, mỗi lần hiện một lời
  function showPraise(user) {
    var k = TL.kudosOf(user.id).filter(function (x) { return !x.seen; })[0];
    document.getElementById('praise').hidden = !k;
    if (!k) return;
    document.getElementById('praise-title').textContent = 'Giảng viên ' + k.by + ' khen bạn: ' + k.badge;
    document.getElementById('praise-note').textContent = k.note;
    document.getElementById('praise-ok').onclick = function () {
      k.seen = true;
      TL.save();
      showPraise(user);
    };
  }

  TL.page({
    isEmpty: function () { return TL.db.topics.length === 0; },
    render: function (user) {
      var st = TL.studentStats(user.id);
      document.getElementById('st-topics').textContent = st.topicsDone + ' / ' + TL.db.topics.length;
      document.getElementById('st-avg').textContent = st.avg === null ? '—' : st.avg + '%';
      document.getElementById('st-submitted').textContent = st.submitted;
      document.getElementById('st-known').textContent = st.known;

      // Người mới chưa làm gì thì chỉ đường, không chào như người cũ
      var p = TL.progress(user.id);
      if (!p.seen && !p.learned.length) {
        document.getElementById('hello-sub').textContent = 'Bắt đầu từ bài đầu tiên bên dưới. Học hết bài của một level thì làm bài kiểm tra để mở level sau.';
      }

      showPraise(user);

      // Tàu chạy vào một lần mỗi phiên, các lần mở sau thì đậu sẵn
      var ship = document.getElementById('ship');
      TL.drawFullShip(ship);
      try {
        if (!sessionStorage.getItem('tl.docked')) ship.classList.add('sail');
        sessionStorage.setItem('tl.docked', '1');
      } catch (e) { /* trình duyệt chặn bộ nhớ thì tàu đậu sẵn */ }
      var focus = TL.showNext(user.id), topic = TL.topic(focus.topic);

      // Bài của chủ đề đang học. Chỉ mở sẵn level đang học để người mới không phải nhìn cả danh sách
      document.getElementById('h-topic').textContent = topic.name;
      document.getElementById('topic-count').textContent = 'Đã học ' + TL.learnedIn(user.id, topic.id).length + '/' + TL.lessonsOf(topic.id).length + ' bài';
      TL.fillList(document.getElementById('levels'), [1, 2, 3].map(function (lv) { return levelNode(user.id, focus, lv); }));

      // Chủ đề khác: học dở lên đầu, rồi chưa học, rồi đã xong. Chỉ hiện 5, còn lại xem ở trang Bài học
      function rank(t) { return TL.topicDone(user.id, t.id) ? 2 : TL.topicPercent(user.id, t.id) > 0 ? 0 : 1; }
      var sorted = TL.db.topics.filter(function (t) { return t !== topic; }).sort(function (a, b) { return rank(a) - rank(b); });
      TL.fillList(document.getElementById('topic-progress'), sorted.slice(0, 5).map(function (t) {
        var pct = TL.topicPercent(user.id, t.id);
        var li = TL.fromTemplate('tpl-topic', { name: t.name, info: TL.topicInfo(user.id, t), pct: pct + '%' });
        li.querySelector('a').href = 'lessons.html?topic=' + encodeURIComponent(t.id);
        TL.setBar(li.querySelector('.bar'), pct, pct === 100 ? 'ok' : '', 'Tiến độ ' + t.name);
        return li;
      }));
      document.getElementById('others').hidden = !sorted.length;
      if (sorted.length > 5) document.getElementById('all-topics').textContent = 'Xem cả ' + TL.db.topics.length + ' chủ đề';

      // Cần làm: thẻ đến hạn ôn, rồi tối đa 4 bài tập gần hạn nhất
      var due = TL.dueCards(user.id);
      var items = TL.todoWork(user.id).slice(0, 4).map(function (a) {
        var days = Math.round((Date.parse(a.due) - Date.parse(TL.today())) / 86400000);
        var w = days < 0 ? ['Quá hạn', 'bad'] : WORK[TL.workStatus(user.id, a)];
        var left = days < 0 ? 'quá ' + -days + ' ngày' : days === 0 ? 'hết hạn hôm nay' : 'còn ' + days + ' ngày';
        return todoRow(a.title, 'Hạn nộp ' + TL.fmtDate(a.due) + ', ' + left, w, 'assignment.html?id=' + encodeURIComponent(a.id));
      });
      if (due) items.unshift(todoRow('Ôn ' + due + ' flashcard', 'Các từ đến hạn ôn hôm nay', ['Đến hạn', 'warn'], 'flashcards.html'));
      TL.fillList(document.getElementById('todo-list'), items);
      document.getElementById('todo-empty').hidden = items.length > 0;
    }
  });
})();
