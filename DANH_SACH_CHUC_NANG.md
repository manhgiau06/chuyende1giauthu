# Danh Sách Toàn Bộ Chức Năng — Hệ Thống Thư Viện Tri Thức Số Manga

> **Ngày rà soát & kiểm thử thực tế**: 28/12/2026  
> **Trạng thái tổng thể**: **100% chức năng đang hoạt động ổn định** (0 lỗi 500, 0 lỗi JS console, 20/20 bài test CI PASS).

---

## 1. Kết Quả Kiểm Tra Hệ Thống Thực Tế

| Hạng mục kiểm tra | Trạng thái | Chi tiết thực đo |
|---|---|---|
| Docker Services (`db`, `backend`, `frontend`, `proxy`) | Đang chạy ổn định | 4/4 container `Up (healthy)` (`:3307`, `:8000`, `:5173`, `:80/:443`) |
| Kiểm thử tự động (`node --test tests/ci.test.mjs`) | **20 / 20 PASS** | Phủ toàn bộ RBAC, Gamification, Đọc thử 20T, Mobile, Google OAuth, Banner, Chibi, Chat, P1 |
| Kiểm thử API trực tiếp (4 vai trò: Khách / Độc giả / Thủ thư / Admin) | **PASS 100%** | Toàn bộ 87 API routes phản hồi chuẩn; 5/5 chốt chặn RBAC trả đúng `HTTP 403` |
| Dữ liệu truyện & trang đọc thử thật (MySQL) | **55 / 55 sách (100%)** | `55` đầu truyện, `8` thể loại, `316` bản sao sách giấy, **100% có đủ 20/20 trang đọc thử thật** |
| Kho vật phẩm, khung & danh hiệu | Đầy đủ | `32` Khung Avatar, `24` Danh hiệu phát sáng, `105` vật phẩm Nhân vật ảo Chibi 7 lớp |
| Tích hợp dịch vụ ngoài | Đã cấu hình | Google OAuth (GIS `enabled: true`), VietQR Ngân hàng (`CONFIGURED`), Gmail SMTP (`CONFIGURED`) |
| Tổng số thành phần giao diện & API | Đồng bộ 2 bản | `48` React components (`frontend/src/components/` ↔ `frontend-next/`) & `87` API endpoints |

---

## 2. Phân Quyền Theo Vai Trò (Ma Trận RBAC)

| Nhóm chức năng | Khách vãng lai | Độc giả (`reader`) | Thủ thư (`librarian`) | Quản trị viên (`admin`) |
|---|:---:|:---:|:---:|:---:|
| Xem kho truyện, tìm kiếm, lọc thể loại/tác giả, xem BXH & Lịch phát hành | Có | Có | Có | Có |
| Đọc thử 20 trang đầu (Sách lật 3D & Webtoon, vuốt Mobile) | Có | Có (đồng bộ Cloud) | Có (đồng bộ Cloud) | Có (đồng bộ Cloud) |
| Đổi giao diện Sáng / Tối | Có | Có | Có | Có |
| Mượn sách giấy, Đặt trước sách, Yêu thích, Kệ sách cá nhân | Yêu cầu ĐN | Có | Có | Có |
| **Mua sách mới & Giỏ hàng** (`/api/orders` POST) | Yêu cầu ĐN | **Chỉ Độc giả** | Chặn (`403`) — chỉ quản lý | Chặn (`403`) — chỉ quản lý |
| **Kinh tế Linh Thạch** (Điểm danh, Nhiệm vụ, Vòng quay, Tiệm LT, Tặng LT, Nhận thưởng Thành tựu) | Không | **Chỉ Độc giả** | Mở khóa 100% miễn phí | Mở khóa 100% miễn phí |
| Thay ảnh đại diện, Khung Avatar, Danh hiệu & Nhân vật ảo Chibi | Không | Có (dùng món đã mua) | Mở khóa 100% miễn phí | Mở khóa 100% miễn phí |
| Nhóm Chat, Nhắn tin riêng 1-1, Chia sẻ Thẻ Truyện, Theo dõi/Bạn bè | Không | Tham gia & chat | **Tạo nhóm & Phân quyền** | **Tạo nhóm & Phân quyền** |
| Chuyển đổi 2 giao diện (Thư viện Độc giả ↔ Bàn làm việc Quản lý) | Không | Không | Có | Có |
| Quản lý Kho sách, Trang đọc thử, Bản sao, Bảo trì, Mượn/Trả, Đơn hàng, Duyệt chuyển khoản, Banner, Lịch truyện, Yêu cầu tìm sách, Email quảng bá | Không | Không | **Có** | **Có** |
| Quản lý Tài khoản, Phân quyền vai trò, Cấu hình quy định hệ thống, Cấu hình Gmail SMTP, Thống kê doanh thu, Xuất CSV, Quản lý Kho Shop (Khung / Danh hiệu / Đồ Chibi) | Không | Không | Một phần (CSV/Thống kê) | **Toàn quyền** |

