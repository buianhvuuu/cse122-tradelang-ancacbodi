/* Sinh viên: học một bài (lesson.html?id=...). Bài có từ 2 thuật ngữ trong văn bản thì học theo 5 bước
   (js/guides.js), bài khác đọc văn bản mẫu có chú thích thuật ngữ. */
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

      // Đã học: phải trả lời đúng phần Kiểm tra nhanh. Bấm lại khi đã học thì bỏ đánh dấu
      var guide = TL.guideOf(l), mark = document.getElementById('mark');
      function drawMark() {
        var done = p.learned.indexOf(l.id) >= 0;
        mark.textContent = done ? '✓ Đã học (bấm để bỏ)' : guide ? 'Đã biết rồi? Kiểm tra nhanh' : 'Kiểm tra nhanh để hoàn thành';
        mark.className = 'btn' + (done || guide ? '' : ' primary'); // bài 5 bước: nút chính nằm trong từng bước
        mark.setAttribute('aria-pressed', done);
      }
      function setLearned(on) {
        var i = p.learned.indexOf(l.id);
        if (on && i < 0) p.learned.push(l.id);
        if (!on && i >= 0) p.learned.splice(i, 1);
        TL.markSeen(user.id);
        TL.save();
        drawMark();
        TL.toast(on ? 'Đã học xong bài' : 'Đã bỏ đánh dấu', 'ok');
      }
      mark.onclick = function () {
        if (p.learned.indexOf(l.id) >= 0) setLearned(false);
        else if (!terms.length) setLearned(true); // bài chưa gắn từ nào thì không có gì để hỏi
        else openCheck();
      };
      drawMark();

      // ---------- Kiểm tra nhanh ----------
      var check = document.getElementById('self-check'), checkMsg = document.getElementById('check-msg'), qs = [], opened = [];
      function showCheck(on) {
        check.hidden = !on;
        // Đang trả lời thì không nhìn được bài. Đóng lại thì trả về đúng những khối đang mở lúc trước
        if (on) opened = ['guide', 'reading', 'after', 'mark'].filter(function (x) { return !document.getElementById(x).hidden; });
        opened.forEach(function (x) { document.getElementById(x).hidden = on; });
      }
      function openCheck() {
        var r = TL.rng(TL.newSeed());
        qs = l.termIds.map(TL.term).filter(Boolean).map(function (t, i) { return TL.termQuestion(t, i % 2 ? 'en' : 'vi', r); });
        TL.fillList(document.getElementById('check-list'), qs.map(function (q, i) {
          var box = TL.fromTemplate('tpl-check-q', { text: (i + 1) + '. ' + q.text });
          TL.fillList(box.querySelector('[data-opts]'), q.options.map(function (o, k) {
            var label = TL.fromTemplate('tpl-check-opt', { text: o }), radio = label.querySelector('input');
            radio.name = 'c' + i;
            radio.value = k;
            return label;
          }));
          return box;
        }));
        checkMsg.hidden = true;
        showCheck(true);
        document.getElementById('h-check').focus();
      }
      document.getElementById('check-back').onclick = function () { showCheck(false); mark.focus(); };
      check.onsubmit = function (e) {
        e.preventDefault();
        var picked = qs.map(function (q, i) { var x = check.querySelector('[name=c' + i + ']:checked'); return x ? Number(x.value) : -1; });
        checkMsg.hidden = false;
        if (picked.indexOf(-1) >= 0) { checkMsg.className = 'notice warn'; checkMsg.textContent = 'Bạn còn câu chưa trả lời.'; return; }
        var wrong = qs.filter(function (q, i) { return picked[i] !== q.answer; });
        if (!wrong.length) { showCheck(false); setLearned(true); return; }
        // Không chỉ câu nào sai ngay tại đây, để người học quay lại bài tìm chứ không bấm dò
        wrong.forEach(function (q) { TL.fc.fail(user.id, q.term); });
        TL.save();
        showCheck(false);
        TL.toast('Sai ' + wrong.length + '/' + qs.length + ' câu. Đọc lại bài rồi thử lại, từ sai đã vào flashcard.', 'bad');
        mark.focus();
      };

      // Bài 5 bước: giấu văn bản và nghĩa cho tới khi học xong, để người học tự đoán
      function showReading(on) {
        document.getElementById('reading').hidden = !on;
        document.getElementById('after').hidden = !on;
      }
      document.getElementById('guide').hidden = !guide;
      showReading(!guide);
      if (guide) TL.startGuide(l, guide, function (missed) {
        if (p.learned.indexOf(l.id) < 0) p.learned.push(l.id);
        missed.map(TL.term).forEach(function (t) { if (t) TL.fc.fail(user.id, t.id); }); // từ quên thì ôn lại hôm nay
        TL.markSeen(user.id);
        TL.save();
        drawMark();
        showReading(true);
        TL.toast('Đã học xong bài', 'ok');
      });
    }
  });
})();
