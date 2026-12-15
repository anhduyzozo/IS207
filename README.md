# SILLAGE PARFUMERIE — Website Thương Mại Điện Tử Nước Hoa

Đồ án môn học **Phát triển ứng dụng web (IS207)** — Trường Đại học Công nghệ Thông tin, ĐHQG TP.HCM (UIT).

* **Giảng viên hướng dẫn:** ThS. Mai Xuân Hùng (`hungmx@uit.edu.vn`)
* **Sinh viên thực hiện:** Nguyễn Ngọc Anh Duy — MSSV: `24520387`
                        ** Phan Thanh Cảnh — MSSV: `24520205`
                        ** Lê Trung Kiên — MSSV: `23520798`
                        ** Nguyễn Mai Anh Khôi — MSSV: `24520863`
* **Kho mã nguồn GitHub:** https://github.com/anhduyzozo/IS207

---

## 1. Cấu trúc thư mục đồ án

Thư mục nộp bài được tổ chức theo đúng quy cách yêu cầu của môn học:

```text
IS207_DoAn_Sillage/
├── source/                         # Toàn bộ mã nguồn website (HTML5, CSS3, jQuery, PHP)
│   ├── assets/                     # Hình ảnh sản phẩm, biểu tượng và tệp CSS (variables, style, checkout, account, admin)
│   ├── js/                         # Xử lý tương tác jQuery (main.js, account.js, checkout.js, admin.js, vietnam-address.js)
│   ├── index.html                  # Trang chủ & danh sách bộ sưu tập nước hoa
│   ├── checkout.html               # Trang thanh toán đơn hàng
│   ├── auth.html                   # Trang đăng nhập & đăng ký thành viên
│   ├── profile.html                # Trang thông tin tài khoản, lịch sử đơn hàng & tích điểm
│   ├── admin.html                  # Trang quản trị hệ thống (Admin Dashboard)
│   └── README.md                   # Tài liệu giới thiệu & hướng dẫn chạy nhanh
├── doc/                            # Tài liệu báo cáo và hướng dẫn
│   ├── huongdancaidatvasudung.doc  # Tài liệu hướng dẫn cài đặt, sử dụng và phân quyền tài khoản
│   └── báo cáo.doc                 # Báo cáo đồ án môn học
└── database/                       # Cơ sở dữ liệu hệ thống
    └── sillage_db.sql              # Tệp sao lưu cơ sở dữ liệu MySQL
```

---

## 2. Công nghệ sử dụng

* **Giao diện (Frontend):** HTML5, CSS3 (thiết kế hệ thống biến màu sắc & kiểu chữ theo chuẩn UI/UX tối giản), jQuery 3.7.1.
* **Xử lý phía máy chủ & Lưu trữ (Backend & Storage):** PHP, MySQL (môi trường XAMPP) kết hợp `localStorage` để đồng bộ trạng thái giỏ hàng, phiên đăng nhập và dữ liệu thử nghiệm trực tiếp trên trình duyệt.

---

## 3. Hướng dẫn cài đặt và chạy dự án

### Cách 1: Chạy trên môi trường máy chủ cục bộ XAMPP (Đầy đủ PHP & MySQL)
1. Cài đặt **XAMPP** và khởi động hai dịch vụ **Apache** và **MySQL** trong XAMPP Control Panel.
2. Sao chép toàn bộ thư mục `source/` vào đường dẫn `C:\xampp\htdocs\IS207_WebBanNuocHoa`.
3. Truy cập `http://localhost/phpmyadmin`, tạo cơ sở dữ liệu mới tên `sillage_db` (bảng mã `utf8mb4_unicode_ci`), chọn tab **Import** và nạp tệp `database/sillage_db.sql`.
4. Mở trình duyệt và truy cập địa chỉ: `http://localhost/IS207_WebBanNuocHoa/`.

### Cách 2: Chạy trực tiếp giao diện trên VS Code (Live Server)
1. Mở thư mục `source/` bằng **Visual Studio Code**.
2. Nhấp chuột phải vào tệp `index.html` và chọn **Open with Live Server** (mặc định chạy tại cổng `http://127.0.0.1:5500/index.html`).

---

## 4. Tài khoản thử nghiệm và Phân quyền chức năng

### Tài khoản mẫu
| Vai trò | Email đăng nhập | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@sillage.vn` | `admin123` | Truy cập `admin.html` để quản lý sản phẩm, duyệt đơn hàng và điều chỉnh điểm thành viên |
| **Khách hàng (User)** | `khachhang@sillage.vn` | `123456` | Mua sắm, áp mã giảm giá, tích điểm & đổi điểm khi thanh toán, quản lý hồ sơ cá nhân |

### Chi tiết chức năng theo từng vai trò

#### A. Chức năng của Khách hàng (User & Khách vãng lai)
* **Tìm kiếm & Lọc sản phẩm:** Tìm kiếm trực tiếp theo tên nước hoa, thương hiệu, nốt hương (hỗ trợ gõ tiếng Việt không dấu); lọc theo nhóm hương và xuất xứ.
* **Giỏ hàng thông minh (Cart Drawer):** Thêm/tăng/giảm số lượng sản phẩm, theo dõi thanh tiến trình miễn phí vận chuyển (mốc 5.000.000₫), chọn tối đa 2 mẫu thử 2ml miễn phí và tùy chọn gói quà kèm thiệp viết tay.
* **Thanh toán (Checkout):** Chọn địa chỉ giao hàng 3 cấp (Tỉnh/Thành phố – Quận/Huyện – Phường/Xã), chọn phương thức vận chuyển (Tiêu chuẩn / Hỏa tốc 2H), phương thức thanh toán (COD / VietQR / VNPAY), áp dụng mã giảm giá (`SILLAGE10` giảm 10%, `FREESHIP` miễn phí vận chuyển).
* **Tài khoản & Tích điểm thành viên (