---

## 3. Liệt Kê Chi Tiết Toàn Bộ Chức Năng Theo Phân Hệ

### Phân hệ 1: Xác Thực, Tài Khoản & Hồ Sơ Cá Nhân
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 1.1 | Truy cập tự do cho Khách vãng lai | Khách mở trang chủ xem sách, đọc thử 20 trang ngay không bị khóa; chỉ bật modal đăng nhập khi bấm thao tác cần tài khoản | `App.jsx`, `LoginGate.jsx` | Hoạt động tốt |
| 1.2 | Đăng ký / Đăng nhập thường (Email & Mật khẩu) | Xác thực JWT Bearer token, lưu phiên đăng nhập, đăng xuất | `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/logout` | Hoạt động tốt |
| 1.3 | Đăng nhập bằng tài khoản Google (GIS) | Xác thực chữ ký Google ID Token RS256 qua JWKS ở backend, tự liên kết hoặc tạo tài khoản mới | `/api/auth/google`, `/api/auth/google/config`, `LoginGate.jsx` | Hoạt động tốt |
| 1.4 | Quên mật khẩu & Đặt lại bằng OTP Gmail | Gửi mã OTP qua Gmail SMTP và đặt lại mật khẩu an toàn | `/api/auth/forgot-password`, `/api/auth/reset-password` | Hoạt động tốt |
| 1.5 | Đổi mật khẩu & đo độ mạnh mật khẩu | Kiểm tra mật khẩu cũ, hiển thị thanh đánh giá độ mạnh mật khẩu mới | `/api/auth/change-password`, `UserProfileModal.jsx` | Hoạt động tốt |
| 1.6 | Chỉnh sửa Hồ sơ & Ảnh đại diện tự do | Tải ảnh đại diện từ máy (≤5MB), dán link ảnh hoặc gỡ ảnh; cập nhật họ tên, SĐT, địa chỉ | `/api/auth/profile`, `UserProfileModal.jsx` | Hoạt động tốt |
| 1.7 | Thẻ Thư Viện Số (Digital Library Card) | Hiển thị thẻ độc giả điện tử kèm mã QR/barcode định danh cá nhân | `DigitalLibraryCardModal.jsx` | Hoạt động tốt |

---

