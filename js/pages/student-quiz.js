/* Sinh viên: kiểm tra từ vựng theo level (quiz.html?topic=...&level=...).
   Không có topic/level: hiện màn chọn level.
   Đáp án đúng chỉ hiện sau khi nộp. Khung trang ở pages/student/quiz.html */
(function () {
  var q = new URLSearchParams(location.search);
  var topic = q.get('topic'), level = Number(q.get('level'));
  var picking = !TL.topic(topic) || !(level >= 1 && level <= 3);
  var user, p, qs = [], need = 0, running = false, started = false, cur = 0, ans = [];

  function show(id) { // chỉ hiện 1 trong 4 màn con
    ['picker', 'locked', 'runner', 'result'].forEach(function (x) { document.getElementById(x).hidden = x !== id; });
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  // ---------- a) Màn chọn level ----------
  function drawPicker() {
    show('picker');
    TL.fillList(document.getElementById('picker'), TL.db.topics.map(function (t) {
      var card = TL.fromTemplate('tpl-topic', { name: t.name }), box = card.querySelector('[data-levels]');
      [1, 2, 3].forEach(function (lv) {
        var s = TL.levelStatus(user.id, t.id, lv), best = p.quiz[TL.quizKey(t.id, lv)], el;
        if (s === 'locked') {
          el = document.createElement('span');
          el.className = 'btn';
          el.setAttribute('aria-disabled', 'true');
          var lock = document.createElement('span');
          lock.className = 'ico i-lock';
          lock.setAttribute('aria-hidden', 'true');
          el.append(lock, 'Level ' + lv);
        } else {
          el = document.createElement('a');
          el.className = 'btn' + (s === 'done' ? '' : ' primary');
          el.href = 'quiz.html?topic=' + encodeURIComponent(t.id) + '&level=' + lv;
          el.textContent = 'Level ' + lv + (best !== undefined ? ' · ' + best + '%' : '');
        }
        box.append(el);
      });
      return card;
    }));
  }

  // ---------- c) Đang làm bài ----------
  function answeredCount() { return ans.filter(function (v) { return v >= 0; }).length; }
  function drawRunner() {
    show('runner');
    var x = qs[cur], last = cur === qs.length - 1;
    setText('q-pos', 'Câu ' + (cur + 1) + ' / ' + qs.length);
    setText('q-right', 'Đã trả lời ' + answeredCount() + ' câu');
    TL.setBar(document.getElementById('q-bar'), answeredCount() / qs.length * 100);
    setText('q-text', x.text);

    TL.fillList(document.getElementById('q-opts'), x.options.map(function (o, i) {
      var b = TL.fromTemplate('tpl-opt', { key: 'ABCD'[i], text: o });
      b.dataset.o = i;
      if (i === ans[cur]) b.classList.add('sel');
      b.setAttribute('aria-pressed', i === ans[cur]);
      return b;
    }));

    document.getElementById('prev').disabled = cur === 0;
    document.getElementById('next').hidden = last;
    document.getElementById('next').textContent = ans[cur] < 0 ? 'Để sau' : 'Câu tiếp';
    document.getElementById('finish').hidden = !last;

    TL.fillList(document.getElementById('q-nav'), qs.map(function (y, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = i + 1;
      b.dataset.q = i;
      b.setAttribute('aria-label', 'Câu ' + (i + 1) + (ans[i] >= 0 ? ', đã trả lời' : ', chưa trả lời'));
      if (ans[i] >= 0) b.classList.add('done');
      if (i === cur) { b.classList.add('on'); b.setAttribute('aria-current', 'step'); }
      return b;
    }));
  }

  // ---------- d) Kết quả ----------
  // Vì sao sai: đáp án đã chọn là nghĩa (hoặc tên tiếng Anh) của một từ khác, chỉ ra từ đó
  function whyWrong(text, right) {
    var same = TL.db.terms.filter(function (t) { return t.id !== right.id && (t.vi === text || t.en === text); });
    var t = same.filter(function (x) { return x.topic === right.topic; })[0] || same[0];
    if (!t) return '';
    return t.vi === text ? '"' + t.vi + '" là nghĩa của "' + t.en + '", không phải "' + right.en + '".'
      : '"' + t.en + '" nghĩa là "' + t.vi + '", không phải "' + right.vi + '".';
  }
  // Xem lại câu sai: câu trả lời của bạn, đáp án đúng, vì sao sai, câu ví dụ và bài học có dạy từ đó
  function drawWrong() {
    var wrong = [];
    qs.forEach(function (x, i) { if (ans[i] !== x.answer) wrong.push({ q: x, mine: ans[i] }); });
    document.getElementById('review').hidden = !wrong.length;
    setText('review-count', wrong.length);
    TL.fillList(document.getElementById('review-list'), wrong.map(function (w) {
      var term = TL.term(w.q.term), mine = w.mine < 0 ? '' : w.q.options[w.mine];
      var li = TL.fromTemplate('tpl-wrong', {
        text: w.q.text, mine: mine || '(bỏ trống)', right: w.q.options[w.q.answer], why: mine && whyWrong(mine, term), ex: 'Ví dụ: ' + term.ex
      });
      li.querySelector('[data-say]').dataset.say = term.ex;
      var lesson = TL.lessonsOf(topic).filter(function (l) { return l.termIds.indexOf(w.q.term) >= 0; })[0];
      var a = li.querySelector('a');
      a.href = lesson ? 'lesson.html?id=' + encodeURIComponent(lesson.id) : 'terms.html?q=' + encodeURIComponent(term.en);
      a.textContent = lesson ? 'Ôn lại bài "' + lesson.title + '"' : 'Xem trong Thuật ngữ';
      return li;
    }));
  }
  function finish() {
    running = false;
    TL.busyExam = false;
    document.body.classList.remove('exam');
    var right = {}, n = 0;
    qs.forEach(function (x, i) { right[x.term] = ans[i] === x.answer; if (right[x.term]) n++; });
    var pct = Math.round(n / qs.length * 100), pass = pct >= TL.passScore();
    if (!started) TL.startTry(user.id, topic, level); // nộp bài trắng cũng là một lượt
    TL.finishTry(user.id, topic, level, pct, right);

    show('result');
    setText('quiz-title', 'Kết quả kiểm tra');
    setText('quiz-sub', 'Level ' + level + ' · ' + TL.topic(topic).name);
    var icon = document.getElementById('r-icon');
    icon.className = 'state-icon ' + (pass ? 'is-pass' : 'is-warn');
    icon.innerHTML = '<span class="ico ' + (pass ? 'i-check' : 'i-alert') + '"></span>';
    setText('r-score', 'Bạn đúng ' + n + ' / ' + qs.length + ' câu (' + pct + '%)');
    drawWrong();
    setText('r-cards-n', qs.length - n);

    // Đạt: mời học bài của level sau, không mời thi tiếp. Chưa đạt: ôn từ sai rồi mới làm lại
    var next = document.getElementById('r-next'), again = document.getElementById('r-again');
    var passed = TL.levelPassed(user.id, topic, level), gate = TL.quizGate(user.id, topic, level);
    again.href = location.pathname.split('/').pop() + location.search;
    again.hidden = !!gate;
    document.querySelector('#r-cards a').hidden = !!gate; // nút chính đã dẫn tới flashcard rồi
    if (passed && level < 3) {
      var lesson = TL.lessonsOf(topic, level + 1)[0];
      setText('r-text', pass ? 'Đã mở Level ' + (level + 1) + '. Học bài mới trước, rồi hãy kiểm tra tiếp.' : 'Lượt này chưa đạt, nhưng level này bạn đã qua từ trước nên không bị khóa lại.');
      if (lesson) { next.href = 'lesson.html?id=' + encodeURIComponent(lesson.id); next.textContent = 'Học: ' + lesson.title; }
    } else if (passed) {
      setText('r-text', TL.topicDone(user.id, topic) ? 'Bạn đã hoàn thành chủ đề này.' : 'Bạn đã qua cả 3 level. Học nốt các bài còn lại để hoàn thành chủ đề.');
    } else {
      setText('r-text', 'Cần từ ' + TL.passScore() + '% để qua level. Ôn các từ sai bên dưới bằng flashcard, xong thì làm lại được với đề khác.');
      if (gate) { next.href = gate.href; next.textContent = gate.cta; }
    }
    window.scrollTo(0, 0);
  }

  TL.page({
    // Rỗng: đã chọn level nhưng level đó chưa có câu hỏi (hoặc hệ thống chưa có chủ đề)
    isEmpty: function () {
      if (picking) return TL.db.topics.length === 0;
      return TL.quizQuestions(topic, level).length === 0;
    },
    render: function (u) {
      user = u; p = TL.progress(user.id);
      if (picking) { drawPicker(); return; }
      var gate = TL.quizGate(user.id, topic, level);
      if (gate) {
        show('locked');
        setText('locked-title', gate.title);
        setText('locked-text', gate.text);
        var a = document.getElementById('locked-link');
        a.href = gate.href;
        a.textContent = gate.cta;
        return;
      }
      qs = TL.quizQuestions(topic, level, TL.newSeed()); // mỗi lần làm là một đề khác
      need = Math.ceil(qs.length * TL.passScore() / 100);
      ans = qs.map(function () { return -1; });
      cur = 0;
      running = true;
      TL.busyExam = true; // đang thi: tắt ô tìm nhanh (js/search.js)
      document.body.classList.add('exam');
      setText('quiz-sub', 'Kiểm tra Level ' + level + ' · ' + TL.topic(topic).name + '. Đạt từ ' + TL.passScore() + '% (' + need + '/' + qs.length + ' câu)' +
        (level < 3 ? ' để mở Level ' + (level + 1) + '.' : ' để hoàn thành chủ đề.'));
      drawRunner();
    }
  });

  // ---------- Sự kiện (gắn 1 lần cho cả khung bài làm) ----------
  // Vẽ lại câu hỏi làm mất con trỏ bàn phím, nên phải đặt lại vào nút hợp lý kế tiếp
  function focusOn(sel) {
    var el = sel.split(', ').map(function (x) { return document.querySelector('#runner ' + x); }).filter(Boolean)[0];
    if (el) el.focus({ preventScroll: true });
  }
  function pick(i) {
    if (i >= qs[cur].options.length) return;
    if (!started) { started = true; TL.startTry(user.id, topic, level); }
    ans[cur] = i;
    drawRunner();
    focusOn('.opt.sel');
  }
  // Phím 1-4 chọn đáp án; Enter khi đã chọn thì sang câu
  document.addEventListener('keydown', function (e) {
    if (!running || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .modal-back')) return;
    if (/^[1-4]$/.test(e.key)) { e.preventDefault(); pick(e.key - 1); }
    if (e.key === 'Enter' && e.target.matches('.opt.sel')) { e.preventDefault(); document.getElementById(cur === qs.length - 1 ? 'finish' : 'next').click(); }
  });
  // Đang làm dở mà rời trang thì hỏi lại, vì bài kiểm tra chưa nộp sẽ mất
  TL.warnUnsaved(function () { return running && ans.some(function (v) { return v >= 0; }); });

  document.getElementById('runner').addEventListener('click', function (e) {
    var o = e.target.closest('[data-o]'), n = e.target.closest('[data-q]'), id = e.target.closest('button') && e.target.closest('button').id;
    if (o) pick(Number(o.dataset.o));
    else if (n) { cur = Number(n.dataset.q); drawRunner(); focusOn('#q-nav [aria-current]'); }
    else if (id === 'prev') { cur--; drawRunner(); focusOn('.opt.sel, .opt'); }
    else if (id === 'next') { cur++; drawRunner(); focusOn('.opt.sel, .opt'); }
    else if (id === 'finish') {
      var left = ans.filter(function (v) { return v < 0; }).length;
      if (!left) {
        TL.confirm({ title: 'Nộp bài kiểm tra?', message: 'Nộp rồi không sửa được. Chưa chắc câu nào thì bấm số câu để xem lại.', ok: 'Nộp bài', cancel: 'Xem lại' }).then(function (yes) { if (yes) finish(); });
        return;
      }
      TL.confirm({ title: 'Nộp khi còn câu trống?', message: 'Bạn còn ' + left + ' câu chưa trả lời, câu trống tính là sai.', ok: 'Vẫn nộp', cancel: 'Làm tiếp' }).then(function (yes) {
        if (yes) { finish(); return; }
        cur = ans.indexOf(-1); // đưa về câu trống đầu tiên
        drawRunner();
      });
    }
  });
})();
