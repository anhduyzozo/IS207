# SILLAGE PARFUMERIE — Website Thương Mại Điện Tử Nước Hoa

Đồ án môn học **Phát triển ứng dụng web (IS207)** — Trường Đại học Công nghệ Thông tin, ĐHQG TP.HCM (UIT).

* **Giảng viên hướng dẫn:** ThS. Mai Xuân Hùng (`hungmx@uit.edu.vn`)
* **Sinh viên thực hiện:** Nguyễn Ngọc Anh Duy — MSSV: `24520387`
                        ** Phan Thanh Cảnh — MSSV: `24520205`
                        ** Lê Trung Kiên — MSSV: `23520798`
                        ** Nguyễn Mai Anh Khôi — MSSV: `24520863`
* **Kho mã nguồn GitHub:** https://github.com/anhduyzozo/IS207

---

## Chạy trên máy cá nhân

Dùng PHP 8.2 với `pdo_mysql`, `pdo_sqlite`, `mbstring` và MySQL 8 hoặc MariaDB với InnoDB. Bản kiểm thử chạy trên PHP 8.2.12 và MariaDB 10.4.32 của XAMPP. Giao diện dùng jQuery có sẵn trong dự án.

1. Giải nén dự án. Trong XAMPP, khởi động MySQL. Mở PowerShell tại thư mục có `index.php` và `sillage_db.sql`.
2. Nhập [sillage_db.sql](sillage_db.sql) **một lần vào cơ sở dữ liệu trống** bằng Import trong phpMyAdmin hoặc chạy lệnh sau. Tệp tạo và chọn `sillage_db`. Nếu máy đã có bản cũ, sao lưu trước rồi dùng tên mới trong cả hai dòng `CREATE DATABASE`, `USE` và biến `SILLAGE_DB_NAME`. Tệp này cài mới, không tự nâng cấp bảng cũ hoặc xóa bảng có sẵn.

```powershell
& 'C:\xampp\mysql\bin\mysql.exe' --default-character-set=utf8mb4 -u root -p -e "source sillage_db.sql"
```

3. Khởi động máy chủ PHP. Nếu XAMPP dùng cấu hình mặc định trên máy cá nhân, có thể chạy ngay lệnh này.

```powershell
& 'C:\xampp\php\php.exe' -S 127.0.0.1:8072 -t .
```