### Phân hệ 2: Trang Chủ, Khám Phá & Trải Nghiệm Đọc Truyện
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 2.1 | Banner Trình Chiếu Tự Động (Ảnh & Video) | Carousel tự trượt hỗ trợ cả video trailer MP4 & ảnh bìa, có băng chuyền siêu phẩm (marquee) tự chạy | `/api/banner-slides`, `HeroBannerCarousel.jsx` | Hoạt động tốt |
| 2.2 | Bảng nổi bật Trang chủ (Highlights) | Hiển thị top thịnh hành, truyện mới cập nhật & gợi ý phù hợp | `HomepageHighlights.jsx`, `BookCard.jsx` | Hoạt động tốt |
| 2.3 | Tìm kiếm, Lọc thể loại & Lọc theo tác giả | Tìm nhanh theo tên truyện/tác giả/tập, lọc theo 8 thể loại, bấm tên tác giả để lọc nhanh | `/api/books`, `/api/categories`, `Navbar.jsx`, `App.jsx` | Hoạt động tốt |
| 2.4 | Chi tiết đầu truyện | Hiển thị ảnh bìa, giá bán, tồn kho mượn/bán, thông số ISBN/NXB, tóm tắt thu gọn/mở rộng, sách cùng thể loại | `/api/books/[id]`, `BookDetailModal.jsx` | Hoạt động tốt |
| 2.5 | Đọc thử 20 trang đầu — Sách Lật 3D & Webtoon | Đọc 20 trang truyện tranh thật (100% 55/55 đầu truyện có dữ liệu), hỗ trợ lật trang 3D, cuộn dọc Webtoon, phóng to, nền đọc (Sáng/Sepia/Tối) | `/api/books/[id]/chapters`, `RealisticFlipbookModal.jsx` | Hoạt động tốt |
| 2.6 | Vuốt lật trang cảm ứng trên Điện thoại | Chế độ 1 trang tối ưu cho màn hình Mobile, hỗ trợ vuốt trái/phải (`Touch Swipe`) để lật trang mượt | `RealisticFlipbookModal.jsx` | Hoạt động tốt |
| 2.7 | Thanh Đọc Tiếp & Đồng bộ Lịch sử đọc Cloud *(P1-A1)* | Tự lưu vị trí chương/trang vào DB `user_reading_progress` và đồng bộ tự động qua mọi thiết bị | `/api/user/bookshelf`, `ContinueReadingBar.jsx` | Hoạt động tốt |
| 2.8 | Kệ Sách Cá Nhân 4 Ngăn *(P1-A1)* | Phân loại truyện vào 4 kệ (`Đang đọc`, `Muốn đọc`, `Đã đọc xong`, `Sưu tầm VIP`), lọc kệ & quản lý tiến độ đọc đa đầu sách | `/api/user/bookshelf`, `BookDetailModal.jsx`, `MyBorrowsModal.jsx` | Hoạt động tốt |
| 2.9 | Đánh giá, Chấm sao, Sticker Anime & Ẩn Spoiler | Viết nhận xét theo nội dung/chất lượng giấy, chọn sticker manga, che nội dung spoiler, thưởng `+20 EXP, +5 LT` | `/api/books/[id]/reviews`, `BookDetailModal.jsx` | Hoạt động tốt |
| 2.10 | Danh sách Yêu thích (Wishlist) | Thả tim trực tiếp trên thẻ truyện hoặc trong cửa sổ chi tiết sách, xem lại trong tủ Yêu thích | `/api/wishlist`, `/api/wishlist/[id]/toggle`, `WishlistModal.jsx` | Hoạt động tốt |
| 2.11 | Lịch Phát Hành Truyện & Đăng ký nhận nhắc | Xem lịch ra tập mới theo ngày/tuần, bật nhắc lịch phát hành | `/api/schedule`, `ReleaseScheduleModal.jsx` | Hoạt động tốt |
| 2.12 | Gửi Yêu Cầu Tìm Sách (Book Find Request) | Độc giả gửi yêu cầu nhờ Thủ thư nhập/tìm đầu truyện chưa có trên kệ và theo dõi phản hồi | `/api/book-find-requests`, `BookFindRequestModal.jsx` | Hoạt động tốt |

---

