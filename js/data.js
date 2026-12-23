/* ============================================================
   data.js - Dữ liệu mẫu ban đầu của TradeLang
   File này chỉ TẠO dữ liệu mẫu (buildSeed). Việc đọc/ghi vào
   localStorage nằm ở store.js.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  // Bộ sinh số ngẫu nhiên có "hạt giống": cùng seed thì luôn ra cùng dữ liệu
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function noAccent(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }
  TL.rng = rng;
  TL.slug = slug;
  TL.noAccent = noAccent;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(day, h, m) { return '2026-11-' + pad(day) + 'T' + pad(h) + ':' + pad(m); }

  // ---------- Chủ đề ----------
  var TOPICS = [
    { id: 'greet', name: 'Chào hỏi', short: 'Chào hỏi' },
    { id: 'quote', name: 'Hỏi giá và báo giá', short: 'Hỏi giá' },
    { id: 'nego', name: 'Đàm phán hợp đồng', short: 'Đàm phán' },
    { id: 'pay', name: 'Thanh toán quốc tế', short: 'Thanh toán' }
  ];

  // ---------- Thuật ngữ: mỗi chủ đề 3 level x 6 từ ----------
  // [en, từ loại, nghĩa tiếng Việt, câu ví dụ]
  var TERMS = {
    greet: [
      [['greeting', 'n.', 'lời chào', 'A polite greeting makes a good first impression.'],
       ['introduce', 'v.', 'giới thiệu', 'Let me introduce my colleague, Ms. Lan.'],
       ['business card', 'n.', 'danh thiếp', 'Here is my business card.'],
       ['appointment', 'n.', 'cuộc hẹn', 'I have an appointment with Mr. Smith at nine.'],
       ['colleague', 'n.', 'đồng nghiệp', 'She is my colleague from the sales team.'],
       ['reception', 'n.', 'quầy lễ tân', 'Please wait at the reception.']],
      [['representative', 'n.', 'người đại diện', 'I am the representative of ABC Trading.'],
       ['pleasure', 'n.', 'niềm hân hạnh', 'It is a pleasure to meet you.'],
       ['agenda', 'n.', 'chương trình họp', 'The agenda is on the table.'],
       ['attend', 'v.', 'tham dự', 'Will you attend the meeting?'],
       ['follow up', 'v.', 'theo dõi tiếp', 'I will follow up by email.'],
       ['regards', 'n.', 'lời chào trân trọng', 'Best regards, Nam.']],
      [['reschedule', 'v.', 'dời lịch', 'Could we reschedule the meeting to Monday?'],
       ['acquaintance', 'n.', 'người quen biết', 'He is a business acquaintance of mine.'],
       ['networking', 'n.', 'xây dựng quan hệ', 'Networking helps you find new clients.'],
       ['formal', 'adj.', 'trang trọng', 'Use formal language in business emails.'],
       ['courtesy', 'n.', 'sự lịch sự', 'As a courtesy, we sent you a reminder.'],
       ['delegation', 'n.', 'đoàn đại biểu', 'A delegation from Japan will visit us.']]
    ],
    quote: [
      [['quotation', 'n.', 'báo giá', 'We will send you a quotation today.'],
       ['price list', 'n.', 'bảng giá', 'Please send us your latest price list.'],
       ['inquiry', 'n.', 'thư hỏi hàng', 'We received your inquiry yesterday.'],
       ['unit price', 'n.', 'đơn giá', 'The unit price is five dollars.'],
       ['quantity', 'n.', 'số lượng', 'What quantity do you need?'],
       ['sample', 'n.', 'hàng mẫu', 'Can you send us a sample?']],
      [['offer', 'n.', 'chào hàng', 'This offer is valid for thirty days.'],
       ['validity', 'n.', 'thời hạn hiệu lực', 'The validity of this quotation is thirty days.'],
       ['specification', 'n.', 'thông số kỹ thuật', 'Please check the specification first.'],
       ['minimum order', 'n.', 'đơn hàng tối thiểu', 'The minimum order is one hundred units.'],
       ['lead time', 'n.', 'thời gian giao hàng', 'The lead time is twenty days.'],
       ['FOB', 'n.', 'giao lên tàu', 'The price is FOB Hai Phong.']],
      [['CIF', 'n.', 'giá gồm bảo hiểm và cước', 'We quote the price on a CIF basis.'],
       ['tender', 'n.', 'hồ sơ dự thầu', 'They submitted a tender for the project.'],
       ['bulk order', 'n.', 'đơn hàng số lượng lớn', 'We give a lower price for a bulk order.'],
       ['firm offer', 'n.', 'chào hàng cố định', 'This is a firm offer until Friday.'],
       ['competitive price', 'n.', 'giá cạnh tranh', 'We offer a competitive price.'],
       ['itemized', 'adj.', 'chi tiết từng khoản', 'We need an itemized quotation.']]
    ],
    nego: [
      [['discount', 'n.', 'chiết khấu, giảm giá', 'Discount for bulk orders.'],
       ['contract', 'n.', 'hợp đồng', 'Both sides must sign the contract.'],
       ['deal', 'n.', 'thỏa thuận', "Let's close the deal today."],
       ['negotiate', 'v.', 'đàm phán', 'We need to negotiate the price.'],
       ['agree', 'v.', 'đồng ý', 'We agree to your terms.'],
       ['condition', 'n.', 'điều kiện', 'What are your conditions?']],
      [['shipment', 'n.', 'lô hàng', 'The shipment arrives next week.'],
       ['delivery date', 'n.', 'ngày giao hàng', 'What is the delivery date?'],
       ['counteroffer', 'n.', 'phản đề nghị', 'We will send a counteroffer today.'],
       ['supplier', 'n.', 'nhà cung cấp', 'Our supplier is in Vietnam.'],
       ['delivery terms', 'n.', 'điều kiện giao hàng', 'Please confirm the delivery terms.'],
       ['purchase order', 'n.', 'đơn đặt hàng', 'Please confirm the purchase order before Friday.']],
      [['clause', 'n.', 'điều khoản (trong hợp đồng)', 'Please read clause five carefully.'],
       ['penalty', 'n.', 'tiền phạt', 'There is a penalty for late delivery.'],
       ['breach', 'n.', 'sự vi phạm', 'A breach of contract can be expensive.'],
       ['amend', 'v.', 'sửa đổi', 'We need to amend the contract.'],
       ['compromise', 'n.', 'sự nhượng bộ', "Let's find a compromise."],
       ['deadline', 'n.', 'hạn chót', 'The deadline is the end of December.']]
    ],
    pay: [
      [['invoice', 'n.', 'hóa đơn', 'Please send the invoice by Friday.'],
       ['payment', 'n.', 'sự thanh toán', 'We accept payment by bank transfer.'],
       ['bank transfer', 'n.', 'chuyển khoản', 'You can pay by bank transfer.'],
       ['receipt', 'n.', 'biên lai', 'Please keep the receipt.'],
       ['amount', 'n.', 'số tiền', 'The total amount is two thousand dollars.'],
       ['due date', 'n.', 'ngày đến hạn', 'The due date is the fifteenth of December.']],
      [['payment term', 'n.', 'điều khoản thanh toán', 'The payment term is thirty days.'],
       ['deposit', 'n.', 'tiền đặt cọc', 'We need a thirty percent deposit.'],
       ['balance', 'n.', 'số tiền còn lại', 'Please pay the balance before shipping.'],
       ['reminder', 'n.', 'thư nhắc', 'We sent you a payment reminder.'],
       ['overdue', 'adj.', 'quá hạn', 'This invoice is overdue.'],
       ['remittance', 'n.', 'khoản tiền chuyển', 'We confirm the remittance of five thousand dollars.']],
      [['letter of credit', 'n.', 'thư tín dụng', 'Payment is by irrevocable letter of credit.'],
       ['bill of lading', 'n.', 'vận đơn', 'Please send us the bill of lading.'],
       ['exchange rate', 'n.', 'tỷ giá', 'The exchange rate changes every day.'],
       ['wire transfer', 'n.', 'chuyển tiền quốc tế', 'We pay by wire transfer.'],
       ['documentary collection', 'n.', 'nhờ thu kèm chứng từ', 'They chose documentary collection for this order.'],
       ['customs duty', 'n.', 'thuế hải quan', 'The buyer pays the customs duty.']]
    ]
  };

  // Phiên âm IPA (Anh-Mỹ) của từng thuật ngữ, tra theo chữ thường. Giảng viên có thể ghi đè trong Glossary (trường ipa).
  TL.IPA = {
    'greeting': '/ˈɡriːtɪŋ/',
    'introduce': '/ˌɪntrəˈduːs/',
    'business card': '/ˈbɪznəs kɑːrd/',
    'appointment': '/əˈpɔɪntmənt/',
    'colleague': '/ˈkɑːliːɡ/',
    'reception': '/rɪˈsepʃn/',
    'representative': '/ˌreprɪˈzentətɪv/',
    'pleasure': '/ˈpleʒər/',
    'agenda': '/əˈdʒendə/',
    'attend': '/əˈtend/',
    'follow up': '/ˈfɑːloʊ ʌp/',
    'regards': '/rɪˈɡɑːrdz/',
    'reschedule': '/ˌriːˈskedʒuːl/',
    'acquaintance': '/əˈkweɪntəns/',
    'networking': '/ˈnetwɜːrkɪŋ/',
    'formal': '/ˈfɔːrml/',
    'courtesy': '/ˈkɜːrtəsi/',
    'delegation': '/ˌdelɪˈɡeɪʃn/',
    'quotation': '/kwoʊˈteɪʃn/',
    'price list': '/ˈpraɪs lɪst/',
    'inquiry': '/ɪnˈkwaɪəri/',
    'unit price': '/ˈjuːnɪt praɪs/',
    'quantity': '/ˈkwɑːntəti/',
    'sample': '/ˈsæmpl/',
    'offer': '/ˈɔːfər/',
    'validity': '/vəˈlɪdəti/',
    'specification': '/ˌspesɪfɪˈkeɪʃn/',
    'minimum order': '/ˈmɪnɪməm ˈɔːrdər/',
    'lead time': '/ˈliːd taɪm/',
    'fob': '/ˌef oʊ ˈbiː/',
    'cif': '/ˌsiː aɪ ˈef/',
    'tender': '/ˈtendər/',
    'bulk order': '/ˈbʌlk ˈɔːrdər/',
    'firm offer': '/ˈfɜːrm ˈɔːfər/',
    'competitive price': '/kəmˈpetətɪv praɪs/',
    'itemized': '/ˈaɪtəmaɪzd/',
    'discount': '/ˈdɪskaʊnt/',
    'contract': '/ˈkɑːntrækt/',
    'deal': '/diːl/',
    'negotiate': '/nɪˈɡoʊʃieɪt/',
    'agree': '/əˈɡriː/',
    'condition': '/kənˈdɪʃn/',
    'shipment': '/ˈʃɪpmənt/',
    'delivery date': '/dɪˈlɪvəri deɪt/',
    'counteroffer': '/ˈkaʊntərɔːfər/',
    'supplier': '/səˈplaɪər/',
    'delivery terms': '/dɪˈlɪvəri tɜːrmz/',
    'purchase order': '/ˈpɜːrtʃəs ˈɔːrdər/',
    'clause': '/klɔːz/',
    'penalty': '/ˈpenəlti/',
    'breach': '/briːtʃ/',
    'amend': '/əˈmend/',
    'compromise': '/ˈkɑːmprəmaɪz/',
    'deadline': '/ˈdedlaɪn/',
    'invoice': '/ˈɪnvɔɪs/',
    'payment': '/ˈpeɪmənt/',
    'bank transfer': '/ˈbæŋk ˈtrænsfɜːr/',
    'receipt': '/rɪˈsiːt/',
    'amount': '/əˈmaʊnt/',
    'due date': '/ˈduː deɪt/',
    'payment term': '/ˈpeɪmənt tɜːrm/',
    'deposit': '/dɪˈpɑːzɪt/',
    'balance': '/ˈbæləns/',
    'reminder': '/rɪˈmaɪndər/',
    'overdue': '/ˌoʊvərˈduː/',
    'remittance': '/rɪˈmɪtns/',
    'letter of credit': '/ˌletər əv ˈkredɪt/',
    'bill of lading': '/ˌbɪl əv ˈleɪdɪŋ/',
    'exchange rate': '/ɪksˈtʃeɪndʒ reɪt/',
    'wire transfer': '/ˈwaɪər ˈtrænsfɜːr/',
    'documentary collection': '/ˌdɑːkjuˈmentri kəˈlekʃn/',
    'customs duty': '/ˈkʌstəmz ˈduːti/',
    'l/c': '/ˌel ˈsiː/'
  };

  // Thứ tự "nổi bật" để màn hình giống mockup (xem sortFront trong store.js)
  var FRONT_STUDENT = ['invoice', 'quotation', 'shipment', 'discount', 'contract', 'delivery-date'];
  var FRONT_TEACHER = ['quotation', 'invoice', 'purchase-order', 'deadline', 'letter-of-credit', 'lead-time',
    'counteroffer', 'supplier', 'delivery-terms', 'payment-term', 'business-card'];

  // ---------- Bài học: [chủ đề, level, tên, đã xuất bản?] ----------
  var LESSONS = [
    ['greet', 1, 'Giới thiệu bản thân', 1], ['greet', 1, 'Trao đổi danh thiếp', 1],
    ['greet', 2, 'Gặp gỡ đối tác', 1], ['greet', 2, 'Chuẩn bị cuộc họp', 1],
    ['greet', 3, 'Dời lịch hẹn', 1], ['greet', 3, 'Đón tiếp đoàn khách', 1],
    ['quote', 1, 'Thư hỏi giá', 1], ['quote', 1, 'Hỏi giá qua điện thoại', 1],
    ['quote', 2, 'Thư báo giá', 1], ['quote', 2, 'Điều khoản báo giá', 1],
    ['quote', 3, 'So sánh báo giá', 1], ['quote', 3, 'Báo giá cho đơn hàng lớn', 1],
    ['nego', 1, 'Điều khoản giao hàng', 1], ['nego', 1, 'Thương lượng giá', 1],
    ['nego', 2, 'Xác nhận đơn đặt hàng', 0], ['nego', 2, 'Chốt thời gian giao', 1],
    ['nego', 3, 'Điều khoản phạt', 1], ['nego', 3, 'Sửa đổi hợp đồng', 1],
    ['pay', 1, 'Thư tín dụng (L/C)', 1], ['pay', 1, 'Hóa đơn và chứng từ', 0],
    ['pay', 2, 'Nhắc thanh toán', 0], ['pay', 2, 'Đặt cọc và thanh toán còn lại', 1],
    ['pay', 3, 'Chứng từ vận tải', 1], ['pay', 3, 'Tỷ giá và phí quốc tế', 1]
  ];

  // ---------- Hội thoại mẫu: 'S' = người bán, 'B' = người mua ----------
  // [tên, chủ đề, level, các lượt "vai|tiếng Anh|tiếng Việt"]
  var DIALOGS = [
    ['Hỏi giá lần đầu', 'quote', 2, [
      'S|Good morning. How can I help you?|Chào buổi sáng. Tôi có thể giúp gì cho bạn?',
      'B|I would like a quotation for 500 units.|Tôi muốn xin báo giá cho 500 sản phẩm.',
      'S|Certainly. When do you need the delivery?|Chắc chắn rồi. Bạn cần giao hàng khi nào?',
      'B|We need it by the end of December.|Chúng tôi cần trước cuối tháng 12.',
      'S|Understood. Our price is USD 12 per unit.|Đã rõ. Giá của chúng tôi là 12 đô la mỗi sản phẩm.',
      'B|That sounds good. Please send the quotation by email.|Nghe ổn đấy. Vui lòng gửi báo giá qua email.',
      'S|Of course. I will send it today.|Tất nhiên. Tôi sẽ gửi trong hôm nay.',
      'B|Thank you very much.|Cảm ơn bạn rất nhiều.']],
    ['Gửi báo giá cho khách', 'quote', 2, [
      'S|Hello, this is Lan from ABC Trading.|Xin chào, tôi là Lan từ ABC Trading.',
      'B|Hello. Did you receive our inquiry?|Xin chào. Bạn đã nhận thư hỏi hàng của chúng tôi chưa?',
      'S|Yes. I am sending you our quotation now.|Rồi. Tôi đang gửi báo giá cho bạn đây.',
      'B|Is the price valid for thirty days?|Giá này có hiệu lực trong ba mươi ngày không?',
      'S|Yes, the quotation is valid until 30 December.|Có, báo giá có hiệu lực đến 30 tháng 12.',
      'B|Great. We will reply by Friday.|Tốt quá. Chúng tôi sẽ trả lời trước thứ Sáu.']],
    ['Thương lượng giá, số lượng', 'nego', 1, [
      'B|Can you lower the unit price?|Bạn có thể giảm đơn giá không?',
      'S|We can offer 5% off for 500 units.|Chúng tôi có thể giảm 5% cho 500 sản phẩm.',
      'B|That is better. Can you offer 7%?|Thế tốt hơn. Bạn giảm 7% được không?',
      'S|We can do 6%, but payment must be within 30 days.|Chúng tôi giảm được 6%, nhưng phải thanh toán trong 30 ngày.',
      'B|Please send a counteroffer today.|Vui lòng gửi phản đề nghị trong hôm nay.',
      'S|Understood. You will have it this afternoon.|Đã rõ. Chiều nay bạn sẽ nhận được.']],
    ['Chốt điều kiện giao hàng', 'nego', 2, [
      'S|What delivery terms do you prefer?|Bạn muốn điều kiện giao hàng nào?',
      'B|We prefer FOB Hai Phong.|Chúng tôi muốn FOB Hải Phòng.',
      'S|That is fine. The delivery date is 20 December.|Được. Ngày giao hàng là 20 tháng 12.',
      'B|Can the shipment arrive earlier?|Lô hàng có thể đến sớm hơn không?',
      'S|We can ship on 15 December if you confirm today.|Chúng tôi giao được ngày 15 tháng 12 nếu bạn xác nhận hôm nay.',
      'B|Agreed. Please confirm the delivery terms in writing.|Đồng ý. Vui lòng xác nhận điều kiện giao hàng bằng văn bản.']],
    ['Xác nhận đơn đặt hàng', 'nego', 2, [
      'B|I am calling to confirm our purchase order.|Tôi gọi để xác nhận đơn đặt hàng của chúng tôi.',
      'S|Yes, we received purchase order number 25.|Vâng, chúng tôi đã nhận đơn đặt hàng số 25.',
      'B|The quantity is 500 units. Is that correct?|Số lượng là 500 sản phẩm. Đúng không?',
      'S|Correct. We will start production tomorrow.|Đúng. Chúng tôi sẽ bắt đầu sản xuất ngày mai.',
      'B|Thank you. Please send us the invoice.|Cảm ơn. Vui lòng gửi hóa đơn cho chúng tôi.',
      'S|We will email it this afternoon.|Chúng tôi sẽ gửi email chiều nay.']],
    ['Thanh toán bằng L/C', 'pay', 3, [
      'S|How would you like to pay?|Bạn muốn thanh toán thế nào?',
      'B|We would like to pay by letter of credit.|Chúng tôi muốn thanh toán bằng thư tín dụng.',
      'S|An irrevocable L/C at sight is acceptable.|Thư tín dụng không hủy ngang, trả ngay là chấp nhận được.',
      'B|Which documents do you need?|Bạn cần những chứng từ nào?',
      'S|We need the invoice and the bill of lading.|Chúng tôi cần hóa đơn và vận đơn.',
      'B|Our bank will open the L/C this week.|Ngân hàng của chúng tôi sẽ mở L/C trong tuần này.']],
    ['Nhắc thanh toán hóa đơn', 'pay', 1, [
      'S|Hello, I am calling about invoice number 108.|Xin chào, tôi gọi về hóa đơn số 108.',
      'B|Yes, I remember. Is something wrong?|Vâng, tôi nhớ. Có vấn đề gì không?',
      'S|The due date was last Friday. It is now overdue.|Ngày đến hạn là thứ Sáu tuần trước. Hóa đơn đã quá hạn.',
      'B|I am sorry. We will pay by bank transfer today.|Xin lỗi. Hôm nay chúng tôi sẽ chuyển khoản.',
      'S|Thank you. Please send us the receipt.|Cảm ơn. Vui lòng gửi biên lai cho chúng tôi.',
      'B|Of course. I will email it this afternoon.|Tất nhiên. Chiều nay tôi sẽ gửi email.']],
    ['Giới thiệu công ty', 'greet', 1, [
      'S|Welcome to our company. Please have a seat.|Chào mừng đến công ty chúng tôi. Mời bạn ngồi.',
      'B|Thank you. It is a pleasure to meet you.|Cảm ơn. Rất hân hạnh được gặp bạn.',
      'S|Let me introduce our company. We export coffee.|Để tôi giới thiệu công ty. Chúng tôi xuất khẩu cà phê.',
      'B|How many people work here?|Có bao nhiêu người làm việc ở đây?',
      'S|About two hundred employees.|Khoảng hai trăm nhân viên.',
      'B|That is impressive. Thank you for the introduction.|Ấn tượng quá. Cảm ơn bạn đã giới thiệu.']],
    ['Trao đổi danh thiếp', 'greet', 1, [
      'B|Nice to meet you. Here is my business card.|Rất vui được gặp bạn. Đây là danh thiếp của tôi.',
      'S|Thank you. Here is mine.|Cảm ơn. Đây là của tôi.',
      'B|Are you the sales manager?|Bạn là trưởng phòng kinh doanh phải không?',
      'S|Yes, I am. Please call me anytime.|Vâng. Cứ gọi tôi bất cứ lúc nào.',
      'B|I will contact you next week.|Tuần sau tôi sẽ liên hệ với bạn.',
      'S|I look forward to it.|Tôi mong chờ điều đó.']],
    ['Hẹn lịch gặp khách', 'greet', 2, [
      'S|Can we meet next Tuesday?|Chúng ta gặp nhau thứ Ba tuần sau được không?',
      'B|Tuesday is difficult. Can we reschedule to Wednesday?|Thứ Ba hơi khó. Dời sang thứ Tư được không?',
      'S|Wednesday at ten works for me.|Thứ Tư lúc mười giờ thì tôi được.',
      'B|Perfect. I will send the agenda before the meeting.|Tuyệt. Tôi sẽ gửi chương trình họp trước buổi họp.',
      'S|Please book the meeting room at reception.|Vui lòng đặt phòng họp ở quầy lễ tân.',
      'B|I will. See you on Wednesday.|Tôi sẽ đặt. Hẹn gặp thứ Tư.']],
    ['Hỏi giá qua điện thoại', 'quote', 1, [
      'S|Hello, ABC Trading. How can I help?|Xin chào, ABC Trading đây. Tôi giúp gì được?',
      'B|I would like to ask about your price list.|Tôi muốn hỏi về bảng giá của bạn.',
      'S|Which product are you interested in?|Bạn quan tâm sản phẩm nào?',
      'B|Model A. What is the unit price?|Mẫu A. Đơn giá là bao nhiêu?',
      'S|It is twelve dollars per unit.|Mười hai đô la mỗi sản phẩm.',
      'B|Thank you. Please send the price list by email.|Cảm ơn. Vui lòng gửi bảng giá qua email.']],
    ['Xác nhận chuyển khoản', 'pay', 2, [
      'S|Have you made the payment?|Bạn đã thanh toán chưa?',
      'B|Yes, we sent the remittance this morning.|Rồi, sáng nay chúng tôi đã chuyển tiền.',
      'S|How much did you transfer?|Bạn đã chuyển bao nhiêu?',
      'B|The deposit of thirty percent, which is 3,600 dollars.|Tiền đặt cọc ba mươi phần trăm, tức 3.600 đô la.',
      'S|We will check and confirm tomorrow.|Chúng tôi sẽ kiểm tra và xác nhận ngày mai.',
      'B|Please send us a receipt after that.|Sau đó vui lòng gửi biên lai cho chúng tôi.']]
  ];

  // ---------- Người dùng ----------
  // Những người có tên trong mockup (id cố định)
  var NAMED = [
    ['u-an', 'Nguyễn Văn An', 'an.nv@example.com', 'student', 'active', '2026-09-05'],
    ['u-trong', 'Nguyễn Đình Trọng', 'trong.nd@example.com', 'teacher', 'active', '2026-08-20'],
    ['u-admin', 'Admin TradeLang', 'admin@tradelang.com', 'admin', 'active', '2026-08-01'],
    ['u-thang', 'Vũ Đức Thắng', 'thang.vd@example.com', 'student', 'active', '2026-11-24'],
    ['u-huong', 'Nguyễn Thu Hương', 'huong.nt@example.com', 'teacher', 'active', '2026-11-23'],
    ['u-khoa', 'Lê Văn Khoa', 'khoa.lv@example.com', 'teacher', 'pending', '2026-11-21'],
    ['u-viet', 'Phạm Quốc Việt', 'viet.pq@example.com', 'student', 'locked', '2026-11-18'],
    ['u-maianh', 'Hoàng Mai Anh', 'anh.hm@example.com', 'teacher', 'pending', '2026-11-15'],
    ['u-linh', 'Đỗ Khánh Linh', 'linh.dk@example.com', 'student', 'active', '2026-11-12'],
    ['u-nam', 'Đinh Hoàng Nam', 'nam.dh@example.com', 'student', 'active', '2026-10-02'],
    ['u-ha', 'Trần Thu Hà', 'ha.tt@example.com', 'student', 'active', '2026-10-02'],
    ['u-quan', 'Lê Minh Quân', 'quan.lm@example.com', 'student', 'active', '2026-10-03'],
    ['u-bao', 'Phạm Gia Bảo', 'bao.pg@example.com', 'student', 'active', '2026-10-03'],
    ['u-lan', 'Vũ Thị Lan', 'lan.vt@example.com', 'student', 'active', '2026-10-04'],
    ['u-manh', 'Bùi Đức Mạnh', 'manh.bd@example.com', 'student', 'active', '2026-10-04'],
    ['u-tuan', 'Hoàng Anh Tuấn', 'tuan.ha@example.com', 'student', 'active', '2026-10-05'],
    ['u-trang', 'Đỗ Thu Trang', 'trang.dt@example.com', 'student', 'active', '2026-10-05'],
    ['u-huy', 'Ngô Quang Huy', 'huy.nq@example.com', 'student', 'active', '2026-10-06'],
    ['u-phuong', 'Đặng Mai Phương', 'phuong.dm@example.com', 'student', 'active', '2026-10-06']
  ];

  function buildUsers() {
    var r = rng(2026);
    var users = NAMED.map(function (n) {
      return { id: n[0], name: n[1], email: n[2], role: n[3], status: n[4], created: n[5], pass: '123456' };
    });
    var ho = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Phan', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'];
    var dem = ['Văn', 'Thị', 'Minh', 'Quốc', 'Thu', 'Gia', 'Đức', 'Mai', 'Hữu', 'Ngọc', 'Khánh', 'Thanh'];
    var ten = ['An', 'Bình', 'Chi', 'Dũng', 'Giang', 'Hải', 'Hạnh', 'Hiếu', 'Khôi', 'Lam', 'Long', 'Mai', 'Nhung',
      'Phúc', 'Sơn', 'Thảo', 'Tú', 'Vy', 'Yến', 'Hùng', 'Oanh', 'Tâm', 'Trí', 'Uyên'];
    var seenName = {}, seenMail = {};
    users.forEach(function (u) { seenName[u.name] = 1; seenMail[u.email] = 1; });
    var count = { student: 0, teacher: 0 };
    users.forEach(function (u) { if (count[u.role] !== undefined) count[u.role]++; });
    var target = { student: 128, teacher: 9 };
    var day = 0; // lùi dần ngày đăng ký
    ['teacher', 'student'].forEach(function (role) {
      while (count[role] < target[role]) {
        var h = ho[Math.floor(r() * ho.length)], d = dem[Math.floor(r() * dem.length)], t = ten[Math.floor(r() * ten.length)];
        var name = h + ' ' + d + ' ' + t;
        if (seenName[name]) continue;
        var mail = noAccent(t).toLowerCase() + '.' + noAccent(h[0] + d[0]).toLowerCase() + '@example.com';
        var k = 2;
        while (seenMail[mail]) { mail = mail.replace(/(\d*)@/, (k++) + '@'); }
        seenName[name] = 1; seenMail[mail] = 1;
        day += 1 + Math.floor(r() * 2);
        var dt = new Date(Date.UTC(2026, 9, 1)); // 01/10/2026
        dt.setUTCDate(dt.getUTCDate() - day);
        var created = dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
        users.push({ id: 'u-' + slug(name) + '-' + users.length, name: name, email: mail, role: role, status: 'active', created: created, pass: '123456' });
        count[role]++;
      }
    });
    // Đúng 3 tài khoản bị khóa (đã có Phạm Quốc Việt)
    var lockedLeft = 2;
    for (var i = users.length - 1; i >= 0 && lockedLeft > 0; i -= 17) {
      if (users[i].role === 'student' && users[i].status === 'active') { users[i].status = 'locked'; lockedLeft--; }
    }
    // Sắp xếp theo ngày đăng ký mới nhất trước
    users.sort(function (a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; });
    return users;
  }

  // ---------- Bài tập ----------
  function buildAssignments(terms) {
    var meta = [
      // id, chủ đề, loại, level, tổng số đã nộp (cả lớp), số chờ chấm, hạn nộp
      ['greet', 'vocab', 3, 118, 1, '2026-11-25'], ['greet', 'dialog', 3, 109, 1, '2026-11-26'],
      ['quote', 'vocab', 2, 104, 6, '2026-11-30'], ['quote', 'dialog', 1, 96, 2, '2026-12-01'],
      ['nego', 'vocab', 1, 70, 1, '2026-12-07'], ['nego', 'dialog', 1, 52, 1, '2026-12-08'],
      ['pay', 'vocab', 1, 40, 1, '2026-12-15'], ['pay', 'dialog', 1, 31, 1, '2026-12-16']
    ];
    var topicShort = { greet: 'Chào hỏi', quote: 'Hỏi giá', nego: 'Đàm phán', pay: 'Thanh toán' };
    return meta.map(function (m) {
      var a = {
        id: 'a-' + m[0] + '-' + m[1], topic: m[0], type: m[1], level: m[2],
        title: topicShort[m[0]] + ' – ' + (m[1] === 'vocab' ? 'Từ vựng' : 'Hội thoại'),
        due: m[5], published: true, classSubmitted: m[3], pending: m[4], updated: '2026-11-24', questions: []
      };
      var pool = terms.filter(function (t) { return t.topic === m[0] && t.level === m[2]; });
      var t1 = pool[0], t2 = pool[1], t3 = pool[2];
      if (a.id === 'a-quote-vocab') {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn nghĩa đúng của "quotation"', options: ['hóa đơn', 'báo giá', 'lô hàng'], answer: 1, points: 2 },
          { id: 'q2', kind: 'fill', text: 'Điền từ: "Please send us a ___ for 500 units."', answer: 'quotation', points: 3 },
          { id: 'q3', kind: 'manual', text: 'Sắp xếp câu thành hội thoại hỏi giá hoàn chỉnh.',
            items: ['Sure. The price is $5 per unit.', 'Good morning.', 'Could you send us a quotation for 500 units?'],
            hint: 'Nhập thứ tự câu, ví dụ: 2 – 1 – 3…', points: 5 }
        ];
      } else if (m[1] === 'vocab') {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn nghĩa đúng của "' + t1.en + '"',
            options: [t1.vi, terms[(terms.indexOf(t1) + 7) % terms.length].vi, terms[(terms.indexOf(t1) + 13) % terms.length].vi], answer: 0, points: 2 },
          { id: 'q2', kind: 'fill', text: 'Điền từ: "' + t2.ex.replace(new RegExp(t2.en, 'i'), '___') + '"', answer: t2.en, points: 3 },
          { id: 'q3', kind: 'manual', text: 'Viết một câu tiếng Anh có dùng từ "' + t3.en + '".', hint: 'Giảng viên chấm tay câu này.', points: 5 }
        ];
      } else {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn câu trả lời lịch sự nhất khi nhận được lời chào "Good morning."',
            options: ['Good morning. How can I help you?', 'I do not know your name.', 'The invoice is on the table.'], answer: 0, points: 2 },
          { id: 'q2', kind: 'fill', text: 'Điền từ: "' + t2.ex.replace(new RegExp(t2.en, 'i'), '___') + '"', answer: t2.en, points: 3 },
          { id: 'q3', kind: 'manual', text: 'Viết 2 câu trả lời của người mua trong chủ đề "' + a.title.split(' – ')[0] + '".', hint: 'Giảng viên chấm tay câu này.', points: 5 }
        ];
      }
      return a;
    });
  }

  // ---------- Bài nộp của cả lớp ----------
  function buildSubmissions(users, assignments) {
    var r = rng(77);
    var students = users.filter(function (u) { return u.role === 'student' && u.status !== 'locked'; });
    var byId = {};
    users.forEach(function (u) { byId[u.id] = u; });
    var fixed = [
      // [bài, user, thời điểm, điểm (null = chờ chấm), phản hồi]
      ['a-quote-vocab', 'u-nam', iso(25, 9, 30), null],
      ['a-greet-vocab', 'u-ha', iso(24, 21, 10), 9],
      ['a-quote-vocab', 'u-quan', iso(24, 16, 45), null],
      ['a-nego-vocab', 'u-bao', iso(24, 8, 5), 7],
      ['a-quote-vocab', 'u-lan', iso(24, 7, 40), 8],
      ['a-quote-vocab', 'u-manh', iso(23, 20, 30), 6],
      // Bài của sinh viên mẫu "Nguyễn Văn An"
      ['a-greet-vocab', 'u-an', iso(18, 20, 15), 8, 'Làm tốt phần chào hỏi. Nhớ viết hoa đầu câu.'],
      ['a-greet-dialog', 'u-an', iso(20, 19, 0), 9, 'Hội thoại tự nhiên, rất tốt.'],
      ['a-quote-dialog', 'u-an', iso(22, 21, 30), null]
    ];
    var scorePool = [6, 7, 8, 8, 9, 10, 7, 8, 9, 6, 8];
    var out = [], n = 0;
    assignments.forEach(function (a) {
      var list = fixed.filter(function (f) { return f[0] === a.id; });
      var pendingFixed = list.filter(function (f) { return f[3] === null; }).length;
      var used = {};
      list.forEach(function (f) {
        used[f[1]] = 1;
        var qs = a.questions;
        var s = { id: 's-' + (++n), assignmentId: a.id, userId: f[1], studentName: byId[f[1]].name, at: f[2], score: f[3], feedback: f[4] || '', answers: null, auto: null };
        out.push(s);
      });
      var remain = a.classSubmitted - list.length;
      var pendingLeft = a.pending - pendingFixed;
      var pool = students.filter(function (u) { return !used[u.id] && u.id !== 'u-an'; });
      for (var i = 0; i < remain; i++) {
        var u = pool[(i * 7 + a.level * 3 + a.topic.length) % pool.length];
        // tránh trùng người: dò tiếp nếu đã dùng
        var guard = 0;
        while (used[u.id] && guard++ < pool.length) { u = pool[(pool.indexOf(u) + 1) % pool.length]; }
        used[u.id] = 1;
        var isPending = i < pendingLeft;
        var day = isPending ? 22 + Math.floor(r() * 2) : 8 + Math.floor(r() * 14);
        out.push({
          id: 's-' + (++n), assignmentId: a.id, userId: u.id, studentName: u.name,
          at: iso(day, 7 + Math.floor(r() * 15), Math.floor(r() * 12) * 5),
          score: isPending ? null : scorePool[Math.floor(r() * scorePool.length)], feedback: '', answers: null, auto: null
        });
      }
    });
    return out;
  }

  // ---------- Tiến độ học của sinh viên mẫu ----------
  function buildProgress(lessons) {
    var learned = [];
    lessons.forEach(function (l) {
      if (l.topic === 'greet') learned.push(l.id);
      if (l.topic === 'quote' && (l.level === 1 || (l.level === 2 && l.order === 1))) learned.push(l.id);
      if (l.topic === 'nego' && l.level === 1 && l.order === 1) learned.push(l.id);
    });
    return {
      'u-an': {
        learned: learned,
        quiz: { 'greet-1': 90, 'greet-2': 80, 'greet-3': 60, 'quote-1': 70 },
        dialogs: ['d-1'], known: [], work: {}
      }
    };
  }

  // ---------- Dữ liệu thống kê "Phân tích lớp" (mẫu cố định) ----------
  function buildAnalytics(users) {
    var students = users.filter(function (u) { return u.role === 'student'; });
    var help = [
      ['u-tuan', 31, 4, '3 ngày trước'], ['u-trang', 35, 3, '5 ngày trước'],
      ['u-huy', 38, 3, '2 ngày trước'], ['u-phuong', 42, 2, 'Hôm qua']
    ].map(function (h) { return { userId: h[0], mastery: h[1], missing: h[2], last: h[3] }; });
    var extra = students.filter(function (u) { return !/u-(tuan|trang|huy|phuong|an)$/.test(u.id); }).slice(3, 16);
    extra.forEach(function (u, i) {
      help.push({ userId: u.id, mastery: 44 + i, missing: 1 + (i % 3), last: (2 + (i % 6)) + ' ngày trước' });
    });
    return {
      avgMastery: 65, delta: 4, solidPct: 70, hardCount: 9,
      byTopic: [
        { label: 'Chào hỏi · L3', v: 85 }, { label: 'Hỏi giá · L2', v: 74 },
        { label: 'Đàm phán · L1', v: 58 }, { label: 'Thanh toán · L1', v: 41 }
      ],
      hardTerms: [
        { en: 'letter of credit', v: 62 }, { en: 'counteroffer', v: 55 }, { en: 'lead time', v: 49 },
        { en: 'payment term', v: 44 }, { en: 'purchase order', v: 38 }
      ],
      help: help,
      dialogErrors: [
        { label: 'Hỏi giá – nhầm quotation / invoice', v: 46 }, { label: 'Đàm phán – dùng sai counteroffer', v: 41 },
        { label: 'Thanh toán – thiếu điều khoản L/C', v: 37 }, { label: 'Chào hỏi – sai cách xưng hô', v: 18 }
      ],
      classProgress: [
        { topic: 'greet', done: 112 }, { topic: 'quote', done: 96 }, { topic: 'nego', done: 64 }, { topic: 'pay', done: 24 }
      ]
    };
  }

  // ---------- Dời ngày của dữ liệu mẫu ----------
  // Ngày mẫu viết theo mốc 25/11/2026. Mở web sau mốc đó thì dời tất cả lên cùng số ngày,
  // để lúc nào demo cũng có bài sắp đến hạn chứ không phải toàn bài quá hạn.
  var SEED_TODAY = '2026-11-25';
  function shiftDates(list, fields, days) {
    list.forEach(function (x) {
      fields.forEach(function (f) {
        if (!x[f]) return;
        var d = new Date(x[f].slice(0, 10) + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + days);
        x[f] = d.toISOString().slice(0, 10) + x[f].slice(10); // giữ nguyên phần giờ phút
      });
    });
  }
  function daysFromSeed() {
    var n = new Date();
    var today = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.max(0, Math.round((today - Date.parse(SEED_TODAY + 'T00:00:00Z')) / 86400000));
  }

  // ---------- Gom lại ----------
  TL.buildSeed = function () {
    var topics = TOPICS.map(function (t) { return { id: t.id, name: t.name, short: t.short }; });

    var terms = [];
    TOPICS.forEach(function (t) {
      TERMS[t.id].forEach(function (lv, li) {
        lv.forEach(function (w) {
          terms.push({ id: slug(w[0]), en: w[0], pos: w[1], vi: w[2], ex: w[3], topic: t.id, level: li + 1 });
        });
      });
    });

    var lessons = [], counter = {};
    LESSONS.forEach(function (l, i) {
      var key = l[0] + '-' + l[1];
      counter[key] = (counter[key] || 0) + 1;
      var order = counter[key];
      var pool = terms.filter(function (t) { return t.topic === l[0] && t.level === l[1]; });
      var mine = pool.slice((order - 1) * 3, order * 3);
      var text = mine.map(function (t) { return t.ex; }).join('\n');
      var notes = mine.map(function (t) { return { term: t.en, note: t.vi }; });
      var termIds = mine.map(function (t) { return t.id; });
      var lesson = {
        id: 'l-' + (i + 1), title: l[2], topic: l[0], level: l[1], order: order, published: !!l[3],
        termIds: termIds, text: text, notes: notes, updated: '2026-11-' + pad(10 + (i % 15))
      };
      // Bài mẫu trong mockup: Thư báo giá
      if (l[2] === 'Thư báo giá') {
        lesson.termIds = ['quotation', 'fob', 'lead-time', 'letter-of-credit'];
        lesson.text = 'QUOTATION No. 025/2026\nTo: Mr. Nam, ABC Trading Co.\nItem: Model A, 500 units\nUnit price: USD 12, FOB Hai Phong\nLead time: 20 days after order\nValidity: until 30 December 2026\nPayment: irrevocable L/C at sight';
        lesson.notes = [
          { term: 'FOB', note: 'Giao lên tàu: người bán chịu phí đến khi hàng lên tàu' },
          { term: 'Lead time', note: 'Thời gian giao hàng tính từ ngày đặt hàng' },
          { term: 'L/C', note: 'Thư tín dụng: ngân hàng cam kết trả tiền người bán' }
        ];
        lesson.updated = '2026-11-24';
      }
      lessons.push(lesson);
    });

    var dialogs = DIALOGS.map(function (d, i) {
      return {
        id: 'd-' + (i + 1), name: d[0], topic: d[1], level: d[2],
        situation: i === 0 ? 'Bạn là người mua cần xin báo giá lô hàng 500 sản phẩm từ nhà cung cấp.'
          : 'Bạn đóng vai người mua trong tình huống "' + d[0] + '".',
        turns: d[3].map(function (s) { var p = s.split('|'); return { r: p[0], en: p[1], vi: p[2] }; })
      };
    });

    var users = buildUsers();
    var assignments = buildAssignments(terms);
    var submissions = buildSubmissions(users, assignments);

    var days = daysFromSeed();
    shiftDates(assignments, ['due', 'updated'], days);
    shiftDates(submissions, ['at'], days);
    shiftDates(users, ['created'], days);
    shiftDates(lessons, ['updated'], days);

    return {
      v: 1,
      settings: { name: 'TradeLang', email: 'hotro@tradelang.com', allowRegister: true, teacherNeedsApproval: true, passScore: 50 },
      topics: topics, terms: terms, lessons: lessons, dialogs: dialogs,
      assignments: assignments, submissions: submissions, users: users,
      progress: buildProgress(lessons), analytics: buildAnalytics(users),
      front: { student: FRONT_STUDENT, teacher: FRONT_TEACHER },
      session: null
    };
  };
})();
