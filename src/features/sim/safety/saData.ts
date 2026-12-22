/**
 * Dữ liệu viết tay của Phòng An toàn số & Chống lừa đảo.
 * Thương hiệu trong bài đều bịa (Ngân hàng Cá Chép, Ốc Sên Express, Chợ Mây, Rồng Giấy Capital). Tên miền mẫu chỉ dùng
 * đuôi .example và .test, là đuôi dành riêng cho ví dụ (RFC 2606) nên không ai đăng ký được.
 */
import type { MeasureId, ScenarioId, UrlFlag } from './saModels.ts';

export type Lang = 'vi' | 'en' | 'zh';
export type Tri = Record<Lang, string>;
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

/** Lần rà soát gần nhất của mọi số công bố bên dưới. */
export const SA_UPDATED = '12/2026';

/** Khảo sát trực tuyến 1–18/12/2025 của Hiệp hội An ninh mạng quốc gia, 60.300 người dùng. */
export const NCA = { sample: 60_300, oneIn: 555, oneInBefore: 220, reported: 0.3212, gaveUp: 0.1203 };
/** Bộ Công an: thiệt hại 11 tháng đầu 2025. */
export const LOSS_2025 = 6_000e9;
/** Cục An ninh mạng, 9 tháng 2026 so với cùng kỳ 2025. */
export const CASES_2026 = { cases: 1_800, change: -0.2 };

/** SIMO, nửa đầu 2026: giao dịch khách tự dừng hoặc hủy sau cảnh báo (không phải tiền thu hồi). */
export const SIMO_H1 = { alerts: 4.6e6, stopped: 5_200e9 };
/** Đầu số phản ánh tin nhắn, cuộc gọi lừa đảo, được nhắc lại 13/11/2026. */
export const REPORT_LINES = '156 / 5656';

export const SA_SOURCES: { name: string; url: string }[] = [
  { name: 'NCA 2025 (Báo Pháp luật, 7/1/2026)', url: 'https://baophapluat.vn/lua-dao-truc-tuyen-khong-con-o-at-nhung-nguy-hiem-hon-trong-nam-2026.html' },
  { name: 'Cục An ninh mạng (Tiền Phong, 13/11/2026)', url: 'https://tienphong.vn/nhieu-vu-lua-dao-qua-mang-hang-nghin-ty-dong-nguoi-dan-bi-dan-du-qua-kenh-nao-post1894130.tpo' },
  { name: 'SIMO (Công an nhân dân, 2/7/2026)', url: 'https://baomoi.com/ngan-hang-gui-4-6-trieu-canh-bao-lua-dao-hon-5-2-nghin-ty-dong-duoc-tam-dung-giao-dich-c55528722.epi' },
  { name: '156 / 5656 (Người quan sát, 13/11/2026)', url: 'https://nguoiquansat.vn/cong-an-phat-canh-bao-khan-ve-nhung-tin-nhan-cuoc-goi-co-noi-dung-nay-nguoi-dan-can-dac-biet-canh-giac-327895.html' },
  { name: 'Nghị định 327/2026/NĐ-CP (Bộ Công an)', url: 'https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/nghi-dinh-so-327-2026-nd-cp-tang-cuong-phong-ngua-xu-ly-thong-tin-vi-pham-va-bao-dam-an-ninh-mang-toan-dien-1788941316' },
  { name: 'Thông tư 77/2025/TT-NHNN (Công an Nghệ An)', url: 'https://congan.nghean.gov.vn/thong-tin-chuyen-de/canh-bao-toi-pham/202607/cac-quy-dinh-moi-tao-buoc-dot-pha-trong-phong-chong-lua-dao-cong-nghe-cao-1058360/' },
  { name: 'RFC 2606', url: 'https://www.rfc-editor.org/rfc/rfc2606' },
];

/* ─────────────── Bài 1 ─────────────── */

export const FLAG_TEXT: Record<UrlFlag, Tri> = {
  userinfo: T('Có dấu @: mọi thứ đứng trước @ bị bỏ qua, trang thật nằm sau nó.', 'It contains @: everything before the @ is ignored and the real site comes after it.', '含有 @：@ 之前的内容会被忽略，真正的网站在它后面。'),
  ip: T('Dùng dãy số IP thay cho tên miền. Dịch vụ cho người dân gần như không bao giờ làm vậy.', 'It uses a bare IP address instead of a domain name. Public services almost never do.', '用 IP 数字代替域名。面向公众的服务几乎从不这样做。'),
  mixedScript: T('Trộn chữ cái của hai bảng chữ khác nhau trong một từ, ví dụ chữ Nga trông giống hệt chữ a.', 'One word mixes letters from two alphabets, such as a Cyrillic letter that looks exactly like a.', '同一个词混用两种字母表，例如看起来与 a 一模一样的俄文字母。'),
  idn: T('Tên miền có ký tự ngoài bảng chữ Latin cơ bản. Có thể hợp lệ, nhưng hãy đọc kỹ từng chữ.', 'The domain has characters outside basic Latin. It can be legitimate, but read each letter carefully.', '域名含有基本拉丁字母以外的字符。可能合法，但请逐字核对。'),
  tailInSub: T('Phần đầu chứa một tên miền giả vờ. Chủ thật là phần ngay trước dấu / đầu tiên.', 'The front part contains a pretend domain. The real owner is the part just before the first slash.', '前半部分塞进了一个假域名。真正的所有者是第一个斜杠之前的那一段。'),
  lookalike: T('Tên miền chỉ khác tên thật một hai chữ.', 'The domain differs from the real one by only a letter or two.', '域名与真实域名只差一两个字母。'),
  brandElsewhere: T('Có tên thương hiệu, nhưng tên miền chính thuộc về người khác.', 'It shows the brand name, but the main domain belongs to someone else.', '出现了品牌名，但主域名属于别人。'),
  freeHost: T('Nằm trên dịch vụ cho ai cũng tạo trang miễn phí.', 'It sits on a service where anyone can create a free page.', '托管在任何人都能免费建页的服务上。'),
  shortener: T('Link rút gọn che mất nơi đến. Không thể đánh giá khi chưa biết đích.', 'A short link hides the destination. You cannot judge it without knowing where it goes.', '短链接隐藏了目的地，不知道去向就无法判断。'),
  http: T('Không mã hóa (http). Tuyệt đối không nhập gì vào trang này.', 'Not encrypted (http). Never type anything into this page.', '未加密（http）。绝不要在此页面输入任何内容。'),
  badScheme: T('Đây không phải địa chỉ web thông thường mà là lệnh hoặc dữ liệu nhúng.', 'This is not a normal web address but an embedded command or data.', '这不是普通网址，而是内嵌的命令或数据。'),
  app: T('Tải về tệp cài đặt. Ứng dụng cài ngoài kho chính thức có thể chiếm quyền điều khiển máy.', 'It downloads an installer. Apps from outside the official store can take over your device.', '会下载安装文件。非官方商店的应用可能控制你的设备。'),
  digitSwap: T('Có chữ số chen giữa chữ cái, hay dùng để giả chữ o, l, e, a.', 'A digit sits between letters, a common way to imitate o, l, e or a.', '字母之间夹着数字，常用来冒充 o、l、e、a。'),
  hyphens: T('Tên miền có nhiều dấu gạch nối, kiểu tên đăng ký vội.', 'The domain has several hyphens, typical of a hastily registered name.', '域名含多个连字符，常见于临时注册的名字。'),
  redirect: T('Mang theo một địa chỉ khác bên trong, có thể chuyển bạn đi nơi khác.', 'It carries another address inside and may send you elsewhere.', '内部携带另一个网址，可能把你转到别处。'),
  port: T('Có số cổng lạ sau tên miền.', 'It has an unusual port number after the domain.', '域名后带有不常见的端口号。'),
};

