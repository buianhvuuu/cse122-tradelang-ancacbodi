/* Sinh viên: flashcard lặp lại ngắt quãng.
   Lật thẻ (hoặc gõ từ) -> chọn 1 trong 4 mức nhớ; mỗi nút hiện thời gian sẽ ôn lại thẻ này.
   Khung 3 màn con (chọn bộ thẻ / đang học / tổng kết) viết sẵn trong pages/student/flashcards.html */
(function () {
  var S = { topic: '', level: '', mode: 'due', type: 'type' };  // type: 'type' = gõ từ, 'flip' = lật thẻ
  var user, run = null; // run: trạng thái 1 lượt học
  var $ = function (id) { return document.getElementById(id); };
  var form = $('setup-form');

  // ---------- Tính toán bộ thẻ ----------
  function pool() { // thuật ngữ trong bộ đang chọn (chỉ level đã mở khóa)
    return TL.db.terms.filter(function (t) {
      if (t.level > TL.unlockedLevel(user.id, t.topic)) return false;
      if (S.topic && t.topic !== S.topic) return false;
      if (S.level && t.level !== Number(S.level)) return false;
      return true;
    });
  }
  function counts(list) {
    var cards = TL.fc.store(user.id), c = { new: 0, due: 0, learning: 0, mature: 0 }, now = Date.now();
    list.forEach(function (t) { c[TL.fc.state(cards[t.id], now)]++; });
    return c;
  }
  function hardTerms() { // từ hay quên nhất đứng trước
    var cards = TL.fc.store(user.id);
    return pool().filter(function (t) { return TL.fc.isHard(cards[t.id]); })
      .sort(function (a, b) { return TL.fc.missOf(cards[b.id]) - TL.fc.missOf(cards[a.id]); });
  }
  // Thứ tự học: đến hạn (cũ nhất trước) -> thẻ mới (còn trong mức của ngày) -> đang học -> vững
  function buildQueue() {
    var cards = TL.fc.store(user.id), now = Date.now(), rank = { due: 0, new: 1, learning: 2, mature: 3 };
    var items = pool().map(function (t, i) { var c = cards[t.id]; return { t: t, st: TL.fc.state(c, now), due: c ? c.due : 0, i: i }; });
    if (S.mode === 'due') items = items.filter(function (x) { return x.st === 'due' || x.st === 'new'; });
    if (S.mode === 'weak') items = items.filter(function (x) { return x.st !== 'mature'; });
    items.sort(function (a, b) { return rank[a.st] - rank[b.st] || a.due - b.due || a.i - b.i; });
    var left = TL.fc.newLeft(user.id);
    items = items.filter(function (x) { return x.st !== 'new' || left-- > 0; });
    return items.map(function (x) { return x.t.id; });
  }
  function nextDue(list) { // số phút đến khi có thẻ đến hạn tiếp theo
    var cards = TL.fc.store(user.id), now = Date.now(), best = null;
    list.forEach(function (t) { var c = cards[t.id]; var at = c ? TL.fc.dueAt(c) : 0; if (at > now && (best === null || at < best)) best = at; });
    return best === null ? null : Math.max(1, Math.round((best - now) / 60000));
  }

  // So khớp đáp án: không phân biệt hoa/thường, '-' coi như dấu cách, bỏ dấu câu thừa
  function norm(x) { return String(x || '').toLowerCase().replace(/[-_]+/g, ' ').replace(/[^a-z0-9\/ ]+/g, '').replace(/\s+/g, ' ').trim(); }
  // Che thuật ngữ (kể cả dạng biến đổi như "amends") trong câu ví dụ; không che được thì không hiện ví dụ
  function maskEx(t) {
    var re = new RegExp('\\b' + t.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]') + '\\w*', 'gi');
    var m = t.ex.replace(re, '_____');
    return m === t.ex ? '' : m;
  }
  function hintOf(t) {
    return t.en.split(' ').map(function (w) { return w.charAt(0) + new Array(w.length).join('_'); }).join('  ');
  }

  function view(name) { // hiện 1 trong 3 màn con
    ['setup', 'study', 'summary'].forEach(function (x) { $(x).hidden = x !== name; });
    $('end').hidden = name !== 'study';
  }

  // ---------- a) Màn chọn bộ thẻ ----------
  function home() {
    run = null;
    view('setup');
    $('fc-sub').textContent = 'Lật thẻ, tự chấm mức nhớ. Thẻ khó sẽ quay lại sớm, thẻ dễ ôn thưa dần.';
    var list = pool(), c = counts(list), q = buildQueue(), nd = nextDue(list);
    $('pool-n').textContent = list.length;
    $('c-new').textContent = c.new;
    $('c-due').textContent = c.due;
    $('c-learning').textContent = c.learning;
    $('c-mature').textContent = c.mature;
    var cards = TL.fc.store(user.id), set = TL.fc.settings(user.id);
    var fresh = q.filter(function (id) { return !cards[id]; }).length, old = q.length - fresh;
    $('go-title').textContent = q.length ? 'Hôm nay ôn ' + q.length + ' thẻ' : list.length ? 'Hôm nay xong rồi' : 'Bộ này chưa có thuật ngữ';
    $('go').disabled = !q.length;
    $('go').hidden = !q.length;
    $('setup-tip').textContent = q.length
      ? [old ? old + (S.mode === 'due' ? ' thẻ đến hạn' : ' thẻ đã học') : '', fresh ? fresh + ' thẻ mới' : ''].filter(Boolean).join(' và ')
      : list.length
        ? (c.new ? 'Bạn đã học đủ ' + set.perDay + ' thẻ mới của ngày. ' : '') + (nd ? 'Thẻ kế tiếp đến hạn sau ' + TL.fc.fmt(nd) + '.' : '')
        : 'Chọn chủ đề hoặc level khác trong phần Tùy chọn.';
    var pick = function (name) { return form.elements[name].selectedOptions[0].textContent; };
    $('opts-now').textContent = [pick('topic'), S.level ? pick('level') : '', pick('type'), set.perDay + ' thẻ mới mỗi ngày'].filter(Boolean).join(' · ');
    drawPlan(list);
    drawHard();
  }

  // Lịch ôn: mỗi ngày 1 cột, có ghi số nên không cần trục
  function drawPlan(list) {
    var days = TL.fc.forecast(user.id, list), max = Math.max.apply(null, days), sum = days.reduce(function (a, b) { return a + b; }, 0);
    $('plan-sum').textContent = sum ? sum + ' lượt ôn đã hẹn, chưa tính thẻ mới.' : 'Chưa có thẻ nào được hẹn. Học vài thẻ là lịch sẽ hiện ở đây.';
    $('plan').hidden = !sum;
    TL.fillList($('plan'), days.map(function (n, i) {
      var d = new Date(); d.setDate(d.getDate() + i);
      var li = TL.fromTemplate('tpl-day', { n: n, day: i === 0 ? 'Nay' : d.getDay() ? 'T' + (d.getDay() + 1) : 'CN' });
      li.title = (i === 0 ? 'Hôm nay' : d.getDate() + '/' + (d.getMonth() + 1)) + ': ' + n + ' thẻ';
      li.querySelector('i').style.height = (max ? n / max * 72 : 0) + 'px';
      return li;
    }));
  }
  function drawHard() {
    var hard = hardTerms(), cards = TL.fc.store(user.id);
    $('hard-note').textContent = hard.length ? 'Quên từ 3 lần. Nhớ đúng hạn 3 lần liên tiếp thì ra khỏi nhóm này.' : 'Chưa có từ nào. Từ bạn quên từ 3 lần sẽ gom vào đây để luyện riêng.';
    $('hard-go').hidden = !hard.length;
    $('hard-go').textContent = 'Luyện ' + hard.length + ' từ khó';
    TL.fillList($('hard-list'), hard.slice(0, 5).map(function (t) {
      var li = TL.fromTemplate('tpl-hard', { en: t.en, vi: t.vi, miss: 'quên ' + TL.fc.missOf(cards[t.id]) + ' lần' });
      li.querySelector('[data-say]').dataset.say = t.en;
      return li;
    }));
  }

  // Từ bài kiểm tra sang (flashcards.html?topic=...&level=...): chỉ ôn đúng các từ vừa sai, xong mời làm lại
  var query = new URLSearchParams(location.search), quizTopic = query.get('topic'), quizLevel = Number(query.get('level')), quizReview = false;
  function quizWrong() {
    if (!TL.topic(quizTopic) || !(quizLevel >= 1 && quizLevel <= 3)) return [];
    return TL.wrongToReview(user.id, quizTopic, quizLevel);
  }

  function start(list) { // list: danh sách mã từ cho trước (từ khó, từ sai khi kiểm tra), không có thì lấy lượt ôn hôm nay
    var q = Array.isArray(list) ? list : buildQueue();
    if (!q.length) return;
    run = { queue: q, total: q.length, flipped: false, c: [0, 0, 0, 0], typing: S.type === 'type', typed: '', ok: false, hint: false };
    view('study');
    study();
  }

  // ---------- b) Màn học ----------
  function remainingDistinct() { var seen = {}; run.queue.forEach(function (id) { seen[id] = 1; }); return Object.keys(seen).length; }
  function fill(selector, text) { // điền cùng 1 chữ vào mọi ô data-x="..." trong thẻ
    $('fc').querySelectorAll('[data-x="' + selector + '"]').forEach(function (el) { el.textContent = text; });
  }

  function study() {
    var id = run.queue[0], t = TL.term(id), done = run.total - remainingDistinct();
    var ipa = TL.ipa(t.en), pv = TL.fc.preview(TL.fc.store(user.id)[id]);
    $('fc-sub').textContent = TL.topic(t.topic).name + ' · Level ' + t.level;
    $('fc-done').textContent = 'Đã xong ' + done + ' / ' + run.total + ' thẻ';
    $('fc-left').textContent = 'Còn ' + run.queue.length + ' lượt';
    TL.setBar($('fc-bar'), done / run.total * 100);

    fill('en', t.en); fill('ipa', ipa); fill('pos', t.pos); fill('vi', t.vi); fill('ex', t.ex);
    $('back').querySelector('[data-say]').dataset.say = t.en;
    var card = $('fc');
    card.classList.toggle('flipped', run.flipped);
    card.classList.toggle('typing', run.typing);
    $('front-flip').hidden = run.typing;
    $('front-type').hidden = !run.typing;
    $('front-flip').setAttribute('aria-hidden', run.flipped);
    $('front-type').setAttribute('aria-hidden', run.flipped);
    $('back').setAttribute('aria-hidden', !run.flipped);
    if (run.typing) {
      card.removeAttribute('tabindex'); card.removeAttribute('role'); card.removeAttribute('aria-label');
    } else {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', run.flipped ? 'Thẻ đã lật' : 'Bấm để lật thẻ');
    }

    // Mặt trước kiểu gõ từ
    if (run.typing) {
      $('fc-count').textContent = t.en.split(' ').length + ' từ, ' + t.en.replace(/ /g, '').length + ' chữ cái';
      $('hint-line').hidden = !run.hint;
      $('hint-text').textContent = hintOf(t);
      $('hint-wrap').hidden = run.hint;
      var mx = maskEx(t);
      $('fc-mask').textContent = mx;
      $('fc-mask').parentNode.hidden = !mx;
      $('tf').hidden = run.flipped;
      $('type-tip').hidden = run.flipped;
      $('ans').value = '';
    }

    // Mặt sau
    var verdict = $('verdict');
    verdict.hidden = !run.typing;
    if (run.typing) {
      verdict.className = 'fc-verdict m0 ' + (run.ok ? 'ok' : 'bad');
      verdict.textContent = run.ok ? '✓ Đúng rồi' : (run.typed ? '✗ Chưa đúng. Bạn gõ: ' + run.typed : '✗ Bạn chưa gõ gì');
    }
    $('back-en').className = (run.typing ? 'fc-word' : 'fc-small') + ' m0';
    $('back-ipa-inline').hidden = run.typing;
    $('back-ipa').hidden = !run.typing;

    // Nút lật / 4 nút chấm (mỗi nút ghi thời gian ôn lại)
    $('fc-ask').textContent = TL.fc.isEarly(TL.fc.store(user.id)[id])
      ? 'Ôn sớm: nhớ được thì lịch ôn giữ nguyên, quên thì học lại.' : 'Bạn nhớ từ này đến mức nào?';
    $('flip-row').hidden = run.flipped || run.typing;
    $('rate-box').hidden = !run.flipped;
    document.querySelectorAll('.fc-btn').forEach(function (b, i) { b.querySelector('[data-ivl]').textContent = TL.fc.fmt(pv[i]); });

    // Đặt con trỏ đúng chỗ để dùng bàn phím
    if (run.flipped) {
      var first = document.querySelector('.fc-btn.' + (run.typing && !run.ok ? 'again' : 'good'));
      if (first) first.focus({ preventScroll: true });
    } else if (run.typing) {
      $('ans').focus({ preventScroll: true });
    } else {
      card.focus({ preventScroll: true });
    }
  }

  function flip() { if (!run || run.flipped) return; run.flipped = true; study(); }

  function rate(g) {
    if (!run || !run.flipped) return;
    var id = run.queue.shift();
    var c = TL.fc.answer(user.id, id, g);
    run.c[g]++;
    if (c.ivl < 20) run.queue.push(id); // chưa nhớ lâu: thẻ quay lại trong lượt học này
    run.flipped = false; run.typed = ''; run.ok = false; run.hint = false;
    if (run.queue.length) study(); else finish();
  }

  // ---------- c) Tổng kết ----------
  function finish() {
    var r = run || { c: [0, 0, 0, 0] }, sum = r.c[0] + r.c[1] + r.c[2] + r.c[3];
    var nd = nextDue(pool()), more = buildQueue().length;
    run = null;
    var retry = $('retry');
    retry.hidden = !quizReview || quizWrong().length > 0;
    retry.href = 'quiz.html?topic=' + encodeURIComponent(quizTopic) + '&level=' + quizLevel;
    $('again').className = 'btn' + (retry.hidden ? ' primary' : '');
    view('summary');
    $('fc-sub').textContent = sum ? 'Kết quả lượt học này' : 'Bạn chưa chấm thẻ nào';
    $('sum-grid').hidden = !sum;
    document.querySelectorAll('[data-sum]').forEach(function (el) { el.textContent = r.c[el.dataset.sum]; });
    $('sum-text').hidden = !sum;
    $('sum-text').textContent = 'Đã chấm ' + sum + ' lượt.' + (nd ? ' Thẻ kế tiếp đến hạn sau ' + TL.fc.fmt(nd) + '.' : '');
    $('again').hidden = !more;
    $('again').textContent = 'Ôn tiếp (' + more + ' thẻ)';
  }

  TL.page({
    isEmpty: function (u) {
      user = u;
      return !TL.db.terms.some(function (t) { return t.level <= TL.unlockedLevel(user.id, t.topic); });
    },
    render: function (u) {
      user = u;
      var set = TL.fc.settings(user.id);
      S.type = set.type;
      form.elements.type.value = set.type;
      TL.fillList(form.elements.perDay, TL.fc.PER_DAY.map(function (n) { return new Option(n + ' thẻ', n, false, n === set.perDay); }));
      form.elements.topic.innerHTML = TL.topicOptions(S.topic, true);
      form.elements.level.innerHTML = TL.levelOptions(S.level, true);
      home();
      var wrong = quizWrong();
      quizReview = wrong.length > 0;
      if (quizReview) start(wrong);
    }
  });

  // ---------- Sự kiện (gắn 1 lần) ----------
  form.addEventListener('change', function () {
    S.topic = form.elements.topic.value;
    S.level = form.elements.level.value;
    S.mode = form.elements.mode.value;
    S.type = form.elements.type.value;
    var set = TL.fc.settings(user.id); // nhớ cách học cho lần sau
    set.type = S.type;
    set.perDay = Number(form.elements.perDay.value);
    TL.save();
    home();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('go').addEventListener('click', function () { start(); });
  $('hard-go').addEventListener('click', function () { start(hardTerms().map(function (t) { return t.id; })); });
  $('end').addEventListener('click', finish);
  $('again').addEventListener('click', function () { start(); });
  $('back-home').addEventListener('click', home);
  $('flip').addEventListener('click', flip);
  $('fc').addEventListener('click', function () { if (run && !run.typing) flip(); });
  $('hintbtn').addEventListener('click', function () { run.hint = true; study(); });
  $('tf').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = TL.term(run.queue[0]);
    run.typed = $('ans').value.trim();
    run.ok = !!run.typed && norm(run.typed) === norm(t.en);
    run.flipped = true;
    study();
  });
  document.querySelectorAll('.fc-btn').forEach(function (b) {
    b.addEventListener('click', function () { rate(Number(b.dataset.g)); });
  });
  // Phím tắt: Space/Enter để lật, 1-4 để chấm
  document.addEventListener('keydown', function (e) {
    if (!run || e.target.closest('select,input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!run.flipped) {
      if (run.typing) return; // đang gõ từ: Enter do form xử lý
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target.closest('button:not(#fc)')) return;
        e.preventDefault();
        flip();
      }
    } else if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      rate(Number(e.key) - 1);
    }
  });
})();
