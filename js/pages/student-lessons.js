/* Sinh viên: Bài học theo chủ đề và level. Khung trang ở pages/student/lessons.html */
(function () {
  function lessonRow(l, title, status, kind) {
    var li = TL.fromTemplate('tpl-lesson', { title: title, sub: TL.goalOf(l) || l.termIds.length + ' thuật ngữ' });
    li.querySelector('a').href = 'lesson.html?id=' + encodeURIComponent(l.id);
    TL.setBadge(li.querySelector('.badge'), status, kind);
    return li;
  }

  function topicNode(user, p, t, open) {
    var lessons = TL.lessonsOf(t.id);
    var node = TL.fromTemplate('tpl-topic', { name: t.name, info: TL.topicInfo(user.id, t), done: TL.learnedIn(user.id, t.id).length + '/' + lessons.length });
    node.open = open;
    var levels = node.querySelector('[data-levels]');
    [1, 2, 3].forEach(function (lv) {
      var s = TL.levelStatus(user.id, t.id, lv);
      if (s === 'locked') {
        levels.append(TL.fromTemplate('tpl-locked', {
          text: 'Level ' + lv + ' – ' + TL.levelName(lv) + ' khóa. Học hết bài và đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (lv - 1) + ' để mở.'
        }));
        return;
      }
      var box = TL.fromTemplate('tpl-level', { name: 'Level ' + lv + ' · ' + TL.levelName(lv) });
      box.querySelector('[data-quiz]').href = 'quiz.html?topic=' + encodeURIComponent(t.id) + '&level=' + lv;
      var best = p.quiz[TL.quizKey(t.id, lv)];
      if (best !== undefined) box.querySelector('[data-quiz]').textContent = 'Làm lại kiểm tra (cao nhất ' + best + '%)';
      var rows = TL.lessonsOf(t.id, lv).map(function (l) {
        var d = p.learned.indexOf(l.id) >= 0;
        return lessonRow(l, l.title, d ? 'Đã học' : 'Chưa học', d ? 'ok' : '');
      });
      TL.fillList(box.querySelector('[data-lessons]'), rows);
      box.querySelector('[data-no-lesson]').hidden = rows.length > 0;
      levels.append(box);
    });
    return node;
  }

  TL.page({
    isEmpty: function () { return TL.db.topics.length === 0; },
    render: function (user) {
      var p = TL.progress(user.id), st = TL.studentStats(user.id);
      var all = TL.db.lessons.filter(function (l) { return l.published; });
      var learnedN = all.filter(function (l) { return p.learned.indexOf(l.id) >= 0; }).length;
      var openLv = 0;
      TL.db.topics.forEach(function (t) { openLv += TL.unlockedLevel(user.id, t.id); });
      document.getElementById('st-learned').textContent = learnedN + ' / ' + all.length;
      document.getElementById('st-levels').textContent = openLv + ' / ' + TL.db.topics.length * 3;
      document.getElementById('st-topics').textContent = st.topicsDone + ' / ' + TL.db.topics.length;
      document.getElementById('st-known').textContent = st.known;

      var focus = TL.showNext(user.id);

      // Cây chủ đề: mở sẵn chủ đề được bấm từ Tổng quan (?topic=), không có thì chủ đề đang học
      var asked = TL.topic(new URLSearchParams(location.search).get('topic'));
      var openId = asked ? asked.id : focus.topic;
      TL.fillList(document.getElementById('topic-tree'), TL.db.topics.map(function (t) {
        return topicNode(user, p, t, t.id === openId);
      }));

      if (asked) document.querySelector('#topic-tree details[open]').scrollIntoView({ block: 'center' });

      // Trên 8 chủ đề thì thêm ô tìm; gõ không dấu cũng ra
      var find = document.getElementById('topic-find');
      document.getElementById('topic-find-box').hidden = TL.db.topics.length <= 8;
      find.addEventListener('input', function () {
        var q = TL.noAccent(find.value.trim()), found = 0;
        [].forEach.call(document.getElementById('topic-tree').children, function (node, i) {
          var hit = TL.noAccent(TL.db.topics[i].name).indexOf(q) >= 0;
          node.hidden = !hit;
          if (hit) found += 1;
        });
        document.getElementById('topic-none').hidden = found > 0;
      });
    }
  });
})();
