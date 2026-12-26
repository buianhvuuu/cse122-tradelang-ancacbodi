/* Bài học 5 bước, chủ đề Đàm phán hợp đồng (l-13 đến l-18).
   Cách viết từng phần: xem chú thích đầu file js/guides.js */
(function () {
  var add = window.TL.addGuide;

  // Xin giảm giá
  add('l-13', {
    goal: 'Học xong, bạn xin giảm giá và chốt được thỏa thuận mà không làm mất lòng người bán.',
    me: 'Buyer',
    ask: 'Hàng rất ưng nhưng giá quá cao. Bạn mở lời thế nào?',
    intro: 'Bạn là người mua, đang ngồi đối diện người bán.',
    first: [
      ['We like your product, but the price is too high for us.', 'Người bán bắt đầu nghĩ xem bớt được bao nhiêu.', 'Khen trước, rồi nói đúng một vấn đề. Người bán thấy vẫn còn cơ hội.'],
      ['Too expensive!', 'Người bán khoanh tay.', 'Chê trống không thì họ chỉ muốn cãi lại, không muốn giảm.'],
      ['The price is fine. We will take it.', 'Người bán mừng ra mặt.', 'Bạn vừa bỏ mất cơ hội xin giảm. Đã nhận giá rồi thì khó quay lại.']],
    main: ['Hai bên kết thúc thế nào?',
      ['Đồng ý, chiều nay gửi hợp đồng', 'Có "Then we have a deal" và "I will send it to you this afternoon".'],
      ['Chưa ai chịu ai', 'Chú ý câu "Then we have a deal". Nó có nghĩa là đã thống nhất.'],
      ['Ký hợp đồng ngay tại chỗ', 'Người bán nói sẽ gửi chiều nay và dặn đọc kỹ trước khi ký.']],
    words: [
      ['discount', 'We can give you a five percent discount if you order today.', 'chiết khấu, giảm giá', 'tiền phạt', 'tiền đặt cọc', 'Người mua vừa kêu giá cao. Người bán đáp lại bằng "five percent".'],
      ['deal', 'Then we have a deal.', 'thỏa thuận', 'cuộc cãi nhau', 'món quà', 'Nói xong câu này là hai bên tính luôn chuyện ký hợp đồng.'],
      ['contract', 'When can we sign the contract?', 'hợp đồng', 'danh thiếp', 'bảng giá', 'Thứ này phải ký, và phải đọc từng trang trước khi ký.']],
    fields: [['off', 'Muốn giảm bao nhiêu phần trăm', '8'], ['qty', 'Bạn đặt bao nhiêu chiếc', '600']],
    patterns: [
      ['Nói giá cao mà vẫn lịch sự', 'We like your product, but the price is too high for us.', '"For us" làm câu nhẹ đi: cao với chúng tôi, không phải hàng dở.'],
      ['Xin giảm có lý do', 'Could you give us a {off} percent discount if we order {qty} units?', 'Đổi lại một điều gì đó thì người bán dễ gật hơn.'],
      ['Chốt', 'Then we have a deal. When can we sign the contract?', 'Nói "we have a deal" là đã đồng ý, đừng nói khi còn phân vân.']],
    recall: [
      ['tiles', 'Bạn nói giá cao quá với mình.', 'The price is too high for us'],
      ['gap', 'Bạn xin giảm 5%.', 'Could you give us a five percent', 'discount', '?', 'discount'],
      ['tiles', 'Bạn báo đã đồng ý.', 'Then we have a deal', 'deal'],
      ['gap', 'Bạn hỏi khi nào ký hợp đồng.', 'When can we sign the', 'contract', '?', 'contract']],
    partner: 'Người bán',
    turns: [
      ['So, what do you think about our offer?', 'Khen sản phẩm, rồi nói giá hơi cao với bạn.', [
        ['Khen một câu', /\b(like|love|good|great|nice|excellent|interested|happy with|quality|beautiful|impressed)\b/],
        ['Giá cao', /\b(high|expensive|above|over our budget|too much|costly|budget)\b/]], 0],
      ['I understand. What do you suggest?', 'Xin giảm giá và nói bạn đặt bao nhiêu.', [
        ['Xin giảm giá', /\bdiscounts?\b/, /\b(lower|reduce|reduction|cheaper|better price|percent)\b/],
        ['Đổi lại bằng số lượng', /\b(order|buy|take|units?|for|purchase)\b[^.!?]*\b([0-9]+|hundred|thousand|more)\b/, /\b[0-9]+ (units|pieces|boxes|bags)\b/]], 1],
      ['All right, we can do that.', 'Báo đồng ý và hỏi khi nào ký hợp đồng.', [
        ['Đồng ý', /\b(deal|agree|agreed|great|perfect|good|accept|yes|ok|okay|excellent|wonderful)\b/],
        ['Hỏi ký hợp đồng', /\b(sign|contract|agreement)\b/]], 2]],
    done: 'Đây là cách bạn vừa mặc cả', spell: 'product price discount percent order contract units deal'
  });

  // Thương lượng giá (bài đọc lời khuyên)
  add('l-14', {
    goal: 'Học xong, bạn biết đưa điều kiện khi nhượng bộ, thay vì cho không.',
    ask: 'Khách ép giá xuống 11 đô. Bạn chịu được, nhưng không muốn cho không. Bạn nói gì?',
    intro: 'Công ty bạn đang cần tiền về sớm.',
    first: [
      ['We can accept your price on one condition: you pay within ten days.', 'Khách nghĩ một chút rồi gật.', 'Bạn nhường giá và lấy lại thứ mình cần là tiền về sớm.'],
      ['OK, eleven dollars.', 'Khách xin luôn miễn phí giao hàng.', 'Cho dễ quá thì họ xin thêm. Nhường gì thì đổi lấy một điều.'],
      ['No. Twelve dollars or nothing.', 'Khách cất giấy tờ vào cặp.', 'Đóng cửa hẳn trong khi bạn vẫn chịu được giá 11.']],
    main: ['Bài khuyên làm gì khi không thống nhất được giá?',
      ['Chuyển sang nói về giao hàng hoặc thanh toán', 'Câu "If you cannot agree on the price, talk about delivery or payment first".'],
      ['Nói to và nói nhiều hơn', 'Bài nói ngược lại: "listen more than you speak".'],
      ['Đứng dậy ra về', 'Không câu nào bảo bỏ về. Tìm câu bắt đầu bằng "If you cannot agree".']],
    words: [
      ['negotiate', 'When you negotiate, listen more than you speak.', 'đàm phán', 'nghỉ ngơi', 'ký tên', 'Cả bài nói về lúc hai bên ngồi vào bàn để bàn giá.'],
      ['agree', 'If you cannot agree on the price, talk about delivery or payment first.', 'đồng ý', 'quên', 'trả tiền', 'Hai bên chưa thống nhất được giá, nên tạm bàn chuyện khác.'],
      ['condition', 'We can accept your price on one condition: you pay within ten days.', 'điều kiện', 'món quà', 'lời khen', 'Sau dấu hai chấm là việc khách phải làm thì mới được giá đó.']],
    fields: [['price', 'Giá khách đòi (USD)', '14'], ['days', 'Khách phải trả tiền trong mấy ngày', '7']],
    patterns: [
      ['Nhường có điều kiện', 'We can accept {price} dollars on one condition: you pay within {days} days.', '"On one condition" báo trước là bạn sắp xin lại một điều.'],
      ['Tạm gác chuyện giá', 'We cannot agree on the price now. Can we talk about delivery first?', '"Agree on" một vấn đề, "agree with" một người.'],
      ['Ghi lại cho chắc', 'Let me write down the final numbers.', 'Ghi ngay tại bàn để sau này không ai nhớ khác đi.']],
    recall: [
      ['gap', 'Bạn nhận giá đó với một điều kiện.', 'We can accept your price on one', 'condition', '.', 'condition'],
      ['tiles', 'Bạn nói cần đàm phán giá.', 'We need to negotiate the price', 'negotiate'],
      ['gap', 'Hai bên chưa thống nhất được giá.', 'We cannot', 'agree', 'on the price.', 'agree'],
      ['tiles', 'Bạn muốn bàn chuyện giao hàng trước.', 'Can we talk about delivery first']],
    partner: 'Khách',
    turns: [
      ['Your price is too high. Can you do better?', 'Nhận giảm giá, nhưng đưa ra một điều kiện.', [
        ['Chịu giảm', /\b(accept|agree|can do|can offer|ok|okay|yes|lower|discounts?|reduce|give you|we can)\b/],
        ['Điều kiện', /\b(condition|if|but|only when|as long as|provided)\b/],
        ['Khách phải làm gì', /\b(pay|order|buy|sign|within|days|units|deposit|transfer)\b/]], 0],
      ['Hmm, I am not sure about that.', 'Tạm gác chuyện giá, đề nghị bàn việc khác trước.', [
        ['Đề nghị bàn', /\b(talk|discuss|speak|move on|look at|think about|go to|start with)\b/],
        ['Chuyện khác', /\b(delivery|payment|quantity|quality|shipping|date|terms|another|something else|other)\b/]], 1]],
    done: 'Đây là cách bạn vừa giữ giá', spell: 'accept condition within negotiate agree delivery payment first'
  });

  // Trả giá lại và hẹn ngày giao
  add('l-15', {
    goal: 'Học xong, bạn viết được thư trả giá lại kèm ngày giao cụ thể.',
    ask: 'Ông Lee đòi 11 đô, bạn chỉ xuống được 11,50. Bạn viết gì?',
    intro: 'Đơn 500 chiếc, bạn rất muốn giữ.',
    first: [
      ['We would like to send you a counteroffer of USD 11.50 per unit.', 'Ông Lee thấy khoảng cách chỉ còn nửa đô.', 'Không nói "không". Bạn đưa ra con số khác để cuộc bàn đi tiếp.'],
      ['Your price is impossible.', 'Ông Lee nghĩ bạn không muốn bán.', 'Từ chối mà không đưa con số nào thì ông ấy hết đường trả lời.'],
      ['We will think about it.', 'Ông Lee đợi hai ngày rồi mua chỗ khác.', 'Nói lửng thì khách không biết đợi tới bao giờ.']],
    main: ['Ông Lee cần làm gì trước thứ Sáu?',
      ['Xác nhận qua email', '"Please confirm by email before Friday so that we can start production".'],
      ['Trả hết tiền hàng', 'Thư không nói gì tới trả tiền. Đọc lại câu cuối.'],
      ['Tới Hải Phòng nhận hàng', 'Hải Phòng là nơi hàng rời đi vào ngày 5/12.']],
    words: [
      ['counteroffer', 'we would like to send you a counteroffer of USD 11.50 per unit.', 'phản đề nghị', 'lời xin lỗi', 'giấy biên nhận', 'Khách đưa một giá, bạn đáp lại bằng giá khác.'],
      ['delivery date', 'the delivery date will be 20 December.', 'ngày giao hàng', 'ngày đặt hàng', 'ngày trả tiền', 'Hàng rời cảng ngày 5/12, còn ngày này là lúc khách nhận được.'],
      ['shipment', 'The shipment will leave Hai Phong on 5 December', 'lô hàng', 'thủy thủ', 'giấy tờ', 'Nó rời Hải Phòng vào một ngày cụ thể, giấy tờ thì gửi riêng.']],
    fields: [['price', 'Giá bạn đưa lại (USD)', '13.50'], ['ship', 'Ngày hàng rời cảng', '10 January'], ['date', 'Ngày giao tới', '25 January']],
    patterns: [
      ['Đưa giá khác', 'We would like to send you a counteroffer of USD {price} per unit.', '"Per unit" là cho mỗi chiếc. Thiếu nó dễ hiểu nhầm thành cả đơn.'],
      ['Hẹn ngày giao', 'If you accept it, the delivery date will be {date}.', 'Gắn ngày giao với việc khách đồng ý, để họ trả lời sớm.'],
      ['Báo ngày hàng đi', 'The shipment will leave Hai Phong on {ship}.', 'Ngày đi ("leave") và ngày tới ("delivery date") là hai ngày khác nhau.'],
      ['Nhờ xác nhận', 'Please confirm by email before Friday.', '"Confirm by" cách nào, "before" lúc nào.']],
    recall: [
      ['gap', 'Bạn gửi lại giá khác.', 'We would like to send you a', 'counteroffer', '.', 'counteroffer'],
      ['tiles', 'Bạn báo ngày giao là 20/12.', 'The delivery date will be 20 December', 'delivery-date'],
      ['gap', 'Lô hàng rời Hải Phòng ngày 5/12.', 'The', 'shipment', 'will leave Hai Phong on 5 December.', 'shipment'],
      ['tiles', 'Bạn nhờ khách xác nhận trước thứ Sáu.', 'Please confirm by email before Friday']],
    partner: 'Ông Lee', write: true,
    turns: [
      ['Our price is USD 11 per unit. Can you accept it?', 'Đưa lại một giá khác cho mỗi chiếc.', [
        ['Đưa giá khác', /\b(counter ?-?offer|offer|can do|suggest|propose|our (best |lowest )?price|accept|give you)\b/],
        ['Con số', /\b[0-9]+([.,][0-9]+)?\b/, /\b(dollars|usd)\b/]], 0],
      ['That could work. When will we get the goods?', 'Nói ngày giao hàng.', [
        ['Nói về việc giao', /\b(deliver|delivery|delivered|arrive|arrives|ship|shipment|receive|get|goods|leave|it)\b/],
        ['Ngày nào', /\b[0-9]{1,2}\b/, /\b(january|february|march|april|may|june|july|august|september|october|november|december|week|month|days)\b/]], 1],
      ['Good. What do you need from us?', 'Nhờ ông ấy xác nhận, cách nào và trước khi nào.', [
        ['Nhờ xác nhận', /\b(confirm|confirmation|reply|sign|accept|purchase order)\b/],
        ['Cách hoặc hạn', /\bby (email|e-mail|phone)\b/, /\b(before|by|until|this week|today|tomorrow|soon)\b/]], 3]],
    done: 'Đây là thư trả giá của bạn', spell: 'counteroffer delivery shipment confirm email before friday december january'
  });

  // Đặt hàng và điều kiện giao hàng
  add('l-16', {
    goal: 'Học xong, bạn đặt hàng, hỏi điều kiện giao và dặn họ báo sớm nếu trễ.',
    me: 'Buyer',
    ask: 'Bạn cần hàng trước Tết Dương lịch. Bạn nói gì với nhà cung cấp?',
    intro: 'Lần trước nhà cung cấp cũ giao trễ hai tuần.',
    first: [
      ['We need the goods before the New Year. Is that possible?', 'Nhà cung cấp mở lịch sản xuất ra tính.', 'Nói hạn chót và hỏi khả năng. Họ phải trả lời có hoặc không.'],
      ['Please send the goods soon.', 'Họ hiểu "soon" là tháng sau.', '"Soon" mỗi người hiểu một kiểu. Có hạn thì nói hẳn ngày.'],
      ['Do not be late like the others!', 'Họ thấy oan.', 'Trách trước khi có lỗi thì mất thiện cảm. Kể chuyện cũ rồi nhờ báo sớm sẽ êm hơn.']],
    main: ['Muốn kịp trước năm mới, người mua phải làm gì?',
      ['Gửi đơn đặt hàng trong tuần này', '"Yes, if we receive your purchase order this week".'],
      ['Trả tiền ngay hôm nay', 'Không ai nói tới tiền. Nghe lại câu có "if".'],
      ['Tự tới lấy hàng ở Hải Phòng', 'Hải Phòng nằm trong "FOB Hai Phong", là điều kiện giao.']],
    words: [
      ['purchase order', 'Yes, if we receive your purchase order this week.', 'đơn đặt hàng', 'hóa đơn', 'thư khiếu nại', 'Người bán phải nhận thứ này từ người mua thì mới làm hàng.'],
      ['delivery terms', 'What are your delivery terms?', 'điều kiện giao hàng', 'cách trả tiền', 'ngày nghỉ', 'Câu trả lời là "FOB Hai Phong".'],
      ['supplier', 'Our last supplier was two weeks late', 'nhà cung cấp', 'người vận chuyển', 'khách hàng', 'Đây là bên từng bán hàng cho người mua.']],
    fields: [['when', 'Cần hàng trước', 'the end of March'], ['po', 'Bao giờ gửi đơn đặt hàng', 'tomorrow']],
    patterns: [
      ['Nói hạn cần hàng', 'We need the goods before {when}. Is that possible?', 'Hỏi "Is that possible?" để họ phải trả lời chắc chắn.'],
      ['Gửi đơn và hỏi điều kiện', 'We can send the purchase order {po}. What are your delivery terms?', 'Hỏi điều kiện giao trước khi ký, vì nó quyết định ai trả cước.'],
      ['Dặn báo sớm', 'Please tell us early if there is a problem.', 'Biết sớm thì còn xoay kịp. Câu này không trách ai cả.']],
    recall: [
      ['tiles', 'Bạn hỏi điều kiện giao hàng.', 'What are your delivery terms', 'delivery-terms'],
      ['gap', 'Mai bạn gửi đơn đặt hàng.', 'We will send the', 'purchase order', 'tomorrow.', 'purchase-order'],
      ['gap', 'Nhà cung cấp cũ giao trễ.', 'Our last', 'supplier', 'was two weeks late.', 'supplier'],
      ['tiles', 'Bạn dặn báo sớm nếu có vấn đề.', 'Please tell us early if there is a problem']],
    partner: 'Nhà cung cấp',
    turns: [
      ['Hello. When do you need the goods?', 'Nói bạn cần trước lúc nào và hỏi có kịp không.', [
        ['Cần trước lúc nào', /\b(before|by|until|in|on|at|within|next|this) [a-z0-9]/],
        ['Hỏi có kịp không', /\b(possible|can you|could you|is that|is it|are you able|will you|ok|okay)\b/]], 0],
      ['Yes, if we get your order this week.', 'Nói khi nào gửi đơn đặt hàng và hỏi điều kiện giao.', [
        ['Gửi đơn đặt hàng', /\b(order|po)\b/],
        ['Hỏi điều kiện giao', /\b(terms?|fob|cif|conditions?)\b/, /\bhow\b[^.!?]*\b(deliver|ship)\b/]], 1],
      ['FOB Hai Phong. The goods will be ready in twenty days.', 'Dặn họ báo sớm nếu có vấn đề.', [
        ['Báo cho mình', /\b(tell|inform|let us know|let me know|call|email|contact|report|update|notify|write)\b/],
        ['Nếu có vấn đề', /\b(problem|problems|late|delay|delays|issue|issues|wrong|change|early|happens)\b/]], 2]],
    done: 'Đây là cuộc đặt hàng của bạn', spell: 'purchase order supplier delivery terms possible problem early goods'
  });

  // Điều khoản phạt
  add('l-17', {
    goal: 'Học xong, bạn đọc hiểu điều khoản phạt và hỏi được đối tác khi hàng trễ.',
    ask: 'Hàng trễ hai tuần. Hợp đồng ghi phạt 1% mỗi tuần. Bạn viết gì cho người bán?',
    intro: 'Bạn là người mua và muốn làm ăn lâu dài với họ.',
    first: [
      ['The goods are two weeks late. According to clause 8, the penalty is two percent.', 'Người bán mở hợp đồng, thấy đúng và chấp nhận.', 'Nêu sự việc, dẫn đúng điều khoản, ra con số. Không cần nặng lời.'],
      ['You are bad people. Pay me now!', 'Người bán chuyển thư cho luật sư.', 'Chửi thì không đòi được gì. Dẫn điều khoản có sức nặng hơn nhiều.'],
      ['It is late, but never mind.', 'Đơn sau họ lại trễ.', 'Bỏ qua cũng được, nhưng phải cho họ biết hợp đồng có ghi mức phạt.']],
    main: ['Khi nào người mua được hủy đơn?',
      ['Khi hàng trễ hơn bốn tuần', '"More than four weeks late" thì tính là vi phạm hợp đồng, "the buyer can cancel".'],
      ['Khi hàng trễ một ngày', 'Trễ thì bị phạt 1% mỗi tuần, chưa được hủy ngay.'],
      ['Khi có bão', 'Bão là trường hợp điều khoản này không áp dụng ("does not apply").']],
    words: [
      ['penalty', 'the seller will pay a penalty of one percent of the order value for each week.', 'tiền phạt', 'tiền thưởng', 'tiền đặt cọc', 'Người bán giao trễ nên phải trả khoản này, càng trễ càng nhiều.'],
      ['breach', 'this is a breach of contract, and the buyer can cancel the order.', 'sự vi phạm', 'sự gia hạn', 'bản sao', 'Trễ quá bốn tuần, nặng tới mức bên kia được quyền hủy.'],
      ['clause', 'This clause does not apply when there is a storm', 'điều khoản (trong hợp đồng)', 'chuyến hàng', 'cơn bão', 'Đoạn này mở đầu bằng "Clause 8", là một mục trong hợp đồng.']],
    fields: [['no', 'Điều khoản số mấy', '8'], ['weeks', 'Trễ mấy tuần', 'three'], ['pct', 'Phạt bao nhiêu phần trăm', 'three']],
    patterns: [
      ['Nêu sự việc', 'The goods are {weeks} weeks late.', 'Chỉ nói điều đã xảy ra, không trách.'],
      ['Dẫn điều khoản', 'According to clause {no}, the penalty is {pct} percent of the order value.', '"According to" là theo như. Có nó thì không phải ý riêng của bạn.'],
      ['Nói trường hợp ngoại lệ', 'This clause does not apply when there is a storm.', '"Apply" là áp dụng.']],
    recall: [
      ['gap', 'Người bán phải trả tiền phạt.', 'The seller will pay a', 'penalty', '.', 'penalty'],
      ['tiles', 'Trễ quá bốn tuần là vi phạm hợp đồng.', 'This is a breach of contract', 'breach'],
      ['gap', 'Bạn nhờ đọc kỹ điều khoản số 8.', 'Please read', 'clause', '8 carefully.', 'clause'],
      ['tiles', 'Bạn báo hàng trễ hai tuần.', 'The goods are two weeks late']],
    partner: 'Người bán', write: true,
    turns: [
      ['Hello. Is there a problem with your order?', 'Nói hàng trễ bao lâu.', [
        ['Hàng trễ', /\b(late|delay|delayed|not arrived|overdue|behind)\b/, /\b(waiting|still wait)\b/],
        ['Trễ bao lâu', /\b([0-9]+|one|two|three|four|five|six|a|ten) (days?|weeks?|months?)\b/]], 0],
      ['We are very sorry. What does the contract say?', 'Dẫn điều khoản và nói mức phạt.', [
        ['Dẫn hợp đồng', /\b(clause|contract|agreement|article)\b/],
        ['Mức phạt', /\b(penalty|percent|fine|pay|[0-9]+)\b/]], 1]],
    done: 'Đây là thư về hàng trễ của bạn', spell: 'clause penalty percent contract breach according value weeks goods'
  });

  // Sửa đổi hợp đồng
  add('l-18', {
    goal: 'Học xong, bạn đề nghị sửa hợp đồng và đưa ra mức mà cả hai bên chịu được.',
    ask: 'Hợp đồng bắt trả trước 50%, bạn chỉ muốn 30%. Bạn viết gì cho cô Park?',
    intro: 'Hai bên đã bàn hai tháng, không ai muốn hỏng việc.',
    first: [
      ['We have read the contract, and we would like to amend two points.', 'Cô Park lấy bút ra đánh dấu.', 'Nói đã đọc kỹ và chỉ sửa hai chỗ. Cô ấy biết phần còn lại bạn đồng ý.'],
      ['This contract is wrong.', 'Cô Park phải dò lại cả mười trang.', 'Sai ở đâu? Với lại đây là chuyện muốn đổi, không phải ai làm sai.'],
      ['We will not sign.', 'Cô Park tưởng bạn bỏ cuộc.', 'Bạn vẫn muốn ký, chỉ cần sửa. Nói vậy là hiểu lầm to.']],
    main: ['Cuối thư, người viết đề nghị trả trước bao nhiêu?',
      ['40%', '"As a compromise, we can pay forty percent now and the rest on delivery".'],
      ['30%', '30% là điều họ mong lúc đầu. Đọc tiếp đoạn cuối.'],
      ['50%', '50% là mức trong hợp đồng, họ đang muốn giảm nó.']],
    words: [
      ['amend', 'we would like to amend two points.', 'sửa đổi', 'xóa hết', 'sao chép', 'Sau đó là hai chỗ họ muốn khác đi: hạn giao và mức trả trước.'],
      ['deadline', 'the deadline for the first delivery is too early.', 'hạn chót', 'địa điểm', 'người nhận', 'Nó "too early", và họ xin thêm một tuần.'],
      ['compromise', 'As a compromise, we can pay forty percent now', 'sự thỏa hiệp', 'lời hứa suông', 'sự từ chối', 'Bên này muốn 30, bên kia muốn 50. Họ đưa ra 40.']],
    fields: [['what', 'Muốn dời hạn của việc gì', 'the first payment'], ['more', 'Xin thêm bao lâu', 'two more weeks'], ['pct', 'Mức giữa bạn đề nghị (%)', '25']],
    patterns: [
      ['Mở lời xin sửa', 'We have read the contract, and we would like to amend two points.', '"Amend" dùng cho hợp đồng và luật, trang trọng hơn "change".'],
      ['Xin thêm thời gian', 'The deadline for {what} is too early. We need {more}.', 'Nói lý do trước, rồi nói cần bao nhiêu.'],
      ['Đưa ra mức ở giữa', 'As a compromise, we can pay {pct} percent now and the rest on delivery.', '"The rest" là phần còn lại.']],
    recall: [
      ['tiles', 'Bạn muốn sửa hai điểm.', 'We would like to amend two points', 'amend'],
      ['gap', 'Hạn chót sớm quá.', 'The', 'deadline', 'is too early.', 'deadline'],
      ['gap', 'Bạn đưa ra mức thỏa hiệp.', 'As a', 'compromise', ', we can pay forty percent now.', 'compromise'],
      ['tiles', 'Phần còn lại trả khi nhận hàng.', 'We can pay the rest on delivery']],
    partner: 'Cô Park', write: true,
    turns: [
      ['Is the contract ready to sign?', 'Nói bạn đã đọc và muốn sửa vài điểm.', [
        ['Đã đọc', /\b(read|reviewed|checked|looked|gone through)\b/, /\b(not yet|almost|nearly)\b/],
        ['Muốn sửa', /\b(amend|change|changes|edit|revise|modify|adjust|fix|update|amendments?)\b/]], 0],
      ['What is the problem with the dates?', 'Nói hạn sớm quá và xin thêm thời gian.', [
        ['Hạn sớm quá', /\b(deadline|date|dates|early|soon|short|tight)\b/],
        ['Xin thêm thời gian', /\b(need|want|like|give us|have|extend|could we|can we)\b[^.!?]*\b(more|extra|another|longer|days?|weeks?|months?)\b/]], 1],
      ['Fine. But we really need fifty percent now.', 'Đề nghị một mức ở giữa và nói bao giờ trả phần còn lại.', [
        ['Mức bạn đề nghị', /\b([0-9]+|ten|twenty|thirty|forty|fifty)( |-)?(percent|now)?\b/],
        ['Phần còn lại', /\b(rest|balance|remaining|other|later|on delivery|after|when)\b/]], 2]],
    done: 'Đây là đề nghị sửa hợp đồng của bạn', spell: 'amend contract points deadline early compromise percent delivery weeks'
  });
})();