### Phân hệ 3: Nghiệp Vụ Mượn Sách, Mua Sách, Thanh Toán & Giao Hàng
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 3.1 | Mượn sách giấy & Gia hạn Online | Đăng ký mượn (tối đa 3 cuốn/14 ngày theo cấu hình), xem phiếu mượn, gia hạn online 1 lần | `/api/borrow-tickets`, `/api/borrow-tickets/[id]/renew`, `MyBorrowsModal.jsx` | Hoạt động tốt |
| 3.2 | Đặt trước sách (Reservation Queue) | Khi sách hết bản mượn, độc giả xếp hàng đặt trước; nhận thông báo giữ sách 48h khi có bản trống, có thể hủy đặt | `/api/reservations`, `/api/reservations/[id]`, `BookDetailModal.jsx`, `MyBorrowsModal.jsx` | Hoạt động tốt |
| 3.3 | Giỏ hàng & Đặt mua sách mới (Chỉ Độc giả) | Thêm vào giỏ, tăng/giảm số lượng, tự động Freeship đơn từ 200.000đ, nhập thông tin người nhận (không tự điền sai), chặn Staff mua hàng | `/api/orders`, `CartModal.jsx` | Hoạt động tốt |
| 3.4 | Quản lý Đơn mua (Hủy đơn & Xác nhận đã nhận) | Độc giả hủy đơn chờ xử lý (tự hoàn tồn kho), hoặc bấm xác nhận đã nhận hàng (+25 EXP & +15 LT) | `/api/orders/[id]/cancel`, `/api/orders/[id]/confirm-received`, `MyBorrowsModal.jsx` | Hoạt động tốt |
| 3.5 | Thanh toán Chuyển khoản VietQR | Tự sinh mã QR ngân hàng đúng số tiền & nội dung đơn/phí phạt, bấm xác nhận đã chuyển khoản chờ Thủ thư duyệt | `/api/payments/create`, `/api/payments/[id]/confirm-transfer`, `/api/payments/webhook`, `/api/bank-config`, `BankPaymentModal.jsx` | Hoạt động tốt |
| 3.6 | Tra cứu Vận đơn & Lịch sử giao hàng | Theo dõi trạng thái giao vận từng chặng theo mã vận đơn từ mục Dịch vụ hoặc 1 chạm từ Đơn mua | `/api/deliveries/track/[trackingNumber]`, `DeliveryModal.jsx` | Hoạt động tốt |
| 3.7 | In Hóa đơn / Phiếu mượn | Xuất giao diện biên lai phiếu mượn & đơn mua chuẩn khổ in | `PrintReceiptModal.jsx` | Hoạt động tốt |
| 3.8 | Hộp thư & Thông báo cá nhân | Xem danh sách email nhắc hạn trả, thông báo đơn hàng, đếm số thông báo chưa đọc trên Navbar | `/api/notifications/my-emails`, `/api/notifications/unread-count`, `MyBorrowsModal.jsx` | Hoạt động tốt |

---

### Phân hệ 4: Cộng Đồng, Nhóm Chat & Tương Tác Xã Hội
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 4.1 | Hệ thống Nhóm Chat Thư viện đa chế độ | Hỗ trợ 4 loại phòng: Công khai (`public`), Nội bộ Staff (`staff_only`), Riêng tư (`private`), Nhắn tin 1-1 (`direct`) | `/api/chat/rooms`, `/api/chat/rooms/[id]/messages`, `ChatGroupsModal.jsx` | Hoạt động tốt |
| 4.2 | Tạo nhóm & Phân quyền Chat (Thủ thư & Admin) | Tạo/sửa/xóa phòng, thiết lập ai được gửi tin (`all_members` / `staff_only` / `moderators_only`), khóa phòng, thêm/gỡ thành viên, gán Phó nhóm, ghim/xóa tin nhắn | `/api/chat/rooms/[id]`, `/api/chat/rooms/[id]/members`, `/api/chat/users` | Hoạt động tốt |
| 4.3 | Xem Trang Cá Nhân Công Khai & Nhắn Tin Riêng 1-1 | Bấm tên hoặc ảnh đại diện bất kỳ thành viên nào trong Chat để xem Hồ sơ công khai (Nhân vật ảo, Tu vi, Đánh giá, Thành tựu) và mở hộp thư riêng 1-1 | `/api/chat/users/[id]/profile`, `/api/chat/direct`, `PublicUserProfileModal.jsx` | Hoạt động tốt |
| 4.4 | Chia sẻ Thẻ Truyện tương tác trong Chat *(P1-B1)* | Nút đính kèm sách có tìm kiếm nhanh; bong bóng chat hiển thị **Manga Card** gồm ảnh bìa, tác giả, giá bán + nút bấm **Chi tiết** và **Đọc thử 20T** | `/api/chat/rooms/[id]/messages`, `ChatGroupsModal.jsx` | Hoạt động tốt |
| 4.5 | Theo dõi / Kết bạn 2 chiều *(P1-B1)* | Bấm Theo dõi trên hồ sơ công khai; tự nhận diện **Bạn bè** khi 2 người theo dõi nhau; tổng hợp dải Kết nối cộng đồng trong Hồ sơ cá nhân | `/api/social/friends`, `PublicUserProfileModal.jsx`, `UserProfileModal.jsx` | Hoạt động tốt |
| 4.6 | Tặng Linh Thạch giữa Độc giả *(P1-B1)* | Độc giả tặng `10 / 25 / 50 LT` kèm lời nhắn cho Độc giả khác qua transaction atomic (giới hạn 3 lần & 100 LT/ngày; khóa với Staff) | `/api/social/gift-stones`, `PublicUserProfileModal.jsx` | Hoạt động tốt |

