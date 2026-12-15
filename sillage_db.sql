-- ==========================================================
-- CƠ SỞ DỮ LIỆU: SILLAGE PARFUMERIE (ĐỒ ÁN MÔN IS207 - UIT)
-- ==========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `sillage_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `sillage_db`;

-- ----------------------------------------------------------
-- 1. Bảng người dùng & Thành viên tích điểm (users)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `phone` VARCHAR(20) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `points` INT NOT NULL DEFAULT 50,
  `tier` ENUM('Member', 'Silver', 'Gold') NOT NULL DEFAULT 'Member',
  `city` VARCHAR(100) DEFAULT NULL,
  `district` VARCHAR(100) DEFAULT NULL,
  `ward` VARCHAR(100) DEFAULT NULL,
  `street` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 2. Bảng sản phẩm nước hoa (products)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `brand` VARCHAR(100) NOT NULL,
  `origin` VARCHAR(100) NOT NULL,
  `scent_family` VARCHAR(80) NOT NULL,
  `concentration` VARCHAR(50) NOT NULL,
  `volume_ml` INT NOT NULL DEFAULT 100,
  `price` DECIMAL(12, 0) NOT NULL,
  `rating` DECIMAL(2, 1) NOT NULL DEFAULT 4.8,
  `review_count` INT NOT NULL DEFAULT 15,
  `image_url` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `stock` INT NOT NULL DEFAULT 25,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 3. Bảng mã giảm giá (vouchers)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `vouchers`;
CREATE TABLE `vouchers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `discount_type` ENUM('percent', 'shipping', 'fixed') NOT NULL,
  `discount_value` DECIMAL(12, 0) NOT NULL,
  `min_order_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `expired_at` DATE DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 4. Bảng đơn hàng (orders)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_code` VARCHAR(30) NOT NULL UNIQUE,
  `user_id` INT DEFAULT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `customer_email` VARCHAR(120) NOT NULL,
  `shipping_address` VARCHAR(255) NOT NULL,
  `shipping_method` ENUM('standard', 'express') NOT NULL DEFAULT 'standard',
  `shipping_fee` DECIMAL(12, 0) NOT NULL DEFAULT 35000,
  `payment_method` ENUM('cod', 'vietqr', 'vnpay') NOT NULL DEFAULT 'cod',
  `voucher_code` VARCHAR(50) DEFAULT NULL,
  `discount_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
  `points_used` INT NOT NULL DEFAULT 0,
  `points_discount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
  `points_earned` INT NOT NULL DEFAULT 0,
  `subtotal` DECIMAL(12, 0) NOT NULL,
  `total_amount` DECIMAL(12, 0) NOT NULL,
  `gift_wrap` TINYINT(1) NOT NULL DEFAULT 0,
  `gift_message` VARCHAR(255) DEFAULT NULL,
  `samples_selected` VARCHAR(255) DEFAULT NULL,
  `note` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Chờ xác nhận', 'Đang giao hàng', 'Hoàn thành', 'Đã hủy') NOT NULL DEFAULT 'Chờ xác nhận',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 5. Bảng chi tiết đơn hàng (order_items)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT DEFAULT NULL,
  `product_name` VARCHAR(150) NOT NULL,
  `volume_ml` INT NOT NULL,
  `unit_price` DECIMAL(12, 0) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `line_total` DECIMAL(12, 0) NOT NULL,
  CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_items_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 6. Bảng lịch sử tích điểm & đổi điểm (point_transactions)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS `point_transactions`;
CREATE TABLE `point_transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `order_code` VARCHAR(30) DEFAULT NULL,
  `change_amount` INT NOT NULL,
  `transaction_type` ENUM('welcome', 'earn', 'redeem', 'admin_adjust') NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_points_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- DỮ LIỆU MẪU (SEED DATA)
-- ==========================================================

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password`, `role`, `points`, `tier`, `city`, `district`, `ward`, `street`) VALUES
(1, 'Quản trị viên Sillage', 'admin@sillage.vn', '0901000111', 'admin123', 'admin', 0, 'Gold', 'TP. Hồ Chí Minh', 'Quận 1', 'Phường Bến Nghé', '12 Đồng Khởi'),
(2, 'Nguyễn Minh Anh', 'khachhang@sillage.vn', '0912345678', '123456', 'user', 420, 'Silver', 'TP. Hồ Chí Minh', 'Quận 12', 'Phường Đông Hưng Thuận', '45 Trường Chinh'),
(3, 'Trần Hoàng Nam', 'hoangnam@gmail.com', '0987654321', '123456', 'user', 150, 'Member', 'Bà Rịa - Vũng Tàu', 'TP. Vũng Tàu', 'Phường Thắng Tam', '88 Thùy Vân');

