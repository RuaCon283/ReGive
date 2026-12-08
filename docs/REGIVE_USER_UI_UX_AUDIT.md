# ReGive User — Đánh giá UI/UX và kế hoạch cải thiện

Ngày đánh giá: **07/11/2026**. Source tham chiếu: commit `35a8324`.

Phạm vi: website `regive-user`, đối chiếu nghiệp vụ trong `docs/`. Đây là báo cáo đánh giá và kế hoạch, **chưa triển khai thay đổi giao diện**.

## 1. Kết luận và hướng nên chọn

**Giao diện hiện tại có nhiều dấu hiệu của một landing page theo mẫu AI/SaaS: nền gradient lặp lại, khối bo tròn lớn, bóng nổi, badge trang trí, icon trong ô màu và nội dung khẩu hiệu.** Đây là nhận xét về thiết kế, không phải kết luận ai đã viết code.

ReGive cần thể hiện một dịch vụ cộng đồng **dễ hiểu, đáng tin và dễ hoàn thành tác vụ**. Hiện giao diện đồng bộ về phong cách nhưng dành nhiều diện tích cho việc giới thiệu nền tảng hơn cho việc tìm chiến dịch, hiểu người nhận và thực hiện đóng góp.

Không cần thay toàn bộ màu xanh bằng xanh lá. Navy `#024870` đang đọc tốt và có thể tiếp tục làm màu nhận diện. Vấn đề lớn hơn là dùng cyan/xám quá nhạt cho chữ, hiệu ứng quá nhiều và thông tin quan trọng chưa được ưu tiên đúng.

**Hướng đề xuất:** một website từ thiện giản dị, có hình ảnh và bằng chứng hoạt động thật; nền sáng trung tính hơi ấm; navy cho hành động chính; chữ đủ lớn và đậm; dữ liệu, trạng thái và người phụ trách rõ ràng. AI xuất hiện như trợ lý tùy chọn tại đúng bước cần thiết.

## 2. Căn cứ tài liệu dự án

| Tài liệu đã đối chiếu | Điều chi phối thiết kế |
| --- | --- |
| [Proposal](ReGive_Proposal_AI_Implementation%20%281%29.md), mục 1, 4, 9 và 13 | Từ thiện + tái sử dụng sản phẩm; User gồm Donor/Volunteer/Buyer; Beneficiary có hành trình riêng; phù hợp Việt Nam; bảo vệ thông tin và duy trì human review. Các chính sách giao hàng/hoàn tiền, rubric chất lượng chưa được proposal chốt. |
| [Kế hoạch website](USER_WEBSITE_PLAN.md) | Ưu tiên tìm chiến dịch → quyên góp → tình nguyện → marketplace → thanh toán → yêu cầu hỗ trợ. Giữ Ant Design làm nền tảng component, Tailwind chỉnh layout; không dựng quá nhiều style riêng. |
| [Kế hoạch theo phase](ReGive_KeHoach_XayDung_Theo_Phase.md), mục 5–7, 9, 13 | Hoàn thiện các luồng cốt lõi; AI hỗ trợ nhân sự; ưu tiên hardening, tiếng Việt/VND, loading/error/validation. |
| [Chức năng AI](ReGive_AI_Functions.md), mục 1, 6, 7 | AI không thay quyết định con người, không tự duyệt giá hay sản phẩm. Chatbot, matching và AI duyệt beneficiary không thuộc phạm vi Version 1. |
| [AI workflow audit](AI_WORKFLOW_AUDIT.md) | Preview trong form quyên góp khác với thẩm định chính thức của nhân sự; provider/fallback không nên trở thành thông tin chính bắt người dùng đọc. |
| [AI training recommendations](AI_TRAINING_RECOMMENDATIONS.md) | Chưa cần mở rộng AI hay train model để làm đẹp demo. Cần phân biệt gợi ý, ước tính và kết quả đã được xác nhận. |
| [Workflow audit 26/10](WORKFLOW_AUDIT_NOTES.md) | Các luồng chính đã được ghi nhận triển khai; giỏ hàng nhiều sản phẩm, refund flow và một số chức năng mở rộng chưa hoàn chỉnh/ngoài scope. Không dùng nội dung giao diện để ngầm hứa những chức năng đó đã vận hành. |

Một số checklist trong tài liệu tháng 9 và kế hoạch phase đã cũ hơn audit tháng 10. Báo cáo này dùng proposal để xác định mục tiêu, source hiện tại để xác định hành vi; không lấy checklist cũ làm bằng chứng rằng frontend hoặc Gemini chưa được làm.

### Người dùng cần phục vụ

| Nhóm | Câu hỏi họ cần được giải đáp trước | Việc chính |
| --- | --- | --- |
| Người quyên góp tiền | Chiến dịch giúp ai? Ai tổ chức? Tiền được ghi nhận thế nào? | Chọn chiến dịch, nhập tiền, thanh toán và xem trạng thái |
| Người tặng hiện vật | Có nhận món đồ này không? Cần ảnh gì? Giao nhận thế nào? | Điền thông tin cần thiết, gửi đăng ký, chờ tiếp nhận |
| Tình nguyện viên | Làm việc gì, ở đâu, khi nào, có phù hợp lịch của tôi không? | Đăng ký và nhận lịch phân công |
| Người mua hàng | Đồ thật ở tình trạng nào? Giá, tồn kho và điều kiện giao nhận ra sao? | Đặt một sản phẩm, thanh toán, theo dõi đơn |
| Người cần hỗ trợ | Tôi bắt đầu ở đâu? Ai thấy thông tin của tôi? Hồ sơ đang ở bước nào? | Tạo tài khoản đúng mục đích, gửi hồ sơ, theo dõi và xác nhận nhận hỗ trợ |