---

### Phân hệ 5: Gamification, Nhân Vật Ảo Chibi & Hồ Sơ Thành Tựu
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 5.1 | Hệ thống Cảnh Giới Tu Vi (Level & EXP) | Tích lũy EXP khi đọc truyện, điểm danh, bình luận, nhận hàng, đạt thành tựu để đột phá các cảnh giới Manga | `utils/gamification.js`, `Navbar.jsx`, `UserProfileModal.jsx` | Hoạt động tốt |
| 5.2 | Điểm danh 7 ngày & Nhiệm vụ hằng ngày | Chuỗi báo danh liên tiếp nhận Linh Thạch tăng dần (Đại lễ ngày 7) + danh sách nhiệm vụ ngày nhận thưởng tự động | `/api/user/checkin`, `/api/user/quests`, `DailyCheckinModal.jsx` | Hoạt động tốt |
| 5.3 | Vòng Quay May Mắn (Lucky Wheel) | Quay thưởng mỗi ngày nhận Linh Thạch & EXP (đã gỡ hoàn toàn phần Voucher theo yêu cầu) | `/api/user/wheel`, `LuckyWheelModal.jsx` | Hoạt động tốt |
| 5.4 | Tiệm Linh Thạch & Tủ Đồ Khung / Danh Hiệu | `32` Khung Avatar + `24` Danh hiệu phát sáng; Độc giả mua bằng Linh Thạch, Thủ thư & Admin mở khóa 100% miễn phí | `/api/shop/items`, `/api/shop/buy`, `/api/avatar-frames`, `/api/auth/avatar-frame`, `/api/user/equip-title`, `LinhThachShopModal.jsx`, `AvatarFrameModal.jsx` | Hoạt động tốt |
| 5.5 | Nhân Vật Ảo Chibi 7 Lớp & Tiệm Đồ 105 Món | Phối 7 lớp (Nền, Hào quang, Cơ thể Nam/Nữ, Tóc, Trang phục, Mũ, Vũ khí, Thú cưng); mặc định sẵn đồ đẹp cho người mới hoặc khi tháo đồ | `/api/character`, `/api/character/items`, `/api/character/buy`, `VirtualCharacterModal.jsx`, `VirtualCharacterStage.jsx` | Hoạt động tốt |
| 5.6 | Nhân Vật Ảo Đi Dạo & Tương Tác Góc Màn Hình | Chibi đi qua lại góc dưới phải màn hình, có thể chạm/kéo tương tác vui (giống Linh Bảo); nút Thay đồ và Bật/Tắt đặt gọn trong Hồ sơ & Menu Avatar | `VirtualCompanionWalker.jsx`, `Navbar.jsx`, `UserProfileModal.jsx` | Hoạt động tốt |
| 5.7 | Bảng Phong Thần (BXH) | Vinh danh Top Độc giả tích cực kèm bục Top 1–2–3 trưng bày Nhân vật ảo Chibi và Danh hiệu phát sáng | `/api/leaderboard`, `LeaderboardModal.jsx` | Hoạt động tốt |
| 5.8 | Hồ Sơ 12 Thành Tựu & Biểu Đồ Gu Đọc SVG *(P1-C2)* | Tự động tính tiến độ 12 huy hiệu (Thường / Hiếm / Sử Thi / Huyền Thoại), nhận thưởng `+LT/+EXP` 1 chạm, kèm biểu đồ Donut SVG phân tích gu thể loại đọc cá nhân | `/api/user/achievements`, `UserProfileModal.jsx`, `PublicUserProfileModal.jsx` | Hoạt động tốt |

---