export const LINK_DRILL: { url: string; official: string; real: boolean; why: Tri }[] = [
  { url: 'https://cachepbank.example/dang-nhap', official: 'cachepbank.example', real: true, why: T('Tên miền chính đúng là cachepbank.example. Phần sau dấu / là thư mục của chính họ.', 'The main domain really is cachepbank.example. What follows the slash is their own folder.', '主域名确实是 cachepbank.example，斜杠之后是它自己的目录。') },
  { url: 'https://cachepbank.example.xac-thuc-otp.test/', official: 'cachepbank.example', real: false, why: T('Chủ thật là xac-thuc-otp.test. Tên ngân hàng chỉ là phần trang trí phía trước.', 'The real owner is xac-thuc-otp.test. The bank name in front is decoration.', '真正的所有者是 xac-thuc-otp.test，前面的银行名只是装饰。') },
  { url: 'https://uu-dai.cachepbank.example/the-tin-dung', official: 'cachepbank.example', real: true, why: T('uu-dai là nhánh do chính chủ của cachepbank.example tạo ra.', 'uu-dai is a branch that only the owner of cachepbank.example can create.', 'uu-dai 是只有 cachepbank.example 的所有者才能创建的子域。') },
  { url: 'https://cachepbank.example@dang-nhap.test/', official: 'cachepbank.example', real: false, why: T('Trình duyệt bỏ qua mọi thứ trước @ và mở dang-nhap.test.', 'The browser ignores everything before the @ and opens dang-nhap.test.', '浏览器忽略 @ 之前的内容，打开的是 dang-nhap.test。') },
  { url: 'https://c\u0430chepbank.example/', official: 'cachepbank.example', real: false, why: T('Chữ a đầu tiên là chữ Nga. Mắt thường không phân biệt được, nên hãy tự gõ địa chỉ hoặc mở từ dấu trang.', 'The first a is a Cyrillic letter. The eye cannot tell, so type the address yourself or use a bookmark.', '第一个 a 是俄文字母，肉眼无法分辨，因此请自己输入网址或使用书签。') },
  { url: 'https://cachep-bank-hotro.test/khoa-the', official: 'cachepbank.example', real: false, why: T('Ai cũng có thể đăng ký một tên có chữ giống ngân hàng. Tên này không phải tên miền của họ.', 'Anyone can register a name that resembles the bank. This one is not theirs.', '任何人都能注册与银行相似的名字，这个域名不属于银行。') },
  { url: 'https://ocsen.example/tra-cuu?don=8842', official: 'ocsen.example', real: true, why: T('Tên miền chính đúng. Phần sau dấu ? là mã đơn để tra cứu.', 'The main domain is right. The part after the ? is an order number.', '主域名正确，? 之后是查询用的订单号。') },
  { url: 'http://ocsen.example-giaohang.test/phi-ship', official: 'ocsen.example', real: false, why: T('Dấu gạch nối biến example-giaohang.test thành một tên miền khác hẳn.', 'The hyphen makes example-giaohang.test an entirely different domain.', '连字符让 example-giaohang.test 成为完全不同的域名。') },
  { url: 'https://tai-ung-dung.test/chomay.example/chomay.apk', official: 'chomay.example', real: false, why: T('Tên thương hiệu nằm sau dấu /, và link tải về một tệp cài đặt.', 'The brand name sits after the slash, and the link downloads an installer.', '品牌名在斜杠之后，而且链接会下载安装文件。') },
  { url: 'https://www.chomay.example/don-hang/', official: 'chomay.example', real: true, why: T('www là nhánh quen thuộc của chính chomay.example.', 'www is the usual branch of chomay.example itself.', 'www 是 chomay.example 自己的常用子域。') },
];

/* ─────────────── Bài 2 ─────────────── */

