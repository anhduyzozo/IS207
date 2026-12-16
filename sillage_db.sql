-- ==========================================================
-- CƠ SỞ DỮ LIỆU: SILLAGE PARFUMERIE (ĐỒ ÁN MÔN IS207 - UIT)
-- ==========================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `sillage_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `sillage_db`;

-- ----------------------------------------------------------
-- 1. Bảng người dùng & Thành viên tích điểm (users)
-- ----------------------------------------------------------
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `phone` VARCHAR(20) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `points` INT NOT NULL DEFAULT 50,
  lifetime_points INT NOT NULL DEFAULT 50,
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
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `brand` VARCHAR(100) NOT NULL,
  `origin` VARCHAR(100) NOT NULL,
  `scent_family` VARCHAR(80) NOT NULL,
  `concentration` VARCHAR(50) NOT NULL,
  `volume_ml` INT NOT NULL DEFAULT 100,
  `price` DECIMAL(15, 0) NOT NULL,
  `rating` DECIMAL(2, 1) NOT NULL DEFAULT 4.8,
  `review_count` INT NOT NULL DEFAULT 15,
  `image_url` VARCHAR(255) NOT NULL,
  `description` TEXT,
  category VARCHAR(40) NOT NULL,
  region VARCHAR(40) NOT NULL,
  audience VARCHAR(40) NOT NULL,
  badge VARCHAR(80) NOT NULL DEFAULT '',
  search_text TEXT NOT NULL,
  media JSON NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  version INT NOT NULL DEFAULT 1,
  `stock` INT NOT NULL DEFAULT 25,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 3. Bảng mã giảm giá (vouchers)
-- ----------------------------------------------------------
CREATE TABLE `vouchers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `discount_type` ENUM('percent', 'shipping', 'fixed') NOT NULL,
  `discount_value` DECIMAL(15, 0) NOT NULL,
  `min_order_amount` DECIMAL(15, 0) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `expired_at` DATE DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 4. Bảng đơn hàng (orders)