### Phân hệ 6: Bàn Làm Việc Thủ Thư (`LibrarianView`)
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 6.1 | Chuyển đổi 2 giao diện linh hoạt | Thủ thư chuyển nhanh qua lại giữa giao diện **Thư viện (xem/đọc/chat)** và giao diện **Quản lý nghiệp vụ** | `Navbar.jsx`, `App.jsx`, `LibrarianView.jsx` | Hoạt động tốt |
| 6.2 | Quản lý Kho sách (Thêm / Sửa / Xóa / Danh mục) | Thêm đầu truyện mới (kèm ảnh bìa), cập nhật giá/tồn kho/thông tin xuất bản, xóa sách, quản lý 8 thể loại | `/api/books`, `/api/books/[id]`, `/api/categories`, `AddBookModal.jsx`, `EditBookModal.jsx`, `CategoryManageModal.jsx` | Hoạt động tốt |
| 6.3 | Quản lý Chương & Tải Trang Đọc Thử | Thêm/sửa/xóa chương và bộ 20 ảnh trang đọc thử cho từng đầu truyện | `/api/books/[id]/chapters`, `ChapterPagesManagerModal.jsx` | Hoạt động tốt |
| 6.4 | Quản lý Bản sao Sách giấy & Quét mã Barcode bằng Camera | Xem/tạo bản sao `TV-xxxx`, quét mã vạch bằng camera để mượn/trả nhanh tại quầy | `/api/books/[id]`, `BookCopiesModal.jsx`, `CameraScannerModal.jsx` | Hoạt động tốt |
| 6.5 | Kiểm định & Bảo trì Bản sao sách giấy | Ghi nhận tình trạng sách (`new` / `good` / `damaged` / `lost`) và nhật ký bảo trì | `/api/book-copies/maintenance`, `BookMaintenancePanel.jsx` | Hoạt động tốt |
| 6.6 | Xử lý Phiếu mượn (Duyệt / Trả sách / Nhắc hạn) | Duyệt phiếu chờ, xác nhận trả sách (tự tính phí trễ hạn), gửi email nhắc trả 1 chạm | `/api/borrow-tickets/[id]/approve`, `.../return`, `.../remind`, `LibrarianView.jsx` | Hoạt động tốt |
| 6.7 | Xử lý Đặt trước & Yêu cầu Tìm sách | Gửi thông báo giữ sách khi có bản trống, duyệt/phản hồi yêu cầu tìm sách từ độc giả | `/api/reservations/[id]/notify`, `/api/book-find-requests`, `LibrarianFindRequestsPanel.jsx` | Hoạt động tốt |
| 6.8 | Quản lý Đơn hàng & Duyệt Thanh toán VietQR | Cập nhật tiến trình đơn (`pending → processing → shipping → completed`), duyệt/từ chối giao dịch chuyển khoản | `/api/orders/[id]/status`, `/api/admin/payments`, `.../approve`, `.../reject` | Hoạt động tốt |
| 6.9 | Cấu hình Tài khoản Ngân hàng VietQR | Cập nhật tên ngân hàng, số tài khoản, chủ tài khoản dùng sinh mã QR thanh toán | `/api/librarian/bank-config`, `BankConfigModal.jsx` | Hoạt động tốt |
| 6.10 | Quản lý Banner Trình chiếu & Lịch Phát hành | Thêm/sửa/xóa slide ảnh hoặc video trang chủ; cập nhật lịch ra mắt truyện mới | `/api/banner-slides`, `/api/schedule`, `BannerManagerModal.jsx`, `ReleaseScheduleModal.jsx` | Hoạt động tốt |
| 6.11 | Gửi Thông báo & Email Quảng bá Sách mới | Gửi email giới thiệu truyện mới hoặc thông báo trực tiếp đến độc giả, xem nhật ký email đã gửi | `/api/admin/books/broadcast-email`, `/api/admin/notifications/send`, `BookBroadcastEmailModal.jsx`, `SendNotificationModal.jsx`, `NotificationLogModal.jsx` | Hoạt động tốt |

---

