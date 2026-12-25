/* Bài học 5 bước. Khung từng bước viết sẵn trong pages/student/lesson.html (id="guide"),
   nội dung lấy từ js/guides.js. student-lesson.js gọi TL.startGuide khi bài có 5 bước. */
(function () {
  var guide, lesson, onFinish;
  var step, reached;           // bước đang mở, bước xa nhất đã tới (0..4)
  var heard, played, stopTalk; // bước 2: đã qua phần nghe chưa, đã nghe trọn chưa, hàm dừng khi đang đọc
  var lines, line, wrong;      // bước 2: các câu, câu đang đọc, đáp án đã chọn sai
  var queue, picked, result;   // bước 4: câu còn phải làm, từ đã xếp, kết quả câu này ('' | 'ok' | 'bad')
  var typo;                    // bước 4: gõ gần đúng thì ghi sai chỗ nào, rỗng nếu không phải lỗi chính tả
  var missed;                  // thuật ngữ trả lời sai ở bước 4, cuối bài đưa vào lượt ôn
  var turn, said, checked, grade;     // bước 5: lượt nói, câu đã nói, đã bấm trả lời chưa, kết quả chấm

  function $(id) { return document.getElementById(id); }
  function show(id, on) { $(id).hidden = !on; }
  function plain(s) { return s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim(); }

  // Ô phản hồi xanh / đỏ dùng chung cho các bước
  function feedback(id, ok, title, text) {
    var box = $(id);
    box.className = 'notice mt-s ' + (ok ? 'ok' : 'bad');
    box.querySelector('strong').textContent = title;
    box.querySelector('span').textContent = text;
    box.hidden = false;
  }
  function bubble(who, en, me) {
    var li = TL.fromTemplate('tpl-g-line', { who: who, en: en });
    if (me) li.classList.add('me');
    li.querySelector('[data-say]').dataset.say = en;
    return li;
  }
  function option(text) { return TL.fromTemplate('tpl-g-opt', { text: text }); }

  // ---------- Chuyển bước ----------
  function open(n, keepFocus) {
    quiet(); // rời bước 2 giữa chừng thì ngừng đọc
    step = n;
    reached = Math.max(reached, n);
    document.querySelectorAll('#g-steps button').forEach(function (b, i) {
      b.disabled = i > reached;
      b.className = i === step ? 'on' : i < reached ? 'done' : '';
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-step]').forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
    [drawFirst, drawTalk, drawPatterns, drawRecall, drawTurn][n]();
    if (keepFocus) return;
    focusTitle(document.querySelector('[data-step="' + n + '"]'));
    window.scrollTo(0, 0);
  }

  // Con trỏ về tiêu đề đang hiện để trình đọc màn hình biết đã sang phần mới
  function focusTitle(box) {
    Array.prototype.filter.call(box.querySelectorAll('h2'), function (h) { return h.offsetParent; })[0].focus({ preventScroll: true });
  }

  // ---------- Bước 1: vào việc ----------
  function drawFirst() {
    if ($('g-first').children.length) return; // quay lại xem thì giữ lựa chọn cũ
    TL.fillList($('g-first'), guide.first.map(function (o) { return option(o.en); }));
  }
  function pickFirst(btn, i) {
    var o = guide.first[i];
    $('g-first').querySelectorAll('.opt').forEach(function (b) { b.classList.remove('ok', 'bad'); });
    btn.classList.add(o.ok ? 'ok' : 'bad');
    feedback('g-first-fb', o.ok, o.react, o.why);
    show('g-first-next', !!o.ok);
  }

  // ---------- Bước 2a: nghe cả cuộc nói chuyện, chưa có chữ ----------
  function drawListen() {
    show('g-listen', !heard);
    show('g-read', heard);
    if (heard) return;
    $('g-play-text').textContent = stopTalk ? 'Dừng' : played ? 'Nghe lại' : 'Nghe cuộc nói chuyện';
    if (!stopTalk) $('g-now').textContent = '';
    if ($('g-main').children.length) return; // giữ câu đã chọn khi nghe lại
    $('g-main-ask').textContent = guide.listen.ask;
    TL.fillList($('g-main'), guide.listen.options.map(function (o) { return option(o.text); }));
  }
  function quiet() { if (stopTalk) stopTalk(); }
  function play() {
    if (stopTalk) { quiet(); return; }
    function over() { stopTalk = null; drawListen(); }
    stopTalk = TL.speakTalk(lines, {
      line: function (i) { $('g-now').textContent = lines[i].who + ' đang nói (câu ' + (i + 1) + '/' + lines.length + ')'; },
      end: function () { played = true; over(); },
      stop: over,
      fail: function () { over(); readNow(); TL.toast('Máy này chưa đọc được tiếng Anh, nên hiện chữ luôn', 'bad'); }
    });
    if (heard) stopTalk = null; // máy không đọc được nên đã chuyển sang phần chữ
    else { $('g-now').textContent = 'Đang chuẩn bị giọng đọc...'; drawListen(); }
  }
  function pickMain(btn, i) {
    var o = guide.listen.options[i];
    $('g-main').querySelectorAll('.opt').forEach(function (b) { b.classList.remove('ok', 'bad'); });
    btn.classList.add(o.ok ? 'ok' : 'bad');
    feedback('g-main-fb', o.ok, o.ok ? 'Đúng rồi.' : 'Chưa phải.', o.why);
    show('g-main-next', !!o.ok);
    show('g-no-sound', !o.ok);
  }
  function readNow() {
    quiet();
    heard = true;
    drawTalk();
    focusTitle($('g-read'));
    window.scrollTo(0, 0);
  }

  // ---------- Bước 2b: đọc từng câu, đoán nghĩa ----------
  // Văn bản mẫu mỗi dòng một câu "Tên: lời nói"
  function readLines() {
    return lesson.text.split('\n').filter(function (s) { return s.trim(); }).map(function (s) {
      var m = /^([A-Z][\w. ]{0,20}):\s*(.+)$/.exec(s), en = m ? m[2] : s;
      return { who: m ? m[1] : '', en: en, word: guide.words.filter(function (w) { return en.indexOf(w.line) >= 0; })[0] };
    });
  }
  function drawTalk() {
    drawListen();
    if (!heard) return;
    var done = line >= lines.length, now = done ? null : lines[line], asking = !!now && !!now.word;
    TL.fillList($('g-talk'), lines.slice(0, line + 1).map(function (l, i) {
      var li = bubble(l.who, l.en, l.who === guide.me);
      if (l.word) {
        // TL.wordRe tìm nguyên từ; ghép bằng nút chữ nên không cần innerHTML
        var m = TL.wordRe([l.word.term], 'i').exec(l.en), at = m.index + m[1].length, mark = document.createElement('mark');
        mark.className = 'g-word';
        mark.textContent = m[2];
        li.querySelector('[data-f="en"]').replaceChildren(l.en.slice(0, at), mark, l.en.slice(at + m[2].length));
        if (i < line) li.querySelector('[data-f="vi"]').textContent = l.word.term + ': ' + l.word.vi;
      }
      return li;
    }));
    show('g-ask', asking);
    show('g-line', !done && !asking);
    show('g-talk-done', done);
    if (!asking) return;
    $('g-ask-word').textContent = now.word.term;
    TL.fillList($('g-means'), now.word.options.map(function (o) {
      var b = option(o);
      if (wrong.indexOf(o) >= 0) b.classList.add('bad');
      return b;
    }));
    if (wrong.length) feedback('g-means-fb', false, 'Chưa phải.', now.word.hint); else show('g-means-fb', false);
  }
  function nextLine() {
    line++; wrong = [];
    drawTalk();
    // Nút vừa bấm đã bị vẽ lại: đưa con trỏ tới việc kế tiếp để dùng bàn phím liền mạch
    var to = line >= lines.length ? $('g-talk-next') : lines[line].word ? $('g-means').firstElementChild : $('g-line-btn');
    to.focus();
  }
  function pickMeaning(i) {
    var w = lines[line].word, o = w.options[i];
    if (o === w.vi) { nextLine(); return; }
    if (wrong.indexOf(o) < 0) wrong.push(o);
    drawTalk();
    $('g-means').children[i].focus();
  }

  // ---------- Bước 3: mẫu câu của mình ----------
  function mine() {
    var mate = $('g-mate').value.trim(), title = $('g-title').value;
    return {
      name: $('g-name').value.trim() || 'tên bạn', co: $('g-co').value.trim() || 'công ty',
      mate: title + ' ' + (mate || 'tên'), he: title === 'Ms.' ? 'She' : 'He', role: $('g-role').value
    };
  }
  // Đổi {name}, {co}... thành thông tin đã nhập. Trả về danh sách [chữ, có phải chỗ điền không]
  function fill(en) {
    var me = mine();
    return en.split(/(\{\w+\})/).filter(Boolean).map(function (s) {
      return s[0] === '{' ? [me[s.slice(1, -1)], true] : [s, false];
    });
  }
  function drawPatterns() {
    TL.fillList($('g-patterns'), guide.patterns.map(function (p) {
      var li = TL.fromTemplate('tpl-g-pattern', { use: p.use, note: p.note });
      TL.fillList(li.querySelector('[data-f="en"]'), fill(p.en).map(function (part) {
        var el = document.createElement(part[1] ? 'b' : 'span');
        el.textContent = part[0];
        return el;
      }));
      return li;
    }));
    var full = ['g-name', 'g-co', 'g-mate'].every(function (id) { return $(id).value.trim(); });
    $('g-patterns-next').disabled = !full;
    show('g-patterns-msg', !full);
  }

  // ---------- Bước 4: nhớ lại ----------
  function drawRecall() {
    var done = !queue.length;
    show('g-recall', !done);
    show('g-recall-done', done);
    if (done) return;
    var q = guide.recall[queue[0]], tiles = !!q.tiles;
    $('g-left').textContent = queue.length;
    $('g-recall-ask').textContent = q.ask;
    show('g-tiles', tiles);
    show('g-gap', !tiles);
    if (tiles) {
      TL.fillList($('g-out'), picked.map(function (k) { return tile(q.tiles[k]); }));
      TL.fillList($('g-in'), q.tiles.map(function (w, k) {
        var b = tile(w);
        b.disabled = picked.indexOf(k) >= 0;
        return b;
      }));
    } else {
      $('g-before').textContent = q.before;
      $('g-first-letters').textContent = q.answer.split(' ').map(function (w) { return w[0] + '…'; }).join(' ');
      $('g-after').textContent = q.after;
      $('g-typed').readOnly = !!result;
    }
    if (result) feedback('g-recall-fb', result === 'ok', result === 'ok' ? 'Đúng rồi.' : typo ? 'Sai chính tả: ' + typo + '. Câu này sẽ quay lại.' : 'Chưa đúng. Câu này sẽ quay lại.', sentence(q));
    else show('g-recall-fb', false);
    show('g-check', !result);
    show('g-giveup', !result);
    show('g-recall-next', !!result);
  }
  function tile(word) { return TL.fromTemplate('tpl-g-tile', { word: word }); }
  function sentence(q) { return q.tiles ? q.answer + '.' : (q.before + ' ' + q.answer + ' ' + q.after).replace(' !', '!'); }
  function check(giveUp) {
    if (result) return;
    var q = guide.recall[queue[0]];
    var text = q.tiles ? picked.map(function (k) { return q.tiles[k]; }).join(' ') : $('g-typed').value;
    if (!giveUp && !plain(text)) return; // chưa trả lời gì thì chưa chấm
    result = !giveUp && plain(text) === plain(q.answer) ? 'ok' : 'bad';
    typo = result === 'bad' && !giveUp && !q.tiles ? TL.typoOf(plain(text), q.answer) : '';
    if (result === 'bad' && q.term && missed.indexOf(q.term) < 0) missed.push(q.term);
    drawRecall();
    $('g-recall-next').focus();
  }
  function nextRecall() {
    var k = queue.shift();
    if (result === 'bad') queue.push(k);
    result = ''; picked = [];
    $('g-typed').value = '';
    drawRecall();
    if (!queue.length) $('g-recall-done').querySelector('button').focus();
    else if (guide.recall[queue[0]].tiles) $('g-in').firstElementChild.focus();
    else $('g-typed').focus();
  }

  // ---------- Bước 5: tự nói ----------
  function drawTurn() {
    var done = turn >= guide.turns.length;
    show('g-speak', !done);
    show('g-finish', done);
    if (done) return;
    var t = guide.turns[turn], chat = [];
    guide.turns.slice(0, turn + 1).forEach(function (x, i) {
      chat.push(bubble(guide.partner, x.en));
      if (i < turn) chat.push(bubble('Bạn', said[i], true));
    });
    TL.fillList($('g-chat'), chat);
    $('g-job').textContent = t.job;
    drawChecks();
  }
  function note(kind, title, text) { return TL.fromTemplate('tpl-g-note-' + kind, { title: title, text: text }); }
  function typoText(t) { return '"' + t.wrong + '" phải viết là "' + t.right + '" (' + t.how + ').'; }
  function drawChecks() {
    grade = checked ? TL.gradeSentence($('g-said').value.trim(), guide.turns[turn], guide.spell, [$('g-name').value, $('g-co').value, $('g-mate').value]) : null;
    var ok = !!grade && grade.ok, notes = [];
    if (grade) {
      feedback('g-said-fb', ok, ok ? guide.partner + ' hiểu bạn.' : 'Còn thiếu ý.', ok && grade.typos.length ? 'Câu đủ ý, chỉ sai chính tả.' : '');
      grade.typos.forEach(function (t) { notes.push(note('typo', 'Sai chính tả:', typoText(t))); });
      grade.ideas.forEach(function (x) {
        var li = note(x.ok ? 'ok' : 'missing', x.ok ? 'Đã có:' : 'Còn thiếu:', x.label);
        if (x.maybe) li.append(' Có phải bạn định viết "' + x.maybe.right + '"? Bạn đang viết "' + x.maybe.wrong + '".');
        notes.push(li);
      });
      grade.tips.forEach(function (t) { notes.push(note('tip', 'Tự nhiên hơn:', t)); });
    } else show('g-said-fb', false);
    TL.fillList($('g-checks'), notes);
    show('g-checks', checked);
    show('g-send', !ok);
    show('g-hint', !ok);
    show('g-turn-next', ok);
    show('g-skip', checked && !ok); // luật dò không biết hết mọi cách nói, nên không chặn người học
    return ok;
  }
  function send() {
    if (!$('g-said').value.trim()) { $('g-said').focus(); return; }
    checked = true;
    if (drawChecks()) $('g-turn-next').focus();
  }
  function hint() {
    var p = guide.patterns[turn];
    $('g-hint-text').textContent = fill(p.en).map(function (x) { return x[0]; }).join('');
    show('g-hint-text', true);
  }
  function nextTurn() {
    said[turn] = grade.fixed; // lời giới thiệu cuối bài dùng bản đã sửa chính tả
    turn++; checked = false;
    $('g-said').value = '';
    show('g-hint-text', false);
    drawTurn();
    if (turn < guide.turns.length) { $('g-said').focus(); return; }
    TL.fillList($('g-result'), said.map(function (s) { var p = document.createElement('p'); p.textContent = s; return p; }));
    $('g-say-all').dataset.say = said.join(' ');
    $('g-review').textContent = missed.length ? 'Từ bạn vừa quên đã được đưa vào lượt ôn hôm nay: ' + missed.join(', ') + '.' : 'Bạn nhớ được hết từ của bài. Ôn lại bằng flashcard để không quên.';
    $('g-finish').querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    onFinish(missed);
    missed = [];
  }

  function restart() {
    reached = 0; heard = !guide.listen; played = false; line = 0; wrong = []; picked = []; result = ''; missed = [];
    queue = guide.recall.map(function (q, i) { return i; });
    turn = 0; said = []; checked = false;
    $('g-first').replaceChildren(); $('g-main').replaceChildren();
    show('g-main-fb', false); show('g-main-next', false); show('g-no-sound', true);
    show('g-first-fb', false); show('g-first-next', false); show('g-hint-text', false);
    $('g-typed').value = ''; $('g-said').value = '';
  }

  // ---------- Gắn sự kiện (một lần) ----------
  function index(e, selector) { // nút thứ mấy trong khung vừa được bấm, -1 nếu bấm ra ngoài
    var b = e.target.closest(selector);
    return b ? Array.prototype.indexOf.call(e.currentTarget.children, b) : -1;
  }
  function bind() {
    $('g-steps').addEventListener('click', function (e) {
      var i = index(e, 'li');
      if (i >= 0 && i <= reached && e.target.closest('button')) open(i);
    });
    document.querySelectorAll('#guide [data-next]').forEach(function (b) {
      b.addEventListener('click', function () { open(step + 1); });
    });
    $('g-first').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickFirst(e.currentTarget.children[i], i); });
    $('g-play').addEventListener('click', play);
    $('g-main').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickMain(e.currentTarget.children[i], i); });
    $('g-main-next').addEventListener('click', readNow);
    $('g-no-sound').addEventListener('click', readNow);
    $('g-line-btn').addEventListener('click', nextLine);
    $('g-means').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickMeaning(i); });
    $('g-me').addEventListener('input', drawPatterns);
    $('g-me').addEventListener('submit', function (e) { e.preventDefault(); if (!$('g-patterns-next').disabled) open(3); });
    $('g-in').addEventListener('click', function (e) {
      var i = index(e, '.g-tile');
      if (i < 0 || result) return;
      picked.push(i); drawRecall();
      ($('g-in').querySelector('button:not(:disabled)') || $('g-check')).focus();
    });
    $('g-out').addEventListener('click', function (e) {
      var i = index(e, '.g-tile');
      if (i < 0 || result) return;
      picked.splice(i, 1); drawRecall();
      $('g-in').querySelector('button:not(:disabled)').focus();
    });
    $('g-recall').addEventListener('submit', function (e) { e.preventDefault(); check(false); });
    $('g-giveup').addEventListener('click', function () { check(true); });
    $('g-recall-next').addEventListener('click', nextRecall);
    $('g-speak').addEventListener('submit', function (e) { e.preventDefault(); send(); });
    $('g-said').addEventListener('input', function () { if (checked) { checked = false; drawChecks(); } });
    $('g-said').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    });
    $('g-hint').addEventListener('click', hint);
    $('g-turn-next').addEventListener('click', nextTurn);
    $('g-skip').addEventListener('click', nextTurn);
    $('g-again').addEventListener('click', function () { restart(); open(0); });
  }

  // finish(missed) được gọi khi học xong cả 5 bước, missed = các thuật ngữ trả lời sai
  TL.startGuide = function (l, g, finish) {
    var first = !guide;
    lesson = l; guide = g; onFinish = finish;
    lines = readLines();
    $('g-goal').textContent = g.goal;
    restart();
    if (first) bind();
    open(0, true);
  };
})();