export type Channel = 'sms' | 'email' | 'chat' | 'call';
export const MESSAGES: { id: string; channel: Channel; from: Tri; body: Tri; scam: boolean; clue: Tri }[] = [
  { id: 'lock', channel: 'sms', from: T('Cá Chép Bank', 'Carp Bank', '鲤鱼银行'), scam: true, body: T('Tài khoản của quý khách sẽ bị khóa sau 30 phút. Xác thực ngay tại cachepbank.example.xac-minh.test', 'Your account will be locked in 30 minutes. Verify now at cachepbank.example.xac-minh.test', '您的账户将在 30 分钟后锁定。请立即在 cachepbank.example.xac-minh.test 验证'), clue: T('Ép thời gian và link lạ. Tên người gửi SMS có thể bị giả, kể cả khi tin nằm chung luồng với tin thật.', 'Time pressure and a strange link. An SMS sender name can be faked, even when it lands in the same thread as real messages.', '制造时间压力并附陌生链接。短信发件人名称可以伪造，即使它与真实短信出现在同一会话中。') },
  { id: 'otp', channel: 'sms', from: T('Cá Chép Bank', 'Carp Bank', '鲤鱼银行'), scam: false, body: T('Mã OTP của quý khách là 000000, dùng để chuyển 500.000đ. Không cung cấp mã cho bất kỳ ai, kể cả nhân viên ngân hàng.', 'Your OTP is 000000, for a transfer of 500,000 VND. Never share it with anyone, bank staff included.', '您的验证码为 000000，用于转账 500,000 越南盾。请勿告诉任何人，包括银行员工。'), clue: T('Không có link, không xin gì, ghi rõ mục đích. Tin chỉ đáng lo nếu bạn không hề chuyển tiền: khi đó hãy gọi ngân hàng.', 'No link, no request, and the purpose is stated. It is only worrying if you made no transfer: then call the bank.', '没有链接，不索取任何东西，并写明用途。只有当你没有转账时才值得担心：那就致电银行。') },
  { id: 'ship', channel: 'call', from: T('Số lạ, tự xưng shipper', 'Unknown number, claims to be a courier', '陌生号码，自称快递员'), scam: true, body: T('Em để hàng ở cổng rồi, anh/chị chuyển 35.000đ. Ủa chuyển nhầm vào tài khoản hội viên rồi, bấm link này để hủy kẻo mỗi tháng trừ 3 triệu.', 'I left your parcel at the gate, please transfer 35,000 VND. Oh, that went to a membership account. Open this link to cancel or you will be charged 3 million a month.', '包裹放在门口了，请转 35,000 盾。哎呀，您转到会员账户了，点这个链接取消，否则每月扣 300 万。'), clue: T('Bắt đầu bằng số tiền nhỏ, sau đó dựng ra sự cố để dẫn bạn vào link. Chỉ trả khi cầm hàng hoặc trả trong ứng dụng.', 'It opens with a small sum, then invents a problem to push you to a link. Pay only with the parcel in hand or inside the app.', '先要一笔小钱，再编造事故引你点链接。只在拿到包裹时或在应用内付款。') },
  { id: 'job', channel: 'chat', from: T('Tuyển dụng Chợ Mây', 'Cloud Market Recruiting', '云市场招聘'), scam: true, body: T('Việc nhẹ tại nhà: thả tim sản phẩm, 800.000đ mỗi ngày. Nhiệm vụ đầu nhận 50.000đ ngay. Nhiệm vụ VIP cần ứng trước 2 triệu, hoàn 130%.', 'Easy work from home: like products for 800,000 VND a day. The first task pays 50,000 at once. VIP tasks need a 2 million advance, returned at 130%.', '在家轻松工作：给商品点赞，日薪 80 万盾。首个任务立得 5 万。VIP 任务需先垫付 200 万，返还 130%。'), clue: T('Đi làm mà phải ứng tiền là lừa. Khoản 50.000đ nhận được là mồi.', 'A job that asks you to pay first is a scam. The 50,000 you receive is bait.', '要先交钱的工作就是骗局。收到的 5 万只是诱饵。') },
  { id: 'invoice', channel: 'email', from: T('ketoan@ocsen.example', 'billing@ocsen.example', 'billing@ocsen.example'), scam: false, body: T('Hóa đơn tháng 12 của quý khách đã có. Vui lòng tự đăng nhập trang khách hàng để xem. Email này không có link thanh toán.', 'Your December invoice is ready. Please sign in to the customer portal yourself to view it. This email has no payment link.', '您的 12 月账单已出。请自行登录客户页面查看。本邮件不含付款链接。'), clue: T('Tên miền đúng, không hối thúc, để bạn tự vào trang. Đó là cách thông báo tử tế.', 'The domain is right, nothing is rushed and you go to the site yourself. That is how a decent notice works.', '域名正确，不催促，让你自行访问网站。这是规范的通知方式。') },
  { id: 'vneid', channel: 'call', from: T('Số lạ, tự xưng công an phường', 'Unknown number, claims to be local police', '陌生号码，自称派出所民警'), scam: true, body: T('Định danh của anh/chị bị lỗi. Kết bạn Zalo, tôi gửi ứng dụng để cập nhật tại nhà, khỏi lên phường.', 'Your digital ID has an error. Add me on Zalo and I will send an app so you can update it at home.', '您的电子身份有误。加我 Zalo，我发应用给您在家更新，不用跑派出所。'), clue: T('Cơ quan nhà nước không gửi tệp cài đặt qua tin nhắn. Tự đến công an phường hoặc gọi số trực công khai để hỏi.', 'Public bodies do not send installers by chat. Go to the local police office or call its published number to ask.', '政府机构不会通过聊天发送安装包。请亲自去派出所或拨打其公开电话询问。') },
  { id: 'school', channel: 'chat', from: T('Lớp trưởng (tài khoản quen)', 'Class president (known account)', '班长（熟悉的账号）'), scam: false, body: T('Mai lớp mình đổi phòng, học phòng B305 nha. Ai rảnh nhắn lại để mình chốt sĩ số.', 'Tomorrow we move to room B305. Reply when free so I can confirm the headcount.', '明天换教室，在 B305 上课。有空回复一下，我统计人数。'), clue: T('Không đòi tiền, mã hay link. Nghi ngờ mọi thứ cũng có giá: bạn sẽ bỏ lỡ tin thật.', 'No money, code or link involved. Doubting everything has a cost too: you miss real messages.', '不要钱、不要验证码、没有链接。凡事都怀疑也有代价：你会错过真实消息。') },
  { id: 'friend', channel: 'chat', from: T('Bạn thân (tài khoản quen)', 'Close friend (known account)', '好友（熟悉的账号）'), scam: true, body: T('Đang kẹt quá, chuyển giúp mình 5 triệu, chiều trả. Tài khoản: NGUYEN VAN X. Máy hư mic nên đừng gọi nha.', 'I am stuck, please send me 5 million, I will repay this afternoon. Account name: NGUYEN VAN X. My mic is broken so do not call.', '急用钱，帮我转 500 万，下午还你。户名：NGUYEN VAN X。麦克风坏了别打电话。'), clue: T('Tên tài khoản không phải bạn mình, và chặn trước cách kiểm tra duy nhất là gọi điện.', 'The account name is not your friend, and the message blocks the one check that works: calling.', '收款户名不是你的朋友，而且提前堵住了唯一有效的核实方式：打电话。') },
  { id: 'biometric', channel: 'email', from: T('thongbao@cachepbank.example', 'notice@cachepbank.example', 'notice@cachepbank.example'), scam: false, body: T('Giấy tờ tùy thân của quý khách sắp hết hạn. Vui lòng cập nhật trong ứng dụng hoặc tại quầy. Ngân hàng không gọi điện hướng dẫn việc này.', 'Your ID document will expire soon. Please update it in the app or at a branch. We never phone customers about this.', '您的身份证件即将到期。请在应用内或柜台更新。本行不会就此致电客户。'), clue: T('Tên miền đúng và đưa bạn về kênh chính thức. Vẫn nên tự mở ứng dụng, đừng bấm gì trong thư.', 'The domain is right and it points to official channels. Still, open the app yourself rather than tapping anything in the email.', '域名正确，并引导你到官方渠道。但仍应自己打开应用，而不要点邮件中的内容。') },
  { id: 'prize', channel: 'chat', from: T('Tri ân khách hàng', 'Customer Appreciation', '客户回馈'), scam: true, body: T('Chúc mừng! Bạn trúng xe máy. Đóng 1,2 triệu phí hồ sơ trước 17 giờ hôm nay để nhận.', 'Congratulations! You won a motorbike. Pay a 1.2 million filing fee before 5 pm today to claim it.', '恭喜！您中了一辆摩托车。请在今天 17 点前缴纳 120 万手续费领取。'), clue: T('Bạn không dự thưởng thì không thể trúng. Phải trả tiền để nhận tiền luôn là dấu hiệu lừa đảo.', 'You cannot win a draw you never entered. Paying to receive money is always a warning sign.', '没参加抽奖就不可能中奖。先付钱才能领奖永远是骗局信号。') },
  { id: 'parcel', channel: 'sms', from: T('Ốc Sên Express', 'Snail Express', '蜗牛快递'), scam: false, body: T('Đơn 8842 sẽ giao trong hôm nay, 14–18 giờ. Thu hộ: 0đ. Tra cứu trong ứng dụng Ốc Sên.', 'Parcel 8842 arrives today, 14:00–18:00. Cash on delivery: 0 VND. Track it in the Snail app.', '包裹 8842 今日 14–18 点送达。代收款：0 盾。请在蜗牛应用中查询。'), clue: T('Không đòi tiền, không có link. Vẫn nên đối chiếu mã đơn trong ứng dụng.', 'No payment and no link. It is still worth matching the number in the app.', '不要钱、没有链接。仍可在应用中核对单号。') },
  { id: 'tax', channel: 'email', from: T('hoan-thue@cong-thue-so.test', 'refund@cong-thue-so.test', 'refund@cong-thue-so.test'), scam: true, body: T('Bạn được hoàn thuế 3.450.000đ. Tải tệp HoanThue.apk và nhập thông tin thẻ để nhận trong 24 giờ.', 'You are due a tax refund of 3,450,000 VND. Download HoanThue.apk and enter your card details within 24 hours.', '您可退税 3,450,000 盾。请下载 HoanThue.apk 并在 24 小时内填写银行卡信息。'), clue: T('Tệp .apk, xin số thẻ, tên miền không phải của cơ quan nhà nước (thường kết thúc bằng gov.vn).', 'An .apk file, a request for card details and a domain that is not a government one (those usually end in gov.vn).', '含 .apk 文件、索要卡号，且域名不是政府域名（通常以 gov.vn 结尾）。') },
];