### Phân hệ 7: Bảng Điều Khiển Quản Trị Viên (`AdminView`)
| # | Chức năng | Mô tả chi tiết | API / Component chính | Trạng thái |
|---|---|---|---|---|
| 7.1 | Quản lý Tài khoản & Phân quyền | Xem danh sách người dùng, đổi vai trò (`reader` / `librarian` / `admin`), khóa/mở tài khoản, đặt lại mật khẩu, xóa tài khoản | `/api/admin/users`, `.../role`, `.../status`, `.../reset-password`, `AdminView.jsx` | Hoạt động tốt |
| 7.2 | Thống kê Doanh thu & Hoạt động theo Tháng + Xuất CSV | Biểu đồ doanh thu bán sách, số lượt mượn, xuất báo cáo đơn hàng dạng file `.csv` | `/api/admin/monthly-stats`, `/api/admin/export-csv`, `AdminView.jsx` | Hoạt động tốt |
| 7.3 | Quản lý Kho Vật Phẩm Shop (Khung / Danh Hiệu / Đồ Chibi) | Thêm/sửa/xóa & định giá Linh Thạch cho Khung Avatar, Danh hiệu phát sáng và 105 vật phẩm Nhân vật ảo (đã bỏ Kho Voucher) | `/api/avatar-frames`, `/api/admin/titles`, `/api/admin/character-items`, `AdminShopPanel.jsx`, `AdminAvatarFramesPanel.jsx`, `AdminTitlesPanel.jsx`, `AdminCharacterItemsPanel.jsx` | Hoạt động tốt |
| 7.4 | Cấu hình Quy định Thư viện & Gmail SMTP | Chỉnh giới hạn mượn, số ngày mượn, mức phí phạt/ngày, cấu hình Gmail App Password & nút gửi thử email test | `/api/admin/system-configs`, `/api/admin/gmail-config`, `/api/admin/gmail-config/test` | Hoạt động tốt |
| 7.5 | Kích hoạt Tác vụ Quét Nhắc Hạn Thủ Công | Chạy trực tiếp job quét phiếu sắp đến hạn / quá hạn và ghi log gửi mail thông báo | `/api/admin/trigger-schedule`, `/api/admin/notifications` | Hoạt động tốt |

---

### Phân hệ 8: Giao Diện, Trải Nghiệm Mobile & Hạ Tầng CI/CD
| # | Chức năng | Mô tả chi tiết | Tệp cấu hình chính | Trạng thái |
|---|---|---|---|---|
| 8.1 | Chế độ Giao diện Sáng (Tím nhẹ dịu mắt) / Tối | Nút đổi theme đồng bộ toàn bộ trang và tất cả modal, lưu `localStorage`, đảm bảo tương phản dễ đọc | `frontend/src/index.css`, `Navbar.jsx`, `LoginGate.jsx` | Hoạt động tốt |
| 8.2 | Tối ưu Responsive cho Điện thoại (`390×844`) | Tối ưu Navbar, Hero Banner gọn đẹp, lưới sách 2 cột, các modal cuộn mượt không tràn ngang, flipbook vuốt cảm ứng | `frontend/src/index.css`, các modal trong `frontend/src/components/` | Hoạt động tốt |
| 8.3 | Đồng bộ UI tự động & Tối ưu hiệu năng | Lazy-load toàn bộ modal nặng, chỉ chỉnh 1 nguồn `frontend/src/` và đồng bộ bằng `node scripts/sync-ui.mjs` | `scripts/sync-ui.mjs`, `frontend/src/App.jsx` | Hoạt động tốt |
| 8.4 | Hạ tầng Docker, Reverse Proxy HTTPS & CI/CD | Docker Compose (`db`, `backend`, `frontend`, `proxy` Caddy SSL tự động), healthcheck `/api/up`, workflow CI/CD deploy VPS có rollback tự động theo commit tag | `compose.yml`, `compose.prod.yml`, `Caddyfile`, `.github/workflows/`, `scripts/deploy.sh`, `/api/up` | Hoạt động tốt |

---

## 4. Ghi Chú Các Tính Năng Đã Gỡ Bỏ Theo Yêu Cầu (Không Còn Tồn Tại)
- **Trợ lý AI**: Đã gỡ bỏ hoàn toàn khỏi giao diện và API.
- **Đổi / Áp dụng Voucher giảm giá**: Đã gỡ bỏ hoàn toàn khỏi Tiệm Linh Thạch, Giỏ hàng, Vòng quay may mắn, Quản trị Shop và API backend (có bài test hồi quy trong `tests/ci.test.mjs`).
- **Mèo Chibi**: Đã gỡ bỏ mô hình `'cat'` và chuyển dữ liệu sang nhân vật Nữ Chibi.
