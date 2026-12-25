/* ============================================================
   replies.js - Câu trả lời sai trong trang Hội thoại, kèm lý do sai.
   Khóa là câu đúng (tiếng Anh) của người mua, giá trị là 2 câu sai: [câu sai, vì sao chưa hợp].
   Mỗi câu sai là một lỗi người học hay mắc: nghe nhầm câu hỏi, lộn vai mua bán, sai thì, nói cộc.
   Hội thoại nào không có ở đây thì TL.dialogChoices (js/store.js) tự lấy câu nhiễu từ hội thoại khác.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  TL.WRONG_REPLIES = {
    // Hỏi giá lần đầu
    'I would like a quotation for 500 units.': [
      ['Yes, you can help me.', 'Người bán hỏi bạn cần gì. Câu này mới nói "có", chưa nói bạn cần báo giá.'],
      ['Give me your price now.', 'Đúng ý nhưng nghe như ra lệnh. Nhờ đối tác thì dùng "I would like..." hoặc "Could you...".']],
    'We need it by the end of December.': [
      ['We need it in Hai Phong.', 'Câu hỏi là "When" (khi nào). Câu này trả lời cho "Where" (ở đâu).'],
      ['We needed it last December.', '"Needed" và "last December" là chuyện đã qua. Bạn đang đặt hàng cho sắp tới.']],
    'That sounds good. Please send the quotation by email.': [
      ['Yes, I have twelve units.', '"USD 12 per unit" là 12 đô la cho mỗi sản phẩm, không phải 12 sản phẩm.'],
      ['That sounds good. I will send you the quotation.', 'Bạn là người mua. Báo giá do người bán gửi, nên phải nhờ họ: "Please send...".']],
    'Thank you very much.': [
      ['Yes, I will send it today.', 'Người gửi là người bán. Họ vừa nhận lời giúp, bạn chỉ cần cảm ơn.'],
      ['You must send it today.', 'Họ vừa nói sẽ gửi hôm nay rồi, và "You must" nghe như ra lệnh.']],

    // Gửi báo giá cho khách
    'Hello. Did you receive our inquiry?': [
      ['Hello. Did you receive our quotation?', '"Quotation" là báo giá, do người bán gửi. Bạn là người mua, thứ bạn đã gửi là "inquiry" (thư hỏi hàng).'],
      ['Hello. I am Lan from ABC Trading.', 'Đó là tên và công ty của người bán, họ vừa giới thiệu xong.']],
    'Is the price valid for thirty days?': [
      ['Is the price late for thirty days?', '"Late" là trễ. Hỏi giá còn hiệu lực bao lâu thì dùng "valid".'],
      ['When will you send it?', 'Người bán vừa nói "I am sending ... now", tức là đang gửi ngay bây giờ.']],
    'Great. We will reply by Friday.': [
      ['Great. We will reply next year.', 'Báo giá chỉ có hiệu lực đến 30 December. Sang năm mới trả lời thì giá này đã hết hạn.'],
      ['Great. We replied by Friday.', '"Replied" là đã trả lời rồi. Việc sắp làm thì dùng "will reply".']],

    // Thương lượng giá, số lượng
    'Can you lower the unit price?': [
      ['Can you raise the unit price?', '"Raise" là tăng. Bạn là người mua, muốn giá giảm thì dùng "lower".'],
      ['Your price is bad.', 'Chê thẳng làm đối tác khó chịu mà vẫn chưa nói bạn muốn gì. Hãy hỏi xem họ giảm được không.']],
    'That is better. Can you offer 7%?': [
      ['That is better. Can you offer 3%?', '3% là giảm ít hơn mức 5% họ vừa cho. Bạn đang tự làm mình thiệt.'],
      ['No, we want 500 dollars.', '"500 units" là 500 sản phẩm, không phải số tiền.']],
    'Please send a counteroffer today.': [
      ['Fine. We will pay after 60 days.', 'Họ giảm 6% với điều kiện trả tiền trong 30 ngày. Nói 60 ngày là chưa nhận điều kiện đó.'],
      ['Please send the goods back today.', '"Send back" là gửi trả hàng. Hai bên còn đang bàn giá, chưa có hàng nào để trả.']],

    // Chốt điều kiện giao hàng
    'We prefer FOB Hai Phong.': [
      ['We prefer to pay in thirty days.', 'Câu này nói về thanh toán. "Delivery terms" là điều kiện giao hàng, ví dụ FOB hoặc CIF.'],
      ['We prefer 20 December.', 'Đó là ngày giao. "Delivery terms" hỏi ai chịu phí và rủi ro tới đâu, ví dụ FOB hoặc CIF.']],
    'Can the shipment arrive earlier?': [
      ['Can the shipment arrive later? We need it soon.', '"Later" là muộn hơn. Cần hàng sớm thì hỏi "earlier".'],
      ['Where is the delivery date?', 'Hỏi ngày thì không dùng "Where". Với lại người bán vừa nói rồi: 20 December.']],
    'Agreed. Please confirm the delivery terms in writing.': [
      ['Agreed. We will confirm next week.', 'Họ chỉ giao được ngày 15 nếu bạn xác nhận hôm nay ("if you confirm today"). Để tuần sau là mất ngày đó.'],
      ['Agreed. Please ship on 20 December.', 'Họ vừa đồng ý giao sớm, ngày 15. Nói ngày 20 là quay lại lịch cũ.']],

    // Xác nhận đơn đặt hàng
    'I am calling to confirm our purchase order.': [
      ['I am calling to cancel our purchase order.', '"Cancel" là hủy. Tình huống này là xác nhận đơn, dùng "confirm".'],
      ['Where is my order?', 'Nghe như đang trách hàng chưa tới. Bạn gọi để xác nhận đơn, nên nói rõ lý do gọi trước.']],
    'The quantity is 500 units. Is that correct?': [
      ['The quantity is 25 units. Is that correct?', '25 là số của đơn hàng ("order number 25"), không phải số lượng.'],
      ['Thank you for your purchase order.', 'Đơn này do bạn đặt. Câu cảm ơn đó là của người bán.']],
    'Thank you. Please send us the invoice.': [
      ['Thank you. We will send you the invoice.', 'Hóa đơn do người bán lập. Bạn là người mua nên nhờ họ gửi: "Please send us...".'],
      ['Thank you. How was the production?', 'Ngày mai họ mới bắt đầu sản xuất, nên chưa hỏi kết quả được.']],

    // Thanh toán bằng L/C
    'We would like to pay by letter of credit.': [
      ['We would like to pay next month.', 'Câu hỏi là "How" (trả bằng cách nào). Câu này trả lời cho "When" (khi nào).'],
      ['We would like to pay by email.', 'Email để gửi giấy tờ, không phải cách trả tiền. Cách thường gặp là chuyển khoản hoặc L/C.']],
    'Which documents do you need?': [
      ['Why do you not accept it?', '"Acceptable" là chấp nhận được. Người bán vừa đồng ý, không từ chối.'],
      ['Can we cancel the L/C at any time?', '"Irrevocable" là không hủy ngang: một bên không tự hủy được. Người bán vừa nói rõ điều đó.']],
    'Our bank will open the L/C this week.': [
      ['Our bank will open the invoice this week.', 'Ngân hàng mở L/C (thư tín dụng), không "mở" hóa đơn.'],
      ['We need the goods, not documents.', 'Trả bằng L/C thì ngân hàng xem chứng từ rồi mới trả tiền. Thiếu chứng từ là không thanh toán được.']],

    // Nhắc thanh toán hóa đơn
    'Yes, I remember. Is something wrong?': [
      ['Yes, we have 108 invoices.', '108 là số của hóa đơn, không phải có 108 hóa đơn.'],
      ['What do you want?', 'Nghe cộc và khó chịu. Với đối tác, hỏi "Is something wrong?" là vừa đủ.']],
    'I am sorry. We will pay by bank transfer today.': [
      ['Thank you. We still have time to pay.', '"Overdue" là đã quá hạn, không còn thời gian nữa.'],
      ['That is your problem.', 'Trễ hạn là do bên bạn. Hãy xin lỗi và nói rõ khi nào trả.']],
    'Of course. I will email it this afternoon.': [
      ['Of course. Please email it this afternoon.', 'Người bán đang nhờ bạn gửi biên lai. Câu này lại nhờ ngược họ.'],
      ['Of course. I emailed it tomorrow.', '"Emailed" là đã gửi, không đi với "tomorrow". Việc sắp làm thì dùng "will email".']],

    // Giới thiệu công ty
    'Thank you. It is a pleasure to meet you.': [
      ['No, I do not have a seat.', '"Please have a seat" là mời bạn ngồi, không phải hỏi bạn có ghế không.'],
      ['Welcome to our company, too.', 'Bạn là khách tới thăm. Câu chào mừng đó là của chủ nhà.']],
    'How many people work here?': [
      ['How much people work here?', 'Người thì đếm được, nên dùng "how many". "How much" dùng cho thứ không đếm được, như tiền.'],
      ['What do you export?', 'Họ vừa nói "We export coffee". Hỏi lại là cho thấy bạn không nghe.']],
    'That is impressive. Thank you for the introduction.': [
      ['That is very small. My company is bigger.', 'So sánh kiểu đó làm chủ nhà mất vui. Khách nên khen và cảm ơn.'],
      ['Two hundred dollars? That is cheap.', '"Employees" là nhân viên. 200 là số người, không phải tiền.']],

    // Trao đổi danh thiếp
    'Nice to meet you. Here is my business card.': [
      ['Nice to meet you. Here is my credit card.', '"Credit card" là thẻ tín dụng. Danh thiếp là "business card".'],
      ['Goodbye. Here is my business card.', 'Hai người vừa mới gặp, chưa phải lúc tạm biệt. Chào bằng "Nice to meet you".']],
    'Are you the sales manager?': [
      ['No, this is mine.', '"Here is mine" là họ đưa danh thiếp của họ cho bạn, không phải nhận tấm của bạn.'],
      ['How old are you?', 'Hỏi tuổi ở lần gặp đầu dễ làm đối tác nước ngoài ngại. Hãy hỏi về công việc.']],
    'I will contact you next week.': [
      ['I called you last week.', 'Hai người vừa mới gặp nhau, nên chưa thể gọi từ tuần trước.'],
      ['What is your phone number?', 'Họ vừa đưa danh thiếp cho bạn, số điện thoại có trên đó rồi.']],

    // Hẹn lịch gặp khách
    'Tuesday is difficult. Can we reschedule to Wednesday?': [
      ['No, we cannot.', 'Đúng ngữ pháp nhưng cụt. Từ chối thì nên đề nghị luôn một ngày khác.'],
      ['Yes, Wednesday is good.', 'Họ hỏi thứ Ba (Tuesday). Nói "Yes" rồi nhắc thứ Tư thì họ không biết bạn chọn ngày nào.']],
    'Perfect. I will send the agenda before the meeting.': [
      ['Perfect. See you on Tuesday.', 'Ngày vừa chốt là thứ Tư (Wednesday), không phải thứ Ba.'],
      ['Where do you work on Wednesday?', '"Works for me" nghĩa là giờ đó hợp với tôi, không nói về chỗ làm.']],
    'I will. See you on Wednesday.': [
      ['I will. I like reading books.', '"Book" ở đây là động từ, nghĩa là đặt trước, không phải quyển sách.'],
      ['Yes, you will. See you on Wednesday.', 'Họ nhờ bạn đặt phòng, nên bạn phải nhận việc: "I will".']],

    // Hỏi giá qua điện thoại
    'I would like to ask about your price list.': [
      ['I would like to buy your price list.', 'Bảng giá để xem, không phải món hàng. Muốn hỏi về nó thì nói "ask about".'],
      ['I am fine, thank you. And you?', 'Đó là câu đáp cho "How are you?". Còn "How can I help?" là hỏi bạn cần gì.']],
    'Model A. What is the unit price?': [
      ['Yes, I am very interested.', 'Câu hỏi là "Which product" (sản phẩm nào), nên phải nói tên sản phẩm.'],
      ['Twelve dollars. What is the product?', 'Họ hỏi sản phẩm nào, bạn lại nói giá. Nói tên sản phẩm trước rồi mới hỏi giá.']],
    'Thank you. Please send the price list by email.': [
      ['Twelve dollars for the whole order? Great!', '"Per unit" là cho mỗi sản phẩm, không phải cho cả đơn hàng.'],
      ['Thank you. I will send you the price list.', 'Bảng giá là của người bán. Bạn là người xin, nên nói "Please send...".']],

    // Xác nhận chuyển khoản
    'Yes, we sent the remittance this morning.': [
      ['Yes, we will pay tomorrow.', '"Yes" nghĩa là đã trả, còn "will pay tomorrow" là chưa. Hai nửa câu ngược nhau.'],
      ['Yes, we received the money this morning.', 'Bạn là người mua, bạn gửi tiền đi chứ không nhận. Dùng "sent".']],
    'The deposit of thirty percent, which is 3,600 dollars.': [
      ['This morning, at nine o\'clock.', '"How much" hỏi bao nhiêu tiền. Câu này trả lời cho "When" (khi nào).'],
      ['By bank transfer.', 'Câu này nói cách trả. "How much" hỏi số tiền.']],
    'Please send us a receipt after that.': [
      ['Please send us the money after that.', 'Tiền là bạn đã chuyển cho họ. Thứ bạn cần nhận lại là "receipt" (biên lai).'],
      ['Thank you for confirming.', 'Họ chưa xác nhận, ngày mai mới làm ("will ... confirm tomorrow").']]
  };
})();
