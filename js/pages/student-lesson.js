/* Sinh viên: học một bài (lesson.html?id=...). Bài có nội dung trong js/guides.js thì học theo 5 bước,
   bài khác đọc văn bản mẫu có chú thích thuật ngữ. */
(function () {
  var id = new URLSearchParams(location.search).get('id');
  function current() { var l = TL.lesson(id); return l && l.published ? l : null; }

  TL.page({
    isEmpty: function () { return !current(); },  // không có bài hoặc chưa xuất bản -> khối Rỗng
    render: function (user) {
      var l = current(), p = TL.progress(user.id);
      document.title = l.title + ' · TradeLang';

      // Level chưa mở: hiện khối khóa, ẩn nội dung bài
      var locked = l.level > TL.unlockedLevel(user.id, l.topic);
      document.getElementById('locked').hidden = !locked;
      document.getElementById('lesson').hidden = locked;
      if (locked) {
        document.getElementById('locked-text').textContent = 'Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (l.level - 1) + ' để mở bài học này.';
        var q = document.getElementById('locked-quiz');
        q.href = 'quiz.html?topic=' + encodeURIComponent(l.topic) + '&level=' + (l.level - 1);
        q.textContent = 'Làm bài kiểm tra Level ' + (l.level - 1);
        return;
      }

      document.getElementById('lesson-title').textContent = l.title;
      document.getElementById('lesson-sub').textContent = TL.topic(l.topic).name + ' · Level ' + l.level + ' – ' + TL.levelName(l.level);
      // TL.annotate đã tự escape chữ của bài, chỉ thêm thẻ <mark> nên được phép dùng innerHTML
      document.getElementById('sample').innerHTML = TL.annotate(l.text, TL.notesOf(l));

      var terms = l.termIds.map(TL.term).filter(Boolean).map(function (t) {
        var li = TL.fromTemplate('tpl-term', { en: t.en, ipa: TL.ipa(t.en), pos: t.pos, vi: t.vi, ex: t.ex });
        li.querySelector('[data-say]').dataset.say = t.en;
        return li;
      });
      document.getElementById('term-count').textContent = l.termIds.length;
      TL.fillList(document.getElementById('term-list'), terms);
      document.getElementById('term-empty').hidden = terms.length > 0;

      document.getElementById('lv-a').textContent = l.level;
      document.getElementById('go-quiz').href = 'quiz.html?topic=' + encodeURIComponent(l.topic) + '&level=' + l.level;

      // Bài kế tiếp cùng level thì mời học tiếp; hết bài của level thì mời làm kiểm tra
      var after = TL.lessonAfter(l), sameLevel = !!after && after.level === l.level;
      var go = document.getElementById('go-next');
      go.hidden = !sameLevel;
      if (sameLevel) {
        go.href = 'lesson.html?id=' + encodeURIComponent(after.id);
        go.textContent = 'Bài tiếp theo: ' + after.title;
      }
      document.getElementById('go-quiz').className = 'btn' + (sameLevel ? '' : ' primary');

      // Nút đánh dấu đã học / bỏ đánh dấu
      var mark = document.getElementById('mark');
      function drawMark() {
        var done = p.learned.indexOf(l.id) >= 0;
        mark.textContent = done ? '✓ Đã học (bấm để bỏ)' : 'Đánh dấu đã học';
        mark.className = 'btn' + (done ? '' : ' primary');
        mark.setAttribute('aria-pressed', done);
      }
      mark.onclick = function () {
        var i = p.learned.indexOf(l.id);
        if (i >= 0) p.learned.splice(i, 1); else p.learned.push(l.id);
        TL.markSeen(user.id);
        TL.save();
        drawMark();
        TL.toast(i >= 0 ? 'Đã bỏ đánh dấu' : 'Đã đánh dấu đã học', 'ok');
      };
      drawMark();

      // Bài 5 bước: giấu văn bản và nghĩa cho tới khi học xong, để người học tự đoán
      var guide = TL.guideOf(l);
      function showReading(on) {
        document.getElementById('reading').hidden = !on;
        document.getElementById('after').hidden = !on;
      }
      document.getElementById('guide').hidden = !guide;
      showReading(!guide);
      if (guide) TL.startGuide(l, guide, function (missed) {
        if (p.learned.indexOf(l.id) < 0) p.learned.push(l.id);
        missed.map(TL.termByEn).forEach(function (t) { if (t) TL.fc.fail(user.id, t.id); }); // từ quên thì ôn lại hôm nay
        TL.markSeen(user.id);
        TL.save();
        drawMark();
        showReading(true);
        TL.toast('Đã học xong bài', 'ok');
      });
    }
  });
})();