INSERT INTO `products` (`id`, `slug`, `name`, `brand`, `origin`, `scent_family`, `concentration`, `volume_ml`, `price`, `rating`, `review_count`, `image_url`, `description`, `stock`) VALUES
(1, 'coco-mademoiselle', 'Coco Mademoiselle', 'CHANEL', 'Pháp · Paris', 'Floral', 'Eau de Parfum', 100, 4250000, 4.9, 32, 'assets/images/products/coco-mademoiselle.jpg', 'Hương cam tươi mát kết hợp hoa hồng tháng Năm và hoắc hương tinh tế.', 20),
(2, 'sauvage-edp', 'Sauvage Eau de Parfum', 'DIOR', 'Pháp · Paris', 'Fresh', 'Eau de Parfum', 100, 3850000, 4.8, 28, 'assets/images/products/sauvage-edp.jpg', 'Cam Bergamot Calabria hòa quyện tiêu Tứ Xuyên và hương vani Papua ấm áp.', 25),
(3, 'libre-edp', 'Libre Eau de Parfum', 'YVES SAINT LAURENT', 'Pháp · Paris', 'Floral Amber', 'Eau de Parfum', 90, 3690000, 4.9, 21, 'assets/images/products/libre-edp.jpg', 'Oải hương Pháp thanh lịch đối lập cùng hoa cam Maroc quyến rũ.', 18),
(4, 'by-the-fireplace', 'By the Fireplace', 'MAISON MARGIELA', 'Pháp · Paris', 'Woody', 'Eau de Toilette', 100, 3950000, 4.8, 17, 'assets/images/products/by-the-fireplace.jpg', 'Hương hạt dẻ nướng, gỗ tuyết tùng và khói củi ấm áp bên lò sưởi mùa đông.', 15),
(5, 'santal-33', 'Santal 33', 'LE LABO', 'Hoa Kỳ · New York', 'Woody', 'Eau de Parfum', 100, 5450000, 4.9, 41, 'assets/images/products/santal-33.jpg', 'Gỗ đàn hương Úc, bạch đậu khấu, hoa diên vĩ và da thuộc đặc trưng.', 12),
(6, 'black-orchid', 'Black Orchid', 'TOM FORD', 'Hoa Kỳ · New York', 'Floral Amber', 'Eau de Parfum', 100, 4650000, 4.7, 19, 'assets/images/products/black-orchid.jpg', 'Phong lan đen huyền bí hòa cùng nấm truffle, sô-cô-la đen và trầm hương.', 14),
(7, 'acqua-di-gio', 'Acqua di Giò', 'GIORGIO ARMANI', 'Ý · Milan', 'Fresh', 'Eau de Toilette', 100, 2950000, 4.8, 36, 'assets/images/products/acqua-di-gio.jpg', 'Hương biển Địa Trung Hải thanh khiết, chanh xanh và gỗ tuyết tùng.', 30),
(8, 'good-girl', 'Good Girl', 'CAROLINA HERRERA', 'Hoa Kỳ · New York', 'Floral Amber', 'Eau de Parfum', 80, 3450000, 4.8, 24, 'assets/images/products/good-girl.jpg', 'Hoa huệ trắng, nhài Sambac kết hợp đậu Tonka rang và ca cao.', 22),
(9, 'bleu-de-chanel', 'Bleu de Chanel', 'CHANEL', 'Pháp · Paris', 'Woody', 'Eau de Parfum', 100, 4150000, 4.9, 45, 'assets/images/products/bleu-de-chanel.jpg', 'Hương gỗ thơm nam tính kết hợp bưởi hồng, gừng và hổ phách.', 19),
(10, 'baccarat-rouge-540', 'Baccarat Rouge 540', 'MAISON FRANCIS KURKDJIAN', 'Pháp · Paris', 'Floral Amber', 'Eau de Parfum', 70, 6850000, 5.0, 29, 'assets/images/products/baccarat-rouge-540.jpg', 'Nhụy hoa nghệ tây, long diên hương và nhựa thông tuyết tùng sang trọng.', 10),
(11, 'wood-sage-sea-salt', 'Wood Sage & Sea Salt', 'JO MALONE LONDON', 'Anh · London', 'Fresh', 'Cologne', 100, 3550000, 4.7, 16, 'assets/images/products/wood-sage-sea-salt.jpg', 'Muối biển khoáng đạt hòa quyện lá xô thơm và hạt vông vang.', 20),
(12, 'delina-edp', 'Delina Eau de Parfum', 'PARFUMS DE MARLY', 'Pháp · Paris', 'Floral', 'Eau de Parfum', 75, 5600000, 4.9, 27, 'assets/images/products/delina-edp.jpg', 'Hoa hồng Thổ Nhĩ Kỳ, vải thiều mọng nước, đại hoàng và xạ hương trắng.', 13);

