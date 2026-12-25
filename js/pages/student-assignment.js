/* Sinh viên: làm và nộp một bài tập (assignment.html?id=...).
   Khung trang + mẫu câu hỏi ở pages/student/assignment.html */
(function () {
  var a = TL.assignment(new URLSearchParams(location.search).get('id'));
  var user, p, sub, answers, total;
  var form = document.getElementById('form-work');

  // Đã nộp thì luôn xem lại được bài và điểm, kể cả khi giảng viên gỡ đề về nháp hay level bị khóa
  function found(u) { return a && (a.published || TL.submissionOf(u.id, a.id)); }
  function answered() {
    return a.questions.filter(function (q) { return answers[q.id] !== undefined && String(answers[q.id]).trim() !== ''; }).length;
  }

  // Tạo phần trả lời của 1 câu theo loại câu hỏi
  function answerBox(q) {
    var v = answers[q.id], fieldId = 'f-' + q.id, box;
    if (q.kind === 'mcq') {
      box = TL.fromTemplate('tpl-mcq', {});
      var graded = sub && sub.score !== null && sub.score !== undefined;
      TL.fillList(box.querySelector('[data-opts]'), TL.optionOrder(user.id, a, q).map(function (k) { // k: số thứ tự gốc trong đề
        var label = TL.fromTemplate('tpl-mcq-opt', { text: q.options[k] }), radio = label.querySelector('input');
        var on = String(v) === String(k);
        radio.name = fieldId;
        radio.value = k;
        radio.checked = on;
        radio.disabled = !!sub;
        label.classList.toggle('sel', on);
        if (graded && Number(q.answer) === k) label.classList.add('ok');
        if (sub) label.classList.add('is-disabled');
        label.querySelector('.key').textContent = on ? '●' : '○';
        return label;
      }));
      return box;
    }
    if (q.kind === 'fill' || q.items) {
      box = TL.fromTemplate('tpl-input', { label: q.kind === 'fill' ? 'Đáp án của bạn' : 'Bài làm của bạn' });
      if (q.items) {
        var items = box.querySelector('[data-items]');
        items.hidden = false;
        q.items.forEach(function (it, k) {
          var span = document.createElement('span');
          span.textContent = '(' + (k + 1) + ') ' + it;
          items.append(span);
        });
      }
    } else {
      box = TL.fromTemplate('tpl-essay', {});
    }
    var input = box.querySelector('input, textarea');
    box.querySelector('label').htmlFor = fieldId;
    input.id = fieldId;
    input.name = fieldId;
    input.dataset.q = q.id;
    input.value = v || '';
    input.placeholder = q.hint || '';
    input.disabled = !!sub;
    return box;
  }

  function draw() {
    // Trạng thái bài: chờ chấm / đã có điểm
    var wait = document.getElementById('st-wait'), graded = document.getElementById('st-graded');
    var hasScore = sub && sub.score !== null && sub.score !== undefined;
    wait.hidden = !sub || hasScore;
    graded.hidden = !hasScore;
    if (sub && !hasScore) {
      wait.textContent = 'Bạn đã nộp lúc ' + TL.fmtDM(sub.at) + (TL.isLate(sub, a) ? ' (nộp muộn)' : '') + '. Đang chờ giảng viên chấm.' +
        (sub.auto === null ? '' : ' Điểm và đáp án hiện sau khi giảng viên chấm.');
    }
    document.getElementById('st-late').hidden = !!sub || a.due >= TL.today();
    document.getElementById('st-noans').hidden = !sub || !!sub.answers;
    document.getElementById('a-guide').textContent = sub ? 'Bạn đã nộp bài này, chỉ xem lại được.' : 'Làm hết các câu rồi bấm Nộp bài.';
    if (hasScore) {
      document.getElementById('st-score').textContent = 'Điểm: ' + sub.score + ' / ' + total;
      var fb = document.getElementById('st-feedback');
      fb.hidden = !sub.feedback;
      fb.textContent = 'Phản hồi của giảng viên: ' + (sub.feedback || '');
    }

    TL.fillList(document.getElementById('questions'), a.questions.map(function (q, i) {
      var li = TL.fromTemplate('tpl-question', { no: 'Câu ' + (i + 1), points: q.points + ' điểm', text: q.text });
      li.querySelector('[data-body]').append(answerBox(q));
      return li;
    }));
    document.getElementById('answered').textContent = answered();
    document.getElementById('actions').hidden = !!sub;
  }

  TL.page({
    isEmpty: function (u) { return !found(u); },
    render: function (u) {
      user = u; p = TL.progress(user.id);
      document.title = a.title + ' · TradeLang';
      sub = TL.submissionOf(user.id, a.id);
      var locked = !sub && a.level > TL.unlockedLevel(user.id, a.topic);
      document.getElementById('locked').hidden = !locked;
      document.getElementById('work').hidden = locked;
      if (locked) {
        document.getElementById('locked-text').textContent = 'Đạt bài kiểm tra Level ' + (a.level - 1) + ' để làm bài tập này.';
        return;
      }
      answers = sub ? sub.answers || {} : (p.work[a.id] || {});
      total = TL.totalPoints(a);
      document.getElementById('a-title').textContent = 'Bài tập: ' + a.title.replace(' – ', ' · Level ' + a.level + ' – ');
      document.getElementById('a-due').textContent = TL.fmtDate(a.due);
      document.getElementById('a-due').dateTime = a.due;
      document.getElementById('q-total').textContent = a.questions.length;
      document.getElementById('a-points').textContent = total;
      draw();
    }
  });

  // ---------- Tự lưu nháp ----------
  // Ngừng gõ nửa giây thì lưu; rời trang khi chưa kịp lưu thì lưu nốt.
  var timer = null;
  function saveDraft() {
    clearTimeout(timer); timer = null;
    if (sub) return;
    p.work[a.id] = answers;
    TL.save();
    document.getElementById('saved').textContent = 'Đã tự lưu nháp lúc ' + TL.nowIso().slice(11);
  }
  window.addEventListener('pagehide', function () { if (timer) saveDraft(); });

  // ---------- Sự kiện ----------
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el.type === 'radio') {
      answers[el.name.slice(2)] = Number(el.value);
      // tô lại đáp án đang chọn trong cùng câu
      el.closest('[data-opts]').querySelectorAll('label.opt').forEach(function (l) {
        var on = l.querySelector('input').checked;
        l.classList.toggle('sel', on);
        l.querySelector('.key').textContent = on ? '●' : '○';
      });
    } else if (el.dataset.q) {
      answers[el.dataset.q] = el.value;
    }
    document.getElementById('answered').textContent = answered();
    clearTimeout(timer);
    timer = setTimeout(saveDraft, 500);
  });
  document.getElementById('draft').addEventListener('click', function () {
    saveDraft();
    TL.toast('Đã lưu bản nháp', 'ok');
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var left = a.questions.length - answered();
    TL.confirm({ title: 'Nộp bài tập?', message: (left ? 'Bạn còn ' + left + ' câu chưa làm. ' : '') + 'Sau khi nộp bạn không sửa được nữa.', ok: 'Nộp bài' }).then(function (yes) {
      if (!yes) return;
      clearTimeout(timer); timer = null;
      var s = TL.submitWork(user.id, a, answers);
      TL.commit(form).then(function (ok) {
        if (!ok) return; // bài làm vẫn còn nguyên trên màn hình, bấm Nộp lại được
        sub = s;
        draw();
        TL.toast('Đã nộp bài', 'ok');
        window.scrollTo(0, 0);
      });
    });
  });
})();
