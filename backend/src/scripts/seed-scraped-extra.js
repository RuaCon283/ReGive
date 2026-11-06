// Dữ liệu bổ sung cho seed-scraped.js
const { PRODUCT_CONDITION: PC, PRODUCT_QUALITY: PQ } = require('../constants/enums');

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

function getExtraProducts() {
  return [
    // ── Clothing (thêm) ──
    { name: 'Áo thun nam polo Ralph Lauren', description: 'Áo polo Ralph Lauren màu navy, cotton 100%. Size L, mới mặc 2 lần.', price: 220000, images: [IMG('photo-1586790170083-2f9ceadc732d')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'clothing' },
    { name: 'Giày sneaker Nike Air Force 1 White', description: 'Nike AF1 màu trắng, size 42. Đế còn dày, upper sạch. Có vài vết ố nhẹ ở mũi.', price: 950000, images: [IMG('photo-1542291026-7eec264c27ff')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'clothing' },
    { name: 'Áo len nữ cổ lọ màu kem', description: 'Áo len dệt kim cổ lọ, chất acrylic mềm. Size M, không xù lông.', price: 135000, images: [IMG('photo-1434389677669-e08b4cac3105')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'clothing' },
    { name: 'Balo học sinh chống gù', description: 'Balo chống gù lưng cho học sinh cấp 1-2, nhiều ngăn. Vải dù chống nước.', price: 180000, images: [IMG('photo-1581605405669-fcdf81165b44')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'bags' },
    { name: 'Ví da nam thật hiệu Vascara', description: 'Ví da bò thật Vascara màu nâu, 6 ngăn thẻ. Da còn mềm, khóa tốt.', price: 250000, images: [IMG('photo-1627123424574-724758594e93')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'bags' },
    // ── Electronics (thêm) ──
    { name: 'Samsung Galaxy S22 Ultra 128GB', description: 'S22 Ultra 128GB màu xanh, màn đẹp, pin tốt. Có sạc cáp, không hộp.', price: 8500000, images: [IMG('photo-1511707171634-5f897ff02aa9')], condition: PC.GOOD, quality: PQ.HIGH, category: 'electronics' },
    { name: 'MacBook Air M1 2020 8GB/256GB', description: 'MacBook Air M1 8GB RAM, 256GB SSD. Pin 95%, bàn phím tốt. Vết xước nhỏ ở đáy.', price: 12500000, images: [IMG('photo-1517336714731-481b63a10e2b')], condition: PC.GOOD, quality: PQ.HIGH, category: 'electronics' },
    { name: 'Máy ảnh Canon EOS M50 Mark II', description: 'Canon M50 II kèm lens 15-45mm. Shutter count thấp, hoạt động hoàn hảo.', price: 9800000, images: [IMG('photo-1516035069371-29a1b244cc32')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'electronics' },
    { name: 'Đồng hồ Casio G-Shock GA-2100', description: 'Casio G-Shock GA-2100-1A1, màu đen. Kính không trầy, chạy chính xác.', price: 1200000, images: [IMG('photo-1523275335684-37898b6b089e')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'electronics' },
    { name: 'Máy chơi game Nintendo Switch Lite', description: 'Switch Lite màu vàng, màn hình 5.5 inch. Có cáp sạc, không có game đi kèm.', price: 3200000, images: [IMG('photo-1612287230202-1ff1d85d1bdf')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'electronics' },
    { name: 'Loa Soundbar Samsung HW-T450', description: 'Soundbar Samsung 2.1 kênh, công suất 200W. Kết nối Bluetooth + Optical.', price: 1500000, images: [IMG('photo-1545454675-3531b546be7f')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'electronics' },
    // ── Books (thêm) ──
    { name: 'Bộ sách Doraemon (trọn bộ 24 tập)', description: 'Trọn bộ 24 tập Doraemon NXB Kim Đồng. Sách cũ nhưng đủ bộ, không rách.', price: 360000, images: [IMG('photo-1512820790803-83ca734da794')], condition: PC.FAIR, quality: PQ.MEDIUM, category: 'books' },
    { name: 'Từ điển Anh-Việt NXB Trẻ', description: 'Từ điển Anh-Việt khổ lớn, 1500 trang. Bìa cứng còn tốt, ruột hơi ố vàng.', price: 85000, images: [IMG('photo-1497633762265-9d179a990aa6')], condition: PC.FAIR, quality: PQ.LOW, category: 'books' },
    { name: 'Sách "Nhà Giả Kim" — Paulo Coelho', description: 'Nhà Giả Kim bản dịch mới, bìa mềm. Còn mới 95%, không ghi chú.', price: 40000, images: [IMG('photo-1544947950-fa07a98d237f')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'books' },
    { name: 'Giáo trình English Grammar in Use', description: 'Grammar in Use bản tiếng Anh, có đáp án. Sách photo, ghi chú bút chì.', price: 55000, images: [IMG('photo-1524995997946-a1c2e315a42f')], condition: PC.FAIR, quality: PQ.LOW, category: 'books' },
    // ── Toys (thêm) ──
    { name: 'Bộ đồ chơi bác sĩ cho bé', description: 'Bộ đồ chơi bác sĩ 20 món, có hộp nhựa. Đầy đủ phụ kiện, nhựa an toàn.', price: 95000, images: [IMG('photo-1596461404969-9ae70f2830c1')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'toys' },
    { name: 'Xe điều khiển từ xa địa hình', description: 'Xe RC địa hình tỷ lệ 1:16, tần số 2.4GHz. Chạy pin sạc, tốc độ cao.', price: 280000, images: [IMG('photo-1581235706163-2c022310d6e2')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'toys' },
    { name: 'Bộ đất nặn Play-Doh 10 hũ', description: 'Play-Doh 10 hũ màu cơ bản + dụng cụ. Còn mới chưa mở seal.', price: 120000, images: [IMG('photo-1558618666-fcd25c85f82e')], condition: PC.NEW, quality: PQ.HIGH, category: 'toys' },
    // ── Home (thêm) ──
    { name: 'Quạt đứng Panasonic F-409KB', description: 'Quạt đứng Panasonic 45W, 3 tốc độ. Cánh quạt sạch, motor chạy êm.', price: 450000, images: [IMG('photo-1565374790953-93e96c197a8f')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Bộ nồi inox 3 chiếc Sunhouse', description: 'Bộ 3 nồi inox Sunhouse SHG-368 (16/20/24cm). Đáy từ, nắp kính. Còn sáng bóng.', price: 280000, images: [IMG('photo-1584990347449-a8d2e4b4646e')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'home' },
    { name: 'Máy sấy tóc Philips BHC-020', description: 'Máy sấy Philips 1200W, 2 tốc độ + chế độ mát. Còn hoạt động tốt.', price: 120000, images: [IMG('photo-1522338242992-e1a54904a8ff')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Bàn học sinh có kệ sách gỗ', description: 'Bàn học gỗ thông 1m2 kèm kệ sách 3 tầng. Tháo rời được, còn chắc chắn.', price: 850000, images: [IMG('photo-1518455027359-f3f8164ba7bd')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Đèn bàn học chống cận Xiaomi', description: 'Đèn bàn LED Xiaomi Yeelight, điều chỉnh độ sáng + nhiệt độ màu. USB sạc.', price: 220000, images: [IMG('photo-1534353436294-0dbd4bdac845')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'home' },
    { name: 'Thảm trải sàn phòng khách 1.6x2.3m', description: 'Thảm lông ngắn 1.6x2.3m họa tiết hình học. Đã giặt sạch, không phai.', price: 380000, images: [IMG('photo-1555041469-a586c61ea9bc')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Bình nước giữ nhiệt Lock&Lock 1L', description: 'Bình giữ nhiệt Lock&Lock 1L inox 304. Giữ nóng 12h, lạnh 24h. Nắp kín.', price: 180000, images: [IMG('photo-1602143407151-7111542de6e8')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'home' },
    { name: 'Máy hút bụi cầm tay Deerma', description: 'Máy hút bụi cầm tay Deerma DX700, công suất 600W. Lực hút mạnh, lọc HEPA.', price: 350000, images: [IMG('photo-1558317374-067fb5f30001')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Chảo chống dính Sunflower 28cm', description: 'Chảo chống dính Sunflower 28cm, đáy từ. Lớp chống dính còn tốt, tay cầm chắc.', price: 120000, images: [IMG('photo-1588854337236-6889d631faa8')], condition: PC.GOOD, quality: PQ.MEDIUM, category: 'home' },
    { name: 'Bộ khăn tắm cotton cao cấp (4 cái)', description: '4 khăn tắm cotton 100%, kích thước 70x140cm. Màu trắng, mềm mịn. Mới dùng 1 lần.', price: 160000, images: [IMG('photo-1583845112203-2932990c3331')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'home' },
    { name: 'Kệ sách gỗ thông 5 tầng', description: 'Kệ sách gỗ thông tự nhiên 5 tầng, cao 1m6. Lắp ráp dễ, còn mới.', price: 650000, images: [IMG('photo-1507842217343-583bb7270b66')], condition: PC.LIKE_NEW, quality: PQ.HIGH, category: 'home' },
  ];
}

function getExtraCampaigns() {
  const now = new Date();
  const future = (d) => new Date(now.getTime() + d * 86400000);
  const past = (d) => new Date(now.getTime() - d * 86400000);
  return [
    {
      title: 'Xây Cầu Nông Thôn Cho Bà Con Vùng Sâu Đắk Nông',
      description: 'Bà con buôn làng tại huyện Tuy Đức, Đắk Nông phải qua suối mỗi mùa mưa để đến trường và chợ. Chiến dịch xây 2 cầu bê-tông kiên cố dài 15m mỗi cầu, giúp 400 hộ dân đi lại an toàn.',
      shortDescription: 'Xây 2 cầu bê-tông cho 400 hộ dân vùng sâu Đắk Nông.',
      goal: 'Xây 2 cầu bê-tông cốt thép dài 15m', targetAmount: 350000000, raisedAmount: 198000000,
      bannerImage: IMG('photo-1509099836639-18ba17961015'), organization: 'Quỹ Cầu Nông Thôn Việt Nam', location: 'Tuy Đức, Đắk Nông',
      category: 'poverty_alleviation', urgency: 'normal', startDate: past(25), endDate: future(65),
      tags: ['cầu đường', 'đắk nông', 'nông thôn'], beneficiaryCount: 400, beneficiaryUnit: 'hộ dân',
      impactSummary: '400 hộ dân đi lại an toàn quanh năm, trẻ em đến trường không bị gián đoạn.',
      targetItems: [{ name: 'Xi măng', targetQty: 200, receivedQty: 80, unit: 'bao' }, { name: 'Thép cốt', targetQty: 5, receivedQty: 2, unit: 'tấn' }],
    },
    {
      title: 'Mái Ấm Cho Người Vô Gia Cư Tại Đà Nẵng',
      description: 'Cải tạo và sửa chữa 10 phòng trọ miễn phí cho người vô gia cư, người già neo đơn tại quận Liên Chiểu, Đà Nẵng. Mỗi phòng gồm giường, quạt, đèn, nhà vệ sinh cơ bản.',
      shortDescription: 'Cải tạo 10 phòng trọ cho người vô gia cư tại Đà Nẵng.',
      goal: 'Sửa chữa 10 phòng trọ cơ bản', targetAmount: 180000000, raisedAmount: 125000000,
      bannerImage: IMG('photo-1513694203232-719a280e022f'), organization: 'Nhóm Mái Ấm Yêu Thương', location: 'Liên Chiểu, Đà Nẵng',
      category: 'poverty_alleviation', urgency: 'normal', startDate: past(12), endDate: future(48),
      tags: ['mái ấm', 'vô gia cư', 'đà nẵng'], beneficiaryCount: 10, beneficiaryUnit: 'phòng trọ',
      impactSummary: '10 người có chỗ ở ổn định, an toàn.',
      targetItems: [{ name: 'Giường gỗ', targetQty: 10, receivedQty: 4, unit: 'cái' }, { name: 'Tôn lợp mái', targetQty: 50, receivedQty: 20, unit: 'tấm' }],
    },
    {
      title: 'Máy Tính Cho Em — Tin Học Hóa Trường Học Vùng Cao',
      description: 'Trường THCS Pa Tần, huyện Sìn Hồ, Lai Châu chưa có phòng máy tính. 300 em học sinh chưa từng sử dụng máy tính. Quyên góp 30 bộ máy tính để bàn + lắp đặt phòng tin học.',
      shortDescription: 'Lắp phòng máy tính 30 bộ cho trường THCS vùng cao Lai Châu.',
      goal: '30 bộ máy tính + phòng tin học', targetAmount: 300000000, raisedAmount: 142000000,
      bannerImage: IMG('photo-1516321318423-f06f85e504b3'), organization: 'Quỹ Máy Tính Cho Em', location: 'Sìn Hồ, Lai Châu',
      category: 'education', urgency: 'normal', startDate: past(18), endDate: future(72),
      tags: ['máy tính', 'tin học', 'vùng cao', 'lai châu'], beneficiaryCount: 300, beneficiaryUnit: 'học sinh',
      impactSummary: '300 em tiếp cận công nghệ, rút ngắn khoảng cách số.',
      targetItems: [{ name: 'Máy tính để bàn', targetQty: 30, receivedQty: 10, unit: 'bộ' }, { name: 'Bàn ghế máy tính', targetQty: 30, receivedQty: 8, unit: 'bộ' }],
    },
    {
      title: 'Trồng 10.000 Cây Xanh Phục Hồi Rừng Nam Cát Tiên',
      description: 'Vườn Quốc gia Nam Cát Tiên mất 50ha rừng do khai thác trái phép. Chiến dịch trồng 10.000 cây bản địa (dầu, sao, gõ đỏ) phục hồi sinh cảnh cho voi, hổ và các loài quý hiếm.',
      shortDescription: 'Trồng 10.000 cây bản địa phục hồi rừng Nam Cát Tiên.',
      goal: 'Trồng 10.000 cây bản địa trên 50ha', targetAmount: 500000000, raisedAmount: 287000000,
      bannerImage: IMG('photo-1441974231531-c6227db78b6e'), organization: 'Quỹ Xanh Việt Nam', location: 'Nam Cát Tiên, Đồng Nai',
      category: 'environment', urgency: 'normal', startDate: past(35), endDate: future(120),
      tags: ['trồng cây', 'rừng', 'môi trường', 'nam cát tiên'], beneficiaryCount: 0, beneficiaryUnit: 'hecta rừng',
      impactSummary: '50ha rừng được phục hồi, bảo vệ đa dạng sinh học.',
      targetItems: [{ name: 'Cây con bản địa', targetQty: 10000, receivedQty: 3500, unit: 'cây' }],
    },
    {
      title: 'Sữa Và Dinh Dưỡng Cho Trẻ Em Sâu Vùng Điện Biên',
      description: 'Nhiều điểm trường mầm non tại huyện Mường Chà, Điện Biên thiếu sữa và thực phẩm dinh dưỡng. 400 em bé dưới 6 tuổi bị suy dinh dưỡng. Cung cấp sữa + bữa ăn bổ sung trong 6 tháng.',
      shortDescription: 'Cung cấp sữa và dinh dưỡng cho 400 trẻ em Mường Chà, Điện Biên.',
      goal: 'Sữa + bữa ăn cho 400 em trong 6 tháng', targetAmount: 200000000, raisedAmount: 89000000,
      bannerImage: IMG('photo-1488521787991-ed7bbaae773c'), organization: 'Nhóm Dinh Dưỡng Cho Em', location: 'Mường Chà, Điện Biên',
      category: 'children', urgency: 'urgent', startDate: past(7), endDate: future(175),
      tags: ['dinh dưỡng', 'sữa', 'trẻ em', 'điện biên'], beneficiaryCount: 400, beneficiaryUnit: 'trẻ em',
      impactSummary: '400 em được bổ sung dinh dưỡng, giảm tỷ lệ suy dinh dưỡng.',
      targetItems: [{ name: 'Hộp sữa 1L', targetQty: 5000, receivedQty: 1200, unit: 'hộp' }, { name: 'Gói ngũ cốc', targetQty: 2000, receivedQty: 500, unit: 'gói' }],
    },
    {
      title: 'Hỗ Trợ Ngư Dân Nghèo Vùng Biển Quảng Ngãi',
      description: 'Sau bão, hàng trăm ngư dân xã Bình Châu, Quảng Ngãi mất thuyền thúng và lưới đánh cá. Quyên góp mua 50 thuyền thúng composite + lưới cho ngư dân tái tạo sinh kế.',
      shortDescription: 'Tặng 50 thuyền thúng + lưới cho ngư dân nghèo Quảng Ngãi.',
      goal: '50 thuyền thúng composite + lưới', targetAmount: 400000000, raisedAmount: 156000000,
      bannerImage: IMG('photo-1500930287596-c1ecaa209b04'), organization: 'Quỹ Sinh Kế Biển Việt Nam', location: 'Bình Châu, Quảng Ngãi',
      category: 'disaster_relief', urgency: 'urgent', startDate: past(10), endDate: future(50),
      tags: ['ngư dân', 'thuyền', 'quảng ngãi', 'sinh kế'], beneficiaryCount: 50, beneficiaryUnit: 'hộ ngư dân',
      impactSummary: '50 hộ ngư dân có phương tiện đánh cá, phục hồi sinh kế.',
      targetItems: [{ name: 'Thuyền thúng composite', targetQty: 50, receivedQty: 15, unit: 'chiếc' }, { name: 'Lưới đánh cá', targetQty: 50, receivedQty: 12, unit: 'bộ' }],
    },
    {
      title: 'Nhà Vệ Sinh Sạch Cho Trường Học Nông Thôn',
      description: '40% trường tiểu học vùng nông thôn không có nhà vệ sinh đạt chuẩn. Chiến dịch xây 20 nhà vệ sinh cho 15 trường tại huyện Châu Thành, Bến Tre, phục vụ 3000 học sinh.',
      shortDescription: 'Xây 20 nhà vệ sinh đạt chuẩn cho 15 trường tại Bến Tre.',
      goal: '20 nhà vệ sinh cho 15 trường', targetAmount: 600000000, raisedAmount: 234000000,
      bannerImage: IMG('photo-1503676260721-c0c39d730083'), organization: 'Quỹ Vệ Sinh Trường Học', location: 'Châu Thành, Bến Tre',
      category: 'education', urgency: 'normal', startDate: past(20), endDate: future(100),
      tags: ['nhà vệ sinh', 'trường học', 'bến tre'], beneficiaryCount: 3000, beneficiaryUnit: 'học sinh',
      impactSummary: '3000 học sinh có nhà vệ sinh sạch, giảm bệnh tiêu hóa.',
      targetItems: [{ name: 'Nhà vệ sinh composite', targetQty: 20, receivedQty: 5, unit: 'căn' }],
    },
    {
      title: 'Xe Lăn Cho Người Khuyết Tật Hoàn Cảnh Khó',
      description: 'Quyên góp 100 xe lăn cho người khuyết tật, người già yếu không có khả năng di chuyển tại các tỉnh miền Trung. Mỗi xe gồm xe lăn tiêu chuẩn + đệm chống loét.',
      shortDescription: 'Tặng 100 xe lăn cho người khuyết tật miền Trung.',
      goal: '100 xe lăn + đệm chống loét', targetAmount: 250000000, raisedAmount: 178000000,
      bannerImage: IMG('photo-1578496479763-c21c7e8a057f'), organization: 'Quỹ Xe Lăn Nhân Ái', location: 'Huế, Đà Nẵng, Quảng Nam',
      category: 'healthcare', urgency: 'normal', startDate: past(14), endDate: future(76),
      tags: ['xe lăn', 'khuyết tật', 'miền trung'], beneficiaryCount: 100, beneficiaryUnit: 'người',
      impactSummary: '100 người khuyết tật có xe lăn, cải thiện khả năng di chuyển.',
      targetItems: [{ name: 'Xe lăn tiêu chuẩn', targetQty: 100, receivedQty: 45, unit: 'chiếc' }, { name: 'Đệm chống loét', targetQty: 100, receivedQty: 45, unit: 'cái' }],
    },
  ];
}

module.exports = { getExtraProducts, getExtraCampaigns };