Khả năng phục vụ người ít quen công nghệ, điện thoại cấu hình thấp và người đọc chữ nhỏ khó khăn là **giả định thiết kế nên kiểm chứng với người dùng**, không phải kết quả phỏng vấn đã có.

## 3. Cách kiểm tra và giới hạn

- Đọc cả 7 tài liệu Markdown trong `docs` và rà source của theme, layout, component dùng chung, các màn hình khám phá/quyên góp/mua hàng/thanh toán/đăng ký/hỗ trợ/dashboard.
- Quan sát Chrome headless với profile tách biệt trên ứng dụng đang chạy tại `http://127.0.0.1:3000`. Không đăng nhập tài khoản thật, không tạo donation/order/payment hay hồ sơ hỗ trợ.
- Chụp trang chủ desktop/mobile, danh sách chiến dịch mobile và đăng ký mobile. Đo DOM trang chủ ở `1440×900` và `390×844` bằng script của Taste Skill.
- Endpoint backend mặc định `127.0.0.1:5000` không kết nối được trong lần kiểm tra. Giao diện thực tế hiển thị `Network Error`. Vì vậy ảnh danh sách là **trạng thái lỗi/không có dữ liệu**, không phải bằng chứng rằng hệ thống thật không có chiến dịch.
- Trang chi tiết và các màn hình yêu cầu đăng nhập được đánh giá từ source; chưa xác nhận trực tiếp luồng giao dịch, bàn phím trên menu tài khoản đăng nhập, hoặc tác vụ end-to-end với backend.
- Không đo Core Web Vitals production, không chạy thử người dùng và không tuyên bố website đạt/không đạt toàn bộ WCAG chỉ từ đợt này.

### Bằng chứng lưu kèm

- [Trang chủ desktop](ui-ux-audit/home-desktop.png)
- [Trang chủ mobile](ui-ux-audit/home-mobile.png)
- [Danh sách chiến dịch mobile](ui-ux-audit/campaigns-mobile.png)
- [Đăng ký mobile](ui-ux-audit/register-mobile.png)
- [Số đo và phạm vi](ui-ux-audit/measurements.json)
- [Kết quả Taste Skill gốc và ảnh khoanh vùng](ui-ux-audit/taste-home-raw.zip)

## 4. Những phần đang làm tốt

1. Màu navy và font Be Vietnam Pro phù hợp để giữ lại; không cần thay nhận diện hoặc thêm font trang trí.
2. Các nhóm chức năng chính đã hiện diện, có status, progress, lịch sử và giao diện Ant Design quen thuộc.
3. Đã có nền tảng Việt–Anh, định dạng tiền/ngày theo locale, bộ chọn ngôn ngữ ở header chung và dashboard.
4. CSS đã có `:focus-visible` và nhánh `prefers-reduced-motion`; không nên đánh đồng toàn bộ code với một template thiếu accessibility.
5. Trang chủ không có tràn ngang ở hai kích thước đã đo: `scrollWidth = 1440` và `390` tương ứng. Điều này chưa chứng minh mọi trang đều responsive tốt.
6. AI preview và quy trình nhân sự review đã được phân biệt trong tài liệu. Hướng đúng là thể hiện sự phân biệt này rõ hơn trên UI, không bỏ chức năng AI.

## 5. Phát hiện cần ưu tiên

Mức độ: **P0** là thông tin/niềm tin cần xử lý trước khi giới thiệu như dịch vụ thật; **P1** là rào cản đọc và hoàn thành tác vụ; **P2** là tinh chỉnh sau nền tảng. Nhãn “Source” nghĩa là xác nhận trong code, chưa tái hiện với dữ liệu nghiệp vụ thật.

### F01 — P0: Badge xác thực pháp lý không phụ thuộc trạng thái xác thực

**Source:** `regive-user/src/app/campaigns/[id]/page.tsx:603`.

Nhãn “Đã xác thực pháp lý” được render trong tab tổ chức mà không kiểm tra `campaign.verificationStatus.isVerified`. Việc có/không có `licenseNumber` chỉ điều khiển dòng số giấy phép phía dưới.

**Đề xuất:** chỉ hiển thị trạng thái đã xác minh khi dữ liệu đáp ứng điều kiện đã được team chốt. Các trường hợp khác cần nhãn trung thực như chưa có thông tin xác minh. Tách rõ xác minh tài khoản, xác minh tổ chức và xác minh chiến dịch; không coi chúng là một chứng nhận chung.

### F02 — P0: Một điểm kiểm định bất kỳ có thể thành “Đạt chuẩn A+”

**Source:** `regive-user/src/app/marketplace/[id]/page.tsx:325`.

Điều kiện hiện tại là `inspectionScore != null`; có điểm là hiện A+, không phải so sánh với rubric. Ví dụ theo điều kiện code, `3/10` vẫn có thể đi cùng A+.

