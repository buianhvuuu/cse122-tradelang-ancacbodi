/* Sinh viên: Bài học theo chủ đề và level */
TL.boot(function (main, user) {
  var p = TL.progress(user.id);
  var allLessons = TL.db.lessons.filter(function (l) { return l.published; });
  var learnedN = allLessons.filter(function (l) { return p.learned.indexOf(l.id) >= 0; }).length;
  var openLv = 0, totalLv = TL.db.topics.length * 3;
  TL.db.topics.forEach(function (t) { openLv += TL.unlockedLevel(user.id, t.id); });
  var st = TL.studentStats(user.id);

  var next = TL.nextLesson(user.id);
  var focusTopic = next ? next.topic : TL.db.topics[0].id;
  var focusLevel = next ? next.level : 1;

  function chip(topic, lv) {
    var s = TL.levelStatus(user.id, topic, lv);
    var label = { done: 'L' + lv + ' ✓', learning: 'L' + lv + ' đang học', new: 'L' + lv + ' chưa học', locked: 'L' + lv + ' khóa' }[s];
    return '<span class="chip ' + (s === 'done' ? 'ok' : s === 'locked' ? 'lock' : 'on') + '">' + label + '</span>';
  }

  var topicsHtml = TL.db.topics.map(function (t) {
    var lessons = TL.lessonsOf(t.id), done = TL.learnedIn(user.id, t.id).length;
    var body = [1, 2, 3].map(function (lv) {
      var s = TL.levelStatus(user.id, t.id, lv);
      if (s === 'locked') return '<div class="lock-card mt-s"><span aria-hidden="true">▣</span> Level ' + lv + ' – ' + TL.levelName(lv) + ' khóa. Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (lv - 1) + ' để mở.</div>';
      var ls = TL.lessonsOf(t.id, lv).map(function (l) {
        var d = p.learned.indexOf(l.id) >= 0;
        return '<a class="prow auto" style="text-decoration:none;color:inherit" href="lesson.html?id=' + l.id + '"><span><strong>' + TL.esc(l.title) + '</strong> <span class="small muted">· ' + l.termIds.length + ' thuật ngữ</span></span><span class="pct">' + TL.badge(d ? 'Đã học' : 'Chưa học', d ? 'ok' : '') + '</span></a>';
      }).join('') || '<p class="muted small">Level này chưa có bài học.</p>';
      return '<div class="mt-s"><div class="row between"><strong>Level ' + lv + ' · ' + TL.levelName(lv) + '</strong><a class="link small" href="quiz.html?topic=' + t.id + '&level=' + lv + '">Làm kiểm tra</a></div>' + ls + '</div>';
    }).join('');
    return '<details class="tree-topic card"' + (t.id === focusTopic ? ' open' : '') + '><summary><span>' + TL.esc(t.name) + ' <span class="muted small"> · ' + chip(t.id, 1) + ' ' + chip(t.id, 2) + ' ' + chip(t.id, 3) + '</span></span><span class="muted">' + done + '/' + lessons.length + ' bài</span></summary>' + body + '</details>';
  }).join('');

  // Khung "Học tiếp"
  var fl = TL.lessonsOf(focusTopic, focusLevel);
  var test = TL.quizQuestions(focusTopic, focusLevel).length;
  var need = Math.ceil(test * TL.passScore() / 100);
  var best = p.quiz[TL.quizKey(focusTopic, focusLevel)];
  var cont = '<div class="card"><div class="card-head"><div><h2>' + (next ? 'Học tiếp: ' + TL.esc(next.title) : 'Bạn đã học hết bài đang mở') + '</h2><p class="muted">' + TL.esc(TL.topic(focusTopic).short) + ' · Level ' + focusLevel + '</p></div></div>' +
    fl.map(function (l, i) {
      var d = p.learned.indexOf(l.id) >= 0, isNext = next && next.id === l.id;
      return '<a class="prow auto" style="text-decoration:none;color:inherit" href="lesson.html?id=' + l.id + '"><span><strong>Bài ' + (i + 1) + ': ' + TL.esc(l.title) + '</strong><br><span class="small muted">' + (d ? 'Đã học' : isNext ? 'Đang học' : 'Chưa học') + ' · ' + l.termIds.length + ' thuật ngữ</span></span><span class="pct">' + TL.badge(d ? 'Đã học' : isNext ? 'Đang học' : 'Chưa học', d ? 'ok' : isNext ? 'info' : '') + '</span></a>';
    }).join('') +
    '<a class="prow auto" style="text-decoration:none;color:inherit" href="quiz.html?topic=' + focusTopic + '&level=' + focusLevel + '"><span><strong>Kiểm tra Level ' + focusLevel + '</strong><br><span class="small muted">' + test + ' câu · đúng ' + need + '/' + test + (focusLevel < 3 ? ' mở Level ' + (focusLevel + 1) : '') + '</span></span><span class="pct">' + (best === undefined ? TL.badge('Chưa làm') : TL.badge(best + '%', best >= TL.passScore() ? 'ok' : 'warn')) + '</span></a></div>';

  main.innerHTML = TL.head('Bài học theo chủ đề', 'Mỗi chủ đề có 3 level, mỗi level 2 bài. Học xong level và đạt bài kiểm tra từ ' + TL.passScore() + '% thì mở level tiếp theo.') +
    '<div class="grid g4">' +
    '<div class="card stat"><div class="label">Bài đã học</div><div class="value">' + learnedN + ' / ' + allLessons.length + '</div></div>' +
    '<div class="card stat"><div class="label">Level đã mở</div><div class="value">' + openLv + ' / ' + totalLv + '</div></div>' +
    '<div class="card stat"><div class="label">Chủ đề hoàn thành</div><div class="value">' + st.topicsDone + ' / ' + TL.db.topics.length + '</div></div>' +
    '<div class="card stat"><div class="label">Từ vựng đã thuộc</div><div class="value">' + st.known + '</div></div></div>' +
    '<div class="split mt"><div class="stack tight"><h2>Lộ trình theo chủ đề</h2>' + topicsHtml +
    '<p class="hint">Level khóa sẽ mở khi đạt từ ' + TL.passScore() + '% bài kiểm tra của level trước. Bấm vào một chủ đề để xem 2 bài của từng level.</p></div>' + cont + '</div>';
});
