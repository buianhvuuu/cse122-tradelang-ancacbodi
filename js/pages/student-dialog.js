/* Sinh viên: luyện hội thoại (đóng vai người mua, chọn câu trả lời đúng).
   Khung trang ở pages/student/dialog.html, ?id= chọn hội thoại. */
(function () {
  var user, d, p, usable = [];
  var step, shown, chosen; // step: lượt đang chờ trả lời; shown: các lượt đã hiện

  function pickDialog() {
    usable = TL.db.dialogs.filter(function (x) { return x.level <= TL.unlockedLevel(user.id, x.topic); });
    var want = TL.dialog(new URLSearchParams(location.search).get('id'));
    return want && usable.indexOf(want) >= 0 ? want : usable[0];
  }

  // Tự phát các lượt của người bán cho tới lượt người mua (hoặc hết hội thoại)
  function advance() {
    while (step < d.turns.length && d.turns[step].r === 'S') { shown.push(step); step++; }
  }
  function start() {
    step = 0; shown = []; chosen = -1;
    advance();
    document.getElementById('msg').textContent = '';
    document.getElementById('hint-box').hidden = true;
    draw();
  }

  function draw() {
    var done = step >= d.turns.length;
    TL.fillList(document.getElementById('chat'), shown.map(function (i) {
      var t = d.turns[i], me = t.r === 'B';
      var li = TL.fromTemplate('tpl-turn', { who: me ? 'Người mua (bạn)' : 'Người bán', en: t.en, vi: t.vi });
      if (me) li.classList.add('me');
      return li;
    }));
    document.getElementById('answer').hidden = done;
    document.getElementById('finished').hidden = !done;
    if (!done) {
      TL.fillList(document.getElementById('opts'), TL.dialogChoices(d, step).map(function (text, i) {
        var b = TL.fromTemplate('tpl-opt', { key: 'ABC'[i], text: text });
        b.dataset.i = i;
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
      document.getElementById('situation').textContent = d.situation;
      document.getElementById('pick').innerHTML = TL.options(usable.map(function (x) { return [x.id, x.name + ' · L' + x.level]; }), d.id);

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
    location.search = '?id=' + encodeURIComponent(e.target.value);
  });
  document.getElementById('opts').addEventListener('click', function (e) {
    var o = e.target.closest('.opt');
    if (!o) return;
    chosen = Number(o.dataset.i);
    document.querySelectorAll('#opts .opt').forEach(function (b) {
      b.classList.toggle('sel', b === o);
      b.setAttribute('aria-pressed', b === o);
    });
    document.getElementById('send').disabled = false;
  });
  document.getElementById('hint').addEventListener('click', function () {
    var box = document.getElementById('hint-box');
    box.textContent = 'Gợi ý: nghĩa của câu đúng là "' + d.turns[step].vi + '"';
    box.hidden = false;
  });
  document.getElementById('answer').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('msg');
    if (TL.dialogChoices(d, step)[chosen] === d.turns[step].en) {
      shown.push(step); step++; chosen = -1;
      msg.textContent = '';
      document.getElementById('hint-box').hidden = true;
      advance();
      if (step >= d.turns.length && p.dialogs.indexOf(d.id) < 0) { p.dialogs.push(d.id); TL.save(); }
      draw();
    } else {
      msg.textContent = 'Chưa đúng. Đọc lại câu của người bán và thử chọn lại.';
      chosen = -1;
      draw();
    }
  });
  document.getElementById('again').addEventListener('click', start);
})();