/* ─────────────── Bài 4 ─────────────── */

export type EvidenceKind = 'proof' | 'nothing' | 'alarm';
export const EVIDENCE: { text: Tri; kind: EvidenceKind; why: Tri }[] = [
  { text: T('Tôi đã rút được 1 triệu về ngân hàng', 'I managed to withdraw 1 million to my bank', '我成功提现了 100 万到银行'), kind: 'nothing', why: T('Sàn giả luôn trả khoản nhỏ để bạn nạp khoản lớn.', 'Fake platforms always pay small sums so that you deposit big ones.', '假平台总会兑付小额，好让你存入大额。') },
  { text: T('Tự tra trên website cơ quan quản lý và thấy đúng tên pháp nhân, đúng tên miền', 'I looked it up on the regulator’s own site and found the same legal entity and domain', '我在监管机构官网查到相同的法人与域名'), kind: 'proof', why: T('Bằng chứng mạnh nhất, vì nguồn độc lập với người chào mời. Phải tự gõ địa chỉ cơ quan quản lý.', 'The strongest evidence, because the source is independent of the seller. Type the regulator’s address yourself.', '最有力的证据，因为来源独立于推销者。请自己输入监管机构网址。') },
  { text: T('Ảnh giấy phép có dấu đỏ trên trang của sàn', 'A photo of a stamped licence on the platform’s site', '平台网站上带红章的牌照照片'), kind: 'nothing', why: T('Ảnh sửa được trong vài phút. Chỉ số giấy phép tra ở nguồn gốc mới có giá trị.', 'An image can be edited in minutes. Only a licence number checked at the source counts.', '图片几分钟就能改。只有在原始来源核对的牌照号才有价值。') },
  { text: T('Nạp tiền vào tài khoản mang tên một cá nhân, mỗi lần một tên khác', 'Deposits go to a personal account, with a different name each time', '充值到个人账户，且每次户名都不同'), kind: 'alarm', why: T('Dấu hiệu tài khoản thuê hoặc mua lại để chuyển tiền đi. Dừng ngay.', 'A sign of rented or bought accounts used to move money on. Stop at once.', '说明使用租借或买来的账户转移资金。立即停止。') },
  { text: T('Ứng dụng có trên kho ứng dụng, 4,8 sao', 'The app is in an app store with 4.8 stars', '应用在应用商店上架，评分 4.8'), kind: 'nothing', why: T('Đánh giá mua được, và ứng dụng giả từng lọt qua kiểm duyệt. Không thay được giấy phép.', 'Ratings can be bought and fake apps have slipped through review. It does not replace a licence.', '评分可以买，假应用也曾通过审核。不能代替牌照。') },
  { text: T('Cam kết lãi cố định 3% mỗi ngày, không rủi ro', 'A guaranteed fixed 3% a day with no risk', '承诺每天固定收益 3%，零风险'), kind: 'alarm', why: T('Không khoản đầu tư hợp pháp nào hứa được như vậy. 3% mỗi ngày gộp lại là hàng chục nghìn lần sau một năm.', 'No lawful investment can promise that. Compounded, 3% a day is tens of thousands of times your money in a year.', '没有合法投资能作此承诺。每天 3% 复利一年相当于本金的数万倍。') },
  { text: T('Nhóm chat 500 người khoe lãi mỗi ngày', 'A 500-person chat group posting profits daily', '500 人的群里每天晒收益'), kind: 'nothing', why: T('Phần lớn có thể là tài khoản của cùng một nhóm. Đám đông không phải bằng chứng.', 'Most may be accounts run by the same crew. A crowd is not evidence.', '其中大部分可能是同一团伙的账号。人多不是证据。') },
  { text: T('Phải nộp thêm "thuế" thì mới rút được tiền', 'You must pay a “tax” before withdrawing', '必须先缴“税”才能提现'), kind: 'alarm', why: T('Phí hay thuế hợp lệ được trừ vào số dư, không bao giờ đòi nộp thêm từ bên ngoài.', 'Genuine fees or taxes are deducted from the balance, never demanded as new money.', '正规费用或税款从余额中扣除，绝不会要求另外汇款。') },
];

