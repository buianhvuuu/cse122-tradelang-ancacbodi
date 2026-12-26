/* Trang chủ cho khách. Khung trang viết sẵn trong pages/index.html.
   Học thử: người xem đóng vai Lan (ABC Trading), bán cà phê cho Tom qua 3 câu, mỗi câu chỉ được chọn một lần.
   Nói hớ thì tiền đơn hàng giảm ngay; cuối cùng chỉ ra câu nào hớ và bài học nào dạy câu đó.
   Đây là một câu chuyện viết sẵn, không phụ thuộc số chủ đề trong hệ thống. */
(function () {
  /* Mỗi câu trả lời: en = câu nói, tom + vi = Tom đáp lại và nghĩa, why = vì sao được hoặc hớ,
     set = điều thay đổi trong đơn hàng, ok = câu nên nói. lesson = bài trong web dạy đúng chuyện này. */
  var TURNS = [
    {
      en: 'How much is your coffee? I need 500 bags.',
      vi: 'Cà phê bên bạn giá bao nhiêu? Tôi cần 500 bao.',
      lesson: 'l-8',
      answers: [
        { en: "It's 12 dollars for 500 bags.", set: { price: 11 }, tom: "12 dollars for everything? I'll take it!", vi: '12 đô cho tất cả à? Tôi mua luôn!', why: 'Thiếu "per bag" (mỗi bao) nên thành bán cả 500 bao với giá 12 đô. Bạn phải xin lỗi, báo lại và bớt cho Tom 1 đô mỗi bao.' },
        { en: "It's very cheap, my friend!", set: { price: 10 }, tom: 'Cheap? Then 10 dollars a bag.', vi: 'Rẻ à? Vậy 10 đô một bao nhé.', why: 'Tom hỏi giá mà bạn không nói con số, nên Tom tự đặt giá. "Cheap" còn dễ bị hiểu là hàng kém.' },
        { en: "It's 12 dollars per bag.", ok: true, set: { price: 12 }, tom: 'OK, 12 dollars a bag.', vi: 'Được, 12 đô một bao.', why: 'Con số rõ và có "per bag" (mỗi bao), Tom không thể hiểu nhầm.' }
      ]
    },
    {
      en: 'Hmm. Can you give me a better price?',
      vi: 'Hừm. Bạn bớt cho tôi được không?',
      lesson: 'l-14',
      answers: [
        { en: 'OK, two dollars off.', cut: 2, tom: 'That was easy. Thank you!', vi: 'Dễ thế. Cảm ơn nhé!', why: 'Bạn bớt ngay mà không đòi lại gì. Người mua nào cũng thích điều đó.' },
        { en: 'Yes, if you order 1,000 bags.', ok: true, cut: 1, set: { bags: 1000 }, tom: '1,000 bags? OK, deal.', vi: '1.000 bao à? Được, chốt.', why: 'Bớt 1 đô nhưng đổi lại Tom mua gấp đôi. "Yes, if..." là câu mặc cả nên thuộc.' },
        { en: 'No, the price is the price.', set: { bags: 300 }, tom: "Then I'll only take 300 bags.", vi: 'Vậy tôi chỉ lấy 300 bao thôi.', why: 'Từ chối cụt làm Tom mất hứng. Hãy đưa ra một điều kiện để hai bên còn chuyện để nói.' }
      ]
    },
    {
      en: 'Good. How should I pay?',
      vi: 'Tốt. Tôi thanh toán thế nào?',
      lesson: 'l-21',
      answers: [
        { en: '30% now, the balance before shipment.', ok: true, tom: 'Sounds fair. See you at the port!', vi: 'Hợp lý. Hẹn gặp ở cảng!', why: 'Có tiền cọc (30%), có hạn trả phần còn lại (balance) trước khi giao hàng (shipment).' },
        { en: 'Pay when you like, no problem.', set: { paid: false }, tom: 'Great. Maybe next year, then.', vi: 'Tuyệt. Vậy chắc sang năm.', why: 'Không có hạn trả tiền thì bạn không đòi được. Hàng đi rồi mà chưa thu được đồng nào.' },
        { en: 'Pay everything now, please.', set: { bags: 100 }, tom: "We just met. I'll try 100 bags first.", vi: 'Mình mới gặp. Tôi lấy thử 100 bao trước đã.', why: 'Lần đầu mua hàng, ít ai chịu trả hết trước. Thường là đặt cọc một phần.' }
      ]
    }
  ];
  var BOXES = 6; // số thùng một khoang; câu hớ thì chỉ chất được 2 thùng

  var turn, order, picked;
  function $(id) { return document.getElementById(id); }
  function num(n) { return n.toLocaleString('vi-VN'); }

  // ---------- Đơn hàng: { price: giá một bao, bags: số bao, paid: có hẹn trả tiền không } ----------
  function newOrder() { return { price: 0, bags: 500, paid: true }; }
  function apply(o, a) {
    var after = Object.assign({}, o, a.set);
    after.price -= a.cut || 0;
    return after;
  }
  function money(o) { return o.paid ? o.price * o.bags : 0; }
  function best() { // số tiền nếu câu nào cũng nói đúng
    return money(TURNS.reduce(function (o, t) { return apply(o, t.answers.find(function (a) { return a.ok; })); }, newOrder()));
  }
  function showOrder() {
    $('deal-sum').textContent = order.price ? num(money(order)) + ' đô' : 'chưa có giá';
    $('deal-calc').textContent = num(order.bags) + ' bao' + (order.price ? ' × ' + order.price + ' đô' : '') + (order.paid ? '' : ', chưa hẹn ngày trả');
  }

  // ---------- Hình con tàu: mỗi câu xong thì cần cẩu chất một khoang ----------
  function drawDeck(landing) {
    TL.drawShip($('ship'), TURNS.map(function (x, i) {
      var full = picked[i] ? (picked[i].ok ? BOXES : 2) : 0, boxes = [];
      for (var k = 0; k < BOXES; k++) boxes.push({ state: k < full ? 'on' : i === turn && !picked[i] && k === 4 ? 'next' : 'off' });
      return { boxes: boxes, landing: landing && i === turn };
    }));
  }

  function tomSays(line) {
    $('deal-en').textContent = line.en;
    $('deal-vi').textContent = line.vi;
  }
  function replay() { // gỡ rồi gắn lại class "turn" để hiệu ứng chạy lại từ đầu
    $('deal').classList.remove('turn');
    void $('deal').offsetWidth;
    $('deal').classList.add('turn');
  }
  function show(part) { // mỗi lúc chỉ hiện một phần: mở đầu, đang bán, kết quả
    ['deal-intro', 'deal-play', 'deal-end'].forEach(function (id) { $(id).hidden = id !== part; });
  }

  // ---------- Diễn biến ----------
  function reset() {
    turn = 0;
    order = newOrder();
    picked = [];
    $('ship').classList.remove('leaving');
    $('ship').classList.add('sail');
    drawDeck(false);
  }
  function start() {
    reset();
    show('deal-play');
    ask();
    $('deal-opts').querySelector('button').focus({ preventScroll: true }); // nút vừa bấm đã ẩn, đưa con trỏ vào câu trả lời
  }

  function ask() {
    var t = TURNS[turn];
    $('deal-line').after($('deal-opts'));
    tomSays(t);
    showOrder();
    $('deal-step').textContent = 'Câu ' + (turn + 1) + ' trên ' + TURNS.length;
    $('deal-react').hidden = true;
    TL.fillList($('deal-opts'), t.answers.map(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.lang = 'en';
      b.textContent = a.en;
      b.addEventListener('click', function () { answer(a, b); });
      return b;
    }));
    replay();
  }

  function answer(a, btn) {
    order = apply(order, a);
    picked.push(a);
    $('deal-opts').querySelectorAll('.opt').forEach(function (b) { if (b !== btn) b.remove(); });
    btn.disabled = true;
    btn.classList.add('chosen');
    $('deal-line').before($('deal-opts')); // câu bạn vừa nói nằm trên, Tom đáp lại ở dưới, đúng thứ tự trò chuyện
    tomSays({ en: a.tom, vi: a.vi });
    showOrder();
    $('deal-why').textContent = a.why;
    $('deal-verdict').textContent = a.ok ? 'Nói chuẩn.' : 'Hớ rồi.';
    $('deal-verdict').className = a.ok ? 'good' : 'bad';
    $('deal-next').textContent = turn < TURNS.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả';
    $('deal-react').hidden = false;
    $('deal-next').focus({ preventScroll: true });
    $('ship').classList.remove('sail');
    drawDeck(true);
    replay();
  }

  function next() {
    turn += 1;
    if (turn === TURNS.length) { finish(); return; }
    drawDeck(false);
    ask();
    $('deal-opts').querySelector('button').focus({ preventScroll: true });
  }

  function finish() {
    var got = money(order), top = best();
    $('deal-got').textContent = got ? 'Bạn chốt được ' + num(got) + ' đô' : 'Bạn chưa thu được đồng nào';
    $('deal-compare').textContent = got === top
      ? 'Cao nhất có thể. Ngoài đời còn hợp đồng, giao hàng, khiếu nại: các bài học bên trong dạy tiếp những việc đó.'
      : 'Nói chuẩn cả ' + TURNS.length + ' câu thì được ' + num(top) + ' đô. Đây là chỗ bạn bị hớ:';
    var missed = TURNS.filter(function (t, i) { return !picked[i].ok; });
    $('deal-missed').hidden = !missed.length;
    TL.fillList($('deal-missed'), missed.map(function (t) {
      var lesson = TL.lesson(t.lesson); // giảng viên có thể đã xóa hoặc chưa xuất bản bài này
      return TL.fromTemplate('tpl-missed', {
        said: picked[TURNS.indexOf(t)].en,
        better: t.answers.find(function (a) { return a.ok; }).en,
        lesson: lesson && lesson.published ? 'Có dạy trong bài "' + lesson.title + '"' : ''
      });
    }));
    $('deal-cta').textContent = missed.length ? 'Đăng ký để học các câu này' : 'Đăng ký miễn phí';
    show('deal-end');
    $('deal-got').focus({ preventScroll: true });
    $('ship').classList.add('leaving'); // xong đơn, tàu rời cảng
  }

  TL.page({
    isEmpty: function () { return TL.db.topics.length === 0; },
    render: function (user) {
      reset();
      $('deal-start').addEventListener('click', start);
      $('deal-next').addEventListener('click', next);
      $('deal-again').addEventListener('click', start);

      $('topic-count').textContent = TL.db.topics.length;
      var shown = TL.db.topics.slice(0, 6), more = TL.db.topics.length - shown.length;
      $('route-more').hidden = !more;
      $('route-more').textContent = 'và ' + more + ' chủ đề khác';
      TL.fillList($('route'), shown.map(function (t) {
        var names = TL.lessonsOf(t.id).slice(0, 3).map(function (l) { return l.title; });
        return TL.fromTemplate('tpl-route', { name: t.name, lessons: names.join(' · ') });
      }));

      if (user.role) $('go-home').href = TL.home(user.role);
    }
  });
})();