**Đề xuất:** hiển thị điểm và tình trạng thực tế. Chỉ thêm hạng chất lượng khi có rubric được thống nhất. Thiếu điểm thì dùng trạng thái chưa có dữ liệu, không tự tạo chứng nhận.

### F03 — P0: Một số cam kết vận hành là giá trị mặc định của giao diện

**Source:** `regive-user/src/app/marketplace/[id]/page.tsx:586`, `:603`, `:609`, `:616`; `regive-user/src/components/layout/AppFooter.tsx:123`.

Ví dụ: giao hàng 2–3 ngày, đổi trả 30 ngày, hoàn tiền đầy đủ và hotline hỗ trợ có fallback trong frontend. `warrantyDays || 30` còn biến giá trị `0` thành `30`. Trong tài liệu, refund và điều kiện vận hành chưa được đặc tả/triển khai đầy đủ.

**Đề xuất:** đối chiếu từng cam kết với chính sách đã được xác nhận. Chỉ hiển thị SLA, hotline, điều kiện đổi trả thực sự áp dụng; thiếu thì nói chưa cung cấp hoặc dẫn đến chính sách liên quan. Không tự thay bằng một số hotline hay lời hứa khác.

Các câu “100% doanh thu”, “không trừ phí trung gian”, “xác thực thụ hưởng” cũng cần gắn với quy tắc và bằng chứng tương ứng. Báo cáo không kết luận tất cả các câu này sai, nhưng không nên dùng badge làm bằng chứng cho chính badge đó.

### F04 — P0/P1: Dashboard đang trình bày số ước tính như tác động đã xảy ra

**Source:** `regive-user/src/app/me/dashboard/page.tsx:96`, `:261`, `:273`, `:281`, `:289`; `regive-user/src/app/page.tsx:35`.

- `productDonations` bao gồm mọi donation loại product, không giới hạn hoàn tất/được phân phối, nhưng được hiển thị như đồ đã tuần hoàn.
- Đếm bản ghi donation khác với tổng số lượng hiện vật thực tế.
- Khối lượng và CO₂ được nhân bằng hệ số cố định; không thấy phương pháp được giải thích cạnh số liệu.
- `Math.max(1, Math.floor(totalDonatedMoney / 30000))` khiến tổng tiền bằng 0 vẫn có tối thiểu 1 bữa ăn ước tính.
- Impact calculator trang chủ là các mức tiền và câu chuyện cố định, không phải phân bổ thực tế của mọi chiến dịch.

**Đề xuất:** phân biệt “đã đăng ký”, “đã tiếp nhận”, “đã phân phối” và “ước tính minh họa”. Chỉ gọi là kết quả thực tế khi có dữ liệu đối soát; zero phải là zero. Nếu giữ calculator thì nêu rõ giả định/nguồn chi phí, không dùng thay cho mục tiêu cụ thể của chiến dịch.

### F05 — P1: Chữ xám và cyan quá nhạt; chỉ đổi nền chưa giải quyết được

**Runtime + token:** `regive-user/src/app/theme.css:159`, `:173`, `:174`; `regive-user/src/app/page.tsx:271`.

| Cặp màu tham chiếu | Tương phản | Nhận xét cho chữ thường |
| --- | ---: | --- |
| `#024870` / trắng | 9,71:1 | Tốt, nên giữ navy |
| `#64748B` / trắng | 4,76:1 | Đạt ngưỡng AA, nhưng không nên tiếp tục giảm opacity |
| `#94A3B8` / trắng | 2,56:1 | Không đạt ngưỡng chữ thường |
| `#0AA3D6` / trắng | 2,91:1 | Không phù hợp làm màu link/chữ nhỏ trên trắng |
| `#18C9FF` / trắng | 1,94:1 | Chỉ nên làm điểm nhấn trang trí trên nền này |
| `#0284C7` / `#F0F9FF` | 3,84:1 | Màu số tiền trong calculator chưa đủ cho chữ nhỏ |

Taste Skill và DOM xác nhận các dòng “Sao kê tự động”, “Kết nối thực địa”, link điều hướng/footer có vấn đề tương phản. Tên class không đảm bảo màu thực tế: phải kiểm tra computed style khi CSS của Ant Design và Tailwind cùng tham gia.