-- ----------------------------------------------------------
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_code` VARCHAR(30) NOT NULL UNIQUE,
  `user_id` INT DEFAULT NULL,
  request_key CHAR(64) NOT NULL UNIQUE,
  request_hash CHAR(64) NOT NULL,
  guest_hash CHAR(64) DEFAULT NULL,
  INDEX guest_orders (guest_hash),
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `customer_email` VARCHAR(120) NOT NULL,
  `shipping_address` VARCHAR(600) NOT NULL,
  `shipping_method` ENUM('standard', 'express') NOT NULL DEFAULT 'standard',
  `shipping_fee` DECIMAL(15, 0) NOT NULL DEFAULT 35000,
  `payment_method` ENUM('cod', 'vietqr', 'vnpay') NOT NULL DEFAULT 'cod',
  `voucher_code` VARCHAR(50) DEFAULT NULL,
  `discount_amount` DECIMAL(15, 0) NOT NULL DEFAULT 0,
  `points_used` INT NOT NULL DEFAULT 0,
  `points_discount` DECIMAL(15, 0) NOT NULL DEFAULT 0,
  `points_earned` INT NOT NULL DEFAULT 0,
  `subtotal` DECIMAL(15, 0) NOT NULL,
  `total_amount` DECIMAL(15, 0) NOT NULL,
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
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT DEFAULT NULL,
  brand VARCHAR(100) NOT NULL,
  concentration VARCHAR(50) NOT NULL,
  `product_name` VARCHAR(150) NOT NULL,
  `volume_ml` INT NOT NULL,
  `unit_price` DECIMAL(15, 0) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `line_total` DECIMAL(15, 0) NOT NULL,
  CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_items_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- 6. Bảng lịch sử tích điểm & đổi điểm (point_transactions)
-- ----------------------------------------------------------
CREATE TABLE `point_transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `order_code` VARCHAR(30) DEFAULT NULL,
  `change_amount` INT NOT NULL,
  `transaction_type` ENUM('welcome', 'earn', 'redeem', 'admin_adjust', 'refund') NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  adjustment_key CHAR(64) UNIQUE,
  admin_id INT DEFAULT NULL,
  UNIQUE KEY one_movement_per_order(user_id, order_code, transaction_type),
  CONSTRAINT fk_points_admin FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT `fk_points_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- Cài mới vào CSDL trống. Không xóa bảng hoặc dữ liệu hiện có.
START TRANSACTION;
INSERT INTO users (id,full_name,email,phone,password,role,points,lifetime_points) VALUES
(1,'SILLAGE Admin','admin@sillage.vn','0901000111','$2y$10$cWRf3unu.EKPpTiz/Tolg.ybl8Z2v8EvuTIOJih9igrgMXhLH6.4y','admin',0,0),
(2,'Minh Anh','khachhang@sillage.vn','0912345678','$2y$10$f1uj2qqDF/f/RE/6g.Yq9ObCPWbL9EhuH/VtkVx725xktulDrqzRC','user',150,150);

INSERT INTO point_transactions (user_id,change_amount,transaction_type,description)
VALUES (2,150,'welcome','Điểm khởi tạo tài khoản mẫu');

INSERT INTO vouchers (code,discount_type,discount_value,min_order_amount,expired_at) VALUES
('SILLAGE10','percent',10,1000000,'2027-12-31'),
('FREESHIP','shipping',60000,0,'2027-12-31');

INSERT INTO products (slug,name,brand,origin,scent_family,concentration,volume_ml,price,rating,review_count,image_url,description,stock,category,region,audience,badge,search_text,media) VALUES
('chanel-100-ml-floral-eau-de-parfum-coco-mademoiselle', 'Coco Mademoiselle', 'CHANEL', 'PHÁP · PARIS', 'FLORAL', 'EAU DE PARFUM', 100, 4250000, 4.9, 32, 'assets/images/COCOMADEMOISELLE121.avif', 'Hoa cam, hoa hồng và hoắc hương', 20, 'floral', 'europe', 'Nữ', 'ĐƯỢC YÊU THÍCH', 'Chanel Coco Mademoiselle Pháp Paris hoa cam hoa hồng patchouli floral', '{"tone":"tone-blush","bottleClasses":["bottle-square","bottle-clear"],"label":"COCO\\nMADEMOISELLE","labelSub":"","photos":["assets/images/gallery/COCOMADEMOISELLE121-1.webp","assets/images/gallery/COCOMADEMOISELLE121-2.webp","assets/images/gallery/COCOMADEMOISELLE121-3.webp","assets/images/gallery/COCOMADEMOISELLE121-4.webp"],"clip":"assets/previews/COCOMADEMOISELLE121.mp4"}'),
('dior-100-ml-fresh-eau-de-parfum-sauvage-eau-de-parfum', 'Sauvage Eau de Parfum', 'DIOR', 'PHÁP · PARIS', 'FRESH', 'EAU DE PARFUM', 100, 3850000, 4.8, 28, 'assets/images/catalog/sauvage-edp.webp', 'Cam bergamot, tiêu và ambroxan', 25, 'fresh', 'europe', 'Nam', 'BESTSELLER', 'Dior Sauvage Pháp tươi mát bergamot ambroxan', '{"tone":"tone-blue","bottleClasses":["bottle-round","bottle-navy"],"label":"SAUVAGE","labelSub":"DIOR","photos":["assets/images/gallery/sauvage-edp-1.webp","assets/images/gallery/sauvage-edp-2.webp","assets/images/gallery/sauvage-edp-3.webp"],"clip":"assets/previews/sauvage-edp.mp4"}'),
('yves-saint-laurent-90-ml-floral-amber-eau-de-parfum-libre-eau-de-parfum', 'Libre Eau de Parfum', 'YVES SAINT LAURENT', 'PHÁP · PARIS', 'FLORAL AMBER', 'EAU DE PARFUM', 90, 3690000, 4.9, 21, 'assets/images/catalog/ysl-libre.webp', 'Oải hương, hoa cam và vani', 18, 'floral', 'europe', 'Nữ', 'MỚI', 'Yves Saint Laurent Libre Pháp lavender hoa cam vanilla hoa', '{"tone":"tone-gold","bottleClasses":["bottle-square","bottle-amber"],"label":"LIBRE","labelSub":"YSL","photos":["assets/images/gallery/ysl-libre-1.webp","assets/images/gallery/ysl-libre-2.webp","assets/images/gallery/ysl-libre-3.webp","assets/images/gallery/ysl-libre-4.webp"],"clip":"assets/previews/ysl-libre.mp4"}'),
('maison-margiela-100-ml-woody-eau-de-toilette-by-the-fireplace', 'By the Fireplace', 'MAISON MARGIELA', 'PHÁP · PARIS', 'WOODY', 'EAU DE TOILETTE', 100, 3950000, 4.8, 17, 'assets/images/catalog/replica-by-the-fireplace.webp', 'Hạt dẻ, gỗ khói và vani', 15, 'woody', 'europe', 'Unisex', '', 'Maison Margiela Replica By the Fireplace Pháp gỗ vanilla khói', '{"tone":"tone-cocoa","bottleClasses":["bottle-clear","bottle-label"],"label":"REPLICA","labelSub":"BY THE FIREPLACE","photos":["assets/images/gallery/replica-by-the-fireplace-1.webp","assets/images/gallery/replica-by-the-fireplace-2.webp"],"clip":"assets/previews/replica-by-the-fireplace.mp4"}'),
('le-labo-100-ml-woody-eau-de-parfum-santal-33', 'Santal 33', 'LE LABO', 'HOA KỲ · NEW YORK', 'WOODY', 'EAU DE PARFUM', 100, 7250000, 4.9, 24, 'assets/images/catalog/santal-33.webp', 'Đàn hương, da thuộc và diên vĩ', 12, 'woody', 'america', 'Unisex', '', 'Le Labo Santal 33 Hoa Kỳ New York gỗ đàn hương da thuộc', '{"tone":"tone-sage","bottleClasses":["bottle-label","bottle-green"],"label":"LE LABO","labelSub":"SANTAL 33","photos":["assets/images/gallery/santal-33-1.webp","assets/images/gallery/santal-33-2.webp","assets/images/gallery/santal-33-3.webp"],"clip":"assets/previews/santal-33.mp4"}'),
('tom-ford-100-ml-oriental-eau-de-parfum-black-orchid', 'Black Orchid', 'TOM FORD', 'HOA KỲ · NEW YORK', 'ORIENTAL', 'EAU DE PARFUM', 100, 5850000, 4.8, 19, 'assets/images/catalog/black-orchid-edp.webp', 'Phong lan đen, nấm truffle và hoắc hương', 14, 'oriental', 'america', 'Unisex', 'SIGNATURE', 'Tom Ford Black Orchid Hoa Kỳ New York phương Đông truffle orchid', '{"tone":"tone-plum","bottleClasses":["bottle-ribbed","bottle-black"],"label":"TOM FORD","labelSub":"BLACK ORCHID","photos":["assets/images/gallery/black-orchid-edp-1.webp","assets/images/gallery/black-orchid-edp-2.webp","assets/images/gallery/black-orchid-edp-3.webp"],"clip":"assets/previews/black-orchid-edp.mp4"}'),
('giorgio-armani-100-ml-aquatic-eau-de-toilette-acqua-di-gio', 'Acqua di Giò', 'GIORGIO ARMANI', 'Ý · MILAN', 'AQUATIC', 'EAU DE TOILETTE', 100, 3150000, 4.7, 16, 'assets/images/catalog/acqua-di-gio-pour-homme.webp', 'Hương biển, cam chanh và gỗ tuyết tùng', 30, 'fresh', 'europe', 'Nam', '', 'Acqua di Gio Giorgio Armani Ý Italy tươi mát biển citrus', '{"tone":"tone-aqua","bottleClasses":["bottle-round","bottle-aqua"],"label":"ACQUA\\nDI GIÒ","labelSub":"","photos":["assets/images/gallery/acqua-di-gio-pour-homme-1.webp","assets/images/gallery/acqua-di-gio-pour-homme-2.webp","assets/images/gallery/acqua-di-gio-pour-homme-3.webp"],"clip":"assets/previews/acqua-di-gio-pour-homme.mp4"}'),
('carolina-herrera-80-ml-oriental-floral-eau-de-parfum-good-girl', 'Good Girl', 'CAROLINA HERRERA', 'HOA KỲ · NEW YORK', 'ORIENTAL FLORAL', 'EAU DE PARFUM', 80, 3490000, 4.8, 22, 'assets/images/catalog/good-girl.webp', 'Hoa nhài, đậu tonka và ca cao', 22, 'oriental', 'america', 'Nữ', '', 'Carolina Herrera Good Girl Hoa Kỳ New York jasmine tonka phương Đông', '{"tone":"tone-rose","bottleClasses":["bottle-heel"],"label":"GOOD\\nGIRL","labelSub":"","photos":["assets/images/gallery/good-girl-1.webp","assets/images/gallery/good-girl-2.webp","assets/images/gallery/good-girl-3.webp"],"clip":"assets/previews/good-girl.mp4"}'),
('versace-100-ml-fresh-eau-de-toilette-versace-pour-homme', 'Versace Pour Homme', 'VERSACE', 'Ý · MILAN', 'FRESH', 'EAU DE TOILETTE', 100, 2150000, 4.7, 18, 'assets/images/catalog/versace-pour-homme-edt.webp', 'Cam chanh, bergamot và hương hoa', 25, 'fresh', 'europe', 'Nam', 'NAM', 'Versace Pour Homme EDT Ý Milan citrus bergamot hoa hương nam', '{"tone":"tone-aqua","bottleClasses":["bottle-square","bottle-clear"],"label":"VERSACE","labelSub":"POUR HOMME","photos":["assets/images/gallery/versace-pour-homme-edt-1.webp","assets/images/gallery/versace-pour-homme-edt-2.webp","assets/images/gallery/versace-pour-homme-edt-3.webp"],"clip":"assets/previews/versace-pour-homme-edt.mp4"}'),
('lalique-100-ml-woody-eau-de-toilette-encre-noire', 'Encre Noire', 'LALIQUE', 'PHÁP · PARIS', 'WOODY', 'EAU DE TOILETTE', 100, 2650000, 4.8, 26, 'assets/images/catalog/encre-noire.webp', 'Cỏ hương bài, cây bách và gỗ', 25, 'woody', 'europe', 'Nam', 'NAM', 'Lalique Encre Noire Homme EDT Pháp woody vetiver gỗ vetiver', '{"tone":"tone-sage","bottleClasses":["bottle-label","bottle-green"],"label":"LALIQUE","labelSub":"ENCRE NOIRE","photos":["assets/images/gallery/encre-noire-1.webp","assets/images/gallery/encre-noire-2.webp","assets/images/gallery/encre-noire-3.webp"],"clip":"assets/previews/encre-noire.mp4"}'),
('jean-paul-gaultier-125-ml-oriental-eau-de-parfum-le-male-le-parfum', 'Le Male Le Parfum', 'JEAN PAUL GAULTIER', 'PHÁP · PARIS', 'ORIENTAL', 'EAU DE PARFUM', 125, 3450000, 4.9, 31, 'assets/images/catalog/le-male-le-parfum.webp', 'Bạch đậu khấu, oải hương và vani', 25, 'oriental', 'europe', 'Nam', 'NAM', 'Jean Paul Gaultier Le Male Le Parfum Pháp Paris vanilla đinh hương phương Đông nam', '{"tone":"tone-gold","bottleClasses":["bottle-round","bottle-amber"],"label":"JEAN PAUL","labelSub":"LE MALE","photos":["assets/images/gallery/le-male-le-parfum-1.webp","assets/images/gallery/le-male-le-parfum-2.webp","assets/images/gallery/le-male-le-parfum-3.webp"],"clip":"assets/previews/le-male-le-parfum.mp4"}'),
('parfums-de-marly-75-ml-floral-eau-de-parfum-delina', 'Delina', 'PARFUMS DE MARLY', 'PHÁP · PARIS', 'FLORAL', 'EAU DE PARFUM', 75, 6950000, 4.9, 29, 'assets/images/catalog/parfums-de-marly-delina.webp', 'Hoa hồng, quả vải và đại hoàng', 13, 'floral', 'europe', 'Nữ', 'ĐANG THỊNH HÀNH', 'Parfums de Marly Delina EDP Pháp floral hoa hồng litchi nữ', '{"tone":"tone-rose","bottleClasses":["bottle-square","bottle-clear"],"label":"PARFUMS","labelSub":"DELINA","photos":["assets/images/gallery/parfums-de-marly-delina-1.webp","assets/images/gallery/parfums-de-marly-delina-2.webp","assets/images/gallery/parfums-de-marly-delina-3.webp"],"clip":"assets/previews/parfums-de-marly-delina.mp4"}'),
('jo-malone-london-100-ml-floral-cologne-peony-blush-suede', 'Peony & Blush Suede', 'JO MALONE LONDON', 'ANH · LONDON', 'FLORAL', 'COLOGNE', 100, 4150000, 4.8, 24, 'assets/images/catalog/peony-blush-suede.webp', 'Hoa mẫu đơn, táo đỏ và da lộn', 25, 'unisex', 'europe', 'Unisex', 'UNISEX', 'Jo Malone Peony Blush Suede Cologne London Anh hoa mẫu đơn da lộn unisex', '{"tone":"tone-blush","bottleClasses":["bottle-square","bottle-clear"],"label":"JO MALONE","labelSub":"PEONY & BLUSH","photos":["assets/images/gallery/peony-blush-suede-1.webp","assets/images/gallery/peony-blush-suede-2.webp"],"clip":"assets/previews/peony-blush-suede.mp4"}'),
('jean-paul-gaultier-80-ml-floral-eau-de-parfum-so-scandal', 'So Scandal', 'JEAN PAUL GAULTIER', 'PHÁP · PARIS', 'FLORAL', 'EAU DE PARFUM', 80, 2950000, 4.8, 20, 'assets/images/catalog/jean-paul-gaultier-so-scandal.webp', 'Hoa cam, hoa nhài và hoa huệ', 25, 'floral', 'europe', 'Nữ', 'NỮ', 'Jean Paul Gaultier So Scandal EDP Pháp Paris hoa trà mật ong nữ', '{"tone":"tone-plum","bottleClasses":["bottle-heel"],"label":"JEAN PAUL","labelSub":"SO SCANDAL","photos":["assets/images/gallery/jean-paul-gaultier-so-scandal-1.webp","assets/images/gallery/jean-paul-gaultier-so-scandal-2.webp","assets/images/gallery/jean-paul-gaultier-so-scandal-3.webp","assets/images/gallery/jean-paul-gaultier-so-scandal-4.webp"],"clip":"assets/previews/jean-paul-gaultier-so-scandal.mp4"}'),
('maison-margiela-100-ml-woody-eau-de-toilette-replica-autumn-vibes', 'Replica Autumn Vibes', 'MAISON MARGIELA', 'PHÁP · PARIS', 'WOODY', 'EAU DE TOILETTE', 100, 3850000, 4.7, 15, 'assets/images/catalog/autumn-vibes.webp', 'Lá phong, tiêu hồng và gỗ tuyết tùng', 25, 'unisex', 'europe', 'Unisex', 'UNISEX', 'Maison Martin Margiela Replica Autumn Vibes EDT unisex gỗ thu lá đỏ thông', '{"tone":"tone-cocoa","bottleClasses":["bottle-label","bottle-green"],"label":"REPLICA","labelSub":"AUTUMN VIBES","photos":["assets/images/gallery/autumn-vibes-1.webp","assets/images/gallery/autumn-vibes-2.webp","assets/images/gallery/autumn-vibes-3.webp"],"clip":"assets/previews/autumn-vibes.mp4"}'),
('maison-margiela-30-ml-unisex-mini-eau-de-toilette-replica-beach-walk-30-ml', 'Replica Beach Walk 30 ml', 'MAISON MARGIELA', 'PHÁP · PARIS', 'UNISEX', 'MINI EAU DE TOILETTE', 30, 1650000, 4.8, 14, 'assets/images/catalog/replica-beach-walk.webp', 'Hương biển, dừa và cam bergamot', 25, 'small', 'europe', 'Unisex', 'DUNG TÍCH NHỎ', 'Maison Margiela Replica Beach Walk dung tích nhỏ 30 ml mini EDT unisex biển', '{"tone":"tone-aqua","bottleClasses":["bottle-clear","bottle-label"],"label":"REPLICA","labelSub":"BEACH WALK · 30 ML","photos":["assets/images/gallery/replica-beach-walk-1.webp","assets/images/gallery/replica-beach-walk-2.webp","assets/images/gallery/replica-beach-walk-3.webp"],"clip":"assets/previews/replica-beach-walk.mp4"}'),
('hermes-100-ml-woody-eau-de-toilette-terre-d-hermes', 'Terre d’Hermès', 'HERMÈS', 'Pháp', 'WOODY', 'EAU DE TOILETTE', 100, 2900000, 0, 0, 'assets/images/catalog/nuoc-hoa-terre-dhermes.webp', 'Cam đắng, tiêu hồng và cỏ hương bài', 25, 'woody', 'europe', 'Nam', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Terre d’Hermès","labelSub":"","photos":["assets/images/gallery/nuoc-hoa-terre-dhermes-1.webp","assets/images/gallery/nuoc-hoa-terre-dhermes-2.webp","assets/images/gallery/nuoc-hoa-terre-dhermes-3.webp"],"clip":"assets/previews/nuoc-hoa-terre-dhermes.mp4"}'),
('lancome-100-ml-floral-eau-de-parfum-la-vie-est-belle', 'La Vie Est Belle', 'LANCÔME', 'Pháp', 'FLORAL', 'EAU DE PARFUM', 100, 2650000, 0, 0, 'assets/images/catalog/la-vie-est-belle.webp', 'Lê, hoa diên vĩ và vani', 25, 'floral', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"La Vie Est Belle","labelSub":"","photos":["assets/images/gallery/la-vie-est-belle-1.webp","assets/images/gallery/la-vie-est-belle-2.webp","assets/images/gallery/la-vie-est-belle-3.webp","assets/images/gallery/la-vie-est-belle-4.webp"],"clip":"assets/previews/la-vie-est-belle.mp4"}'),
('jo-malone-london-30-ml-fresh-cologne-wood-sage-sea-salt', 'Wood Sage & Sea Salt', 'JO MALONE LONDON', 'Anh', 'FRESH', 'COLOGNE', 30, 1590000, 0, 0, 'assets/images/catalog/wood-sage-sea-salt.webp', 'Muối biển, xô thơm và bưởi', 20, 'fresh', 'europe', 'Unisex', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Wood Sage & Sea Salt","labelSub":"","photos":["assets/images/gallery/wood-sage-sea-salt-1.webp","assets/images/gallery/wood-sage-sea-salt-2.webp","assets/images/gallery/wood-sage-sea-salt-3.webp"],"clip":"assets/previews/wood-sage-sea-salt.mp4"}'),
('yves-saint-laurent-90-ml-oriental-eau-de-parfum-black-opium', 'Black Opium', 'YVES SAINT LAURENT', 'Pháp', 'ORIENTAL', 'EAU DE PARFUM', 90, 3290000, 0, 0, 'assets/images/catalog/black-opium-edp.webp', 'Cà phê, hoa nhài và vani', 25, 'oriental', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Black Opium","labelSub":"","photos":["assets/images/gallery/black-opium-edp-1.webp","assets/images/gallery/black-opium-edp-2.webp","assets/images/gallery/black-opium-edp-3.webp","assets/images/gallery/black-opium-edp-4.webp"],"clip":"assets/previews/black-opium-edp.mp4"}'),
('versace-100-ml-fresh-eau-de-toilette-eros', 'Eros', 'VERSACE', 'Ý', 'FRESH', 'EAU DE TOILETTE', 100, 2090000, 0, 0, 'assets/images/catalog/nuoc-hoa-versace-eros.webp', 'Bạc hà, táo xanh và vani', 25, 'fresh', 'europe', 'Nam', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Eros","labelSub":"","photos":["assets/images/gallery/nuoc-hoa-versace-eros-1.webp","assets/images/gallery/nuoc-hoa-versace-eros-2.webp","assets/images/gallery/nuoc-hoa-versace-eros-3.webp"],"clip":"assets/previews/nuoc-hoa-versace-eros.mp4"}'),
('dior-100-ml-floral-eau-de-toilette-miss-dior-blooming-bouquet', 'Miss Dior Blooming Bouquet', 'DIOR', 'Pháp', 'FLORAL', 'EAU DE TOILETTE', 100, 3850000, 0, 0, 'assets/images/catalog/miss-dior-blooming-bouquet-edt.webp', 'Quýt hồng, hoa mẫu đơn và xạ hương trắng', 25, 'floral', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Miss Dior Blooming Bouquet","labelSub":"","photos":["assets/images/gallery/miss-dior-blooming-bouquet-edt-1.webp","assets/images/gallery/miss-dior-blooming-bouquet-edt-2.webp","assets/images/gallery/miss-dior-blooming-bouquet-edt-3.webp"],"clip":"assets/previews/miss-dior-blooming-bouquet-edt.mp4"}'),
('byredo-100-ml-woody-eau-de-parfum-gypsy-water', 'Gypsy Water', 'BYREDO', 'Thụy Điển', 'WOODY', 'EAU DE PARFUM', 100, 4700000, 0, 0, 'assets/images/catalog/gypsy-water.webp', 'Bách xù, gỗ thông và đàn hương', 25, 'woody', 'europe', 'Unisex', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Gypsy Water","labelSub":"","photos":["assets/images/gallery/gypsy-water-1.webp","assets/images/gallery/gypsy-water-2.webp","assets/images/gallery/gypsy-water-3.webp"],"clip":"assets/previews/gypsy-water.mp4"}'),
('tom-ford-50-ml-oriental-eau-de-parfum-lost-cherry', 'Lost Cherry', 'TOM FORD', 'Hoa Kỳ', 'ORIENTAL', 'EAU DE PARFUM', 50, 7950000, 0, 0, 'assets/images/catalog/nuoc-hoa-tom-ford-lost-cherry.webp', 'Anh đào, hạnh nhân và đậu tonka', 25, 'oriental', 'america', 'Unisex', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Lost Cherry","labelSub":"","photos":["assets/images/gallery/nuoc-hoa-tom-ford-lost-cherry-1.webp","assets/images/gallery/nuoc-hoa-tom-ford-lost-cherry-2.webp","assets/images/gallery/nuoc-hoa-tom-ford-lost-cherry-3.webp"],"clip":"assets/previews/nuoc-hoa-tom-ford-lost-cherry.mp4"}'),
('marc-jacobs-100-ml-floral-eau-de-toilette-daisy', 'Daisy', 'MARC JACOBS', 'Hoa Kỳ', 'FLORAL', 'EAU DE TOILETTE', 100, 2500000, 0, 0, 'assets/images/catalog/daisy-edt.webp', 'Dâu dại, hoa tím và hoa sơn chi', 25, 'floral', 'america', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Daisy","labelSub":"","photos":["assets/images/gallery/daisy-edt-1.webp","assets/images/gallery/daisy-edt-2.webp"],"clip":"assets/previews/daisy-edt.mp4"}'),
('maison-margiela-100-ml-fresh-eau-de-toilette-replica-sailing-day', 'Replica Sailing Day', 'MAISON MARGIELA', 'Pháp', 'FRESH', 'EAU DE TOILETTE', 100, 3500000, 0, 0, 'assets/images/catalog/replica-sailing-day.webp', 'Nước biển, bách xù và gỗ tuyết tùng', 25, 'fresh', 'europe', 'Unisex', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Replica Sailing Day","labelSub":"","photos":["assets/images/gallery/replica-sailing-day-1.webp","assets/images/gallery/replica-sailing-day-2.webp","assets/images/gallery/replica-sailing-day-3.webp"],"clip":"assets/previews/replica-sailing-day.mp4"}'),
('moschino-100-ml-woody-eau-de-parfum-toy-boy', 'Toy Boy', 'MOSCHINO', 'Ý', 'WOODY', 'EAU DE PARFUM', 100, 1900000, 0, 0, 'assets/images/catalog/moschino-toy-boy.webp', 'Tiêu hồng, hoa hồng và đàn hương', 25, 'woody', 'europe', 'Nam', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Toy Boy","labelSub":"","photos":["assets/images/gallery/moschino-toy-boy-1.webp","assets/images/gallery/moschino-toy-boy-2.webp"],"clip":"assets/previews/moschino-toy-boy.mp4"}'),
('jo-malone-london-30-ml-floral-cologne-english-pear-freesia', 'English Pear & Freesia', 'JO MALONE LONDON', 'Anh', 'FLORAL', 'COLOGNE', 30, 1590000, 0, 0, 'assets/images/catalog/english-pear-freesia.webp', 'Lê chín, lan Nam Phi và hoắc hương', 25, 'floral', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"English Pear & Freesia","labelSub":"","photos":["assets/images/gallery/english-pear-freesia-1.webp","assets/images/gallery/english-pear-freesia-2.webp","assets/images/gallery/english-pear-freesia-3.webp"],"clip":"assets/previews/english-pear-freesia.mp4"}'),
('byredo-100-ml-woody-eau-de-parfum-bal-d-afrique', 'Bal d’Afrique', 'BYREDO', 'Thụy Điển', 'WOODY', 'EAU DE PARFUM', 100, 4700000, 0, 0, 'assets/images/catalog/byredo-bal-dafrique.webp', 'Cam bergamot, hoa tím và cỏ hương bài', 25, 'woody', 'europe', 'Unisex', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Bal d’Afrique","labelSub":"","photos":["assets/images/gallery/byredo-bal-dafrique-1.webp","assets/images/gallery/byredo-bal-dafrique-2.webp","assets/images/gallery/byredo-bal-dafrique-3.webp","assets/images/gallery/byredo-bal-dafrique-4.webp"],"clip":"assets/previews/byredo-bal-dafrique.mp4"}'),
('versace-90-ml-floral-eau-de-toilette-bright-crystal', 'Bright Crystal', 'VERSACE', 'Ý', 'FLORAL', 'EAU DE TOILETTE', 90, 1950000, 0, 0, 'assets/images/catalog/bright-crystal-edt.webp', 'Lựu, yuzu và hoa sen', 25, 'floral', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Bright Crystal","labelSub":"","photos":["assets/images/gallery/bright-crystal-edt-1.webp","assets/images/gallery/bright-crystal-edt-2.webp","assets/images/gallery/bright-crystal-edt-3.webp"],"clip":"assets/previews/bright-crystal-edt.mp4"}'),
('dolce-gabbana-100-ml-fresh-eau-de-toilette-light-blue-pour-femme', 'Light Blue Pour Femme', 'DOLCE & GABBANA', 'Ý', 'FRESH', 'EAU DE TOILETTE', 100, 2190000, 0, 0, 'assets/images/catalog/light-blue-pour-femme.webp', 'Chanh Sicilia, táo xanh và gỗ tuyết tùng', 25, 'fresh', 'europe', 'Nữ', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Light Blue Pour Femme","labelSub":"","photos":["assets/images/gallery/light-blue-pour-femme-1.webp","assets/images/gallery/light-blue-pour-femme-2.webp","assets/images/gallery/light-blue-pour-femme-3.webp"],"clip":"assets/previews/light-blue-pour-femme.mp4"}'),
('versace-100-ml-fresh-eau-de-toilette-dylan-blue-pour-homme', 'Dylan Blue Pour Homme', 'VERSACE', 'Ý', 'FRESH', 'EAU DE TOILETTE', 100, 2250000, 0, 0, 'assets/images/catalog/dylan-blue-edt.webp', 'Bưởi, lá hoa tím và tiêu đen', 25, 'fresh', 'europe', 'Nam', 'MỚI', '', '{"tone":"tone-cocoa","bottleClasses":[],"label":"Dylan Blue Pour Homme","labelSub":"","photos":["assets/images/gallery/dylan-blue-edt-1.webp","assets/images/gallery/dylan-blue-edt-2.webp"],"clip":"assets/previews/dylan-blue-edt.mp4"}');
COMMIT;