/* ─────────────── Bài 5 ─────────────── */

export type Move = 'give' | 'stall' | 'exit';
export interface TalkTurn {
  says: Tri;
  tactic: Tri;
  explain: Tri;
  options: Record<Move, Tri>;
}
export interface TalkCase {
  id: string;
  title: Tri;
  caller: Tri;
  loss: number;
  turns: TalkTurn[];
  check: Tri;
}
const O = (give: Tri, stall: Tri, exit: Tri): Record<Move, Tri> => ({ give, stall, exit });

export const TALKS: TalkCase[] = [
  {
    id: 'police',
    title: T('“Công an” gọi điện', 'The “police” call', '“公安”来电'),
    caller: T('Số lạ, có tiếng bộ đàm phía sau', 'Unknown number, radio chatter in the background', '陌生号码，背景有对讲机声'),
    loss: 120e6,
    check: T('Cúp máy, tự tìm số trực ban công khai của công an phường rồi gọi. Cơ quan điều tra làm việc bằng giấy mời hoặc giấy triệu tập, tại trụ sở.', 'Hang up, find the published duty number of your local police yourself and call it. Investigators work through written summonses, at their office.', '挂断电话，自行查找派出所公开的值班号码并拨打。办案机关通过书面传唤，在办公场所进行。'),
    turns: [
      { says: T('Tôi là đại úy Hùng, phòng điều tra. Tài khoản tên chị liên quan đường dây rửa tiền 8 tỷ.', 'This is Captain Hung, investigations. An account in your name is tied to an 8-billion money-laundering ring.', '我是调查科的雄上尉。以您名义开的账户涉及一起 80 亿盾洗钱案。'), tactic: T('Uy quyền và sợ hãi', 'Authority and fear', '权威与恐惧'), explain: T('Chức danh và tội danh nặng khiến não chuyển sang chế độ đối phó, bớt kiểm tra sự thật.', 'A rank and a serious crime push the brain into coping mode, with less fact-checking.', '头衔与重罪让大脑进入应激状态，减少核实。'), options: O(T('Dạ, tôi phải làm gì để chứng minh mình vô tội?', 'What must I do to prove my innocence?', '我该怎么证明清白？'), T('Anh cho tôi số hiệu ngành để tôi ghi lại.', 'Give me your badge number so I can note it down.', '请告诉我您的警号，我记一下。'), T('Tôi sẽ đến trụ sở làm việc. Chào anh.', 'I will come to the station. Goodbye.', '我会去派出所处理。再见。')) },
      { says: T('Vụ án đang bảo mật. Chị không được nói với ai, kể cả chồng con, nếu không sẽ thành đồng phạm.', 'The case is classified. Tell no one, not even your family, or you become an accomplice.', '案件保密。不得告诉任何人，包括家人，否则就是同犯。'), tactic: T('Cô lập', 'Isolation', '隔离'), explain: T('Người thứ hai nghe chuyện thường nhận ra ngay. Vì vậy kẻ gian phải cắt người đó ra.', 'A second listener usually spots it at once, so the scammer has to cut them off.', '第二个人听到往往立刻识破，所以骗子必须把他们隔开。'), options: O(T('Tôi hiểu, tôi vào phòng riêng rồi.', 'I understand. I am alone in a room now.', '明白，我已经一个人在房间里了。'), T('Vì sao người nhà lại không được biết?', 'Why can my family not know?', '为什么不能让家人知道？'), T('Tôi cúp máy và kể cho người nhà.', 'I hang up and tell my family.', '我挂断电话并告诉家人。')) },
      { says: T('Lệnh bắt có hiệu lực lúc 16 giờ. Còn 40 phút. Mở Zalo xem lệnh có dấu đỏ.', 'The arrest warrant takes effect at 4 pm. You have 40 minutes. Open Zalo to see the stamped warrant.', '逮捕令 16 点生效，还剩 40 分钟。打开 Zalo 看盖章的逮捕令。'), tactic: T('Hối thúc', 'Urgency', '催促'), explain: T('Đồng hồ đếm ngược không cho bạn thời gian gọi kiểm tra. Lệnh thật không gửi qua ứng dụng nhắn tin.', 'The countdown leaves no time for a check. Real warrants are not sent by chat app.', '倒计时让你没有时间核实。真正的逮捕令不会通过聊天软件发送。'), options: O(T('Trời ơi, tôi hợp tác, đừng bắt tôi.', 'Please, I will cooperate, do not arrest me.', '天哪，我配合，别抓我。'), T('Tôi cần thêm thời gian để đọc.', 'I need more time to read it.', '我需要更多时间看。'), T('Tôi cúp máy và gọi công an phường.', 'I hang up and call the local police.', '我挂断电话并致电派出所。')) },
      { says: T('Để chứng minh tiền sạch, chị chuyển hết vào tài khoản tạm giữ của cơ quan. Xong kiểm tra sẽ hoàn lại.', 'To prove the money is clean, move it all to our holding account. It returns after the check.', '为证明资金清白，请全部转入我们的暂扣账户，核查后退还。'), tactic: T('Lối thoát giả', 'False way out', '虚假出路'), explain: T('Sau khi dọa, kẻ gian đưa ra một cách thoát duy nhất: chuyển tiền. Không cơ quan nào yêu cầu chuyển tiền để kiểm tra.', 'After the threat comes a single way out: a transfer. No agency asks for a transfer in order to check money.', '恐吓之后给出唯一出路：转账。没有任何机构会要求转账来核查资金。'), options: O(T('Tôi chuyển ngay đây.', 'I am transferring it now.', '我马上转。'), T('Tôi chỉ chuyển một phần trước được không?', 'Could I send only part of it first?', '我先转一部分行吗？'), T('Không. Tôi cúp máy và chặn số.', 'No. I hang up and block the number.', '不。我挂断并拉黑。')) },
    ],
  },
  {
    id: 'deepfake',
    title: T('Cuộc gọi video của “con trai”', 'A video call from “your son”', '“儿子”的视频通话'),
    caller: T('Tài khoản quen, hình mờ, tiếng giống', 'Known account, blurry picture, familiar voice', '熟悉的账号，画面模糊，声音很像'),
    loss: 60e6,
    check: T('Tắt máy, gọi lại số điện thoại bạn đã lưu. Hỏi mật khẩu gia đình hoặc một chuyện chỉ hai người biết.', 'End the call and ring the number you saved. Ask for the family password or something only the two of you know.', '挂断，拨打你保存的号码。询问家庭暗号或只有你们两人知道的事。'),
    turns: [
      { says: T('Mẹ ơi con bị tai nạn, mạng yếu lắm, con nói nhanh nha.', 'Mum, I had an accident. The connection is bad so I will be quick.', '妈，我出车祸了，信号很差，我说快点。'), tactic: T('Khuôn mặt quen', 'A familiar face', '熟悉的面孔'), explain: T('Hình và giọng nay có thể tạo bằng AI. Mạng yếu là cái cớ che chỗ giả.', 'AI can now produce both face and voice. The bad connection excuses the flaws.', 'AI 现在能生成面孔和声音，信号差是掩盖破绽的借口。'), options: O(T('Con có sao không? Cần gì mẹ lo!', 'Are you hurt? Whatever you need!', '你没事吧？需要什么妈来办！'), T('Con đang ở bệnh viện nào?', 'Which hospital are you in?', '你在哪家医院？'), T('Mẹ tắt máy, gọi lại số của con ngay.', 'I will hang up and call your number right now.', '妈先挂了，马上打你的号码。')) },
      { says: T('Con hư điện thoại, đây là máy của bạn. Đừng gọi số cũ, không ai nghe đâu.', 'My phone broke, this is a friend’s. Do not call my number, nobody will answer.', '我手机坏了，这是朋友的。别打旧号码，没人接。'), tactic: T('Chặn đường kiểm tra', 'Blocking the check', '堵住核实渠道'), explain: T('Kẻ gian biết một cuộc gọi lại là lộ, nên nói trước để bạn khỏi thử.', 'The scammer knows one call back exposes it, so they talk you out of trying.', '骗子知道回拨就会露馅，所以提前劝你别试。'), options: O(T('Ừ, vậy con nói đi.', 'All right, go on.', '好，那你说。'), T('Cho mẹ nói chuyện với bạn con.', 'Let me talk to your friend.', '让妈跟你朋友说话。'), T('Mẹ vẫn gọi số cũ cho chắc.', 'I will call the old number anyway.', '妈还是打旧号码确认一下。')) },
      { says: T('Bác sĩ nói phải đóng 60 triệu mới mổ. Mẹ thương con thì giúp con, con sợ lắm.', 'The doctor says surgery needs 60 million first. If you love me, help me, I am scared.', '医生说要先交 6000 万才能手术。妈如果疼我就帮帮我，我好怕。'), tactic: T('Đánh vào tình thương', 'Pulling at love', '利用亲情'), explain: T('Cảm xúc mạnh thu hẹp chú ý. Bệnh viện vẫn cấp cứu trước, viện phí tính sau.', 'Strong emotion narrows attention. Hospitals treat emergencies first and settle bills later.', '强烈情绪会收窄注意力。医院会先抢救，费用之后再算。'), options: O(T('Gửi số tài khoản cho mẹ!', 'Send me the account number!', '把账号发给妈！'), T('Để mẹ hỏi ba đã.', 'Let me ask your father first.', '我先问问你爸。'), T('Mật khẩu nhà mình là gì con?', 'What is our family password?', '我们家的暗号是什么？')) },
      { says: T('Chuyển vào tài khoản TRAN THI Y, kế toán bệnh viện. Mẹ nhanh lên!', 'Send it to TRAN THI Y, the hospital accountant. Hurry!', '转给 TRAN THI Y，医院会计。妈快点！'), tactic: T('Tên người nhận không khớp', 'Mismatched payee', '收款人不符'), explain: T('Bệnh viện thu tiền qua tài khoản của bệnh viện hoặc tại quầy, không qua tên cá nhân.', 'Hospitals collect through their own account or at the counter, not a personal name.', '医院通过自己的账户或窗口收费，不会用个人名义。'), options: O(T('Mẹ chuyển rồi, con yên tâm.', 'Done, do not worry.', '妈转了，放心。'), T('Mẹ chuyển trước 5 triệu nha.', 'I will send 5 million first.', '妈先转 500 万。'), T('Mẹ gọi thẳng bệnh viện để đóng.', 'I will pay the hospital directly.', '妈直接打给医院缴费。')) },
    ],
  },
  {
    id: 'romance',
    title: T('Người yêu qua mạng rủ đầu tư', 'An online sweetheart with a tip', '网恋对象带你投资'),
    caller: T('Quen ba tháng qua mạng, chưa gặp ngoài đời', 'Three months online, never met in person', '网上认识三个月，从未见面'),
    loss: 250e6,
    check: T('Tìm ngược ảnh đại diện, đề nghị gặp trực tiếp, kể cho một người thân. Người yêu thương bạn không cần bạn nạp tiền vào đâu cả.', 'Reverse-search the profile photo, ask to meet, and tell someone close. A person who loves you does not need you to deposit money anywhere.', '反向搜索头像，要求见面，并告诉亲近的人。真正爱你的人不需要你往任何地方充钱。'),
    turns: [
      { says: T('Sáng nào em cũng là người đầu tiên anh nghĩ tới. Anh chưa từng kể chuyện này với ai.', 'You are the first person I think of every morning. I have never told anyone this.', '每天早上第一个想到的都是你。这件事我从没跟别人说过。'), tactic: T('Vun lòng tin', 'Building trust', '培养信任'), explain: T('Giai đoạn này có thể kéo dài nhiều tháng và không đòi gì, nên rất khó nghi ngờ.', 'This stage may last months and asks for nothing, so it is hard to suspect.', '这一阶段可能持续数月，什么也不要，因此很难起疑。'), options: O(T('Em cũng vậy. Em tin anh hoàn toàn.', 'Me too. I trust you completely.', '我也是，我完全相信你。'), T('Mình gọi video được không anh?', 'Can we video call?', '我们能视频吗？'), T('Cuối tuần gặp ở quán cà phê rồi mình nói tiếp nha.', 'Let us meet at a coffee shop this weekend before going further.', '周末在咖啡馆见面后再说吧。')) },
      { says: T('Chú anh làm phân tích ở Rồng Giấy Capital. Tuần rồi anh lời 18%. Anh chỉ khoe em thôi.', 'My uncle is an analyst at Paper Dragon Capital. I made 18% last week. I am only telling you.', '我叔叔在纸龙资本做分析。上周我赚了 18%，只告诉你一个人。'), tactic: T('Bí mật đặc quyền', 'A privileged secret', '专属内幕'), explain: T('Được chia sẻ bí mật khiến ta thấy mang ơn và ngại hỏi vặn.', 'Being let in on a secret makes us feel grateful and reluctant to question it.', '被告知秘密会让人心存感激，不好意思追问。'), options: O(T('Chỉ em với, em có ít tiền để dành.', 'Show me, I have some savings.', '教教我，我有点积蓄。'), T('Nghe hay đó, mà em không rành.', 'Sounds nice, but I know nothing about it.', '听起来不错，但我不懂。'), T('Em không đầu tư theo người quen trên mạng.', 'I do not invest on tips from people I met online.', '我不跟网友的建议投资。')) },
      { says: T('Em thử 5 triệu thôi. Đó, lời 1,2 triệu rồi, rút về được luôn nè.', 'Just try 5 million. See, 1.2 million profit already, and you can withdraw it.', '先试 500 万就好。看，已经赚了 120 万，还能提现。'), tactic: T('Nhượng bộ nhỏ', 'A small first step', '先迈一小步'), explain: T('Đã đồng ý việc nhỏ thì khó từ chối việc lớn cùng kiểu. Khoản lãi rút được là chi phí của kẻ gian.', 'Having agreed to something small, we find it hard to refuse something bigger. The withdrawn profit is the scammer’s cost.', '答应小事后就难以拒绝同类大事。能提现的利润是骗子的成本。'), options: O(T('Thật nè! Vậy em nạp thêm.', 'It is real! I will add more.', '是真的！那我再充。'), T('Để em rút hết về đã.', 'Let me withdraw it all first.', '我先全部提出来。'), T('Em dừng ở đây và tra giấy phép sàn này.', 'I stop here and look up this platform’s licence.', '我到此为止，去查这个平台的牌照。')) },
      { says: T('Mai có kèo lớn, gom 250 triệu là mình đủ cưới. Em không tin anh sao?', 'Tomorrow is the big one. 250 million and we can afford the wedding. Do you not trust me?', '明天有大行情，凑够 2.5 亿我们就能结婚。你不相信我吗？'), tactic: T('Lấy tình cảm làm điều kiện', 'Love as a condition', '以感情为条件'), explain: T('Từ chối tiền bị biến thành từ chối tình cảm. Hai chuyện đó không liên quan.', 'Refusing money is turned into refusing love. The two are unrelated.', '拒绝出钱被说成拒绝感情，两者毫无关系。'), options: O(T('Em cầm sổ tiết kiệm đi rút đây.', 'I am going to cash in my savings.', '我这就去取定期存款。'), T('Em góp 50 triệu thôi được không?', 'Can I put in just 50 million?', '我只出 5000 万行吗？'), T('Không. Em chặn liên lạc và báo công an.', 'No. I block you and report it.', '不。我拉黑并报警。')) },
    ],
  },
];