4. Mở [trang chủ](http://127.0.0.1:8072/index.php). `index.php` đọc chính `index.html`. Cả hai đường dẫn đều dùng cùng API. Mở trực tiếp bằng `file://` hoặc dùng Live Server sẽ thiếu PHP và phiên đăng nhập. Nếu dùng Apache, khởi động Apache và MySQL, đặt thư mục `IS207` trong `htdocs` rồi mở [localhost/IS207](http://localhost/IS207/). Dùng nhất quán cùng địa chỉ và cổng để giữ giỏ hàng, mục yêu thích và khóa sửa bình luận.

### Kết nối

[connect.php](connect.php) đọc biến môi trường của tiến trình PHP. Với PowerShell, đặt các biến trước lệnh chạy PHP, ví dụ `$env:SILLAGE_DB_PORT = '3306'`. Khi dùng Apache, đặt biến cho dịch vụ rồi khởi động lại. Dự án không tự đọc tệp .env.

| Biến | Mặc định trên máy cá nhân |
| --- | --- |
| `SILLAGE_DB_HOST` | `127.0.0.1` |
| `SILLAGE_DB_PORT` | `3306` |
| `SILLAGE_DB_NAME` | `sillage_db` |
| `SILLAGE_DB_USER` | `root` |
| `SILLAGE_DB_PASSWORD` | Trống |
| `SILLAGE_REVIEWS_DB` | `sillage-reviews.sqlite` trong thư mục cha của thư mục web công khai |

Sau khi nhập SQL, nên dùng tài khoản riêng có quyền SELECT, INSERT, UPDATE trên CSDL của Sillage. Giữ khóa và mật khẩu bên ngoài thư mục công khai. PHP cần quyền ghi thư mục chứa SQLite. Nếu trang trống sản phẩm, kiểm tra [API danh mục](http://127.0.0.1:8072/api/store.php?action=products), cấu hình cổng, CSDL đã nhập và log máy chủ PHP. Khi bình luận không tải, kiểm tra [API bình luận](http://127.0.0.1:8072/api/reviews.php), đường dẫn và quyền ghi SQLite.

### Tài khoản mẫu dùng cục bộ

| Vai trò | Email | Mật khẩu ban đầu |
| --- | --- | --- |
| Quản trị | `admin@sillage.vn` | `admin123` |
| Khách hàng có 150 điểm | `khachhang@sillage.vn` | `123456` |

Dữ liệu mẫu trong SQL chỉ chứa mật khẩu đã băm. **Trước khi công khai**, thay hoặc vô hiệu hóa tài khoản demo, gỡ gợi ý đăng nhập ở `auth.html`, bật HTTPS, giới hạn tần suất đăng nhập và chặn truy cập web tới SQL, tệp thử nghiệm, bản sao lưu và thư mục Git. Máy chủ PHP tích hợp phục vụ phát triển cục bộ. Giá và tồn kho khởi tạo là dữ liệu minh họa.

## Dữ liệu và nghiệp vụ

- [API cửa hàng](api/store.php) dùng JSON. GET `session` trả thông tin phiên và mã CSRF. Các POST phải kèm cookie phiên và tiêu đề `X-CSRF-Token`. Đăng nhập và đăng ký đổi ID phiên và mã CSRF. API đọc quyền từ `users` ở mỗi yêu cầu. Hồ sơ lấy ID từ phiên. Admin dùng `admin`, `saveProduct`, `deleteProduct`, `status`, `adjustPoints`.
- [Danh mục](api/catalog.php) lấy 32 sản phẩm đang trưng bày theo giá trên giao diện. Giữ nguyên slug của giỏ, mục yêu thích, bình luận và liên kết chi tiết. Giao diện tìm kiếm không dấu, lọc và sắp xếp trên kết quả API. API cũng nhận `q`, `slug`, `category`, `brand`, `audience`, `region`. Khi Admin sửa, tải lại trang cửa hàng để nhận dữ liệu mới.
- Bản SQL cũ có 10 sản phẩm trùng danh mục và 2 tên riêng là Bleu de Chanel, Baccarat Rouge 540. Hai tên này thiếu ảnh tương ứng trong dự án và không nằm trong 32 sản phẩm hiển thị. Dữ liệu cài mới dùng đúng 32 sản phẩm, 129 ảnh và 32 video. Xem [nguồn ảnh](assets/images/SOURCES.md) và [bộ ảnh chi tiết cùng video](assets/images/gallery/SOURCES.md). Rê chuột để xem trước, nhấn vào sản phẩm để vuốt ảnh, phóng to hoặc phát video.
- Giỏ trên trình duyệt giữ slug, số lượng, lựa chọn quà, mẫu thử và mã chống gửi trùng. Giao diện cũng lưu yêu thích và tùy chọn cá nhân. Tài khoản, quyền, đơn và điểm mô phỏng cũ không được nhập từ localStorage. Đăng ký lại tài khoản cá nhân. Sau khi sao lưu nếu cần, có thể xóa các khóa cũ `sillage_users`, `sillage_user_session`, `sillage_products` và `sillage_orders` trong trình duyệt, đặc biệt vì phiên bản cũ từng lưu mật khẩu.
- [Bình luận và số sao](api/reviews.php) tiếp tục dùng SQLite. Khi đổi máy chủ hoặc thư mục gốc, trỏ `SILLAGE_REVIEWS_DB` đến tệp hiện có hoặc sao lưu và chuyển tệp khi máy chủ đã dừng. Không để SQLite trong thư mục công khai. Khóa riêng của trình duyệt quyết định quyền sửa, xóa và đổi sao. Xóa dữ liệu trình duyệt hoặc đổi thiết bị có thể mất quyền sửa. Phản hồi gắn nhãn Mẫu không được ghi vào SQLite.
- [Đặt hàng](api/orders.php) báo giá và chốt đơn theo cùng quy tắc. Tối đa 99 chai mỗi sản phẩm, 100 dòng hàng, 2 mẫu thử. Giao tiêu chuẩn 35.000₫, miễn phí từ 5.000.000₫ tiền hàng trước ưu đãi. Giao nhanh 60.000₫. Mọi khoản tính theo đồng nguyên. **COD** là thanh toán khi nhận hàng. VietQR và VNPAY chỉ minh họa, không xác nhận hoặc thu tiền.
- Mỗi đơn dùng tối đa một voucher đang hoạt động, tính đến hết ngày hết hạn theo giờ Việt Nam. Mức tối thiểu tính trên tiền hàng trước ưu đãi. `SILLAGE10` giảm 10% từ 1.000.000₫, làm tròn xuống. `FREESHIP` trừ tối đa 60.000₫ trên phí thực tế. Cả hai mã mẫu hết hạn ngày 31/12/2027. Mã số tiền cố định chỉ giảm đến mức tiền hàng.
- Khi đặt, PHP kiểm tra địa chỉ ba cấp theo cùng dữ liệu với biểu mẫu, khóa các dòng liên quan, tính lại tiền, trừ tồn và điểm trong cùng giao dịch với đơn và các dòng hàng. Một mã yêu cầu chỉ tạo một đơn cho cùng tài khoản hoặc phiên khách. Gửi lại dữ liệu khác với cùng mã bị từ chối. Khi giá thay đổi và tổng tiền không khớp báo giá, khách phải xác nhận lại.
- Thành viên xem đơn trong hồ sơ. Khách vãng lai xem trạng thái trong hộp xác nhận hoặc tại trang thanh toán khi giỏ trống và phiên còn hiệu lực. Mất phiên hoặc đăng nhập sẽ kết thúc quyền xem đơn khách đó. Email giao hàng không cấp quyền truy cập.
- Đơn chờ xác nhận có thể chuyển sang đang giao, hoàn thành hoặc đã hủy. Đang giao có thể hoàn thành hoặc hủy. Hoàn thành và đã hủy là trạng thái cuối. Hủy hoàn lại tồn và điểm đã dùng đúng một lần, kể cả sản phẩm đã ngừng bán.
- Đăng ký nhận 50 điểm. Mỗi điểm đổi được 100₫ trên tổng sau voucher và vận chuyển, tối đa theo số dư và số tiền phải trả. Chỉ khi hoàn thành mới cộng 10 điểm mỗi 100.000₫ tiền hàng sau giảm giá và đổi điểm, không tính phí giao. Hạng Silver từ 200 điểm tích lũy, Gold từ 500. Điểm hoàn khi hủy không tính thêm vào tích lũy. Điều chỉnh tăng của quản trị được tính vào tích lũy. Giảm điểm chỉ trừ số dư.

### Sáu bảng MySQL

| Bảng | Thay đổi và mục đích |
| --- | --- |
| users | Giữ email duy nhất, băm mật khẩu với PHP. Thêm lifetime_points để đổi điểm không hạ hạng. |
| products | Bổ sung nhóm lọc, xuất xứ theo vùng, đối tượng, nhãn, từ khóa, media JSON. is_active để ngừng bán và mở bán lại. version ngăn form cũ ghi đè tồn kho vừa thay đổi. |
| vouchers | Giữ kiểu phần trăm, phí vận chuyển và số tiền cố định. PHP kiểm tra ngày, trạng thái và mức tối thiểu. |
| orders | Thêm khóa yêu cầu duy nhất, dấu kiểm nội dung và mã băm phiên khách. Tăng độ dài địa chỉ. Dùng DECIMAL(15,0) cho các khoản tiền lớn. |
| order_items | Lưu thêm thương hiệu và nồng độ bên cạnh tên, dung tích, giá và số lượng tại thời điểm đặt. |
| point_transactions | Thêm hoàn điểm, mã thao tác điều chỉnh và ID Admin. Khóa duy nhất theo người, đơn và loại giao dịch ngăn ghi lặp. |

## Chạy lại kiểm thử

Bài kiểm thử tạo tài khoản, đơn, sản phẩm và cập nhật tồn kho. **Chỉ chạy với CSDL thử riêng**. Sao chép SQL, đổi cả hai chỗ `sillage_db` thành `sillage_qa`, nhập vào CSDL trống. Mở hai cửa sổ PowerShell ở thư mục dự án. Trong mỗi cửa sổ, đặt biến như dưới đây và chạy PHP, đổi cổng cửa sổ thứ hai thành 8085. Dùng cùng máy chủ MySQL và cấu hình kết nối ở cả hai cửa sổ.

```powershell
$env:SILLAGE_DB_NAME = 'sillage_qa'
$env:SILLAGE_REVIEWS_DB = Join-Path $env:TEMP 'sillage-qa-reviews.sqlite'
& 'C:\xampp\php\php.exe' -S 127.0.0.1:8084 -t .
```

Mở cửa sổ thứ ba với Node.js 20 trở lên. [Bài kiểm thử API](tests/integration.mjs) dùng các mô-đun có sẵn của Node.js. Hai tiến trình PHP độc lập cho phép kiểm tra hai khách cùng mua chai cuối.

```powershell
$env:SILLAGE_TEST_DB = 'disposable'
node tests/integration.mjs http://127.0.0.1:8084/ http://127.0.0.1:8085/
```

Bài thử kiểm tra phiên, CSRF, quyền truy cập, sửa giá, tồn kho, giao hàng, voucher, gửi lặp, hoàn điểm, tích điểm, hủy đơn và giới hạn truy cập đơn khách. Để thử giao diện, mở hai hồ sơ trình duyệt. Đăng ký ở A, đăng nhập tài khoản đó ở B, rồi đăng xuất B và vào bằng Admin. Đặt hàng ở A, thay đổi trạng thái ở B, kiểm tra lại tab lịch sử tại A. Thử ngừng bán sản phẩm và đối chiếu tên, giá trong đơn cũ. Kiểm tra yêu thích sau tải lại, ảnh và video khi rê chuột, bình luận và điểm sao ở cả hai hồ sơ.

Có thể tự động hóa phần kiểm thử hai phiên bằng [tests/browser.cjs](tests/browser.cjs). Cần Google Chrome và thư viện Playwright cho Node.js. Trong môi trường kiểm thử với biến `SILLAGE_TEST_DB` đã đặt ở trên, chạy các lệnh sau. Bài thử có thay đổi giá và ghi bình luận thử, chỉ dùng với dữ liệu tách riêng.

```powershell
npm.cmd install --no-save --package-lock=false playwright
node tests/browser.cjs http://127.0.0.1:8084/
```