Ngưỡng tham chiếu là 4,5:1 cho chữ thường và 3:1 cho chữ lớn theo [WCAG 2.2 — Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Tỷ lệ với gradient/opacity phải đo trên nền thực tế, không chỉ lấy hai mã màu trong bảng.

### F06 — P1: Khối chiến dịch xuất hiện quá muộn trên trang chủ

**Runtime:** heading chiến dịch ở khoảng `y=1836px` trên `1440×900`, và `y=2259px` trên `390×844`.

Trước đó là hero, hàng badge, thống kê, báo lỗi và calculator. Trên mobile người dùng phải đi qua hơn hai chiều cao màn hình mới tới tiêu đề danh sách chiến dịch, dù tìm chiến dịch là ưu tiên đầu trong tài liệu.

**Source:** `regive-user/src/app/page.tsx:327`, `:418`.

**Đề xuất:** đưa khối chiến dịch ngay sau hero/bằng chứng ngắn. Calculator là nội dung phụ sau danh sách hoặc gắn với một chiến dịch có cơ sở chi phí. Không kéo hero đủ một màn hình chỉ để đạt checklist của một skill.

### F07 — P1: Trạng thái lỗi bị diễn giải thành “0” và “không có kết quả”

**Runtime + Source:** `regive-user/src/app/campaigns/page.tsx:245`, `:265`; `regive-user/src/app/page.tsx:296`; `regive-user/src/app/transparency/page.tsx:198`.

Ảnh mobile xác nhận trang chiến dịch đồng thời có “Lỗi tải dữ liệu / Network Error” và “Không tìm thấy chiến dịch phù hợp / Đặt lại bộ lọc”. Trang chủ hiển thị số 0 dù chưa tải được báo cáo.

**Đề xuất:** tách bốn trạng thái `loading`, `error`, `empty`, `success`. Lỗi mạng không đổ lỗi cho bộ lọc và không biến thành số liệu 0. Có hành động thử lại, giữ lựa chọn người dùng, dùng câu tiếng Việt có hướng xử lý thay cho lỗi kỹ thuật trần.

### F08 — P1: Người cần hỗ trợ chưa có lối vào đủ rõ từ lần truy cập đầu

**Source:** `regive-user/src/components/layout/AppHeader.tsx:106`, `:255`; `regive-user/src/app/register/page.tsx:17`, `:37`; `regive-user/src/app/support/new/page.tsx:54`.

Link hỗ trợ trong header phụ thuộc role Beneficiary; lựa chọn đăng ký dùng thuật ngữ “Thành viên / Người thụ hưởng”, mặc định User. Người mới cần hiểu cấu trúc role trước khi biết mình phải đi đâu. Sau đăng ký, app chuyển đến dashboard, không tiếp tục mục đích hỗ trợ ban đầu.

**Đề xuất:** có lối công khai “Tôi cần hỗ trợ”, dẫn vào hướng dẫn/đăng ký đúng role rồi tiếp tục `/support/new`; vẫn giữ RBAC. Label theo mục đích “Tôi muốn đóng góp / Tôi cần hỗ trợ”, kèm giải thích riêng tư ngắn. Đây là điều chỉnh điều hướng/onboarding, không thêm AI xét duyệt hay module nghiệp vụ mới.

### F09 — P1: Tương tác dùng hover và lồng control cần được sửa ở component chung

**Source:** `regive-user/src/components/layout/AppHeader.tsx:135`, `:149`; `regive-user/src/components/shared/CampaignCard.tsx:68`, `:163`.

- Menu tài khoản dựa vào `group-hover/user`, không có cơ chế mở/đóng bàn phím tương đương thể hiện trong code.
- Quick view nằm trong overlay chỉ hiện khi hover; cần đường vào rõ trên touch và focus.
- Một số CTA lồng `<button>` bên trong `<Link>`, tạo phần tử tương tác lồng nhau.

**Đề xuất:** dùng Dropdown/Menu được điều khiển bằng click và bàn phím, có trạng thái mở và Escape; link điều hướng là một link được style như nút, action là button. Quick view là action phụ, chi tiết chiến dịch vẫn truy cập được trực tiếp.

Đo trang chủ cho thấy selector ngôn ngữ cao 34px, nhiều chip mobile 36px. Đây là điểm nên tăng cho thao tác chạm, **không tự động là lỗi WCAG AA**: [Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) dùng mốc 24px và có ngoại lệ/khoảng cách. Mục tiêu nội bộ nên là 44–48px cho hành động chính.

### F10 — P1: AI preview chiếm vị trí trước những thông tin cần nhập để dùng nó

**Source:** `regive-user/src/app/campaigns/[id]/donate-product/page.tsx:257`, `:285`, `:297`, `:313`.

Banner AI đứng trước các trường chính; trong khi thao tác phân tích cần có tên vật phẩm trước. UI mở rộng lộ confidence, provider/model, fallback reason và enum kỹ thuật như condition/quality.

**Đề xuất:** người dùng nhập tên, ảnh, tình trạng trước; gợi ý AI là tùy chọn đặt gần các trường liên quan. Gọi là “Gợi ý điền thông tin”, phân biệt giá tham khảo với giá đã được nhân sự xác nhận; không dùng confidence như chứng nhận chất lượng. Không chặn gửi donation khi AI lỗi. Chi tiết kỹ thuật đưa vào khu vực mở rộng thích hợp, không bắt người tặng đồ phải hiểu Gemini/fallback.

### F11 — P1: Checkout cần trình bày theo đúng mục đích và môi trường thanh toán

**Source:** `regive-user/src/app/payments/[id]/checkout/page.tsx:131`, `:141`, `:186`; `regive-user/src/locales/vi/ui.json:1122`.

QR được tạo từ dữ liệu mẫu trong frontend; màn hình hiển thị thông điệp VietQR/MoMo/Sandbox trong khi có nhánh VNPay. Tiêu đề thành công dùng nội dung quyên góp ngay cả khi purpose là order, mặc dù nút đi tiếp đã phân nhánh.

**Đề xuất:** tóm tắt đúng “Ủng hộ chiến dịch” hoặc “Thanh toán đơn hàng”, số tiền, mã và provider thực tế. Sandbox cần được ghi rõ là thử nghiệm; không trình bày tài khoản/QR mẫu như nơi nhận tiền thật. Dữ liệu thanh toán phải đến từ payment record/contract đã xác thực. Xác nhận chuyển khoản của người dùng và xác nhận thanh toán của hệ thống là hai trạng thái khác nhau.

Đây là review giao diện/đọc source, không phải kiểm toán cổng thanh toán hay kết luận về tính hợp lệ của QR.

### F12 — P2: Hiệu ứng và phân cấp chữ đang cạnh tranh với nhau

**Source:** `regive-user/src/app/globals.css:33`, `:42`, `:197`; `regive-user/src/app/providers.tsx:26`.

Card chung bo 28px, hover vừa nâng vừa phóng; primary button có bóng hai lớp; CSS ép nút Ant Design thành pill bằng `!important` dù theme component đặt radius 10px. Điều này tăng cảm giác “đồ chơi/SaaS demo”, giảm khả năng nhận ra đâu là hành động quan trọng nhất.

Đếm tần suất class trong các file TSX, không phải số element runtime:

| Dấu hiệu | Số lần xuất hiện | Số file |
| --- | ---: | ---: |
| `bg-gradient-to-*` | 53 | 24 |
| `font-black` | 119 | 37 |
| `text-xs` hoặc `text-[10px]`, `text-[11px]` | 486 | 48 |
| `rounded-2xl`, `rounded-3xl` | 228 | 45 |
| `transition-all` | 21 | 12 |

Các con số chỉ cho thấy mức độ lặp của ngôn ngữ thiết kế. Không thể kết luận giao diện xấu chỉ từ số class; nhận xét được đối chiếu với ảnh và tác vụ thực tế.

**Đề xuất:** một kiểu card, một cặp primary/secondary button, bóng nhẹ; bỏ scale trên card thường, giữ feedback hover/focus ngắn. Badge dùng để biểu đạt trạng thái thay vì trang trí đầu mọi section. Giảm các khung lồng khung và gradient phủ toàn khối.

## 6. Định hướng visual cụ thể

### 6.1 Màu: giữ nhận diện, làm nền yên hơn

| Vai trò | Đề xuất | Cách dùng |
| --- | --- | --- |
| Primary action | `#024870` | CTA chính, link quan trọng, trạng thái đang chọn |
| Primary hover | `#013A5C` | Tương tác hover/focus có độ tương phản cao |
| Main text | `#1E293B` | Tiêu đề, nhãn trường, số tiền |
| Secondary text | `#475569` | Mô tả và metadata cần đọc; khoảng 7,20:1 trên nền `#FAF9F6` |
| Main surface | `#FFFFFF` | Form, nội dung và bảng |
| Page surface | `#FAF9F6` | Nền trung tính hơi ấm; thử trên prototype trước khi áp dụng toàn site |
| Border | `#D7DEE4` | Phân nhóm nhẹ, không thay cho nhãn/control boundary cần tương phản |
| Cyan hiện có | Giữ làm tint/chi tiết | Không dùng `#0AA3D6` hay `#18C9FF` làm chữ nhỏ trên trắng |
| Success/warning/error | Giữ màu ngữ nghĩa | Luôn có chữ/icon đi kèm, không chỉ dựa màu |

Chưa có nghiên cứu người dùng chứng minh một màu “từ thiện” cố định. Lựa chọn này là đề xuất để giảm nhiễu mà giữ nhận diện; cần kiểm tra cả Việt–Anh, ảnh thực tế và trạng thái tương tác.

### 6.2 Chữ, spacing và component

- Giữ Be Vietnam Pro; body/field quan trọng khoảng 16px, metadata thường 14px; 12px chỉ cho thông tin thật sự phụ, không phải số tiền/trạng thái/hướng dẫn.
- H1 desktop khoảng 40–48px; mobile 28–32px; H2 24–32px. Dùng 600/700 cho nhấn chính, không rải weight 900 lên mọi nhãn. Đây là scale thiết kế, không phải ngưỡng WCAG bắt buộc.
- Radius card 12–16px; field/button 8–12px; pill dành cho chip trạng thái. Shadow một lớp nhỏ cho card có nhu cầu phân tách; overlay được phép nổi hơn.
- Một nguồn token ngữ nghĩa, map sang Ant Design và Tailwind. Rà ưu tiên CSS và computed color; giảm override toàn cục `!important` có thể làm theme mất hiệu lực.
- CTA chính 44–48px, nhãn cụ thể; table tiền dùng số thẳng cột và `tabular-nums`; thông tin dài wrap hợp lý.
- Giữ focus-visible và reduced-motion đã có. Ticker, nếu giữ, cần cách pause/ẩn dùng được bằng bàn phím/touch, không chỉ hover.

### 6.3 Ảnh và nội dung: con người trước công nghệ

- Hero dùng một ảnh hoạt động/đồ dùng có nguồn và quyền sử dụng rõ; ảnh thật phù hợp bối cảnh hơn các vòng sáng và icon ghép.
- Ảnh beneficiary cần sự đồng ý và bảo vệ nhân phẩm/thông tin cá nhân; không dùng ảnh gây thương hại như cách mặc định để thúc đẩy đóng góp.
- Không dùng ảnh stock rồi ngụ ý đó là người nhận/nhân sự ReGive; không dựng testimonial, đối tác hay con số để lấp chỗ trống.
- Nếu ảnh hoạt động chưa sẵn sàng, giữ một bố cục chữ rõ ràng và chỗ ảnh trong prototype; không coi ảnh thay thế là bằng chứng hoạt động.
- Ví dụ copy hero để thử: **“Quyên góp tiền, đồ dùng và thời gian cho cộng đồng.”** Hai hành động: “Xem chiến dịch” và “Tặng đồ dùng”. Link “Tôi cần hỗ trợ” có vị trí riêng dễ thấy.
- Thay câu tuyệt đối chung chung bằng thông tin có thể kiểm tra: đơn vị tổ chức, trạng thái xác minh, cập nhật gần nhất, mục tiêu và cách ghi nhận tiền/đồ.

### 6.4 Bố cục trang chủ đề xuất

```text
Header: logo | Chiến dịch | Cửa hàng gây quỹ | Minh bạch | Tôi cần hỗ trợ | Tài khoản/ngôn ngữ

Hero ngắn: ReGive giúp việc gì + một ảnh phù hợp + CTA chính/phụ
Bằng chứng ngắn: dữ liệu tải thành công, có nguồn và thời điểm cập nhật
Chiến dịch đang cần hỗ trợ: 3–6 chiến dịch thật hoặc một trạng thái lỗi/empty rõ ràng
Ba cách đóng góp: tiền | đồ dùng | thời gian, cùng hướng vào workflow hiện có
Cách tiếp nhận và ghi nhận: ai kiểm tra, người dùng theo dõi ở đâu
Cửa hàng gây quỹ: sản phẩm thật + tình trạng + chiến dịch nhận doanh thu nếu có
Minh bạch/cập nhật: đường dẫn tới sổ ghi nhận, thông tin còn thiếu được nói rõ
Lời mời tình nguyện + footer gọn, liên hệ đã xác nhận
```

Không phải section nào cũng cần nền riêng, badge riêng và khung bo tròn riêng. Mục tiêu prototype: khối chiến dịch bắt đầu trong khoảng 1–1,5 chiều cao viewport trên desktop/mobile; kiểm tra với nội dung thật thay vì ép một con số CSS cho mọi máy.

## 7. Kế hoạch triển khai theo phụ thuộc

### Đợt 0 — Sửa thông tin và trạng thái trước khi restyle

**Phạm vi:** F01–F04, F07, F11.

- Chốt điều kiện hiển thị xác minh, chất lượng và chính sách với dữ liệu/API hiện có; thiếu thì hiển thị đúng là thiếu.
- Tách error/empty/success, không chuyển lỗi mạng thành thống kê 0.
- Bỏ phép tính tạo tác động tối thiểu khi chưa đóng góp; gắn nhãn ước tính và nguồn hệ số.
- Phân biệt checkout donation/order và Sandbox/VNPay; giữ quy trình xác nhận của backend.

**Hoàn tất khi:** campaign chưa verified không mang badge đã verified; score thấp không tự thành A+; API ngắt không hiện trạng thái tìm kiếm rỗng; không có đóng góp thì không tự sinh bữa ăn; thiếu chính sách không tự thành bảo hành 30 ngày.

### Đợt 1 — Foundation: token và component chung

**File chính:** `src/app/theme.css`, `src/app/globals.css`, `src/app/providers.tsx`, `src/components/shared/{StatusBadge,ProgressBar,MoneyInput,EmptyState,SearchInput}.tsx`.

- Chốt palette/typography/radius/spacing bằng prototype nhỏ.
- Map semantic token sang Ant Design, xử lý xung đột màu/link/radius trước khi sửa từng page.
- Tăng độ tương phản và kích thước thông tin quan trọng; thiết lập trạng thái focus/disabled/loading.
- Chuẩn hóa action, link, card và biểu diễn trạng thái. Không thay stack hoặc thêm một UI library khác.

**Hoàn tất khi:** CTA, field và trạng thái thống nhất; không có chữ quan trọng phụ thuộc vào cyan/xám nhạt dưới ngưỡng; kiểm tra cả computed style và screenshot.

### Đợt 2 — Header, trang chủ, tìm chiến dịch

**File chính:** `AppHeader.tsx`, `AppFooter.tsx`, `AppShell.tsx`, `src/app/page.tsx`, `src/app/campaigns/page.tsx`, `CampaignCard.tsx`.

- Header có lối vào hỗ trợ cho khách mới; menu tài khoản dùng được với click/Enter/Escape.
- Đưa chiến dịch lên trước calculator; giảm badge, glow và khẩu hiệu.
- Listing có header gọn, search rõ, filter mobile có nhãn và số filter đang chọn; lưu filter/tab trong URL nếu phù hợp state hiện có.
- Card ưu tiên ảnh, mục tiêu, địa phương, đơn vị tổ chức, tiền đã nhận/cần đạt và một hành động rõ. Không lồng button trong link.
- Footer giảm số khối/trang trí, xác nhận liên hệ; auth flow có thể dùng footer gọn hơn.

**Hoàn tất khi:** người mới nhận ra cách xem chiến dịch và cách xin hỗ trợ; back từ chi tiết không mất bối cảnh lọc; không cần hover mới thấy đường truy cập chính.

### Đợt 3 — Chi tiết chiến dịch và luồng đóng góp

**File chính:** `campaigns/[id]/page.tsx`, `donate-money/page.tsx`, `donate-product/page.tsx`, `volunteer/page.tsx`, các modal/drawer trong `src/components/campaigns`.

- Chi tiết trả lời giúp ai, ai tổ chức, cần gì, thời gian/địa điểm và cách theo dõi.
- Donation panel desktop có thể sticky; mobile có CTA dễ tìm nhưng không che form/validation/focus.
- “Ủng hộ tiền” thay thuật ngữ dễ hiểu nhầm “tiền mặt” khi thực tế là thanh toán online; hiển thị tổng tiền và phương thức trước submit.
- Form hiện vật có tên/ảnh/tình trạng trước; AI là gợi ý tùy chọn, không chiếm ưu tiên đầu form.
- Tình nguyện nói rõ việc cần làm và trạng thái chờ duyệt; lịch phân công là kết quả sau review, không phải lời hứa ngay khi submit.
- Form/page và quick modal dùng cùng validation, copy và cấu trúc kết quả để tránh hai trải nghiệm khác nhau cho cùng tác vụ.

**Hoàn tất khi:** không mất dữ liệu khi AI lỗi; người dùng biết hồ sơ đang chờ hay đã được nhận; login/đăng ký giữ đúng mục đích/campaign ban đầu.

### Đợt 4 — Marketplace và checkout

**File chính:** `marketplace/page.tsx`, `marketplace/[id]/page.tsx`, `ProductCard.tsx`, `payments/[id]/checkout/page.tsx`, `PaymentPanel.tsx`.

- Tình trạng, ảnh lỗi thật, giá, tồn kho và điều kiện giao nhận đứng trước các badge AI/ESG.
- Chỉ hiển thị claim kiểm định/cam kết có dữ liệu; nói rõ tình trạng còn thiếu.
- Đơn hàng một sản phẩm theo scope hiện tại; không tự thêm giỏ hàng hay refund module.
- Checkout phân nhóm tóm tắt → phương thức → xác nhận → kết quả. Trạng thái `pending/success/failed/cancelled` rõ và nhất quán với backend.

**Hoàn tất khi:** người mua phân biệt đồ đã kiểm tra với gợi ý AI, hiểu số tiền và đơn nhận tiền; nội dung success không nhầm với donation; retry không tạo giao dịch trùng do UI.

### Đợt 5 — Hỗ trợ, khu vực cá nhân và auth

**File chính:** `DashboardShell.tsx`, `DashboardLayout.tsx`, toàn bộ `src/app/me`, `profile`, `notifications`, `support/new`, các trang auth.

- Dashboard ưu tiên việc cần làm: thanh toán còn chờ, trạng thái tiếp nhận, lịch tình nguyện sắp tới và yêu cầu cần bổ sung.
- Rank/hộ chiếu/ESG là phụ; không biến số tiền thành thước đo mặc định của lòng tốt. Tôn trọng lựa chọn ẩn danh.
- Hỗ trợ có ngôn ngữ gần gũi, giải thích ai được thấy hồ sơ, bước xử lý và cách liên hệ. Không tự công khai hoàn cảnh hay thêm AI xét duyệt.
- Đăng ký hỏi thông tin tối thiểu theo contract hiện có; thông tin tùy chọn có thể bổ sung ở profile/lúc tác vụ cần. Vai trò chọn theo mục đích, có trạng thái chọn rõ.
- Đơn hàng/quyên góp/tình nguyện/yêu cầu hỗ trợ dùng chung khung timeline, mã tham chiếu, trạng thái và hành động tiếp theo; giữ riêng ý nghĩa nghiệp vụ.

**Hoàn tất khi:** mỗi trạng thái trả lời được “đang ở đâu, ai xử lý, tôi cần làm gì tiếp”; người dùng không phải đọc biểu đồ/rank để tìm việc đang chờ.

### Đợt 6 — Kiểm chứng và nghiệm thu

- Chạy build/typecheck, kiểm tra lint có phân biệt lỗi có sẵn với lỗi mới.
- Test các nhóm route bên dưới bằng fixture kiểm soát hoặc môi trường demo có dữ liệu; không dùng fixture làm bằng chứng vận hành thật.
- Kiểm tra desktop `1440`, tablet `1024/768`, mobile `390/320`, phóng to 200%, bàn phím và reduced-motion.
- Đo tương phản trên tất cả state quan trọng, không chỉ trạng thái mặc định. Dùng chuẩn WCAG đã thống nhất; không thay bằng điểm Taste Skill.
- Thử người dùng đại diện cho đóng góp tiền/đồ, buyer, volunteer và beneficiary. Đo hoàn thành tác vụ, chỗ nhầm, lần quay lại và yêu cầu trợ giúp; chưa có baseline để hứa tỷ lệ cải thiện.
- Chạy kiểm tra performance trên bản production và nội dung thật; không dùng thời gian dev server để kết luận LCP production.

## 8. Bản đồ phạm vi 32 page

| Nhóm | Route hiện có | Trọng tâm |
| --- | --- | --- |
| Định hướng công khai, 5 page | `/`, `/about`, `/faq`, `/policy`, `/transparency` | Nội dung thật, giải thích ngắn, thông tin minh bạch có nguồn |
| Khám phá, 4 page | `/campaigns`, `/campaigns/[id]`, `/marketplace`, `/marketplace/[id]` | Tìm/so sánh, bằng chứng, ảnh/tình trạng và CTA |
| Auth, 5 page | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Form dễ đọc, lỗi rõ, giữ mục đích ban đầu, chọn role đúng |
| Quyên góp, 2 page | `/campaigns/[id]/donate-money`, `/campaigns/[id]/donate-product` | Ít bước, thông tin cần thiết, AI tùy chọn |
| Tình nguyện, 1 page | `/campaigns/[id]/volunteer` | Kỹ năng/lịch rảnh, chờ review, lịch được phân công |
| Đề xuất chiến dịch, 1 page | `/campaigns/create` | Form nhóm logic, trạng thái draft/đề xuất, không ngụ ý tự được công khai |
| Thanh toán, 1 page | `/payments/[id]/checkout` | Đúng purpose/provider/môi trường, trạng thái và tránh nhầm lẫn |
| Beneficiary, 3 page | `/support/new`, `/me/support-requests`, `/me/support-requests/[id]` | Bắt đầu dễ, bảo mật hồ sơ, review và xác nhận nhận hỗ trợ |
| Cá nhân, 10 page | `/me/dashboard`, `/me/donations`, `/me/donations/[id]`, `/me/orders`, `/me/orders/[id]`, `/me/payments`, `/me/volunteers`, `/me/volunteers/[id]`, `/profile`, `/notifications` | Việc cần làm, trạng thái nhất quán, tránh số liệu tác động suy diễn |

Layout và component dùng chung nằm ngoài số đếm 32 page nhưng là điểm triển khai trước. Không mở rộng admin/employee trong `regive-user`.

## 9. Sử dụng skill có chọn lọc

Áp dụng Taste Skill ở nguyên tắc ảnh/nội dung thật, một hệ thống thiết kế, giảm hiệu ứng vô nghĩa và kiểm tra browser. Áp dụng Vercel Web Interface Guidelines cho semantic control, focus, form, contrast, motion và URL state.

Không áp dụng máy móc yêu cầu marketing của Taste như mọi section phải đủ một/hai màn hình, logo tuyệt đối một dòng hay đổi thông tin liên hệ thành `.example` trên ứng dụng thật. ReGive là ứng dụng nhiều luồng, cần dữ liệu và liên hệ đúng. Bỏ caption có ích, ép full-height, hoặc thay toàn app bằng starter HTML sẽ làm kém UX và sai phạm vi.

### Đọc kết quả tự động đúng mức

Taste quick scan trả **73 FAIL / 33 WARN** trên trang chủ, cùng danh sách phần chưa kiểm tra. Đây **không phải 73 lỗi WCAG**, không phải điểm chất lượng website và không áp dụng cho 32 page.

- Chấp nhận các phát hiện contrast khi phù hợp DOM/màu thực tế và ngưỡng AA.
- Không coi chữ có contrast 4,84:1 là lỗi AA chỉ vì checker đặt mục tiêu 7:1.
- Không coi logo gồm tên và tagline hai dòng là điều hướng bị gãy chỉ vì checker marketing muốn một dòng.
- Các cảnh báo `hero-fill`, figure lớn hơn H2, glow/khối trang trí spill và scroll-reveal cần xem ảnh/source; không tự sửa bằng cách kéo hero dài hơn hoặc tắt toàn bộ motion.
- `--quick` và các cờ bỏ rhythm/address/tiles giới hạn phép kiểm tra; form, reduced-motion, hover và luồng đăng nhập chưa được chứng nhận qua lần scan này.

Ảnh thực tế và nghiệp vụ là căn cứ chính; checker là công cụ tìm chỗ cần xem kỹ.

## 10. Điểm cần đầu vào của team khi triển khai

Không chặn việc làm foundation và prototype, nhưng trước khi công bố giao diện như dịch vụ thật cần có:

1. Điều kiện/đơn vị xác minh và rubric chấm chất lượng; thiếu thì UI phải nói chưa có dữ liệu.
2. Chính sách giao nhận/đổi trả/phí, thông tin liên hệ và provider thanh toán thực sự được dùng.
3. Ảnh hoạt động/sản phẩm có quyền sử dụng và cơ sở hiển thị thông tin beneficiary.
4. Phương pháp/nguồn dữ liệu cho chỉ số tác động nếu vẫn giữ ESG/calculator.
5. Môi trường backend demo và fixture cho các trạng thái nghiệp vụ để kiểm tra hết 32 page.

Ưu tiên triển khai thực tế: **tính trung thực → độ đọc được → tìm chiến dịch/xin hỗ trợ → hoàn thành đóng góp/mua hàng → dashboard → trang trí phụ**.

## 11. Tài liệu tham khảo bên ngoài

- [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md): checklist review frontend, không thay thế tiêu chuẩn WCAG.
- [WCAG 2.2 — Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): ngưỡng tương phản chữ.
- [WCAG 2.2 — Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): kích thước/khoảng cách target và ngoại lệ.
- [Thiện Nguyện](https://thiennguyen.app/): tham chiếu có trong tài liệu dự án; tham khảo cách đặt tên tác vụ/điều hướng. Không bê các module bản đồ, sự kiện, bảng tin hay danh mục tổ chức vào MVP nếu chưa có backend và scope tương ứng.