INSERT INTO `vouchers` (`code`, `discount_type`, `discount_value`, `min_order_amount`, `is_active`, `expired_at`) VALUES
('SILLAGE10', 'percent', 10, 1000000, 1, '2027-12-31'),
('FREESHIP', 'shipping', 60000, 0, 1, '2027-12-31');

INSERT INTO `orders` (`id`, `order_code`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `shipping_method`, `shipping_fee`, `payment_method`, `voucher_code`, `discount_amount`, `points_used`, `points_discount`, `points_earned`, `subtotal`, `total_amount`, `gift_wrap`, `gift_message`, `samples_selected`, `note`, `status`, `created_at`) VALUES
(1, 'SLG-202601', 2, 'Nguyễn Minh Anh', '0912345678', 'khachhang@sillage.vn', '45 Trường Chinh, Phường Đông Hưng Thuận, Quận 12, TP. Hồ Chí Minh', 'standard', 35000, 'vietqr', 'SILLAGE10', 425000, 0, 0, 382, 4250000, 3860000, 1, 'Chúc mừng sinh nhật!', 'Santal 33 (2ml), Libre (2ml)', 'Đóng gói chống sốc kỹ', 'Hoàn thành', '2026-12-10 14:30:00'),
(2, 'SLG-202602', 3, 'Trần Hoàng Nam', '0987654321', 'hoangnam@gmail.com', '88 Thùy Vân, Phường Thắng Tam, TP. Vũng Tàu, Bà Rịa - Vũng Tàu', 'standard', 0, 'cod', NULL, 0, 50, 5000, 545, 5450000, 5445000, 0, NULL, 'Sauvage EDP (2ml)', 'Giao giờ hành chính', 'Đang giao hàng', '2026-12-14 09:15:00');

INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `volume_ml`, `unit_price`, `quantity`, `line_total`) VALUES
(1, 1, 'Coco Mademoiselle', 100, 4250000, 1, 4250000),
(2, 5, 'Santal 33', 100, 5450000, 1, 5450000);

INSERT INTO `point_transactions` (`user_id`, `order_code`, `change_amount`, `transaction_type`, `description`, `created_at`) VALUES
(2, NULL, 50, 'welcome', 'Tặng điểm chào mừng thành viên mới', '2026-12-01 08:00:00'),
(2, 'SLG-202601', 382, 'earn', 'Tích điểm đơn hàng #SLG-202601', '2026-12-10 14:30:00'),
(3, NULL, 50, 'welcome', 'Tặng điểm chào mừng thành viên mới', '2026-12-12 10:00:00'),
(3, 'SLG-202602', -50, 'redeem', 'Sử dụng điểm giảm giá đơn hàng #SLG-202602', '2026-12-14 09:15:00');

SET FOREIGN_KEY_CHECKS = 1;