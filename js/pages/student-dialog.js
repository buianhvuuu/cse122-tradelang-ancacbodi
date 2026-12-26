/* Sinh viên: luyện hội thoại, đóng vai người mua hoặc người bán, chọn câu trả lời đúng.
   Khung trang ở pages/student/dialog.html, ?id= chọn hội thoại, ?role=S đóng vai người bán. */
(function () {
  var user, d, p, usable = [];
  var me = TL.query('role') === 'S' ? 'S' : 'B'; // vai của người học
  var ROLE = { S: 'Người bán', B: 'Người mua' };
  var seed = 0; // đổi mỗi lần luyện để câu nhiễu và thứ tự không lặp lại
  var fresh = 0; // số câu đã hiện ở lần vẽ trước
  var step, shown, chosen; // step: lượt đang chờ trả lời; shown: các lượt đã hiện
  var tried; // các câu đã chọn sai ở lượt này, không cho chọn lại

  // Thứ tự: theo chủ đề rồi level, giống trang Bài học
  function pickDialog() {
    var order = TL.db.topics.map(function (t) { return t.id; });
    usable = TL.db.dialogs.filter(function (x) { return x.level <= TL.unlockedLevel(user.id, x.topic); })
      .sort(function (a, b) { return order.indexOf(a.topic) - order.indexOf(b.topic) || a.level - b.level; });
    var want = TL.dialog(new URLSearchParams(location.search).get('id'));
    if (want && usable.indexOf(want) >= 0) return want;
    // Không chỉ định: hội thoại chưa làm của chủ đề đang học, rồi tới hội thoại chưa làm bất kỳ
    var next = TL.nextLesson(user.id), done = TL.progress(user.id).dialogs;
    var todo = usable.filter(function (x) { return done.indexOf(x.id) < 0; });
    return todo.filter(function (x) { return next && x.topic === next.topic; })[0] || todo[0] || usable[0];
  }
  function drawPick() {
    document.getElementById('pick').innerHTML = TL.options(usable.map(function (x) {
      return [x.id, (p.dialogs.indexOf(x.id) >= 0 ? '✓ ' : '') + TL.topic(x.topic).short + ' · L' + x.level + ' · ' + x.name];
    }), d.id);
  }

  // Tự phát các lượt của đối tác cho tới lượt mình (hoặc hết hội thoại)
  function advance() {
    while (step < d.turns.length && d.turns[step].r !== me) { shown.push(step); step++; }
  }
  function start() {
    if (!d.turns.some(function (t) { return t.r === me; })) me = me === 'B' ? 'S' : 'B'; // hội thoại này thiếu lời của vai đó
    document.querySelectorAll('[data-role]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.role === me); });
    // Tình huống giảng viên viết cho người mua, nên vai người bán có câu riêng
    document.getElementById('situation').textContent = me === 'B' ? d.situation : 'Bạn là người bán trong tình huống "' + d.name + '". Đối tác là khách mua, hãy trả lời để giữ được khách.';
    step = 0; fresh = 0; shown = []; tried = []; chosen = -1; seed = TL.newSeed();
    advance();
    document.getElementById('msg').hidden = true;
    document.getElementById('hint-box').hidden = true;
    draw();
  }

  function draw() {
    var done = step >= d.turns.length;
    TL.fillList(document.getElementById('chat'), shown.map(function (i) {
      var t = d.turns[i], mine = t.r === me;
      var li = TL.fromTemplate('tpl-turn', { who: ROLE[t.r] + (mine ? ' (bạn)' : ''), en: t.en, vi: t.vi });
      if (mine) li.classList.add('me');
      if (i >= fresh) li.classList.add('new'); // câu vừa hiện thì trượt nhẹ vào
      li.querySelector('[data-say]').dataset.say = t.en;
      return li;
    }));
    fresh = shown.length;
    document.getElementById('answer').hidden = done;
    document.getElementById('finished').hidden = !done;
    document.getElementById('swap').textContent = 'Đổi sang vai ' + ROLE[me === 'B' ? 'S' : 'B'].toLowerCase();
    if (!done) {
      TL.fillList(document.getElementById('opts'), TL.dialogChoices(d, step, seed).map(function (text, i) {
        var b = TL.fromTemplate('tpl-opt', { key: 'ABC'[i], text: text });
        b.dataset.i = i;
        if (tried.indexOf(i) >= 0) { b.classList.add('bad'); b.disabled = true; }
        return b;
      }));
      document.getElementById('send').disabled = true;
    }
    var n = Math.min(step, d.turns.length);
    document.getElementById('turns').textContent = n + ' / ' + d.turns.length + ' lượt';
    TL.setBar(document.getElementById('turn-bar'), n / d.turns.length * 100);
  }

  TL.page({
    isEmpty: function (u) { user = u; return !pickDialog(); },
    render: function (u) {
      user = u; d = pickDialog(); p = TL.progress(user.id);
      document.getElementById('dlg-sub').textContent = 'Chủ đề: ' + TL.topic(d.topic).name + ' · Level ' + d.level + ' – ' + TL.levelName(d.level) + '. Chọn câu trả lời đúng để tiếp tục cuộc trò chuyện.';
      drawPick();

      // Từ cần nhớ: thuật ngữ trong hội thoại, thiếu thì lấy thêm cùng chủ đề (tối đa 6)
      var wl = TL.dialogTerms(d);
      TL.db.terms.forEach(function (t) { if (wl.length < 4 && t.topic === d.topic && wl.indexOf(t) < 0) wl.push(t); });
      TL.fillList(document.getElementById('words'), wl.slice(0, 6).map(function (t) {
        var li = document.createElement('li');
        li.textContent = t.en + ' ';
        var ipa = document.createElement('span');
        ipa.className = 'ipa';
        ipa.textContent = TL.ipa(t.en);
        li.append(ipa);
        return li;
      }));
      start();
    }
  });

  // ---------- Sự kiện ----------
  document.getElementById('pick').addEventListener('change', function (e) {
    location.search = '?id=' + encodeURIComponent(e.target.value) + (me === 'S' ? '&role=S' : '');
  });
  document.getElementById('opts').addEventListener('click', function (e) {
    var o = e.target.closest('.opt');
    if (o) choose(o);
  });
  function choose(o) {
    chosen = Number(o.dataset.i);
    document.querySelectorAll('#opts .opt').forEach(function (b) {
      b.classList.toggle('sel', b === o);
      b.setAttribute('aria-pressed', b === o);
    });
    document.getElementById('send').disabled = false;
  }
  // Phím 1-3 để chọn câu, Enter để gửi
  document.addEventListener('keydown', function (e) {
    if (!d || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .modal-back')) return;
    if (e.target.closest('select, input, textarea') || document.getElementById('answer').hidden) return;
    var o = /^[1-3]$/.test(e.key) && document.querySelectorAll('#opts .opt')[e.key - 1];
    if (o && !o.disabled) { e.preventDefault(); choose(o); document.getElementById('send').focus({ preventScroll: true }); }
  });
  document.getElementById('hint').addEventListener('click', function () {
    var box = document.getElementById('hint-box');
    box.textContent = 'Gợi ý: nghĩa của câu đúng là "' + d.turns[step].vi + '"';
    box.hidden = false;
  });
  document.getElementById('answer').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('msg');
    if (chosen < 0) return;
    var text = TL.dialogChoices(d, step, seed)[chosen], right = text === d.turns[step].en;
    TL.recordTalk(user.id, d.id, right);
    if (right) {
      shown.push(step); step++; chosen = -1; tried = [];
      msg.hidden = true;
      document.getElementById('hint-box').hidden = true;
      advance();
      if (step >= d.turns.length && p.dialogs.indexOf(d.id) < 0) { p.dialogs.push(d.id); drawPick(); }
      draw();
    } else {
      msg.querySelector('strong').textContent = 'Câu "' + text + '" chưa hợp.';
      msg.querySelector('span').textContent = TL.whyWrongReply(d, step, text);
      msg.hidden = false;
      tried.push(chosen); chosen = -1;
      draw();
      document.querySelector('#opts .opt:not(:disabled)').focus({ preventScroll: true }); // nút Gửi vừa bị khóa lại
    }
    TL.save();
  });
  document.getElementById('again').addEventListener('click', start);
  function play(role) {
    me = role;
    TL.setQuery({ id: d.id, role: me === 'S' ? 'S' : '' });
    start();
  }
  document.getElementById('swap').addEventListener('click', function () { play(me === 'B' ? 'S' : 'B'); });
  document.getElementById('roles').addEventListener('click', function (e) {
    var b = e.target.closest('[data-role]');
    if (b && b.dataset.role !== me) play(b.dataset.role);
  });
})();