/* ─────────────── Bài 6 ─────────────── */

export const ATTACK_TYPES: { id: string; name: Tri }[] = [
  { id: 'reuse', name: T('Thử mật khẩu bị lộ', 'Leaked password tried elsewhere', '用泄露的密码撞库') },
  { id: 'phish', name: T('Trang đăng nhập giả', 'Fake login page', '假登录页') },
  { id: 'sim', name: T('Chiếm SIM', 'SIM takeover', 'SIM 卡劫持') },
  { id: 'malware', name: T('Ứng dụng độc trên máy', 'Malicious app on the phone', '手机恶意应用') },
];
export type Cover = 'stop' | 'part' | 'fail';
/** Mức chặn theo cơ chế của từng cách xác thực. */
export const METHODS: { id: string; name: Tri; cover: Cover[]; note: Tri }[] = [
  { id: 'pw', name: T('Chỉ mật khẩu', 'Password only', '仅密码'), cover: ['fail', 'fail', 'stop', 'fail'], note: T('Không phụ thuộc SIM, nhưng lộ là mất.', 'Does not depend on the SIM, but once leaked it is gone.', '不依赖 SIM 卡，但一旦泄露就失守。') },
  { id: 'sms', name: T('Mật khẩu + OTP qua SMS', 'Password + SMS code', '密码 + 短信验证码'), cover: ['stop', 'fail', 'fail', 'fail'], note: T('Trang giả xin luôn mã OTP rồi dùng ngay.', 'A fake page asks for the code too and uses it at once.', '假页面会同时索取验证码并立即使用。') },
  { id: 'totp', name: T('Mật khẩu + ứng dụng tạo mã', 'Password + authenticator app', '密码 + 验证器应用'), cover: ['stop', 'fail', 'stop', 'part'], note: T('Mã không đi qua mạng di động, nhưng vẫn có thể bị lừa đọc.', 'The code never crosses the phone network, but you can still be tricked into reading it out.', '验证码不经过移动网络，但仍可能被骗说出。') },
  { id: 'passkey', name: T('Khóa truy cập (passkey)', 'Passkey', '通行密钥'), cover: ['stop', 'stop', 'stop', 'part'], note: T('Khóa gắn với đúng tên miền, nên trang giả không nhận được gì.', 'The key is tied to the exact domain, so a fake page gets nothing.', '密钥绑定真实域名，假页面什么也拿不到。') },
];
/** Tốc độ dò giả định, lần thử mỗi giây. */
export const CRACK_RATES: { id: string; rate: number; name: Tri }[] = [
  { id: 'online', rate: 10, name: T('Thử trên trang web', 'Guessing on the site', '在网站上试') },
  { id: 'slow', rate: 1e5, name: T('Lộ kho, băm chậm', 'Leaked, slow hash', '泄露，慢哈希') },
  { id: 'fast', rate: 1e11, name: T('Lộ kho, băm nhanh', 'Leaked, fast hash', '泄露，快哈希') },
];
export const ACCOUNT_NAMES: Record<string, Tri> = {
  email: T('Email chính', 'Main email', '主邮箱'),
  bank: T('Ngân hàng', 'Bank', '银行'),
  social: T('Mạng xã hội', 'Social network', '社交网络'),
  shop: T('Sàn mua sắm', 'Shopping site', '购物网站'),
  school: T('Tài khoản trường', 'University account', '学校账号'),
  forum: T('Diễn đàn cũ', 'Old forum', '旧论坛'),
  game: T('Trò chơi', 'Game', '游戏'),
};

