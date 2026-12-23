/* Sinh viên: kiểm tra từ vựng theo level (quiz.html?topic=...&level=...).
   Không có topic/level: hiện màn chọn level. Khung trang ở pages/student/quiz.html */
(function () {
  var q = new URLSearchParams(location.search);
  var topic = q.get('topic'), level = Number(q.get('level'));
  var picking = !TL.topic(topic) || !(level >= 1 && level <= 3);
  var user, p, qs = [], need = 0, running = false, cur = 0, ans = [], checked = [];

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
  function rightCount() { return qs.filter(function (x, i) { return checked[i] && ans[i] === x.answer; }).length; }
  function drawRunner() {
    show('runner');
    var x = qs[cur], c = checked[cur], last = cur === qs.length - 1;
    setText('q-pos', 'Câu ' + (cur + 1) + ' / ' + qs.length);
    setText('q-right', 'Đã đúng ' + rightCount() + ' câu');
    TL.setBar(document.getElementById('q-bar'), checked.filter(Boolean).length / qs.length * 100);
    setText('q-text', x.text);

    TL.fillList(document.getElementById('q-opts'), x.options.map(function (o, i) {
      var b = TL.fromTemplate('tpl-opt', { key: 'ABCD'[i], text: o });
      b.dataset.o = i;
      if (c) b.classList.add(i === x.answer ? 'ok' : i === ans[cur] ? 'bad' : 'x');
      else if (i === ans[cur]) b.classList.add('sel');
      b.setAttribute('aria-pressed', i === ans[cur]);
      b.disabled = c;
      // Chấm rồi thì thay chữ A-D bằng dấu đúng / sai, không chỉ dựa vào màu
      if (c && (i === x.answer || i === ans[cur])) {
        var ic = document.createElement('span');
        ic.className = 'ico ' + (i === x.answer ? 'i-check' : 'i-x');
        b.querySelector('.key').replaceChildren(ic);
      }
      return b;
    }));

    var fb = document.getElementById('q-feedback');
    fb.hidden = !c;
    if (c) {
      var ok = ans[cur] === x.answer;
      fb.className = 'notice mt ' + (ok ? 'ok' : 'bad');
      fb.textContent = ok ? 'Chính xác!' : 'Chưa đúng. Đáp án đúng là: ' + x.options[x.answer];
    }
    document.getElementById('prev').disabled = cur === 0;
    document.getElementById('check').disabled = ans[cur] < 0;
    document.getElementById('check').hidden = c;
    document.getElementById('skip').hidden = c;
    document.getElementById('skip').textContent = last ? 'Nộp bài' : 'Bỏ qua';
    document.getElementById('next').hidden = !c || last;
    document.getElementById('finish').hidden = !c || !last;

    TL.fillList(document.getElementById('q-nav'), qs.map(function (y, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = i + 1;
      b.dataset.q = i;
      b.setAttribute('aria-label', 'Câu ' + (i + 1));
      if (i === cur) { b.classList.add('on'); b.setAttribute('aria-current', 'step'); }
      if (checked[i]) b.classList.add(ans[i] === y.answer ? 'ok' : 'bad');
      return b;
    }));
  }

  // ---------- d) Kết quả ----------
  // Xem lại câu sai: câu trả lời của bạn, đáp án đúng, và bài học có dạy từ đó
  function drawWrong() {
    var wrong = [];
    qs.forEach(function (x, i) { if (ans[i] !== x.answer) wrong.push({ q: x, mine: ans[i] }); });
    document.getElementById('review').hidden = !wrong.length;
    setText('review-count', wrong.length);
    TL.fillList(document.getElementById('review-list'), wrong.map(function (w) {
      var li = TL.fromTemplate('tpl-wrong', {
        text: w.q.text, mine: w.mine < 0 ? '(bỏ trống)' : w.q.options[w.mine], right: w.q.options[w.q.answer]
      });
      var lesson = TL.lessonsOf(topic, level).filter(function (l) { return l.termIds.indexOf(w.q.term) >= 0; })[0];
      var a = li.querySelector('a');
      a.href = lesson ? 'lesson.html?id=' + encodeURIComponent(lesson.id) : 'terms.html?q=' + encodeURIComponent(TL.term(w.q.term).en);
      a.textContent = lesson ? 'Ôn lại bài "' + lesson.title + '"' : 'Xem trong Thuật ngữ';
      return li;
    }));
  }
  function finish() {
    running = false;
    var right = qs.filter(function (x, i) { return ans[i] === x.answer; }).length;
    var pct = Math.round(right / qs.length * 100);
    var key = TL.quizKey(topic, level), was = p.quiz[key];
    p.quiz[key] = Math.max(was === undefined ? 0 : was, pct); // giữ điểm cao nhất
    var pass = pct >= TL.passScore();

    show('result');
    setText('quiz-title', 'Kết quả kiểm tra');
    setText('quiz-sub', 'Level ' + level + ' · ' + TL.topic(topic).name);
    var icon = document.getElementById('r-icon');
    icon.className = 'state-icon ' + (pass ? 'is-pass' : 'is-warn');
    icon.innerHTML = '<span class="ico ' + (pass ? 'i-check' : 'i-alert') + '"></span>';
    setText('r-score', 'Bạn đúng ' + right + ' / ' + qs.length + ' câu (' + pct + '%)');
    // Ghi từng từ đúng / sai (từ được hỏi 2 lần thì phải đúng cả 2 mới tính là thuộc)
    var byTerm = {};
    qs.forEach(function (x, i) { if (ans[i] >= 0) byTerm[x.term] = byTerm[x.term] !== false && ans[i] === x.answer; });
    TL.recordTerms(user.id, byTerm);
    TL.save();
    drawWrong();
    var bad = Object.keys(byTerm).filter(function (id) { return !byTerm[id]; }).length;
    document.getElementById('r-cards').hidden = !bad;
    setText('r-cards-n', bad);
    setText('r-text', pass ? (level < 3 ? 'Đã mở Level ' + (level + 1) + '.' : 'Bạn đã hoàn thành chủ đề này.') : 'Cần từ ' + TL.passScore() + '% để qua level. Ôn lại bài học rồi thử lại.');
    var next = document.getElementById('r-next');
    if (pass && level < 3) {
      next.href = 'quiz.html?topic=' + encodeURIComponent(topic) + '&level=' + (level + 1);
      next.textContent = 'Làm kiểm tra Level ' + (level + 1);
    }
    document.getElementById('r-again').href = location.pathname.split('/').pop() + location.search;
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
      if (level > TL.unlockedLevel(user.id, topic)) {
        show('locked');
        setText('locked-text', 'Đạt từ ' + TL.passScore() + '% bài kiểm tra Level ' + (level - 1) + ' để mở.');
        var a = document.getElementById('locked-link');
        a.href = 'quiz.html?topic=' + encodeURIComponent(topic) + '&level=' + (level - 1);
        a.textContent = 'Làm bài kiểm tra Level ' + (level - 1);
        return;
      }
      qs = TL.quizQuestions(topic, level, TL.newSeed()); // mỗi lần làm là một đề khác
      need = Math.ceil(qs.length * TL.passScore() / 100);
      ans = qs.map(function () { return -1; });
      checked = qs.map(function () { return false; });
      cur = 0;
      running = true;
      setText('quiz-sub', 'Kiểm tra Level ' + level + ' · ' + TL.topic(topic).name + '. Đạt từ ' + TL.passScore() + '% (' + need + '/' + qs.length + ' câu)' +
        (level < 3 ? ' để mở Level ' + (level + 1) + '.' : ' để hoàn thành chủ đề.'));
      drawRunner();
    }
  });

  // ---------- Sự kiện (gắn 1 lần cho cả khung bài làm) ----------
  // Vẽ lại câu hỏi làm mất con trỏ bàn phím, nên phải đặt lại vào nút hợp lý kế tiếp
  function focusOn(sel) {
    var el = document.querySelector('#runner ' + sel.split(', ').join(', #runner '));
    if (el) el.focus({ preventScroll: true });
  }
  function pick(i) {
    if (checked[cur] || i >= qs[cur].options.length) return;
    ans[cur] = i;
    drawRunner();
    focusOn('.opt.sel');
  }
  // Phím 1-4 chọn đáp án; Enter khi đã chọn thì kiểm tra, đã chấm thì sang câu
  document.addEventListener('keydown', function (e) {
    if (!running || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .modal-back')) return;
    if (/^[1-4]$/.test(e.key)) { e.preventDefault(); pick(e.key - 1); }
    if (e.key === 'Enter' && e.target.matches('.opt.sel')) { e.preventDefault(); document.getElementById('check').click(); }
  });
  // Đang làm dở mà rời trang thì hỏi lại, vì bài kiểm tra chưa nộp sẽ mất
  TL.warnUnsaved(function () { return running && ans.some(function (v) { return v >= 0; }); });

  document.getElementById('runner').addEventListener('click', function (e) {
    var o = e.target.closest('[data-o]'), n = e.target.closest('[data-q]'), id = e.target.closest('button') && e.target.closest('button').id;
    if (o) pick(Number(o.dataset.o));
    else if (n) { cur = Number(n.dataset.q); drawRunner(); focusOn('#q-nav [aria-current]'); }
    else if (id === 'check') { checked[cur] = true; drawRunner(); focusOn('#next:not([hidden]), #finish:not([hidden])'); }
    else if (id === 'prev') { cur--; drawRunner(); focusOn('.opt:not(:disabled), #next'); }
    else if (id === 'next' || (id === 'skip' && cur < qs.length - 1)) { cur++; drawRunner(); focusOn('.opt:not(:disabled), #next'); }
    else if (id === 'finish' || id === 'skip') {
      var left = ans.filter(function (v) { return v < 0; }).length;
      if (!left) { finish(); return; }
      TL.confirm({ title: 'Nộp khi còn câu trống?', message: 'Bạn còn ' + left + ' câu chưa trả lời, câu trống tính là sai.', ok: 'Vẫn nộp', cancel: 'Làm tiếp' }).then(function (yes) {
        if (yes) { finish(); return; }
        cur = ans.indexOf(-1); // đưa về câu trống đầu tiên
        drawRunner();
      });
    }
  });
})();
