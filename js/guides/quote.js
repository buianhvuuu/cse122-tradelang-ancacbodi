/* Bài học 5 bước, chủ đề Hỏi giá và báo giá (l-7 đến l-12).
   Cách viết từng phần: xem chú thích đầu file js/guides.js */
(function () {
  var add = window.TL.addGuide;

  // Thư hỏi giá
  add('l-7', {
    goal: 'Học xong, bạn viết được thư hỏi giá mà người bán trả lời được ngay.',
    ask: 'Bạn muốn mua trà xanh của một công ty Nhật. Bạn viết câu nào?',
    intro: 'Họ nhận hàng chục thư mỗi ngày. Thư càng rõ càng được trả lời sớm.',
    first: [
      ['We would like a quotation for 500 boxes, including delivery to Hai Phong.', 'Người bán tính được giá trong 10 phút.', 'Có số lượng và nơi giao, đủ để họ ra một con số.'],
      ['How much is your tea?', 'Người bán phải viết lại hỏi: loại nào, bao nhiêu?', 'Giá tùy vào loại, số lượng và nơi giao. Hỏi trống thì mất thêm một vòng thư.'],
      ['Send me your price today.', 'Người bán để thư đó lại sau.', 'Nghe như ra lệnh, mà vẫn chưa nói cần mua gì.']],
    main: ['Người viết đang ở bước nào?',
      ['Mới hỏi thông tin lần đầu', 'Có "This is our first inquiry" và xin bảng giá, báo giá.'],
      ['Đã đặt hàng rồi', '"We plan to order this month" là dự định, chưa đặt.'],
      ['Khiếu nại hàng cũ', 'Hai bên chưa từng mua bán. Họ chỉ thấy sản phẩm ở hội chợ.']],
    words: [
      ['inquiry', 'This is our first inquiry.', 'thư hỏi hàng', 'đơn đặt hàng', 'lời phàn nàn', 'Hai công ty chưa từng làm việc với nhau, thư này để hỏi thông tin.'],
      ['price list', 'Could you send us your latest price list?', 'bảng giá', 'danh sách khách', 'hóa đơn', 'Nó ghép từ "price" (giá) và "list" (danh sách).'],
      ['quotation', 'We would also like a quotation for 500 boxes, including delivery to Hai Phong.', 'báo giá', 'hàng mẫu', 'câu trích dẫn', 'Khác bảng giá chung: thứ này tính riêng cho 500 hộp và nơi giao của họ.']],
    fields: [['item', 'Bạn muốn mua gì (tiếng Anh)', 'black pepper'], ['qty', 'Số lượng', '300 bags'], ['place', 'Giao tới đâu', 'Da Nang']],
    patterns: [
      ['Nói mình quan tâm gì', 'We are interested in your {item}.', 'Sau "interested" là "in".'],
      ['Xin bảng giá', 'Could you send us your latest price list?', '"Latest" là mới nhất, tránh nhận bảng giá cũ.'],
      ['Xin báo giá cho đơn cụ thể', 'We would like a quotation for {qty}, including delivery to {place}.', '"Including delivery" là giá gồm cả phí giao.']],
    recall: [
      ['tiles', 'Bạn xin bảng giá mới nhất.', 'Could you send us your latest price list', 'price-list'],
      ['gap', 'Bạn muốn báo giá cho 500 hộp.', 'We would like a', 'quotation', 'for 500 boxes.', 'quotation'],
      ['gap', 'Bạn nói đây là lần đầu hỏi hàng.', 'This is our first', 'inquiry', '.', 'inquiry'],
      ['tiles', 'Bạn quan tâm tới trà xanh của họ.', 'We are interested in your green tea']],
    partner: 'Người bán', write: true,
    turns: [
      ['Thank you for writing to us. Which product do you want to know about?', 'Nói bạn quan tâm sản phẩm nào và xin bảng giá.', [
        ['Quan tâm sản phẩm nào', /\binterested in [a-z]/, /\b(want|like|need|looking for|buy|know about|ask about)\b[^.!?]* [a-z]{3}/],
        ['Xin bảng giá', /\bprice ?lists?\b/, /\b(prices?|catalog(ue)?|quotation|quote)\b/]], [0, 1]],
      ['Here is our price list. How many do you need, and where?', 'Xin báo giá: nói số lượng và nơi giao.', [
        ['Xin báo giá', /\b(quotation|quote|price|offer)\b/, /\b(need|want|would like|order|buy)\b/],
        ['Số lượng', /\b[0-9]+\b/, /\b(hundred|thousand|dozen)\b/],
        ['Nơi giao', /\b(deliver|delivery|delivered|ship|shipped|shipping|shipment|send)\b[^.!?]* (to|in) [a-z]/, /\bto [a-z]+/]], 2]],
    done: 'Đây là thư hỏi giá của bạn', spell: 'inquiry quotation price latest interested delivery including boxes'
  });

  // Hỏi giá qua điện thoại
  add('l-8', {
    goal: 'Học xong, bạn gọi điện hỏi giá, hỏi giảm cho đơn lớn và xin hàng mẫu.',
    me: 'Buyer',
    ask: 'Người bán vừa nhấc máy. Bạn nói gì?',
    intro: 'Qua điện thoại họ không thấy bạn đang nhìn sản phẩm nào.',
    open: ['Người bán', 'ABC Trading, how can I help you?'],
    first: [
      ['Hello. I am calling about Model A. What is the unit price?', 'Người bán mở ngay đúng mẫu đó.', 'Nói lý do gọi và tên sản phẩm trước, rồi mới hỏi giá.'],
      ['How much?', 'Đầu dây im lặng vài giây.', 'Giá của cái gì? Họ không nhìn thấy thứ bạn đang nghĩ tới.'],
      ['I am Buyer. Give me good price.', 'Người bán lúng túng.', 'Chưa nói mua gì thì họ chưa thể nghĩ tới giá. Tiếng Anh cũng cần "a good price".']],
    main: ['Cuối cuộc gọi, người mua nhận được gì?',
      ['Hàng mẫu gửi tới Đà Nẵng', 'Người bán hỏi "Would you like to see a sample first?", người mua đáp "Yes, please".'],
      ['Hóa đơn 500 sản phẩm', 'Họ mới hỏi giá, chưa đặt hàng nên chưa có hóa đơn.'],
      ['Giá giảm ngay trong ngày', 'Người bán chỉ nói "we can talk about that", chưa hứa con số nào.']],
    words: [
      ['unit price', 'What is the unit price?', 'đơn giá', 'tổng tiền', 'phí giao hàng', 'Người bán đáp "twelve dollars". Mua 500 cái mà tổng chỉ 12 đô thì vô lý.'],
      ['quantity', 'What quantity do you need?', 'số lượng', 'chất lượng', 'màu sắc', 'Câu trả lời là "About 500 units".'],
      ['sample', 'Would you like to see a sample first?', 'hàng mẫu', 'giấy giảm giá', 'nhà kho', 'Xem thứ này trước ("first") rồi mới quyết định mua nhiều.']],
    fields: [['item', 'Sản phẩm bạn hỏi', 'Model B'], ['qty', 'Số lượng', '800'], ['place', 'Gửi mẫu tới đâu', 'Hai Phong']],
    patterns: [
      ['Mở đầu cuộc gọi', 'Hello. I am calling about {item}. What is the unit price?', '"I am calling about..." cho họ biết ngay chuyện gì.'],
      ['Hỏi giảm giá khi mua nhiều', 'We need {qty} units. Is there a lower price for a large order?', 'Nói số lượng trước, đó là lý do để họ giảm.'],
      ['Xin hàng mẫu', 'Could you send a sample to our office in {place}?', 'Xem mẫu trước khi đặt lớn là chuyện bình thường, cứ hỏi.']],
    recall: [
      ['tiles', 'Bạn hỏi đơn giá.', 'What is the unit price', 'unit-price'],
      ['gap', 'Người bán hỏi bạn cần số lượng bao nhiêu.', 'What', 'quantity', 'do you need?', 'quantity'],
      ['gap', 'Bạn muốn xem hàng mẫu trước.', 'I would like to see a', 'sample', 'first.', 'sample'],
      ['tiles', 'Bạn hỏi mua nhiều có rẻ hơn không.', 'Is there a lower price for a large order']],
    partner: 'Người bán',
    turns: [
      ['Hello, ABC Trading. How can I help you?', 'Nói bạn gọi về sản phẩm nào và hỏi đơn giá.', [
        ['Sản phẩm nào', /\b(about|for|of|in|model|product|item) (?!(the|a|an|your|our)? ?(price|unit|it|that|this)\b)[a-z0-9]/],
        ['Hỏi giá', /\b(price|cost|how much)\b/]], 0],
      ['It is twelve dollars. How many units do you need?', 'Nói số lượng và hỏi có giá thấp hơn cho đơn lớn không.', [
        ['Số lượng', /\b[0-9]+\b/, /\b(hundred|thousand|dozen)\b/],
        ['Hỏi giá thấp hơn', /\b(lower|better|cheaper|reduce|special|good) ?(the |your )?(price|deal|rate)?\b/, /\bdiscounts?\b/]], 1],
      ['Yes, we can talk about that. Anything else?', 'Xin gửi hàng mẫu tới văn phòng của bạn.', [
        ['Hàng mẫu', /\bsamples?\b/],
        ['Nhờ gửi', /\b(send|get|have|see|ship|deliver|give|mail|receive)\b/]], 2]],
    done: 'Đây là cuộc gọi hỏi giá của bạn', spell: 'calling price quantity sample lower large order office discount'
  });

  // Thư báo giá (bảng báo giá)
  add('l-9', {
    goal: 'Học xong, bạn đọc được một tờ báo giá thật và trả lời khách hỏi về nó.',
    ask: 'Khách nhận tờ báo giá và hỏi "Is this your final price?". Bạn đáp sao?',
    intro: 'Tờ báo giá ghi: USD 12, hiệu lực tới 30/12/2026.',
    first: [
      ['The price is USD 12 per unit, and it is valid until 30 December.', 'Khách ghi hạn chót vào lịch.', 'Nói rõ con số và hạn, khách biết phải quyết định trước ngày nào.'],
      ['Yes, forever.', 'Sang năm giá thép tăng, bạn vẫn phải bán 12 đô.', 'Giá lúc nào cũng có hạn. Hứa mãi mãi là tự làm khó mình.'],
      ['It is written there. Please read.', 'Khách thấy bị coi thường.', 'Thông tin có trong giấy thật, nhưng trả lời vậy thì mất khách.']],
    main: ['Tờ giấy này cho biết điều gì?',
      ['Giá và điều kiện bán 500 chiếc Model A', 'Tên giấy là "QUOTATION", có "500 units", "USD 12" và cách trả tiền.'],
      ['Khách đã trả tiền xong', '"Payment" ở đây nói sẽ trả bằng cách nào, không nói đã trả.'],
      ['Hàng đã giao tới nơi', '"20 days after order" là sẽ xong sau 20 ngày kể từ lúc đặt.']],
    words: [
      ['specification', 'Specification: steel, 2 kg, blue or black', 'thông số kỹ thuật', 'thời gian giao', 'cách đóng gói', 'Theo sau là chất liệu, cân nặng và màu.'],
      ['FOB', 'Unit price: USD 12, FOB Hai Phong', 'giao lên tàu', 'miễn phí hoàn toàn', 'giao tận nhà', 'Nó đi với tên một cảng biển. Người bán lo tới cảng đó.'],
      ['lead time', 'Lead time: 20 days after order', 'thời gian từ khi đặt hàng đến khi giao', 'giờ làm việc', 'thời gian bảo hành', '"20 days after order": đếm từ lúc khách đặt.'],
      ['validity', 'Validity: until 30 December 2026', 'thời hạn hiệu lực', 'ngày sản xuất', 'ngày giao hàng', 'Sau ngày này, giá ghi trên giấy không còn được giữ.']],
    fields: [['price', 'Đơn giá (USD)', '15'], ['date', 'Giá giữ tới ngày', '31 January'], ['days', 'Làm hàng mất bao nhiêu ngày', '25']],
    patterns: [
      ['Nói giá', 'The unit price is USD {price}, FOB Hai Phong.', 'Luôn nói kèm FOB hay CIF, vì khách cần biết giá đã gồm cước tàu chưa.'],
      ['Nói giá giữ tới khi nào', 'This offer is valid until {date}.', '"Valid" là còn hiệu lực. "Validity" là danh từ của nó.'],
      ['Nói bao lâu thì có hàng', 'The lead time is {days} days after order.', 'Tính từ lúc đặt, không phải từ hôm nay.']],
    recall: [
      ['gap', 'Bạn báo làm hàng mất 20 ngày.', 'The', 'lead time', 'is 20 days after order.', 'lead-time'],
      ['tiles', 'Bạn nói giá này giữ tới 30/12.', 'This offer is valid until 30 December', 'offer'],
      ['gap', 'Bạn nhờ khách xem thông số trước.', 'Please check the', 'specification', 'first.', 'specification'],
      ['gap', 'Khách hỏi thời hạn hiệu lực của báo giá.', 'What is the', 'validity', 'of this quotation?', 'validity']],
    partner: 'Khách', write: true,
    turns: [
      ['I am reading your quotation. How long can you keep this price?', 'Nói giá này có hiệu lực tới ngày nào.', [
        ['Giá còn hiệu lực', /\b(valid|validity|keep|kept|hold|fixed|same|good|change)\b/],
        ['Tới ngày nào', /\b(until|till|to|by|before|for|through|on|is) (?!(the|this|valid|our|your|a|an)\b)[a-z0-9]/]], 1],
      ['Good. If we order today, when can you deliver?', 'Nói thời gian làm hàng là bao nhiêu ngày.', [
        ['Số ngày', /\b([0-9]+|[a-z]+) (days?|weeks?|months?)\b/],
        ['Tính từ lúc nào hoặc là việc gì', /\b(lead time|after|from|deliver|delivery|ready|ship|in|within|need|take|takes)\b/]], 2]],
    done: 'Đây là câu trả lời của bạn về báo giá', spell: 'specification validity valid until offer price delivery december january'
  });

  // Điều khoản báo giá
  add('l-10', {
    goal: 'Học xong, bạn giải thích được đơn tối thiểu, giá bậc thang và FOB cho khách.',
    ask: 'Khách mới hỏi mua 20 chiếc, trong khi công ty chỉ nhận từ 100. Bạn nói gì?',
    intro: 'Bạn không bán lẻ được, nhưng cũng không muốn mất khách.',
    first: [
      ['The minimum order is one hundred units. For five hundred, the price is five percent lower.', 'Khách bắt đầu tính lại: "Vậy 100 thì sao?"', 'Nói rõ giới hạn rồi cho họ thấy lợi ích khi mua nhiều hơn.'],
      ['No. Too small.', 'Khách cúp máy.', 'Đúng ý nhưng đóng luôn cánh cửa. Họ không biết phải mua bao nhiêu mới được.'],
      ['OK, no problem.', 'Sếp hỏi vì sao nhận đơn lỗ.', 'Đồng ý cho xong việc là hứa điều công ty không làm được.']],
    main: ['Theo thư này, ai trả cước tàu biển?',
      ['Người mua', 'Câu cuối: "After that, the buyer pays for the sea freight and insurance".'],
      ['Người bán', 'Người bán chỉ trả "until the goods are on the ship", tức là tới khi hàng lên tàu.'],
      ['Mỗi bên một nửa', 'Không có chữ nào nói chia đôi. Để ý hai câu cuối.']],
    words: [
      ['minimum order', 'The minimum order is one hundred units.', 'đơn hàng tối thiểu', 'đơn hàng đã hủy', 'đơn hàng gấp', 'Đặt ít hơn 100 chiếc thì họ không nhận.'],
      ['lead time', 'The lead time is twenty days after we receive your order.', 'thời gian từ khi đặt hàng đến khi giao', 'thời hạn trả tiền', 'giờ mở cửa', 'Nó tính bằng ngày và bắt đầu khi họ nhận đơn.'],
      ['FOB', 'All prices are FOB Hai Phong.', 'giao lên tàu', 'giá đã gồm thuế', 'giao tận kho người mua', 'Câu ngay sau giải thích: người bán trả chi phí tới khi hàng lên tàu.']],
    fields: [['min', 'Đơn tối thiểu', '200'], ['big', 'Mua từ bao nhiêu thì giảm', '1,000'], ['off', 'Giảm bao nhiêu phần trăm', '7']],
    patterns: [
      ['Nói đơn tối thiểu', 'The minimum order is {min} units.', 'Nói con số ngay để khách khỏi hỏi lại.'],
      ['Rủ khách mua nhiều hơn', 'If you order {big} units or more, the price is {off} percent lower.', 'Sau "if" dùng hiện tại: "if you order", không phải "if you will order".'],
      ['Giải thích FOB', 'FOB means that we pay the costs until the goods are on the ship.', 'Khách mới hay hỏi câu này. Nói xong thêm: "After that, you pay".']],
    recall: [
      ['tiles', 'Bạn nói đơn tối thiểu là 100 chiếc.', 'The minimum order is one hundred units', 'minimum-order'],
      ['gap', 'Mua từ 500 chiếc thì rẻ hơn 5%.', 'If you order 500 units, the price is five', 'percent lower', '.'],
      ['gap', 'Bạn nói thời gian làm hàng là 20 ngày.', 'The', 'lead time', 'is twenty days.', 'lead-time'],
      ['tiles', 'Bạn giải thích mình trả phí tới khi hàng lên tàu.', 'We pay the costs until the goods are on the ship']],
    partner: 'Khách',
    turns: [
      ['Hello. Can I order only 20 units?', 'Nói đơn tối thiểu là bao nhiêu.', [
        ['Đơn tối thiểu', /\b(minimum|at least|less than|smallest|or more|from)\b/],
        ['Con số', /\b[0-9]+\b/, /\b(hundred|thousand)\b/]], 0],
      ['I see. Is it cheaper if I buy more?', 'Nói mua bao nhiêu thì giảm bao nhiêu.', [
        ['Mua từ bao nhiêu', /\b(if|for|when|over|above|more than|order|buy)\b[^.!?]*\b([0-9]+|hundred|thousand)\b/],
        ['Giá giảm', /\b(lower|cheaper|less|discounts?|off|reduce|reduction|down|percent)\b/]], 1],
      ['What does FOB mean?', 'Giải thích bên bán trả chi phí tới lúc nào.', [
        ['Ai trả chi phí', /\b(we|seller|you|buyer|i)\b[^.!?]*\b(pay|pays|cover|covers|responsible|cost|costs)\b/, /\bfree on board\b/],
        ['Tới lúc hàng lên tàu', /\b(ship|vessel|board|port|loaded)\b/]], 2]],
    done: 'Đây là lời giải thích của bạn cho khách', spell: 'minimum order percent lower price costs until goods units'
  });

  // So sánh báo giá
  add('l-11', {
    goal: 'Học xong, bạn so sánh các báo giá và đề xuất chọn nhà cung cấp có lý do.',
    ask: 'A giá 11 đô đã gồm cước, B giá 10 đô chưa gồm cước. Sếp hỏi chọn ai rẻ hơn, bạn nói sao?',
    intro: 'Cước cho mỗi chiếc khoảng 2 đô.',
    first: [
      ['Company A is cheaper, because insurance and freight are included.', 'Sếp gật đầu: "Đúng, B thật ra là 12 đô."', 'So giá phải so cùng điều kiện. B cộng cước vào là 12, đắt hơn A.'],
      ['Company B is cheaper. Ten is less than eleven.', 'Cuối tháng sếp nhận thêm hóa đơn cước tàu.', 'Chỉ nhìn con số là bẫy hay gặp nhất khi đọc báo giá.'],
      ['I do not know.', 'Sếp đành tự ngồi tính.', 'Dữ liệu đủ rồi, chỉ cần cộng cước vào giá của B.']],
    main: ['Người viết đề nghị chọn công ty nào, vì sao?',
      ['C, vì chất lượng tốt và giảm giá khi mua nhiều', 'Có "the quality is very good" và "a discount for a bulk order".'],
      ['B, vì giá thấp nhất', 'B thấp nhất nhưng phải tự trả cước: "we must pay for the freight".'],
      ['A, vì đã gồm bảo hiểm', 'A có gồm bảo hiểm thật, nhưng câu cuối đề nghị một công ty khác.']],
    words: [
      ['CIF', 'Company A quoted eleven dollars on a CIF basis', 'giá gồm bảo hiểm và cước', 'giá chưa gồm gì', 'giá cho nhân viên', 'Ngay sau đó: "so insurance and freight are included".'],
      ['tender', 'Company C sent the best tender.', 'hồ sơ dự thầu', 'hàng mẫu miễn phí', 'thư xin lỗi', 'Ba công ty cùng gửi thứ này để được chọn làm dự án.'],
      ['bulk order', 'they give a discount for a bulk order.', 'đơn hàng số lượng lớn', 'đơn hàng gấp', 'đơn hàng đầu tiên', 'Mua kiểu này thì được giảm giá.']],
    fields: [['pick', 'Bạn chọn công ty nào', 'Company C'], ['why', 'Vì (tiếng Anh)', 'the quality is very good']],
    patterns: [
      ['Nói giá đã gồm gì', 'The price is on a CIF basis, so insurance and freight are included.', '"Included" là đã nằm trong giá.'],
      ['Đề xuất và nêu lý do', 'I suggest that we choose {pick} because {why}.', 'Sau "suggest that we" là động từ nguyên mẫu: "choose".'],
      ['Xin thêm một điều', 'We can ask for a discount for a bulk order.', '"Ask for" là xin, "ask about" là hỏi về.']],
    recall: [
      ['gap', 'Giá này đã gồm bảo hiểm và cước.', 'They quoted the price on a', 'CIF', 'basis.', 'cif'],
      ['tiles', 'Bạn đề xuất chọn công ty C.', 'I suggest that we choose Company C'],
      ['gap', 'Công ty C gửi hồ sơ dự thầu tốt nhất.', 'Company C sent the best', 'tender', '.', 'tender'],
      ['tiles', 'Họ giảm giá cho đơn số lượng lớn.', 'They give a discount for a bulk order', 'bulk-order']],
    partner: 'Sếp',
    turns: [
      ['You read the three quotations. Which company should we choose?', 'Đề xuất một công ty và nói lý do.', [
        ['Chọn công ty nào', /\bcompany [abc]\b/, /\b(choose|pick|go with|suggest|recommend|prefer|select|take) (?!(that|we)\b)[a-z]/, /\b(suggest|recommend) (that )?we [a-z]+ [a-z]/],
        ['Lý do', /\b(because|since|as|so|due to)\b/, /\b(cheaper|better|best|quality|included|discounts?|faster|lower|good)\b/]], 1],
      ['Their price is a little high. Can we do anything?', 'Nói có thể xin giảm giá vì mua nhiều.', [
        ['Xin giảm giá', /\b(discounts?|lower|reduce|better price|negotiate|cheaper)\b/],
        ['Vì mua nhiều', /\b(bulk|large|big|more|many|quantity|[0-9]+)\b/]], 2]],
    done: 'Đây là đề xuất của bạn với sếp', spell: 'suggest choose company because insurance freight included discount quality tender'
  });

  // Báo giá cho đơn hàng lớn
  add('l-12', {
    goal: 'Học xong, bạn gửi được chào hàng cố định cho một đơn lớn.',
    ask: 'Cô Hoa hỏi mua 5.000 chiếc nhưng sợ giá tăng giữa chừng. Bạn viết gì?',
    intro: 'Đơn này lớn gấp mười lần bình thường.',
    first: [
      ['This is a firm offer. The price will not change before 15 January.', 'Cô Hoa yên tâm trình sếp duyệt.', 'Cam kết giữ giá, kèm ngày hết hạn rõ ràng cho cả hai bên.'],
      ['The price may change. Please hurry.', 'Cô Hoa đi hỏi thêm công ty khác.', 'Đúng điều cô đang sợ. Hối thúc mà không cam kết thì mất đơn.'],
      ['Our price is the cheapest in the world.', 'Cô Hoa bật cười.', 'Nói quá thì không ai tin. Đưa ngày và con số có sức nặng hơn.']],
    main: ['Muốn nhận giá này, cô Hoa phải làm gì?',
      ['Ký rồi gửi lại qua email', 'Câu cuối: "please sign it and send it back to us by email".'],
      ['Trả tiền trước 15/01', '15/01 là ngày giá còn giữ, không phải hạn trả tiền.'],
      ['Tới công ty ký hợp đồng', 'Thư nói gửi lại "by email", không cần tới.']],
    words: [
      ['firm offer', 'We are pleased to send you a firm offer.', 'chào hàng cố định', 'lời từ chối', 'công việc ổn định', 'Câu sau giải thích: giá sẽ không đổi trước ngày 15/01.'],
      ['competitive price', 'We believe this is a competitive price for this quality.', 'giá cạnh tranh', 'giá cao nhất', 'giá thi đấu', 'Người bán đang khen giá của mình: so với nơi khác, với chất lượng này thì tốt.'],
      ['itemized', 'You will find an itemized list below', 'chi tiết từng khoản', 'đã thanh toán', 'viết tay', 'Danh sách tách riêng tiền hàng, tiền đóng gói và tiền giao.']],
    fields: [['item', 'Sản phẩm', 'Model C'], ['date', 'Giữ giá tới ngày', '20 February']],
    patterns: [
      ['Cam kết giữ giá', 'This is a firm offer for {item}. The price will not change before {date}.', 'Có "firm" thì trong hạn đó bạn không được tăng giá.'],
      ['Nói giá tốt mà không nói quá', 'We believe this is a competitive price for this quality.', '"Competitive" nghe đáng tin hơn "the cheapest".'],
      ['Hướng dẫn bước tiếp theo', 'If you accept the offer, please sign it and send it back to us by email.', 'Kết thư bằng việc khách cần làm.']],
    recall: [
      ['gap', 'Bạn gửi chào hàng cố định.', 'We are pleased to send you a', 'firm offer', '.', 'firm-offer'],
      ['tiles', 'Bạn nói đây là giá cạnh tranh.', 'We believe this is a competitive price', 'competitive-price'],
      ['gap', 'Bạn gửi bảng ghi rõ từng khoản.', 'You will find an', 'itemized', 'list below.', 'itemized'],
      ['tiles', 'Bạn nhờ khách ký và gửi lại.', 'Please sign it and send it back to us']],
    partner: 'Cô Hoa', write: true,
    turns: [
      ['We need 5,000 units, but I am worried that the price will go up.', 'Cam kết giữ giá và nói tới ngày nào.', [
        ['Cam kết giữ giá', /\bfirm offer\b/, /\bprice\b[^.!?]*\b(same|fixed|stay|keep|kept|valid|firm)\b/, /\b(keep|hold|guarantee|fix|promise)\b/, /\bprice will\b/],
        ['Tới ngày nào', /\b(before|until|till|by|to|for) (?!(the price|you|us|the|this)\b)[a-z0-9]/, /\b[0-9]{1,2}\b/]], 0],
      ['That is good to hear. What should I do next?', 'Nói cô ấy ký và gửi lại bằng cách nào.', [
        ['Ký', /\b(sign|signed|signature|confirm)\b/],
        ['Gửi lại', /\b(send|return|email|e-mail|mail|reply|back)\b/]], 2]],
    done: 'Đây là thư chào hàng của bạn', spell: 'offer price change before competitive itemized accept email quality'
  });
})();
