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
       ['lead time', 'n.', 'thời gian từ khi đặt hàng đến khi giao', 'The lead time is twenty days.'],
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
       ['compromise', 'n.', 'sự thỏa hiệp', "Let's find a compromise."],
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
       ['wire transfer', 'n.', 'điện chuyển tiền qua ngân hàng', 'We pay by wire transfer.'],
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
    ['greet', 1, 'Giới thiệu bản thân', 1], ['greet', 1, 'Đến gặp đối tác theo hẹn', 1],
    ['greet', 2, 'Gặp gỡ đối tác', 1], ['greet', 2, 'Chuẩn bị cuộc họp', 1],
    ['greet', 3, 'Dời lịch hẹn', 1], ['greet', 3, 'Đón tiếp đoàn khách', 1],
    ['quote', 1, 'Thư hỏi giá', 1], ['quote', 1, 'Hỏi giá qua điện thoại', 1],
    ['quote', 2, 'Thư báo giá', 1], ['quote', 2, 'Điều khoản báo giá', 1],
    ['quote', 3, 'So sánh báo giá', 1], ['quote', 3, 'Báo giá cho đơn hàng lớn', 1],
    ['nego', 1, 'Xin giảm giá', 1], ['nego', 1, 'Thương lượng giá', 1],
    ['nego', 2, 'Trả giá lại và hẹn ngày giao', 1], ['nego', 2, 'Đặt hàng và điều kiện giao hàng', 1],
    ['nego', 3, 'Điều khoản phạt', 1], ['nego', 3, 'Sửa đổi hợp đồng', 1],
    ['pay', 1, 'Hỏi cách thanh toán', 1], ['pay', 1, 'Hóa đơn và chứng từ', 1],
    ['pay', 2, 'Đặt cọc và thanh toán còn lại', 1], ['pay', 2, 'Nhắc thanh toán', 1],
    ['pay', 3, 'Thư tín dụng (L/C) và vận đơn', 1], ['pay', 3, 'Tỷ giá và phí quốc tế', 1],
    ['pay', 2, 'Khiếu nại về thanh toán', 0] // bản nháp chưa soạn, để thử luồng soạn bài của giảng viên
  ];

  // Văn bản mẫu, cùng thứ tự với LESSONS. Mỗi bài có đủ các thuật ngữ của bài đó.
  var TEXTS = [
    'Lan: Good morning. My name is Lan, and I work for ABC Trading.\nTom: Good morning, Lan. What a warm greeting! I am Tom from Pacific Foods.\nLan: Let me introduce my manager, Mr. Nam. He is in charge of exports.\nTom: Nice to meet you both. Here is my business card.\nLan: Thank you. Please call me if you need anything during your visit.',
    'Visitor: Hello. I have an appointment with Mr. Smith at nine.\nStaff: Welcome. Please sign your name here at the reception.\nVisitor: Of course. Is Mr. Smith in the office now?\nStaff: He is in a short meeting. His colleague, Ms. Hoa, will meet you first.\nVisitor: Great. I would like to give her my card as well.\nStaff: She is coming now. Please have a seat.',
    'Dear Ms. Tanaka,\nIt was a pleasure to meet you at the trade fair last week. I am the sales representative of ABC Trading in Hai Phong.\nWe would like to invite you to our office next Tuesday. I have attached the agenda for the meeting. We will show you our new products and visit the factory in the afternoon.\nPlease tell me if you want to add another topic.',
    'Hi team,\nOur meeting with Pacific Foods is on Thursday at ten. Everyone in the sales team should attend.\nBefore the meeting, please read the price list and prepare two questions. Mai will take notes. After the meeting, I will follow up with the customer by email.\nThank you for your help.\nBest regards,\nNam',
    'Dear Mr. Lee,\nI am sorry, but I cannot come to our meeting this Friday. Could we reschedule it to Monday at two?\nAn old acquaintance of mine, Ms. Park, will also be in the city on Monday. She buys coffee for three large hotels. After our meeting, there is a networking dinner at the Grand Hotel, and I would be happy to introduce you to her.\nPlease let me know if Monday works for you.',
    'A delegation from Japan will visit our factory next month. There will be six people, and two of them are directors.\nPlease use formal language when you speak to our guests. Say "Good morning, Mr. Sato", not "Hi, Sato". As a courtesy, we will send a car to the airport and give each guest a small gift.\nThe tour starts at nine and ends with lunch.',
    'Dear Sir or Madam,\nWe are a food company in Vietnam, and we saw your products at the Tokyo trade fair. This is our first inquiry.\nWe are interested in your green tea. Could you send us your latest price list? We would also like a quotation for 500 boxes, including delivery to Hai Phong.\nPlease reply before Friday, as we plan to order this month.',
    'Seller: ABC Trading, how can I help you?\nBuyer: Hello. I am calling about Model A. What is the unit price?\nSeller: It is twelve dollars. What quantity do you need?\nBuyer: About 500 units. Is there a lower price for a large order?\nSeller: Yes, we can talk about that. Would you like to see a sample first?\nBuyer: Yes, please. You can send it to our office in Da Nang.',
    'QUOTATION No. 025/2026\nTo: Mr. Nam, ABC Trading Co.\nItem: Model A, 500 units\nSpecification: steel, 2 kg, blue or black\nUnit price: USD 12, FOB Hai Phong\nLead time: 20 days after order\nValidity: until 30 December 2026\nPayment: irrevocable letter of credit (L/C) at sight\n\nThis offer includes packing. Please contact us if you have any questions about the price or the product.',
    'Dear Mr. Nam,\nThank you for your questions about our price. Here are our terms.\nThe minimum order is one hundred units. If you order five hundred units or more, the price is five percent lower. The lead time is twenty days after we receive your order.\nAll prices are FOB Hai Phong. This means that we pay the costs until the goods are on the ship. After that, the buyer pays for the sea freight and insurance.',
    'We received three prices for the new project. Company A quoted eleven dollars on a CIF basis, so insurance and freight are included. Company B quoted ten dollars, but we must pay for the freight.\nCompany C sent the best tender. The price is a little higher, but the quality is very good, and they give a discount for a bulk order.\nI suggest that we choose Company C and ask for faster delivery.',
    'Dear Ms. Hoa,\nThank you for your interest in 5,000 units of Model B. We are pleased to send you a firm offer. The price will not change before 15 January.\nWe believe this is a competitive price for this quality. You will find an itemized list below with the cost of the product, the packing and the delivery.\nIf you accept the offer, please sign it and send it back to us by email.',
    'Buyer: We like your product, but the price is too high for us.\nSeller: We can give you a five percent discount if you order today.\nBuyer: Could you also deliver the goods to our warehouse?\nSeller: Yes, if the order is over 500 units.\nBuyer: Then we have a deal. When can we sign the contract?\nSeller: I will send it to you this afternoon. Please read every page before you sign.',
    'A good meeting starts before you sit down at the table. First, decide the lowest price that you can accept. Then think about what the other side needs.\nWhen you negotiate, listen more than you speak. If you cannot agree on the price, talk about delivery or payment first. You can say: "We can accept your price on one condition: you pay within ten days."\nAlways write down the final numbers.',
    'Dear Mr. Lee,\nThank you for your order of 500 units. We checked your price, and we would like to send you a counteroffer of USD 11.50 per unit.\nIf you accept it, the delivery date will be 20 December. The shipment will leave Hai Phong on 5 December, and we will send you the documents on the same day.\nPlease confirm by email before Friday so that we can start production.',
    'Buyer: We need the goods before the New Year. Is that possible?\nSupplier: Yes, if we receive your purchase order this week.\nBuyer: I can send it tomorrow. What are your delivery terms?\nSupplier: FOB Hai Phong. Our goods will be ready in twenty days.\nBuyer: Our last supplier was two weeks late, so please tell us early if there is a problem.\nSupplier: Of course. We will send you a report every Monday.',
    'Clause 8: Late delivery\nThe seller must deliver the goods on the agreed date. If the goods are late, the seller will pay a penalty of one percent of the order value for each week.\nIf the goods are more than four weeks late, this is a breach of contract, and the buyer can cancel the order.\nThis clause does not apply when there is a storm, a flood or another event that nobody can control.',
    'Dear Ms. Park,\nWe have read the contract, and we would like to amend two points.\nFirst, the deadline for the first delivery is too early. We need one more week to test the product. Second, we would like to pay thirty percent now, not fifty percent.\nWe know that the payment is important to you. As a compromise, we can pay forty percent now and the rest on delivery. Please tell us what you think.',
    'Seller: Did you receive our invoice yesterday?\nBuyer: Yes, we did. The total is 6,000 dollars, right?\nSeller: That is correct. How would you like to make the payment?\nBuyer: By bank transfer. Is that all right?\nSeller: Yes. For orders over 20,000 dollars, we ask for an L/C, but a transfer is fine for this one. Please write the invoice number in the message.\nBuyer: No problem. We will send the money this afternoon.',
    'Always check three things before you pay. First, read the amount and compare it with your order. Second, look for the due date. If you pay after that day, you may have to pay more. Third, make sure that the name of the bank is correct.\nAfter you pay, ask the seller for a receipt and keep it with your other papers. You will need it if there is a question about the order later.',
    'Dear Mr. Nam,\nThank you for your order. Our payment term is thirty days from the invoice date.\nFor a first order, we ask for a deposit of thirty percent. This is 1,800 dollars. The balance of 4,200 dollars is payable before we ship the goods.\nWe will start production when we receive the first payment. Please send us an email after you make the transfer so that we can check it with our bank.',
    'Dear Ms. Hoa,\nThis is a friendly reminder about invoice number 108. The due date was last Friday, and the payment is now five days overdue.\nIf you have already sent the remittance, please ignore this message and send us a copy of the bank document. If there is a problem, please call us. We can find a solution together.\nThank you for your quick reply.',
    'Our customer in Korea will pay by letter of credit. Their bank promises to pay us when we show the correct documents.\nThe most important document is the bill of lading. It shows that the goods are on the ship. The names, the dates and the numbers must be the same on every page. One small mistake can stop the payment.\nThe contract is in US dollars, so please also check the exchange rate before we ship.',
    'When you buy goods from another country, the price of the product is only one part of the cost. You may also pay customs duty when the goods arrive.\nThe way you pay also has a cost. A wire transfer is fast, but the bank takes a fee each time. With documentary collection, the banks send the documents and collect the money for the seller. It is cheaper than an L/C, but it is less safe.\nAsk your bank for the fees before you sign.'
  ];

  // Trình duyệt từng mở bản cũ còn lưu văn bản cũ: 3 câu ví dụ ghép lại, chưa phải hội thoại.
  // Còn y nguyên bản cũ (giảng viên chưa sửa) thì thay bằng văn bản mới, các dữ liệu khác giữ nguyên.
  TL.refreshTexts = function (lessons) {
    var counter = {};
    LESSONS.forEach(function (l, i) {
      var key = l[0] + '-' + l[1], n = counter[key] = (counter[key] || 0) + 1;
      var old = TERMS[l[0]][l[1] - 1].slice((n - 1) * 3, n * 3).map(function (w) { return w[3]; }).join('\n');
      lessons.forEach(function (x) { if (TEXTS[i] && x.id === 'l-' + (i + 1) && x.text === old) x.text = TEXTS[i]; });
    });
  };

  // Tên bài và nghĩa từ của bản cũ bị sai, trình duyệt từng mở web vẫn còn lưu.
  // Còn y nguyên bản cũ thì sửa theo bản mới, giảng viên đã tự sửa thì để nguyên.
  var OLD_TITLES = { 'l-2': 'Trao đổi danh thiếp', 'l-13': 'Điều khoản giao hàng', 'l-15': 'Xác nhận đơn đặt hàng', 'l-16': 'Chốt thời gian giao',
    'l-19': 'Thư tín dụng (L/C)', 'l-21': 'Nhắc thanh toán', 'l-22': 'Đặt cọc và thanh toán còn lại', 'l-23': 'Chứng từ vận tải' };
  var OLD_MEANINGS = { 'lead-time': 'thời gian giao hàng', compromise: 'sự nhượng bộ', 'wire-transfer': 'chuyển tiền quốc tế' };
  TL.refreshContent = function (db) {
    // Bản cũ chưa có lớp học và lời khen
    if (!db.users.some(function (u) { return u.group !== undefined; })) assignClasses(db.users);
    if (!db.kudos) db.kudos = [];
    db.lessons.forEach(function (l) {
      if (OLD_TITLES[l.id] === l.title) l.title = LESSONS[l.id.slice(2) - 1][2];
    });
    var fresh = {};
    Object.keys(TERMS).forEach(function (k) { TERMS[k].forEach(function (lv) { lv.forEach(function (w) { fresh[slug(w[0])] = w[2]; }); }); });
    db.terms.forEach(function (t) {
      var old = OLD_MEANINGS[t.id];
      if (!old || t.vi !== old) return;
      t.vi = fresh[t.id];
      db.lessons.forEach(function (l) {
        l.notes.forEach(function (n) { if (n.term.toLowerCase() === t.en.toLowerCase() && n.note === old) n.note = t.vi; });
      });
    });
    // Câu điền từ cũ chép nguyên câu ví dụ trong mục Thuật ngữ. Đáp án giữ nguyên nên bài đã nộp không bị chấm lại.
    db.assignments.forEach(function (a) {
      a.questions.forEach(function (q) {
        var t = q.kind === 'fill' && FILLS[a.id] && db.terms.filter(function (x) { return x.id === q.term; })[0];
        if (t && q.text === fillText(t.ex.replace(new RegExp(t.en, 'i'), '___'))) q.text = fillText(FILLS[a.id]);
      });
    });
  };

  // Câu điền từ của từng đề: viết riêng, không lấy lại câu ví dụ, để không tra ra được bằng ô tìm kiếm
  var FILLS = {
    'a-greet-vocab': 'I do not know her very well. She is only an ___.',
    'a-greet-dialog': 'We met once at a trade fair, so he is not a close friend. He is just an ___.',
    'a-quote-dialog': 'You can see the prices of all our products in this ___.',
    'a-nego-vocab': 'The lawyer will read the ___ before we sign it.',
    'a-nego-dialog': 'The ___ has ten pages, and every page needs a signature.',
    'a-pay-vocab': 'You can make the ___ in cash or by card.',
    'a-pay-dialog': 'If you are late with your ___, the bank will take a fee.'
  };
  function fillText(s) { return 'Điền từ: "' + s + '"'; }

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
        due: m[5], published: true, updated: '2026-11-24', questions: []
      };
      a.seed = { submitted: m[3], pending: m[4] }; // chỉ dùng để sinh bài nộp mẫu, xóa sau khi sinh xong
      var pool = terms.filter(function (t) { return t.topic === m[0] && t.level === m[2]; });
      var t1 = pool[0], t2 = pool[1], t3 = pool[2];
      if (a.id === 'a-quote-vocab') {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn nghĩa đúng của "quotation"', options: ['hóa đơn', 'báo giá', 'lô hàng'], answer: 1, points: 2, term: 'quotation' },
          { id: 'q2', kind: 'fill', text: fillText('How long must we wait? The ___ is twenty days after you place the order.'), answer: 'lead time', points: 3, term: 'lead-time' },
          { id: 'q3', kind: 'manual', text: 'Sắp xếp câu thành hội thoại hỏi giá hoàn chỉnh.',
            items: ['Sure. The price is $5 per unit.', 'Good morning.', 'Could you send us a quotation for 500 units?'],
            hint: 'Nhập thứ tự câu, ví dụ: 2 – 1 – 3…', points: 5 }
        ];
      } else if (m[1] === 'vocab') {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn nghĩa đúng của "' + t1.en + '"',
            options: [t1.vi, terms[(terms.indexOf(t1) + 7) % terms.length].vi, terms[(terms.indexOf(t1) + 13) % terms.length].vi], answer: 0, points: 2, term: t1.id },
          { id: 'q2', kind: 'fill', text: fillText(FILLS[a.id]), answer: t2.en, points: 3, term: t2.id },
          { id: 'q3', kind: 'manual', text: 'Viết một câu tiếng Anh có dùng từ "' + t3.en + '".', hint: 'Giảng viên chấm tay câu này.', points: 5 }
        ];
      } else {
        a.questions = [
          { id: 'q1', kind: 'mcq', text: 'Chọn câu trả lời lịch sự nhất khi nhận được lời chào "Good morning."',
            options: ['Good morning. How can I help you?', 'I do not know your name.', 'The invoice is on the table.'], answer: 0, points: 2 },
          { id: 'q2', kind: 'fill', text: fillText(FILLS[a.id]), answer: t2.en, points: 3, term: t2.id },
          { id: 'q3', kind: 'manual', text: 'Viết 2 câu trả lời của người mua trong chủ đề "' + a.title.split(' – ')[0] + '".', hint: 'Giảng viên chấm tay câu này.', points: 5 }
        ];
      }
      return a;
    });
  }

  // ---------- Sức học của từng sinh viên (0..1), dùng để sinh điểm mẫu cho hợp lý ----------
  function buildAbility(users) {
    var r = rng(505), map = {};
    users.forEach(function (u) {
      if (u.role !== 'student') return;
      var x = r();
      map[u.id] = x < 0.1 ? 0.3 + r() * 0.2 : x < 0.4 ? 0.55 + r() * 0.15 : 0.72 + r() * 0.2;
    });
    // Bốn sinh viên yếu có tên trong mockup trang Phân tích lớp
    map['u-tuan'] = 0.31; map['u-trang'] = 0.35; map['u-huy'] = 0.38; map['u-phuong'] = 0.42;
    return map;
  }

  // ---------- Bài nộp của cả lớp ----------
  // Bài làm mẫu khớp với điểm: câu 1 (2đ), câu 2 (3đ) máy chấm, câu 3 (5đ) giảng viên chấm
  // n: số thứ tự bài nộp, để không có hai bài tự luận giống hệt nhau
  function sampleAnswers(a, score, r, n) {
    var auto = [5, 2, 3, 0].filter(function (x) { return score - x >= 0 && score - x <= 5; })[0];
    var q1 = a.questions[0], q2 = a.questions[1], q3 = a.questions[2], good = score - auto >= 3;
    var out = {}, wrongWords = ['order', 'price', 'letter', ''];
    out[q1.id] = auto === 5 || auto === 2 ? q1.answer : (q1.answer + 1) % q1.options.length;
    out[q2.id] = auto === 5 || auto === 3 ? q2.answer : wrongWords[Math.floor(r() * wrongWords.length)];
    if (q3.items) out[q3.id] = good ? '2 – 3 – 1' : '1 – 2 – 3';
    else if (a.type === 'dialog') out[q3.id] = SAMPLE_LINES[a.topic][good ? 0 : 1].replace('#', 100 + n);
    else {
      var w = /"([^"]+)"/.exec(q3.text)[1];
      out[q3.id] = (good ? SAMPLE_SENTENCES[a.topic] : 'I * very good number #.').replace('*', w).replace('#', 100 + n);
    }
    return { answers: out, auto: auto };
  }
  // [câu trả lời tốt, câu trả lời yếu] cho câu tự luận của đề hội thoại. Dấu # thay bằng một con số
  var SAMPLE_LINES = {
    greet: ['Nice to meet you. I am Minh from Pacific Foods. My office is room #.', 'Hello. Me is Minh. Room #.'],
    quote: ['Could you send us a quotation for # units? We need it by Friday.', 'How much? I buy #.'],
    nego: ['Your price is a little high. Can you offer a discount for # units?', 'Price # very high. No buy.'],
    pay: ['We will pay invoice number # by bank transfer this afternoon. Please send us a receipt.', 'I pay money # tomorrow maybe.']
  };
  // Dấu * thay bằng thuật ngữ của câu hỏi
  var SAMPLE_SENTENCES = {
    greet: 'We talked about the word "*" at the meeting in room #.', quote: 'Please check the * before you order # units.',
    nego: 'Both sides are happy with the * in contract number #.', pay: 'Please send us the * for invoice number # today.'
  };

  // Chia sinh viên mẫu vào 3 lớp
  function assignClasses(users) {
    users.filter(function (u) { return u.role === 'student'; }).forEach(function (u, i) { u.group = 'Lớp 0' + (i % 3 + 1); });
  }

  function buildSubmissions(users, assignments, ability) {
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
    var out = [], n = 0, copied = { 'u-nam': 1000, 'u-quan': 1000 }; // hai bài mẫu cố ý giống nhau để giảng viên thấy cảnh báo
    function add(a, u, at, score, feedback) {
      var likely = Math.max(1, Math.min(10, Math.round((ability[u.id] || 0.8) * 10 + (r() * 3 - 1.5))));
      var work = sampleAnswers(a, score === null ? likely : score === undefined ? likely : score, r, copied[u.id] || n);
      out.push({
        id: 's-' + (++n), assignmentId: a.id, userId: u.id, studentName: u.name, at: at,
        score: score === undefined ? likely : score, feedback: feedback || '', answers: work.answers, auto: work.auto
      });
    }
    assignments.forEach(function (a) {
      var list = fixed.filter(function (f) { return f[0] === a.id; });
      var pendingLeft = a.seed.pending - list.filter(function (f) { return f[3] === null; }).length;
      var used = { 'u-an': 1 }; // An chỉ có đúng các bài ở trên
      list.forEach(function (f) { used[f[1]] = 1; add(a, byId[f[1]], f[2], f[3], f[4]); });
      for (var i = 0; i < a.seed.submitted - list.length; i++) {
        var at = (i * 7 + a.level * 3 + a.topic.length) % students.length;
        while (used[students[at].id]) at = (at + 1) % students.length; // người này nộp rồi thì lấy người kế tiếp
        used[students[at].id] = 1;
        var isPending = i < pendingLeft;
        var day = isPending ? 22 + Math.floor(r() * 2) : 8 + Math.floor(r() * 14);
        add(a, students[at], iso(day, 7 + Math.floor(r() * 15), Math.floor(r() * 12) * 5), isPending ? null : undefined);
      }
    });
    return out;
  }

  // ---------- Tiến độ học ----------
  // terms[id] = [số lần đúng, số lần sai, lần gần nhất đúng (1) hay sai (0)]; talk[id] = [đúng, sai]; seen = ngày học gần nhất
  function buildProgress(lessons, terms, dialogs, users, assignments, submissions, ability) {
    var r = rng(909), all = {}, reach = {}, last = {}, byId = {};
    var HARD = { 'lead-time': 0.45, counteroffer: 0.45, acquaintance: 0.4, negotiate: 0.35, specification: 0.35, quotation: 0.2 };
    terms.forEach(function (t) { HARD[t.id] = (HARD[t.id] || 0) + r() * 0.2; }); // từ nào cũng khó dễ khác nhau
    assignments.forEach(function (a) { byId[a.id] = a; });
    // Đã nộp bài Level n thì phải qua được các level trước đó
    submissions.forEach(function (s) {
      var a = byId[s.assignmentId], m = reach[s.userId] = reach[s.userId] || {};
      m[a.topic] = Math.max(m[a.topic] || 0, a.level);
      if (!last[s.userId] || s.at > last[s.userId]) last[s.userId] = s.at;
    });
    users.forEach(function (u) {
      if (u.role !== 'student' || u.status === 'locked' || !reach[u.id]) return;
      var p = { learned: [], quiz: {}, dialogs: [], known: [], work: {}, terms: {}, talk: {}, seen: last[u.id].slice(0, 10) };
      Object.keys(reach[u.id]).forEach(function (topic) {
        for (var lv = 1; lv <= reach[u.id][topic]; lv++) {
          var pool = terms.filter(function (t) { return t.topic === topic && t.level === lv; }), ok = 0;
          pool.forEach(function (t) {
            var right = r() < ability[u.id] + 0.15 - HARD[t.id];
            if (lv < reach[u.id][topic] && !right && ok < 3) right = true; // level đã qua thì phải đạt từ 50%
            if (right) ok++;
            p.terms[t.id] = right ? [1, 0, 1] : [0, 1, 0];
          });
          p.quiz[topic + '-' + lv] = Math.round(ok / pool.length * 100);
        }
      });
      lessons.forEach(function (l) { if (l.published && l.level <= (reach[u.id][l.topic] || 0)) p.learned.push(l.id); });
      dialogs.forEach(function (d) {
        if (d.level > (reach[u.id][d.topic] || 0) || r() < 0.5) return;
        var turns = d.turns.filter(function (t) { return t.r === 'B'; }).length, bad = 0;
        for (var i = 0; i < turns; i++) if (r() > ability[u.id] + 0.1 - d.level * (d.topic === 'greet' ? 0.05 : 0.12)) bad++;
        p.dialogs.push(d.id);
        p.talk[d.id] = [turns, bad];
      });
      all[u.id] = p;
    });
    // Sinh viên mẫu "Nguyễn Văn An": số liệu cố định theo mockup
    var an = all['u-an'];
    an.quiz = { 'greet-1': 90, 'greet-2': 80, 'greet-3': 60, 'quote-1': 70 };
    an.learned = lessons.filter(function (l) {
      return l.topic === 'greet' || (l.topic === 'quote' && (l.level === 1 || (l.level === 2 && l.order === 1))) ||
        (l.topic === 'nego' && l.level === 1 && l.order === 1);
    }).map(function (l) { return l.id; });
    an.dialogs = ['d-1']; an.talk = { 'd-1': [4, 1] }; an.terms = {};
    terms.forEach(function (t) {
      if (an.quiz[t.topic + '-' + t.level] === undefined) return;
      var wrong = ['regards', 'acquaintance', 'courtesy', 'inquiry'].indexOf(t.id) >= 0;
      an.terms[t.id] = wrong ? [0, 1, 0] : [2, 0, 1];
    });
    // Điểm mẫu có từ hồi mức đạt còn là 50%: level nào qua theo mức đó thì giữ nguyên là đã qua
    Object.keys(all).forEach(function (uid) {
      var p = all[uid];
      p.kept = {};
      Object.keys(p.quiz).forEach(function (k) { if (p.quiz[k] >= 50) p.kept[k] = true; });
    });
    return all;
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
      if (TEXTS[i]) lesson.text = TEXTS[i];
      if (!lesson.published) { lesson.text = 'Nhập văn bản mẫu cho bài học này.'; lesson.termIds = []; lesson.notes = []; }
      // Bài mẫu trong mockup: Thư báo giá
      if (l[2] === 'Thư báo giá') {
        lesson.termIds = ['quotation', 'offer', 'validity', 'specification', 'fob', 'lead-time', 'letter-of-credit'];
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
    assignClasses(users);
    var assignments = buildAssignments(terms);
    var ability = buildAbility(users);
    var submissions = buildSubmissions(users, assignments, ability);
    var progress = buildProgress(lessons, terms, dialogs, users, assignments, submissions, ability);
    assignments.forEach(function (a) { delete a.seed; });

    var days = daysFromSeed();
    shiftDates(assignments, ['due', 'updated'], days);
    shiftDates(submissions, ['at'], days);
    shiftDates(users, ['created'], days);
    shiftDates(lessons, ['updated'], days);
    shiftDates(Object.keys(progress).map(function (id) { return progress[id]; }), ['seen'], days);

    return {
      v: 1,
      settings: { name: 'TradeLang', email: 'hotro@tradelang.com', allowRegister: true, teacherNeedsApproval: true, passScore: 70 },
      topics: topics, terms: terms, lessons: lessons, dialogs: dialogs,
      assignments: assignments, submissions: submissions, users: users,
      progress: progress, logs: [], kudos: [], rules: 2, // rules: xem cuối store.js
      front: { student: FRONT_STUDENT, teacher: FRONT_TEACHER },
      session: null
    };
  };
})();