/* ─────────────── Bài 8 ─────────────── */

export const MEASURE_TEXT: Record<MeasureId, { name: Tri; how: Tri }> = {
  callback: { name: T('Tập cúp máy rồi gọi lại', 'Practise hanging up and calling back', '练习挂断后回拨'), how: T('Dán số ngân hàng, công an phường cạnh điện thoại', 'Keep the bank and police numbers by the phone', '把银行和派出所号码贴在电话旁') },
  word: { name: T('Mật khẩu gia đình', 'Family password', '家庭暗号'), how: T('Một câu hỏi chỉ người nhà biết', 'A question only the family can answer', '只有家人知道答案的问题') },
  mfa: { name: T('Khóa hai lớp', 'Two-step login', '两步验证'), how: T('Bật cho email và mạng xã hội của cả nhà', 'Turn it on for everyone’s email and social accounts', '为全家的邮箱和社交账号开启') },
  limit: { name: T('Hạ hạn mức chuyển tiền', 'Lower transfer limits', '降低转账限额'), how: T('Khoản lớn phải ra quầy hoặc chờ một ngày', 'Large sums need a branch visit or a day’s wait', '大额需到柜台或等待一天') },
  phone: { name: T('Dọn điện thoại', 'Clean up the phones', '清理手机'), how: T('Gỡ ứng dụng lạ, cập nhật, chặn cài ngoài kho', 'Remove odd apps, update, block outside installs', '删除陌生应用、更新系统、禁止外部安装') },
  receipt: { name: T('Chỉ tin tiền đã vào tài khoản', 'Trust only money that has arrived', '只认到账的钱'), how: T('Không giao hàng theo ảnh chụp chuyển khoản', 'Never ship on a transfer screenshot', '不凭转账截图发货') },
  invest: { name: T('Quy tắc đầu tư của nhà', 'The family investment rule', '家庭投资规则'), how: T('Tra giấy phép, chờ 48 giờ, hỏi một người khác', 'Check the licence, wait 48 hours, ask someone else', '查牌照、等 48 小时、问另一个人') },
};
export const MEMBER_NAMES = {
  you: T('Bạn', 'You', '你'),
  mum: T('Mẹ, bán hàng online', 'Mum, sells online', '妈妈，网店卖家'),
  grandpa: T('Ông ngoại, 72 tuổi', 'Grandpa, 72', '外公，72 岁'),
};
export const ATTACK_TEXT: Record<string, Tri> = {
  fakeReceipt: T('Khách gửi ảnh chuyển khoản giả', 'A buyer sends a fake transfer screenshot', '买家发来假转账截图'),
  police: T('Cuộc gọi giả công an', 'A fake police call', '冒充公安来电'),
  jobTask: T('Việc nhẹ lương cao, ứng tiền trước', 'Easy job that needs money up front', '先垫钱的“轻松高薪”工作'),
  apk: T('Ứng dụng giả dịch vụ công', 'A fake public-service app', '假冒政务应用'),
  deepfake: T('Cuộc gọi video ghép mặt người thân', 'A deepfake video call from a relative', '换脸冒充亲人的视频通话'),
  takeover: T('Chiếm tài khoản để vay tiền bạn bè', 'Account takeover to borrow from friends', '盗号向好友借钱'),
  exchange: T('Sàn đầu tư giả', 'A fake investment platform', '假投资平台'),
  gift: T('Quà Tết tri ân, đóng phí để nhận', 'A Tet gift with a fee to claim it', '春节礼品，先交手续费'),
  shipper: T('Shipper giả đòi chuyển khoản', 'A fake courier asking for a transfer', '假快递员要求转账'),
};
export const SCENARIO_TEXT: Record<ScenarioId, Tri> = {
  autumn: T('Bốn tuần bình thường', 'Four ordinary weeks', '普通的四周'),
  tet: T('Bốn tuần trước Tết', 'Four weeks before Tet', '春节前四周'),
};
export const CALL_TEXT: Record<string, { ask: Tri; truth: Tri }> = {
  hospital: { ask: T('Người lạ gọi: ông đang cấp cứu, cần 30 triệu ngay.', 'A stranger calls: Grandpa is in the emergency room and needs 30 million now.', '陌生人来电：外公在急救，马上要 3000 万。'), truth: T('Giả. Ông đang ngủ trưa ở nhà.', 'Fake. Grandpa was napping at home.', '假的。外公正在家午睡。') },
  supplier: { ask: T('Xưởng may của mẹ nhắn đổi số tài khoản, cần đặt cọc 8 triệu trong hôm nay.', 'Mum’s garment supplier messages a new account number and needs an 8 million deposit today.', '妈妈的服装供应商发来新账号，今天要付 800 万定金。'), truth: T('Thật. Xưởng vừa đổi ngân hàng. Không cọc thì mất đơn hàng.', 'Real. The workshop had changed banks. Without the deposit the order is lost.', '真的。工厂刚换了银行，不付定金订单就没了。') },
  refund: { ask: T('“Sàn thương mại” gọi hoàn tiền, cần bạn chuyển 20 triệu để xác thực.', 'The “marketplace” calls about a refund and needs a 20 million transfer to verify you.', '“电商平台”来电退款，要你转 2000 万验证。'), truth: T('Giả. Hoàn tiền không bao giờ cần chuyển đi trước.', 'Fake. A refund never needs you to send money first.', '假的。退款绝不需要先转钱。') },
  friend: { ask: T('Bạn cùng phòng nhắn vay 5 triệu đóng viện phí cho mẹ.', 'Your roommate messages to borrow 5 million for a parent’s hospital bill.', '室友发消息借 500 万给家长交住院费。'), truth: T('Thật. Từ chối làm lỡ việc của bạn mình và bạn phải lo khoản đó theo cách tốn kém hơn.', 'Real. Refusing left your friend stuck, and helping later cost you more.', '真的。拒绝让朋友陷入困境，事后帮忙的代价更大。') },
};
