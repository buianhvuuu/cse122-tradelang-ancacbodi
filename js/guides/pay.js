/* Bài học 5 bước, chủ đề Thanh toán quốc tế (l-19 đến l-24).
   Cách viết từng phần: xem chú thích đầu file js/guides.js */
(function () {
  var add = window.TL.addGuide;

  // Hỏi cách thanh toán
  add('l-19', {
    goal: 'Học xong, bạn xác nhận hóa đơn với khách và thống nhất cách trả tiền.',
    me: 'Seller',
    ask: 'Hôm qua bạn gửi hóa đơn mà khách chưa trả lời. Bạn gọi điện, nói gì trước?',
    intro: 'Bạn là người bán. Hóa đơn 6.000 đô, chưa tới hạn.',
    first: [
      ['Did you receive our invoice yesterday?', 'Khách mở hộp thư ra xem.', 'Hỏi nhẹ xem họ nhận chưa. Có thể thư lạc, chưa chắc họ chậm trả.'],
      ['Where is our money?', 'Khách cứng giọng lại.', 'Chưa tới hạn mà đòi như đòi nợ thì mất khách.'],
      ['Please pay 6,000 dollars today.', 'Khách hỏi lại: "Hóa đơn nào?"', 'Họ có thể chưa thấy hóa đơn. Kiểm tra bước đó trước.']],
    main: ['Khách sẽ trả tiền bằng cách nào?',
      ['Chuyển khoản', 'Khách nói "By bank transfer", người bán đồng ý "a transfer is fine for this one".'],
      ['Mở L/C', 'L/C chỉ cần cho đơn trên 20.000 đô. Đơn này 6.000.'],
      ['Tiền mặt', 'Không ai nhắc tới "cash". Nghe lại câu trả lời của người mua.']],
    words: [
      ['invoice', 'Did you receive our invoice yesterday?', 'hóa đơn', 'hàng mẫu', 'lời mời', 'Trong đó có tổng tiền 6.000 đô mà khách phải trả.'],
      ['payment', 'How would you like to make the payment?', 'sự thanh toán', 'cuộc hẹn', 'chuyến giao hàng', 'Khách trả lời bằng cách trả tiền: chuyển khoản.'],
      ['bank transfer', 'By bank transfer. Is that all right?', 'chuyển khoản', 'vay ngân hàng', 'đổi tiền', 'Tiền đi từ ngân hàng này sang ngân hàng kia, có ghi nội dung.']],
    fields: [['no', 'Số hóa đơn', '215'], ['sum', 'Tổng tiền (USD)', '4,500']],
    patterns: [
      ['Hỏi khách nhận hóa đơn chưa', 'Did you receive our invoice number {no}?', 'Đã có "did" thì động từ giữ nguyên: "receive", không phải "received".'],
      ['Nói tổng tiền và hỏi cách trả', 'The total is {sum} dollars. How would you like to make the payment?', '"How would you like to...?" lịch sự hơn "How do you pay?".'],
      ['Nhờ ghi nội dung chuyển khoản', 'Please write the invoice number in the message.', 'Thiếu số hóa đơn thì kế toán không biết tiền của ai.']],
    recall: [
      ['tiles', 'Bạn hỏi khách nhận hóa đơn chưa.', 'Did you receive our invoice', 'invoice'],
      ['gap', 'Bạn hỏi khách muốn thanh toán thế nào.', 'How would you like to make the', 'payment', '?', 'payment'],
      ['gap', 'Khách trả bằng chuyển khoản.', 'We will pay by', 'bank transfer', '.', 'bank-transfer'],
      ['tiles', 'Bạn nhờ ghi số hóa đơn.', 'Please write the invoice number in the message']],
    partner: 'Khách',
    turns: [
      ['Hello, this is the accounting team.', 'Hỏi họ đã nhận hóa đơn chưa.', [
        ['Hóa đơn', /\b(invoice|bill)\b/],
        ['Hỏi đã nhận chưa', /\b(receive|received|get|got|have|see|seen|arrive|arrived)\b/]], 0],
      ['Yes, we have it here. How much is it, please?', 'Nói tổng tiền và hỏi họ muốn trả bằng cách nào.', [
        ['Tổng tiền', /\b[0-9][0-9,.]*\b/, /\b(hundred|thousand)\b/],
        ['Hỏi cách trả', /\bhow\b[^.!?]*\b(pay|payment|transfer|send)\b/, /\b(can|could|will|would|do) you[^.!?]*\b(pay|transfer|payment)\b/]], 1],
      ['By bank transfer. Do you need anything else?', 'Nhờ ghi số hóa đơn vào nội dung chuyển khoản.', [
        ['Nhờ ghi', /\b(write|put|add|include|note|mention|type|enter)\b/],
        ['Số hóa đơn', /\b(invoice|number|reference)\b/]], 2]],
    done: 'Đây là cuộc gọi về hóa đơn của bạn', spell: 'invoice payment transfer receive total dollars message number write'
  });

  // Hóa đơn và chứng từ (lời dặn trước khi trả tiền)
  add('l-20', {
    goal: 'Học xong, bạn kiểm tra hóa đơn trước khi trả và báo được chỗ sai.',
    ask: 'Hóa đơn ghi 6.500 đô, đơn hàng của bạn là 6.000. Bạn làm gì?',
    intro: 'Hạn trả là ngày mai.',
    first: [
      ['The amount on the invoice is not the same as our order. Could you check it?', 'Người bán xin lỗi và gửi lại hóa đơn đúng.', 'Nói đúng chỗ lệch và nhờ kiểm tra. Có thể chỉ là gõ nhầm.'],
      ['OK, we will pay 6,500 dollars.', 'Bạn mất 500 đô.', 'Trả rồi mới đòi lại thì lâu và mệt. So với đơn hàng trước khi trả.'],
      ['You are cheating us!', 'Người bán sốc: chỉ là gõ nhầm.', 'Buộc tội khi chưa hỏi thì khó làm ăn tiếp.']],
    main: ['Trước khi trả tiền phải kiểm tra mấy thứ?',
      ['Ba: số tiền, ngày đến hạn, tên ngân hàng', 'Bài đếm rõ "First", "Second", "Third".'],
      ['Một: số tiền', 'Đó mới là điều đầu tiên. Tìm chữ "Second" và "Third".'],
      ['Không cần, trả xong mới xem', 'Câu đầu nói ngược lại: "Always check three things before you pay".']],
    words: [
      ['amount', 'First, read the amount and compare it with your order.', 'số tiền', 'tên người bán', 'địa chỉ', 'Đọc nó rồi so với đơn hàng xem có khớp không.'],
      ['due date', 'Second, look for the due date.', 'ngày đến hạn', 'ngày sinh', 'ngày đặt hàng', 'Trả sau ngày này thì có thể phải trả thêm.'],
      ['receipt', 'After you pay, ask the seller for a receipt', 'biên lai', 'giảm giá', 'hàng mẫu', 'Trả tiền xong mới xin, và giữ lại phòng khi có thắc mắc.']],
    fields: [['bad', 'Số tiền ghi trên hóa đơn', '3,700'], ['good', 'Số tiền đúng theo đơn', '3,200']],
    patterns: [
      ['Báo chỗ lệch', 'The amount on the invoice is {bad} dollars, but our order is {good} dollars.', 'Đặt hai con số cạnh nhau, người ta thấy ngay.'],
      ['Nhờ kiểm tra', 'Could you check it and send us a new invoice?', 'Nói luôn thứ bạn cần nhận lại.'],
      ['Xin biên lai', 'We have paid. Please send us a receipt.', '"Receipt" có chữ "p" câm, đọc là /rɪˈsiːt/.']],
    recall: [
      ['gap', 'Bạn nhờ xem lại số tiền.', 'Please check the', 'amount', 'on the invoice.', 'amount'],
      ['tiles', 'Bạn hỏi ngày đến hạn.', 'What is the due date', 'due-date'],
      ['gap', 'Trả xong, bạn xin biên lai.', 'Please send us a', 'receipt', '.', 'receipt'],
      ['tiles', 'Bạn xin hóa đơn mới.', 'Could you send us a new invoice']],
    partner: 'Người bán', write: true,
    turns: [
      ['Hello. The payment is due tomorrow. Is everything all right?', 'Báo số tiền trên hóa đơn không khớp với đơn hàng.', [
        ['Chỗ sai là số tiền', /\b(amount|total|price|number|invoice|dollars|[0-9][0-9,.]+)\b/],
        ['Không khớp', /\b(but|wrong|different|mistake|error|incorrect|higher|more than|instead|problem|same|should be)\b/]], 0],
      ['Oh, I am sorry! What would you like us to do?', 'Nhờ họ kiểm tra và gửi hóa đơn mới.', [
        ['Nhờ sửa', /\b(check|correct|fix|change|send|make|give|update|look)\b/],
        ['Hóa đơn', /\b(invoice|it|bill|one)\b/]], 1],
      ['Here is the new invoice. Have you paid it?', 'Nói đã trả và xin biên lai.', [
        ['Đã trả', /\b(paid|yes|sent|transferred|made the payment|payment)\b/],
        ['Xin biên lai', /\breceipts?\b/]], 2]],
    done: 'Đây là cách bạn xử lý hóa đơn sai', spell: 'amount invoice order receipt check dollars different payment'
  });

  // Đặt cọc và thanh toán còn lại
  add('l-21', {
    goal: 'Học xong, bạn giải thích cho khách mới phải trả trước bao nhiêu và khi nào trả nốt.',
    ask: 'Khách mới hỏi "Can we pay after delivery?". Bạn trả lời sao?',
    intro: 'Đơn 6.000 đô, công ty bạn cần tiền mua nguyên liệu.',
    first: [
      ['For a first order, we ask for a deposit of thirty percent.', 'Khách thấy hợp lý: lần đầu làm việc với nhau.', 'Nói đây là quy định cho đơn đầu tiên, nên không ai thấy bị nghi ngờ.'],
      ['No, because we do not trust you.', 'Khách bỏ đi.', 'Lý do có thể thật, nhưng nói ra thì hỏng. Dẫn quy định chung.'],
      ['Yes, no problem.', 'Hàng đi rồi, tiền chưa về.', 'Khách mới mà cho nợ hết thì rủi ro dồn hết về bạn.']],
    main: ['Khi nào công ty bắt đầu sản xuất?',
      ['Khi nhận được khoản trả đầu tiên', '"We will start production when we receive the first payment".'],
      ['Ngay hôm nay', 'Thư nói phải có tiền cọc đã. Tìm câu có "start production".'],
      ['Sau khi trả hết 6.000 đô', 'Phần 4.200 còn lại trả trước khi giao hàng, không phải trước khi sản xuất.']],
    words: [
      ['payment term', 'Our payment term is thirty days from the invoice date.', 'điều khoản thanh toán', 'phí ngân hàng', 'ngày giao hàng', 'Nó cho biết khách có bao nhiêu ngày để trả.'],
      ['deposit', 'we ask for a deposit of thirty percent.', 'tiền đặt cọc', 'tiền phạt', 'tiền giảm giá', 'Trả trước một phần, 1.800 trên 6.000 đô.'],
      ['balance', 'The balance of 4,200 dollars is payable before we ship the goods.', 'số tiền còn lại', 'cái cân', 'tiền cọc', '6.000 trừ 1.800 còn đúng 4.200.']],
    fields: [['pct', 'Cọc bao nhiêu phần trăm', '40'], ['dep', 'Tiền cọc (USD)', '2,000'], ['bal', 'Còn lại (USD)', '3,000']],
    patterns: [
      ['Xin tiền cọc', 'For a first order, we ask for a deposit of {pct} percent. This is {dep} dollars.', 'Nói cả phần trăm lẫn số tiền để khách khỏi tính.'],
      ['Nói phần còn lại', 'The balance of {bal} dollars is payable before we ship the goods.', '"Payable" là phải trả. "Balance" ở đây không phải cái cân.'],
      ['Nói khi nào bắt đầu làm', 'We will start production when we receive the first payment.', 'Sau "when" dùng hiện tại: "when we receive".']],
    recall: [
      ['gap', 'Bạn xin cọc 30%.', 'We ask for a', 'deposit', 'of thirty percent.', 'deposit'],
      ['tiles', 'Bạn nhờ trả phần còn lại trước khi giao.', 'Please pay the balance before shipping', 'balance'],
      ['gap', 'Bạn nói điều khoản thanh toán là 30 ngày.', 'Our', 'payment term', 'is thirty days.', 'payment-term'],
      ['tiles', 'Bạn nói khi nào bắt đầu sản xuất.', 'We will start production when we receive the first payment']],
    partner: 'Khách', write: true,
    turns: [
      ['This is our first order with you. How much should we pay now?', 'Xin tiền cọc và nói bao nhiêu.', [
        ['Tiền cọc', /\b(deposit|advance|upfront|up front|first payment|in advance|now)\b/],
        ['Bao nhiêu', /\b[0-9][0-9,.]*\b/, /\b(ten|twenty|thirty|forty|fifty|half|percent)\b/]], 0],
      ['And when do we pay the rest?', 'Nói phần còn lại phải trả lúc nào.', [
        ['Phần còn lại', /\b(balance|rest|remaining|remainder|it|other|pay|payable)\b/],
        ['Lúc nào', /\b(before|after|when|on|by|within|until|once) [a-z0-9]/]], 1],
      ['All right. When will you start?', 'Nói bạn bắt đầu làm khi nào.', [
        ['Bắt đầu', /\b(start|begin|starting|production|produce|make)\b/],
        ['Khi nào', /\b(when|after|once|as soon as|on|in|tomorrow|today|next|if)\b/]], 2]],
    done: 'Đây là phần thanh toán bạn vừa giải thích', spell: 'deposit balance percent payable before production receive payment first'
  });

  // Nhắc thanh toán
  add('l-22', {
    goal: 'Học xong, bạn nhắc nợ được mà khách không giận.',
    ask: 'Hóa đơn 108 quá hạn 5 ngày. Bạn mở đầu email thế nào?',
    intro: 'Cô Hoa là khách quen, trước giờ luôn trả đúng hẹn.',
    first: [
      ['This is a friendly reminder about invoice number 108.', 'Cô Hoa giật mình: "Ôi, tôi quên mất!"', '"Friendly reminder" vừa nhắc vừa cho họ đường lui. Có số hóa đơn để tra ngay.'],
      ['You have not paid us. Pay now or we go to court.', 'Cô Hoa sốc, chuyển sang nhà cung cấp khác.', 'Mới trễ 5 ngày, khách lại quen. Để dành giọng này cho lần nhắc thứ tư.'],
      ['Hello, how are you? I hope you are well.', 'Cô Hoa đọc xong vẫn không biết bạn cần gì.', 'Lịch sự nhưng ngại quá nên không nói ra việc chính.']],
    main: ['Nếu khách đã trả rồi thì sao?',
      ['Bỏ qua thư và gửi bản sao chứng từ ngân hàng', '"Please ignore this message and send us a copy of the bank document".'],
      ['Trả thêm một lần nữa', 'Tất nhiên là không. Đọc câu có "already sent".'],
      ['Tới công ty giải thích', 'Gọi điện là dành cho khi có vấn đề: "If there is a problem, please call us".']],
    words: [
      ['reminder', 'This is a friendly reminder about invoice number 108.', 'thư nhắc', 'lời cảm ơn', 'quà tặng', 'Khách quên trả hóa đơn 108, thư này để họ nhớ ra.'],
      ['overdue', 'the payment is now five days overdue.', 'quá hạn', 'được giảm giá', 'đã nhận đủ', 'Hạn là thứ Sáu tuần trước, nay đã qua năm ngày.'],
      ['remittance', 'If you have already sent the remittance, please ignore this message', 'khoản tiền chuyển', 'lá thư', 'lô hàng', 'Nếu khách đã gửi thứ này rồi thì không cần để ý thư nhắc nữa.']],
    fields: [['no', 'Số hóa đơn', '216'], ['days', 'Quá hạn mấy ngày', 'seven']],
    patterns: [
      ['Mở đầu nhẹ nhàng', 'This is a friendly reminder about invoice number {no}.', 'Luôn có số hóa đơn.'],
      ['Nói đã quá hạn', 'The payment is now {days} days overdue.', 'Chủ ngữ là "the payment", không phải "you". Nhờ vậy nghe không như trách.'],
      ['Cho khách đường lui', 'If you have already sent the remittance, please ignore this message.', 'Biết đâu họ vừa trả sáng nay.'],
      ['Mời nói chuyện', 'If there is a problem, please call us.', 'Khách kẹt tiền sẽ dễ mở lời hơn.']],
    recall: [
      ['tiles', 'Bạn mở đầu thư nhắc.', 'This is a friendly reminder', 'reminder'],
      ['gap', 'Khoản này đã quá hạn năm ngày.', 'The payment is five days', 'overdue', '.', 'overdue'],
      ['gap', 'Nếu khách đã chuyển tiền rồi thì bỏ qua thư.', 'If you have sent the', 'remittance', ', please ignore this message.', 'remittance'],
      ['tiles', 'Có vấn đề thì mời khách gọi.', 'If there is a problem please call us']],
    partner: 'Cô Hoa', write: true,
    turns: [
      ['Hello! Is this about a new order?', 'Nhắc nhẹ về hóa đơn và nói số hóa đơn.', [
        ['Lời nhắc', /\b(reminder|remind|about|regarding|write to|writing|calling)\b/],
        ['Hóa đơn nào', /\binvoice\b/, /\b[0-9]+\b/]], 0],
      ['Oh, did we miss the date?', 'Nói đã quá hạn mấy ngày.', [
        ['Quá hạn', /\b(overdue|late|due|past|yesterday|ago)\b/],
        ['Bao lâu', /\b([0-9]+|[a-z]+) (days?|weeks?)\b/, /\b(yesterday|last (week|friday|monday|month))\b/]], 1],
      ['I am so sorry. We have some trouble with our bank.', 'Mời cô ấy gọi để cùng tìm cách.', [
        ['Mời liên hệ', /\b(call|contact|talk|phone|email|tell|discuss|speak|meet|let us know)\b/],
        ['Tỏ ý giúp', /\b(help|solution|problem|together|understand|no problem|worry|if|please|find)\b/]], 3]],
    done: 'Đây là cách bạn nhắc nợ', spell: 'friendly reminder invoice overdue payment problem ignore remittance'
  });

  // Thư tín dụng (L/C) và vận đơn
  add('l-23', {
    goal: 'Học xong, bạn giải thích được L/C chạy thế nào và vì sao phải soát chứng từ.',
    ask: 'Đồng nghiệp mới hỏi: "Khách Hàn Quốc trả bằng L/C, vậy ai trả tiền cho mình?"',
    intro: 'Bạn là người từng làm L/C, giải thích cho họ.',
    first: [
      ['Their bank promises to pay us when we show the correct documents.', 'Bạn ấy hiểu ra: ngân hàng đứng giữa.', 'Đây là cốt lõi của L/C: ngân hàng hứa trả, với điều kiện chứng từ đúng.'],
      ['The customer pays us in cash.', 'Bạn ấy đi hỏi thủ quỹ.', 'L/C không dùng tiền mặt. Người trả là ngân hàng của khách.'],
      ['We get the money when we sign the contract.', 'Bạn ấy đợi tiền mãi không thấy.', 'Ký xong chưa có tiền. Phải giao hàng và nộp chứng từ đúng đã.']],
    main: ['Điều gì có thể làm ngân hàng không trả tiền?',
      ['Một lỗi nhỏ trong chứng từ', '"One small mistake can stop the payment".'],
      ['Tỷ giá thay đổi', 'Tỷ giá ảnh hưởng số tiền đổi được, không làm ngân hàng ngừng trả.'],
      ['Khách đổi ý', 'Ngân hàng đã hứa trả nếu chứng từ đúng, khách đổi ý cũng không sao.']],
    words: [
      ['letter of credit', 'Our customer in Korea will pay by letter of credit.', 'thư tín dụng', 'thẻ tín dụng', 'thư giới thiệu', 'Câu sau giải thích: ngân hàng hứa trả khi có đủ chứng từ đúng.'],
      ['bill of lading', 'The most important document is the bill of lading.', 'vận đơn', 'hóa đơn tiền điện', 'giấy bảo hành', 'Nó chứng minh hàng đã ở trên tàu.'],
      ['exchange rate', 'please also check the exchange rate before we ship.', 'tỷ giá', 'giá đổi hàng', 'lãi suất', 'Hợp đồng tính bằng đô la Mỹ, công ty thì tiêu tiền Việt.']],
    fields: [['place', 'Khách ở nước nào', 'Japan'], ['doc', 'Chứng từ cần soát trước', 'the bill of lading']],
    patterns: [
      ['Nói khách trả bằng gì', 'Our customer in {place} will pay by letter of credit.', '"Pay by" cộng cách trả, không có "a" ở giữa.'],
      ['Giải thích L/C', 'Their bank pays us when we show the correct documents.', 'Hai ý quan trọng: ngân hàng trả, và chứng từ phải đúng.'],
      ['Nhắc soát chứng từ', 'Please check {doc}. One small mistake can stop the payment.', 'Nói hậu quả thì người ta mới soát kỹ.']],
    recall: [
      ['tiles', 'Khách sẽ trả bằng thư tín dụng.', 'Our customer will pay by letter of credit', 'letter-of-credit'],
      ['gap', 'Bạn cần vận đơn.', 'Please send us the', 'bill of lading', '.', 'bill-of-lading'],
      ['gap', 'Tỷ giá đổi mỗi ngày.', 'The', 'exchange rate', 'changes every day.', 'exchange-rate'],
      ['tiles', 'Một lỗi nhỏ có thể làm kẹt tiền.', 'One small mistake can stop the payment']],
    partner: 'Đồng nghiệp',
    turns: [
      ['How will our new customer pay?', 'Nói khách trả bằng thư tín dụng.', [
        ['Thư tín dụng', /\bletters? of credit\b/, /\bl\/?c\b/, /\bl c\b/],
        ['Khách trả', /\b(pay|pays|paying|payment|by|with|use|open)\b/]], 0],
      ['I have never used one. How does it work?', 'Giải thích ai trả tiền và khi nào.', [
        ['Ngân hàng trả', /\bbanks?\b/],
        ['Khi có chứng từ đúng', /\b(documents?|papers?|bill of lading|invoice)\b/]], 1],
      ['So what should I do before Friday?', 'Nhờ soát chứng từ và nói vì sao.', [
        ['Soát chứng từ', /\b(check|read|look|compare|review|verify)\b/],
        ['Vì sao', /\b(mistakes?|errors?|wrong|because|stop|correct|same|important|or)\b/]], 2]],
    done: 'Đây là lời giải thích L/C của bạn', spell: 'letter credit customer documents correct check mistake payment lading exchange'
  });

  // Tỷ giá và phí quốc tế
  add('l-24', {
    goal: 'Học xong, bạn so sánh các cách trả tiền quốc tế về phí, tốc độ và độ an toàn.',
    ask: 'Sếp hỏi: "Tại sao ta trả 10.000 đô mà tổng chi phí lại hơn 11.000?"',
    intro: 'Hàng nhập từ nước ngoài, vừa về tới cảng.',
    first: [
      ['We also paid customs duty and a bank fee.', 'Sếp gật: "À, thuế và phí."', 'Chỉ đúng hai khoản cộng thêm ngoài tiền hàng.'],
      ['The seller made a mistake.', 'Sếp gọi người bán, họ ngơ ngác.', 'Người bán thu đúng 10.000. Phần thêm là thuế và phí của mình.'],
      ['I do not know. Maybe the exchange rate.', 'Sếp nhờ người khác tính lại.', 'Đoán thì mất tin tưởng. Tỷ giá ít khi làm lệch 10%.']],
    main: ['Theo bài, cách nào rẻ hơn L/C nhưng kém an toàn hơn?',
      ['Nhờ thu kèm chứng từ', '"With documentary collection... It is cheaper than an L/C, but it is less safe".'],
      ['Điện chuyển tiền', 'Bài chỉ nói nó nhanh và mất phí mỗi lần, không so với L/C.'],
      ['Trả tiền mặt', 'Bài không nhắc tới tiền mặt. Tìm chữ "cheaper".']],
    words: [
      ['customs duty', 'You may also pay customs duty when the goods arrive.', 'thuế hải quan', 'phong tục', 'phí thuê kho', 'Phải trả khi hàng từ nước khác về tới nơi.'],
      ['wire transfer', 'A wire transfer is fast, but the bank takes a fee each time.', 'điện chuyển tiền qua ngân hàng', 'gửi hàng bằng dây cáp', 'đổi tiền ở sân bay', 'Nhanh, qua ngân hàng, và mỗi lần mất một khoản phí.'],
      ['documentary collection', 'With documentary collection, the banks send the documents and collect the money for the seller.', 'nhờ thu kèm chứng từ', 'bộ sưu tập phim tài liệu', 'vay tiền ngân hàng', 'Ngân hàng chuyển chứng từ và thu hộ tiền cho người bán.']],
    fields: [['way', 'Bạn chọn cách trả nào', 'wire transfer'], ['why', 'Vì (tiếng Anh)', 'it is fast']],
    patterns: [
      ['Nói các khoản cộng thêm', 'We also pay customs duty and a bank fee.', '"Also" báo rằng ngoài tiền hàng còn có thêm.'],
      ['Chọn cách trả và nói lý do', 'I suggest that we pay by {way} because {why}.', '"Pay by" cộng cách trả.'],
      ['So sánh hai cách', 'Documentary collection is cheaper than an L/C, but it is less safe.', 'Tính từ ngắn thêm "-er than". Kém hơn thì dùng "less".']],
    recall: [
      ['gap', 'Hàng về thì phải trả thuế hải quan.', 'The buyer pays the', 'customs duty', '.', 'customs-duty'],
      ['tiles', 'Điện chuyển tiền nhanh nhưng mất phí.', 'A wire transfer is fast but has a fee', 'wire-transfer'],
      ['gap', 'Ngân hàng thu hộ tiền và chuyển chứng từ.', 'They chose documentary', 'collection', 'for this order.', 'documentary-collection'],
      ['tiles', 'Cách này rẻ hơn nhưng kém an toàn hơn.', 'It is cheaper but it is less safe']],
    partner: 'Sếp',
    turns: [
      ['Why is the total cost higher than the price?', 'Nói ngoài tiền hàng còn trả những khoản nào.', [
        ['Thuế', /\b(duty|duties|tax|taxes|customs)\b/],
        ['Phí', /\b(fees?|bank|freight|insurance|shipping|charges?)\b/]], 0],
      ['How should we pay the next supplier?', 'Đề xuất một cách trả tiền và nói lý do.', [
        ['Cách trả', /\b(transfer|collection|letter of credit|l\/?c|cash|card)\b/],
        ['Lý do', /\b(because|since|as|so|fast|faster|cheap|cheaper|safe|safer|easy|easier)\b/]], 1]],
    done: 'Đây là lời tư vấn của bạn cho sếp', spell: 'customs transfer collection documentary because cheaper suggest supplier'
  });
})();
