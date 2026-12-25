/* Sinh viên: Bài học theo chủ đề và level. Khung trang ở pages/student/lessons.html */
(function () {
  var CHIP = { done: ['✓', 'ok'], learning: ['đang học', 'on'], new: ['chưa học', 'on'], locked: ['khóa', 'lock'] };

  function lessonRow(l, title, status, kind) {
    var li = TL.fromTemplate('tpl-lesson', { title: title, sub: '· ' + l.termIds.length + ' thuật ngữ' });
    li.querySelector('a').href = 'lesson.html?id=' + encodeURIComponent(l.id);
    TL.setBadge(li.querySelector('.badge'), status, kind);
    return li;
  }

  function topicNode(user, p, t, open) {
    var lessons = TL.lessonsOf(t.id);
    var node = TL.fromTemplate('tpl-topic', { name: t.name, done: TL.learnedIn(user.id, t.id).length + '/' + lessons.length });
    node.open = open;
    var chips = node.querySelector('[data-chips]'), levels = node.querySelector('[data-levels]');
    [1, 2, 3].forEach(function (lv) {
      var s = TL.levelStatus(user.id, t.id, lv);
      var chip = document.createElement('span');
      chip.className = 'chip ' + CHIP[s][1];
      chip.textContent = 'L' + lv + ' ' + CHIP[s][0];
      chips.append(chip, ' ');

      if (s === 'locked') {
        levels.append(TL.fromTemplate('tpl-locked', {
          text: 'Level ' + lv + ' – ' + TL.levelName(lv) + ' khóa. Học hết bài và đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (lv - 1) + ' để mở.'
        }));
        return;
      }
      var box = TL.fromTemplate('tpl-level', { name: 'Level ' + lv + ' · ' + TL.levelName(lv) });
      box.querySelector('[data-quiz]').href = 'quiz.html?topic=' + encodeURIComponent(t.id) + '&level=' + lv;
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

      var next = TL.nextLesson(user.id);
      var focusTopic = next ? next.topic : TL.db.topics[0].id;
      var focusLevel = next ? next.level : 1;

      // Cây chủ đề: mở sẵn chủ đề đang học
      TL.fillList(document.getElementById('topic-tree'), TL.db.topics.map(function (t) {
        return topicNode(user, p, t, t.id === focusTopic);
      }));

      // Khung "Học tiếp"
      document.getElementById('next-title').textContent = next ? 'Học tiếp: ' + next.title : 'Bạn đã học hết bài đang mở';
      document.getElementById('next-sub').textContent = TL.topic(focusTopic).short + ' · Level ' + focusLevel;
      TL.fillList(document.getElementById('next-list'), TL.lessonsOf(focusTopic, focusLevel).map(function (l, i) {
        var d = p.learned.indexOf(l.id) >= 0, isNext = next && next.id === l.id;
        var status = d ? 'Đã học' : isNext ? 'Đang học' : 'Chưa học';
        return lessonRow(l, 'Bài ' + (i + 1) + ': ' + l.title, status, d ? 'ok' : isNext ? 'info' : '');
      }));

      var total = TL.quizQuestions(focusTopic, focusLevel).length;
      var need = Math.ceil(total * TL.passScore() / 100);
      var best = p.quiz[TL.quizKey(focusTopic, focusLevel)];
      var quiz = document.getElementById('next-quiz');
      quiz.href = 'quiz.html?topic=' + encodeURIComponent(focusTopic) + '&level=' + focusLevel;
      quiz.querySelector('[data-f="level"]').textContent = focusLevel;
      document.getElementById('next-quiz-info').textContent = total + ' câu · đúng ' + need + '/' + total + (focusLevel < 3 ? ' mở Level ' + (focusLevel + 1) : '');
      var badge = document.getElementById('next-quiz-best');
      if (best === undefined) TL.setBadge(badge, 'Chưa làm', '');
      else TL.setBadge(badge, best + '%', TL.levelPassed(user.id, focusTopic, focusLevel) ? 'ok' : 'warn');
    }
  });
})();
