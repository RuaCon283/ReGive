# ReGive User — cập nhật UI/UX

Ngày thực hiện: 07/11/2026.

Triển khai theo [báo cáo đánh giá](REGIVE_USER_UI_UX_AUDIT.md), tập trung vào việc tìm chiến dịch, đóng góp và theo dõi trạng thái. Giữ nguyên endpoint, phân quyền USER/BENEFICIARY và chức năng nghiệp vụ phía backend.

## Giao diện và điều hướng

- Nền trắng ngà #FAF9F6, màu chính navy #024870; chữ phụ đậm hơn, thẻ có viền rõ, giảm gradient, bóng nổi, chuyển động và chữ quá nhỏ.
- Đồng bộ Ant Design với Tailwind bằng CSS layers theo [hướng dẫn Ant Design](https://ant.design/docs/react/compatible-style/); cấu hình màu liên kết, font và control qua ConfigProvider. Khai báo trực tiếp dependency cssinjs và đồng bộ lockfile, bao gồm next-intl vốn đã có trong package.json.
- Trang chủ viết lại với thông tin ngắn gọn, chiến dịch xuất hiện trước các khối giới thiệu dài. Bỏ calculator tác động, ticker tự chạy và bảng xếp hạng khỏi trang chủ.
- Header toàn cục có bộ đổi Việt–Anh, điều hướng trạng thái hiện tại, menu tài khoản dùng được bằng click/bàn phím và lối vào “Tôi cần hỗ trợ”. Mobile dùng drawer.
- Footer gọn hơn; bỏ số điện thoại, email và huy hiệu cam kết cố định chưa có nguồn xác nhận.
- Card chiến dịch/đồ dùng dùng ảnh từ API với nội dung thay thế rõ khi chưa có ảnh; nút xem nhanh hiện trực tiếp. Không còn nút điều hướng lồng trong Link ở các trường hợp đã chuyển đổi.
- Các trang chi tiết, biểu mẫu, danh sách cá nhân, thông báo, hồ sơ và trang thông tin dùng cùng hệ chữ, màu, bán kính và thành phần chung.
- Nhãn trạng thái có màu chữ đậm trên nền nhạt, hiển thị “chờ thanh toán”, “chờ xác nhận” hoặc “chờ xét duyệt” theo loại dữ liệu.
- Có skip link ở public shell và dashboard, focus rõ, hỗ trợ reduced motion, nhãn cho tìm kiếm/bộ lọc; biểu mẫu cuộn tới lỗi đầu tiên.

## Thông tin và luồng sử dụng

- Chỉ hiển thị chiến dịch đã xác thực khi API có isVerified; không tự suy ra chứng nhận pháp lý.
- Điểm kiểm định giữ đúng số liệu, không gán A+ cho mọi điểm. Không tự tạo độ tin cậy AI, tên mô hình, lời nhắn người tặng hoặc kết quả kiểm định.
- Không suy diễn CO2/rác thải/bữa ăn từ giá hay số lượng bản ghi. Dashboard ưu tiên đóng góp đã hoàn tất, đơn chờ thanh toán, lịch tình nguyện và yêu cầu hỗ trợ.
- Không tự thêm giao hàng 2–3 ngày, bảo hành 30 ngày, hotline hoặc hoàn tiền. Giá trị bảo hành 0 được giữ nguyên; thiếu dữ liệu hiển thị “Chưa được cung cấp”.
- Thanh toán bỏ QR/số tài khoản mẫu ở cả checkout và PaymentPanel. Sandbox được ghi rõ, chỉ cho mô phỏng với provider Sandbox; VNPay theo checkoutUrl thực do backend trả về, nhận diện host sandbox.vnpayment.vn để hiện thông tin thử nghiệm.
- Chặn gửi xác nhận Sandbox trùng trong khi đang xử lý. Kết quả đơn hàng dùng thông báo thanh toán đơn hàng.
- Lỗi API không đồng thời hiển thị trạng thái rỗng; số liệu chưa tải được không biến thành 0 trên trang chủ, dashboard và sổ cái. Lỗi mạng phổ biến được chuyển thành thông báo dễ hiểu.
- Bộ lọc chiến dịch/gian hàng nằm trong URL và giữ được sau tải lại. Mục chiến dịch đã đóng không còn xuất hiện như lựa chọn có kết quả trong danh sách chỉ lấy chiến dịch active.
- Đăng ký diễn đạt theo mục đích, làm rõ lựa chọn đang chọn. Lối vào hỗ trợ chọn sẵn BENEFICIARY và đưa tới biểu mẫu sau đăng ký; tài khoản khác vẫn tuân theo RoleGuard.
- Giữ trang đích khi đổi giữa đăng nhập/đăng ký; chỉ chấp nhận redirect nội bộ. Email, mật khẩu và thông tin liên hệ có type/autocomplete phù hợp.
- AI trong biểu mẫu tặng đồ nằm sau thông tin thực, được thu gọn và ghi không bắt buộc. Người dùng kiểm tra rồi chủ động áp dụng gợi ý; các enum điều kiện/chất lượng được dịch Việt–Anh.

## Kiểm chứng

| Kiểm tra | Kết quả |
| --- | --- |
| npm run build bản cuối | Đạt; không còn lỗi prerender next-intl |
| TypeScript | Đạt |
| Khóa và tham số dịch ui | 1.550 khóa mỗi ngôn ngữ; không lệch khóa/tham số |
| Trình duyệt, 32 trang × VI/EN | Không ghi nhận runtime/IntlError hay trang lỗi ứng dụng |
| Responsive, 9 trang × 1440/1024/768/390/320px | Không ghi nhận tràn ngang |
| API lỗi ở 9 trang danh sách/dashboard/sổ cái | Có alert; không hiện EmptyState cùng lúc; không lộ Network Error |
| Bộ lọc | URL và giá trị tìm kiếm còn sau reload |
| Bàn phím | Skip link hoạt động; drawer xem nhanh đóng bằng Escape |
| Sandbox | Hai click liên tiếp chỉ tạo một request xác nhận |
| Đăng nhập/đăng ký | Giữ trang đích, đi đúng luồng hỗ trợ, loại redirect ngoài website |
| git diff --check | Đạt |

ESLint toàn dự án vẫn còn 75 lỗi thuộc các nhóm đã có trong baseline: explicit any, set-state-in-effect, immutability và unescaped entities. Không coi lint là đã đạt; đợt này không mở rộng sang dọn toàn bộ mã nghiệp vụ.

Dữ liệu trình duyệt là fixture được chặn riêng trong Chrome context, không ghi vào backend. Không thực hiện giao dịch thật, gửi email hay thay dữ liệu người dùng. Kết quả này xác nhận hành vi giao diện trong các trường hợp đã kiểm tra; không thay thế kiểm thử tích hợp backend/cổng thanh toán, đánh giá WCAG đầy đủ hoặc phỏng vấn người dùng.

## Bằng chứng

- [Kết quả 32 trang và kiểm tra ban đầu](ui-ux-update/routes.json)
- [Kết quả responsive và các trạng thái bản cuối](ui-ux-update/verification.json)
- [Kết quả luồng xác thực](ui-ux-update/authentication.json)
- [Trang chủ desktop](ui-ux-update/home-1440.png), [trang chủ mobile](ui-ux-update/home-390.png)
- [Dashboard](ui-ux-update/me-dashboard-1440.png), [đăng ký mobile](ui-ux-update/register-390.png)
- [Checkout mobile](ui-ux-update/payments-fixture-checkout-390.png)

Ảnh có nội dung minh họa kiểm thử, không phải chiến dịch/đồ dùng thực tế của dự án. Bộ ảnh trước cập nhật vẫn ở ui-ux-audit để đối chiếu.

