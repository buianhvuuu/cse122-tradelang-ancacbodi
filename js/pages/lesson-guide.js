/* Bài học 5 bước. Khung từng bước viết sẵn trong pages/student/lesson.html (id="guide"),
   nội dung lấy từ js/guides.js. student-lesson.js gọi TL.startGuide khi bài có 5 bước.
   Bài là cuộc nói chuyện thì bước 2 nghe trước rồi hiện từng câu; bài là thư, báo giá, hợp đồng
   thì hiện cả văn bản để đọc, vì ngoài đời người ta cũng đọc chúng. */
(function () {
  var guide, lesson, onFinish;
  var step, reached;           // bước đang mở, bước xa nhất đã tới (0..4)
  var steps;                   // steps[n] = bài này có bước n không
  var talk;                    // true: văn bản là cuộc nói chuyện
  var heard, played, stopTalk; // bước 2: đã qua phần nghe chưa, đã nghe trọn chưa, hàm dừng khi đang đọc
  var lines, line, at, wrong;  // bước 2: các câu, câu đang đọc, từ thứ mấy trong câu, đáp án đã chọn sai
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
  function next() { var n = step + 1; while (n < 4 && !steps[n]) n++; open(n); }
  function open(n, keepFocus) {
    quiet(); // rời bước 2 giữa chừng thì ngừng đọc
    step = n;
    reached = Math.max(reached, n);
    document.querySelectorAll('#g-steps button').forEach(function (b, i) {
      b.parentNode.hidden = !steps[i];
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
    show('g-scene', guide.scene);
    $('g-first-ask').textContent = guide.ask;
    $('g-first-intro').textContent = guide.intro;
    TL.fillList($('g-open'), guide.open ? [bubble(guide.open.who, guide.open.en)] : []);
    $('g-first-go').textContent = talk ? 'Nghe cả cuộc nói chuyện' : 'Đọc cả bài';
    TL.fillList($('g-first'), guide.first.map(function (o) { return option(o.en); }));
  }
  function pickFirst(btn, i) {
    var o = guide.first[i];
    $('g-first').querySelectorAll('.opt').forEach(function (b) { b.classList.remove('ok', 'bad'); });
    btn.classList.add(o.ok ? 'ok' : 'bad');
    feedback('g-first-fb', o.ok, o.react, o.why);
    show('g-first-next', !!o.ok);
  }

  // ---------- Bước 2a: nắm ý chính. Nói chuyện thì nghe khi chưa có chữ, văn bản thì đọc lướt ----------
  function drawListen() {
    show('g-listen', !heard);
    show('g-read', heard);
    if (heard) return;
    show('g-player', talk);
    show('g-skim', !talk);
    $('g-listen-title').textContent = talk ? 'Nghe trước, chưa có chữ' : 'Đọc lướt cả bài một lượt';
    $('g-listen-sub').textContent = talk ? 'Không cần hiểu hết từng từ. Nghe xem hai người đang làm gì, nghe lại bao nhiêu lần cũng được.'
      : 'Gặp từ lạ thì cứ đọc tiếp, chưa cần tra. Nắm được ý chính là đủ.';
    $('g-play-text').textContent = stopTalk ? 'Dừng' : played ? 'Nghe lại' : 'Nghe cuộc nói chuyện';
    if (!stopTalk) $('g-now').textContent = '';
    if ($('g-main').children.length) return; // giữ câu đã chọn khi nghe lại
    if (!talk) TL.fillList($('g-skim'), lines.map(function (l) { return paragraph(l.en); }));
    $('g-main-ask').textContent = guide.main.ask;
    TL.fillList($('g-main'), guide.main.options.map(function (o) { return option(o.text); }));
  }
  function paragraph(text) { var p = document.createElement('p'); p.lang = 'en'; p.textContent = text; return p; }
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
    var o = guide.main.options[i];
    $('g-main').querySelectorAll('.opt').forEach(function (b) { b.classList.remove('ok', 'bad'); });
    btn.classList.add(o.ok ? 'ok' : 'bad');
    feedback('g-main-fb', o.ok, o.ok ? 'Đúng rồi.' : 'Chưa phải.', o.why);
    show('g-main-next', !!o.ok);
    show('g-no-sound', talk && !o.ok);
  }
  function readNow() {
    quiet();
    heard = true;
    drawTalk();
    focusTitle($('g-read'));
    window.scrollTo(0, 0);
  }

  // ---------- Bước 2b: đọc kỹ, đoán nghĩa từng từ ----------
  // Dòng "Tên: lời nói". Đa số các dòng như vậy và chỉ có 2, 3 người nói thì mới là cuộc nói chuyện,
  // để tờ báo giá ("Unit price: USD 12") không bị hiểu nhầm.
  var SAYS = /^([A-Z][\w. ]{0,20}):\s*(.+)$/;
  function readLines() {
    var rows = lesson.text.split('\n').filter(function (s) { return s.trim(); }), names = {};
    var said = rows.filter(function (s) { var m = SAYS.exec(s); if (m) names[m[1]] = 1; return m; }).length;
    var many = Object.keys(names).length;
    talk = said === rows.length && many >= 2 && many <= 3;
    return rows.map(function (s, i) {
      var m = talk ? SAYS.exec(s) : null, en = m ? m[2] : s;
      // Một câu có thể có vài từ cần đoán, hỏi theo thứ tự xuất hiện trong câu
      var words = guide.words.filter(function (w) { return firstRow(rows, w.line) === i; }).sort(function (a, b) { return place(en, a)[0] - place(en, b)[0]; });
      return { who: m ? m[1] : '', en: en, words: words };
    });
  }
  function firstRow(rows, part) { for (var i = 0; i < rows.length; i++) if (rows[i].indexOf(part) >= 0) return i; return -1; }
  // Vị trí [đầu, cuối] của từ trong câu. TL.wordRe tìm nguyên từ, "CIF" không khớp với "specific"
  function place(en, w) {
    var from = Math.max(0, en.indexOf(w.line)), m = TL.wordRe([w.term], 'i').exec(en.slice(from));
    var a = from + m.index + m[1].length;
    return [a, a + m[2].length];
  }
  // Ghép câu với các từ tô vàng bằng nút chữ, nên không cần innerHTML
  function marked(en, words) {
    var out = [], last = 0;
    words.forEach(function (w) {
      var p = place(en, w), mark = document.createElement('mark');
      if (p[0] < last) return; // hai từ chồng nhau thì tô từ đứng trước
      mark.className = 'g-word';
      mark.textContent = en.slice(p[0], p[1]);
      out.push(en.slice(last, p[0]), mark);
      last = p[1];
    });
    return out.concat(en.slice(last));
  }
  function word() { return line < lines.length ? lines[line].words[at] : null; }
  function drawTalk() {
    drawListen();
    if (!heard) return;
    if (!talk) while (line < lines.length && !word()) { line++; at = 0; } // văn bản hiện sẵn cả bài, đi thẳng tới từ kế tiếp
    var done = line >= lines.length, now = word();
    $('g-read-title').textContent = talk ? 'Đọc lại từng câu và đoán nghĩa' : 'Đọc kỹ lại và đoán nghĩa';
    $('g-talk').classList.toggle('g-doc', !talk);
    TL.fillList($('g-talk'), (talk ? lines.slice(0, line + 1) : lines).map(function (l, i) {
      var known = i < line ? l.words : i === line ? l.words.slice(0, at) : [];
      var li = bubble(l.who, l.en, talk && l.who === (guide.me || lines[0].who));
      li.querySelector('[data-f="en"]').replaceChildren.apply(li.querySelector('[data-f="en"]'), marked(l.en, i === line && now ? known.concat(now) : known));
      li.querySelector('[data-f="vi"]').textContent = known.map(function (w) { return w.term + ': ' + w.vi; }).join(' · ');
      return li;
    }));
    show('g-ask', !!now);
    show('g-line', !done && !now);
    show('g-talk-done', done);
    if (!now) return;
    $('g-ask-word').textContent = now.term;
    TL.fillList($('g-means'), now.options.map(function (o) {
      var b = option(o);
      if (wrong.indexOf(o) >= 0) b.classList.add('bad');
      return b;
    }));
    if (wrong.length) feedback('g-means-fb', false, 'Chưa phải.', now.hint); else show('g-means-fb', false);
  }
  function nextLine() {
    if (word()) at++;
    if (!word()) { line++; at = 0; }
    wrong = [];
    drawTalk();
    // Nút vừa bấm đã bị vẽ lại: đưa con trỏ tới việc kế tiếp để dùng bàn phím liền mạch
    var to = line >= lines.length ? $('g-talk-next') : word() ? $('g-means').firstElementChild : $('g-line-btn');
    to.focus({ preventScroll: !talk });
  }
  // Đoán đúng thì sang câu kế luôn, khỏi bấm thêm một nút
  function pickMeaning(i) {
    var w = word(), o = w.options[i];
    if (o === w.vi) { nextLine(); return; }
    if (wrong.indexOf(o) < 0) wrong.push(o);
    drawTalk();
    $('g-means').children[i].focus();
  }

  // ---------- Bước 3: mẫu câu của mình ----------
  // Ô nhập dựng theo guide.fields. Tên và công ty được nhớ lại cho bài sau.
  function drawFields() {
    var saved = TL.progress(TL.me.id).me || {}, name = TL.me.name.trim().split(/\s+/).pop();
    TL.fillList($('g-fields'), guide.fields.map(function (f) {
      var list = Array.isArray(f[2]), box = TL.fromTemplate(list ? 'tpl-g-select' : 'tpl-g-input', { label: f[1] });
      var el = box.querySelector('input, select');
      el.id = 'gf-' + f[0];
      box.querySelector('label').htmlFor = el.id;
      if (list) el.innerHTML = TL.options(f[2], saved[f[0]]);
      else el.value = saved[f[0]] || (f[0] === 'name' ? name : f[2]);
      return box;
    }));
  }
  function input(id) { return $('gf-' + id); }
  function mine() {
    var me = {};
    guide.fields.forEach(function (f) { me[f[0]] = input(f[0]).value.trim() || '...'; });
    me.he = me.title === 'Mr.' ? 'He' : 'She';
    return me;
  }
  function keepMine() {
    var p = TL.progress(TL.me.id);
    p.me = p.me || {};
    ['name', 'co'].forEach(function (id) { if (input(id)) p.me[id] = input(id).value.trim(); });
    TL.save();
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
    var full = guide.fields.every(function (f) { return input(f[0]).value.trim(); });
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
      if (x.en) chat.push(bubble(guide.partner, x.en));
      if (i < turn) chat.push(bubble('Bạn', said[i], true));
    });
    TL.fillList($('g-chat'), chat);
    $('g-speak-title').textContent = t.en ? guide.partner + ' đang chờ bạn trả lời' : 'Giờ tới câu của bạn';
    $('g-speak-sub').textContent = (guide.write ? 'Viết' : 'Nói to câu của bạn, rồi gõ lại') + (guide.write ? ' bằng lời của bạn.' : '.') + ' Dùng từ khác, cấu trúc khác đều được, miễn là đủ ý.';
    $('g-job').textContent = t.job;
    drawChecks();
  }
  function note(kind, title, text) { return TL.fromTemplate('tpl-g-note-' + kind, { title: title, text: text }); }
  function typoText(t) { return '"' + t.wrong + '" phải viết là "' + t.right + '" (' + t.how + ').'; }
  function drawChecks() {
    grade = checked ? TL.gradeSentence($('g-said').value.trim(), guide.turns[turn], guide.spell, guide.fields.map(function (f) { return input(f[0]).value; })) : null;
    var ok = !!grade && grade.ok, notes = [];
    if (grade) {
      feedback('g-said-fb', ok, ok ? (guide.turns[turn].en ? guide.partner + ' hiểu bạn.' : 'Được rồi.') : 'Còn thiếu ý.', ok && grade.typos.length ? 'Câu đủ ý, chỉ sai chính tả.' : '');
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
    $('g-hint-text').textContent = 'Một cách nói: ' + fill(guide.turns[turn].hint).map(function (x) { return x[0]; }).join('');
    show('g-hint-text', true);
  }
  function nextTurn() {
    said[turn] = grade.fixed; // lời giới thiệu cuối bài dùng bản đã sửa chính tả
    turn++; checked = false;
    $('g-said').value = '';
    show('g-hint-text', false);
    drawTurn();
    if (turn < guide.turns.length) { $('g-said').focus(); return; }
    $('g-finish-title').textContent = guide.done;
    TL.fillList($('g-result'), said.map(function (s) { var p = document.createElement('p'); p.textContent = s; return p; }));
    $('g-say-all').dataset.say = said.join(' ');
    $('g-review').textContent = missed.length ? 'Từ bạn vừa quên đã được đưa vào lượt ôn hôm nay: ' + missed.map(function (id) { return (TL.term(id) || { en: id }).en; }).join(', ') + '.' : 'Bạn nhớ được hết từ của bài. Ôn lại bằng flashcard để không quên.';
    $('g-finish').querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    onFinish(missed);
    missed = [];
  }

  function restart() {
    reached = 0; heard = !guide.main; played = false; line = 0; at = 0; wrong = []; picked = []; result = ''; missed = [];
    queue = guide.recall.map(function (q, i) { return i; });
    turn = 0; said = []; checked = false;
    $('g-first').replaceChildren(); $('g-main').replaceChildren(); drawFields();
    show('g-main-fb', false); show('g-main-next', false); show('g-no-sound', talk);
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
      b.addEventListener('click', next);
    });
    $('g-first').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickFirst(e.currentTarget.children[i], i); });
    $('g-play').addEventListener('click', play);
    $('g-main').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickMain(e.currentTarget.children[i], i); });
    $('g-main-next').addEventListener('click', readNow);
    $('g-no-sound').addEventListener('click', readNow);
    $('g-line-btn').addEventListener('click', nextLine);
    $('g-means').addEventListener('click', function (e) { var i = index(e, '.opt'); if (i >= 0) pickMeaning(i); });
    $('g-me').addEventListener('input', drawPatterns);
    $('g-me').addEventListener('submit', function (e) { e.preventDefault(); if (!$('g-patterns-next').disabled) { keepMine(); next(); } });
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
    $('g-again').addEventListener('click', function () { restart(); open(steps.indexOf(true)); });
  }

  // finish(missed) được gọi khi học xong cả 5 bước, missed = các thuật ngữ trả lời sai
  TL.startGuide = function (l, g, finish) {
    var first = !guide;
    lesson = l; guide = g; onFinish = finish;
    lines = readLines();
    steps = TL.guideSteps(g);
    $('g-goal').textContent = g.goal;
    show('g-goal', !!g.goal);
    $('g-steps').children[1].firstElementChild.textContent = talk ? 'Nghe hiểu' : 'Đọc hiểu';
    $('g-steps').children[4].firstElementChild.textContent = g.write ? 'Tự viết' : 'Tự nói';
    $('g-steps').style.setProperty('--steps', steps.filter(Boolean).length);
    $('g-talk-next').textContent = steps[2] ? 'Lấy mẫu câu để dùng' : 'Cất bài đi và thử nhớ lại';
    restart();
    if (first) bind();
    open(steps.indexOf(true), true);
  };
})();
