/* Trang chủ cho khách. Khung trang viết sẵn trong pages/index.html.
   Người xem đóng vai Lan (ABC Trading), bán cà phê cho Tom qua 4 lượt. Đây là một câu chuyện viết sẵn,
   số lượt không phụ thuộc số chủ đề trong hệ thống.
   Trả lời đúng: cần cẩu chất một khoang hàng lên tàu. Trả lời sai: Tom phản ứng y như ngoài đời, rồi chọn lại. */
(function () {
  // Mỗi câu trả lời: en = câu nói; câu sai có thêm tom (Tom đáp lại), vi (nghĩa câu Tom), why (vì sao chưa ổn)
  var TURNS = [
    {
      en: "Hi, I'm Tom from Pacific Foods. Nice to meet you.",
      vi: 'Chào bạn, tôi là Tom ở Pacific Foods. Rất vui được gặp.',
      answers: [
        { en: "I'm fine, thank you. And you?", tom: 'Um, good. And you are...?', vi: 'Ừm, tôi khỏe. Còn bạn là...?', why: 'Tom không hỏi thăm sức khỏe. Anh ấy đang chờ bạn nói tên và công ty.' },
        { en: "Nice to meet you too. I'm Lan from ABC Trading.", ok: true },
        { en: 'What do you want?', tom: 'Oh. Sorry to bother you.', vi: 'Ồ. Xin lỗi đã làm phiền.', why: 'Đúng ngữ pháp, nhưng nghe như đuổi khách.' }
      ]
    },
    {
      en: 'How much is your coffee? I need 500 bags.',
      vi: 'Cà phê bên bạn giá bao nhiêu? Tôi cần 500 bao.',
      answers: [
        { en: "It's 12 dollars for 500 bags.", tom: "12 dollars for everything? I'll take it!", vi: '12 đô cho tất cả à? Tôi mua luôn!', why: 'Bạn vừa bán 500 bao với giá 12 đô. Thiếu "per bag" (mỗi bao).' },
        { en: "It's very cheap!", tom: 'How cheap? I need a number.', vi: 'Rẻ là bao nhiêu? Tôi cần con số.', why: 'Người mua cần giá cụ thể. "Cheap" còn dễ bị hiểu là hàng kém.' },
        { en: "It's 12 dollars per bag.", ok: true }
      ]
    },
    {
      en: "That's a bit high. Can you do 10?",
      vi: 'Hơi cao. Bạn để 10 đô được không?',
      answers: [
        { en: 'We can do 11 if you order 1,000 bags.', ok: true },
        { en: 'OK, 10 dollars.', tom: 'That was easy. How about 9?', vi: 'Dễ thế. Vậy 9 đô nhé?', why: 'Giảm ngay mà không đòi lại gì thì khách sẽ ép tiếp.' },
        { en: 'No. 12 dollars.', tom: "OK. I'll ask another supplier.", vi: 'Được. Tôi hỏi nhà cung cấp khác vậy.', why: 'Từ chối cụt thì hết chuyện để nói. Hãy đưa ra một điều kiện.' }
      ]
    },
    {
      en: 'Deal! 1,000 bags. How should I pay?',
      vi: 'Chốt! 1.000 bao. Tôi thanh toán thế nào?',
      answers: [
        { en: 'Pay when you like.', tom: "Great. Maybe next year, then.", vi: 'Tuyệt. Vậy chắc sang năm.', why: 'Không có hạn thanh toán thì bạn không đòi được tiền.' },
        { en: '30% deposit now, and the balance before shipment.', ok: true },
        { en: 'Pay everything now.', tom: "Everything? I haven't seen the coffee yet.", vi: 'Trả hết á? Tôi còn chưa thấy cà phê.', why: 'Lần đầu mua hàng, ít ai chịu trả hết trước. Thường là đặt cọc một phần.' }
      ]
    }
  ];
  var DONE = { en: 'Perfect. See you at the port!', vi: 'Hoàn hảo. Hẹn gặp ở cảng!' };
  var WAIT = 1500; // chờ hàng hạ xuống tàu rồi mới hỏi câu kế (mili giây)

  var turn = 0, timer;
  function $(id) { return document.getElementById(id); }

  // Khoang đã chốt thì đầy hàng, khoang đang nói tới có một thùng treo chờ, còn lại trống
  function drawDeck(landing) {
    TL.drawShip($('ship'), TURNS.map(function (x, i) {
      var boxes = [0, 1, 2, 3, 4, 5].map(function (k) { return { state: i < turn ? 'on' : i === turn && k === 4 ? 'next' : 'off' }; });
      return { boxes: boxes, landing: landing && i === turn - 1 };
    }));
  }

  // Tom nói một câu. Gỡ rồi gắn lại class "turn" để hiệu ứng chạy lại từ đầu
  function tomSays(line, why) {
    $('deal-en').textContent = line.en;
    $('deal-vi').textContent = line.vi;
    $('deal-why').textContent = why || '';
    $('deal-why').hidden = !why;
  }
  function replay() {
    $('deal').classList.remove('turn');
    void $('deal').offsetWidth;
    $('deal').classList.add('turn');
  }

  function ask() {
    var t = TURNS[turn];
    tomSays(t);
    $('deal-end').hidden = true;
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
    if (!a.ok) { // Tom phản ứng; câu này bị gạch, còn lại vẫn chọn được
      tomSays({ en: a.tom, vi: a.vi }, a.why);
      btn.disabled = true;
      btn.classList.add('wrong');
      return;
    }
    $('deal-opts').querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
    btn.classList.add('chosen');
    $('deal-why').hidden = true;
    turn += 1;
    $('ship').classList.remove('sail');
    drawDeck(true);
    timer = setTimeout(turn < TURNS.length ? ask : finish, WAIT);
  }

  function finish() {
    tomSays(DONE, 'Bạn vừa bán 1.000 bao cà phê, thu về 11.000 đô.');
    TL.fillList($('deal-opts'), []);
    $('deal-end').hidden = false;
    $('ship').classList.add('leaving'); // đủ hàng, tàu rời cảng
    replay();
  }

  function start() {
    clearTimeout(timer);
    turn = 0;
    $('ship').classList.remove('leaving');
    $('ship').classList.add('sail');
    drawDeck(false);
    ask();
  }

  TL.page({
    isEmpty: function () { return TL.db.topics.length === 0; },
    render: function (user) {
      start();
      $('deal').classList.remove('turn'); // lần đầu đã có hiệu ứng của cả khối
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
