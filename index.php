<?php
require_once __DIR__ . '/connect.php';

$escape = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
};

$products = [
    [
        'name' => 'Coco Mademoiselle',
        'category' => 'floral',
        'region' => 'europe',
        'search' => 'Chanel Coco Mademoiselle Pháp Paris hoa cam hoa hồng patchouli floral',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'ĐƯỢC YÊU THÍCH',
        'tone' => 'tone-blush',
        'bottle' => 'bottle-square bottle-clear',
        'label' => "COCO\nMADEMOISELLE",
        'label_sub' => '',
        'category_label' => 'FLORAL · EAU DE PARFUM',
        'brand' => 'CHANEL · 100 ML',
        'rating' => '4.9',
        'reviews' => '32',
        'price' => '4.250.000₫',
    ],
    [
        'name' => 'Sauvage Eau de Parfum',
        'category' => 'fresh',
        'region' => 'europe',
        'search' => 'Dior Sauvage Pháp tươi mát bergamot ambroxan',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'BESTSELLER',
        'tone' => 'tone-blue',
        'bottle' => 'bottle-round bottle-navy',
        'label' => 'SAUVAGE',
        'label_sub' => 'DIOR',
        'category_label' => 'FRESH · EAU DE PARFUM',
        'brand' => 'DIOR · 100 ML',
        'rating' => '4.8',
        'reviews' => '28',
        'price' => '3.850.000₫',
    ],
    [
        'name' => 'Libre Eau de Parfum',
        'category' => 'floral',
        'region' => 'europe',
        'search' => 'Yves Saint Laurent Libre Pháp lavender hoa cam vanilla hoa',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'MỚI',
        'tone' => 'tone-gold',
        'bottle' => 'bottle-square bottle-amber',
        'label' => 'LIBRE',
        'label_sub' => 'YSL',
        'category_label' => 'FLORAL AMBER · EAU DE PARFUM',
        'brand' => 'YVES SAINT LAURENT · 90 ML',
        'rating' => '4.9',
        'reviews' => '21',
        'price' => '3.690.000₫',
    ],
    [
        'name' => 'By the Fireplace',
        'category' => 'woody',
        'region' => 'europe',
        'search' => 'Maison Margiela Replica By the Fireplace Pháp gỗ vanilla khói',
        'origin' => 'PHÁP · PARIS',
        'badge' => '',
        'tone' => 'tone-cocoa',
        'bottle' => 'bottle-clear bottle-label',
        'label' => 'REPLICA',
        'label_sub' => 'BY THE FIREPLACE',
        'category_label' => 'WOODY · EAU DE TOILETTE',
        'brand' => 'MAISON MARGIELA · 100 ML',
        'rating' => '4.8',
        'reviews' => '17',
        'price' => '3.950.000₫',
    ],
    [
        'name' => 'Santal 33',
        'category' => 'woody',
        'region' => 'america',
        'search' => 'Le Labo Santal 33 Hoa Kỳ New York gỗ đàn hương da thuộc',
        'origin' => 'HOA KỲ · NEW YORK',
        'badge' => '',
        'tone' => 'tone-sage',
        'bottle' => 'bottle-label bottle-green',
        'label' => 'LE LABO',
        'label_sub' => 'SANTAL 33',
        'category_label' => 'WOODY · EAU DE PARFUM',
        'brand' => 'LE LABO · 100 ML',
        'rating' => '4.9',
        'reviews' => '24',
        'price' => '7.250.000₫',
    ],
    [
        'name' => 'Black Orchid',
        'category' => 'oriental',
        'region' => 'america',
        'search' => 'Tom Ford Black Orchid Hoa Kỳ New York phương Đông truffle orchid',
        'origin' => 'HOA KỲ · NEW YORK',
        'badge' => 'SIGNATURE',
        'tone' => 'tone-plum',
        'bottle' => 'bottle-ribbed bottle-black',
        'label' => 'TOM FORD',
        'label_sub' => 'BLACK ORCHID',
        'category_label' => 'ORIENTAL · EAU DE PARFUM',
        'brand' => 'TOM FORD · 100 ML',
        'rating' => '4.8',
        'reviews' => '19',
        'price' => '5.850.000₫',
    ],
    [
        'name' => 'Acqua di Giò',
        'category' => 'fresh',
        'region' => 'europe',
        'search' => 'Acqua di Gio Giorgio Armani Ý Italy tươi mát biển citrus',
        'origin' => 'Ý · MILAN',
        'badge' => '',
        'tone' => 'tone-aqua',
        'bottle' => 'bottle-round bottle-aqua',
        'label' => "ACQUA\nDI GIÒ",
        'label_sub' => '',
        'category_label' => 'AQUATIC · EAU DE TOILETTE',
        'brand' => 'GIORGIO ARMANI · 100 ML',
        'rating' => '4.7',
        'reviews' => '16',
        'price' => '3.150.000₫',
    ],
    [
        'name' => 'Good Girl',
        'category' => 'oriental',
        'region' => 'america',
        'search' => 'Carolina Herrera Good Girl Hoa Kỳ New York jasmine tonka phương Đông',
        'origin' => 'HOA KỲ · NEW YORK',
        'badge' => '',
        'tone' => 'tone-rose',
        'bottle' => 'bottle-heel',
        'label' => "GOOD\nGIRL",
        'label_sub' => '',
        'category_label' => 'ORIENTAL FLORAL · EAU DE PARFUM',
        'brand' => 'CAROLINA HERRERA · 80 ML',
        'rating' => '4.8',
        'reviews' => '22',
        'price' => '3.490.000₫',
    ],
    [
        'name' => 'Versace Pour Homme',
        'category' => 'fresh',
        'region' => 'europe',
        'search' => 'Versace Pour Homme EDT Ý Milan citrus bergamot hoa hương nam',
        'origin' => 'Ý · MILAN',
        'badge' => 'NAM',
        'tone' => 'tone-aqua',
        'bottle' => 'bottle-square bottle-clear',
        'label' => 'VERSACE',
        'label_sub' => 'POUR HOMME',
        'category_label' => 'FRESH · EAU DE TOILETTE',
        'brand' => 'VERSACE · 100 ML',
        'rating' => '4.7',
        'reviews' => '18',
        'price' => '2.150.000₫',
    ],
    [
        'name' => 'Encre Noire',
        'category' => 'woody',
        'region' => 'europe',
        'search' => 'Lalique Encre Noire Homme EDT Pháp woody vetiver gỗ vetiver',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'NAM',
        'tone' => 'tone-sage',
        'bottle' => 'bottle-label bottle-green',
        'label' => 'LALIQUE',
        'label_sub' => 'ENCRE NOIRE',
        'category_label' => 'WOODY · EAU DE TOILETTE',
        'brand' => 'LALIQUE · 100 ML',
        'rating' => '4.8',
        'reviews' => '26',
        'price' => '2.650.000₫',
    ],
    [
        'name' => 'Le Male Le Parfum',
        'category' => 'oriental',
        'region' => 'europe',
        'search' => 'Jean Paul Gaultier Le Male Le Parfum Pháp Paris vanilla đinh hương phương Đông nam',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'NAM',
        'tone' => 'tone-gold',
        'bottle' => 'bottle-round bottle-amber',
        'label' => 'JEAN PAUL',
        'label_sub' => 'LE MALE',
        'category_label' => 'ORIENTAL · EAU DE PARFUM',
        'brand' => 'JEAN PAUL GAULTIER · 125 ML',
        'rating' => '4.9',
        'reviews' => '31',
        'price' => '3.450.000₫',
    ],
    [
        'name' => 'Delina',
        'category' => 'floral',
        'region' => 'europe',
        'search' => 'Parfums de Marly Delina EDP Pháp floral hoa hồng litchi nữ',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'ĐANG THỊNH HÀNH',
        'tone' => 'tone-rose',
        'bottle' => 'bottle-square bottle-clear',
        'label' => 'PARFUMS',
        'label_sub' => 'DELINA',
        'category_label' => 'FLORAL · EAU DE PARFUM',
        'brand' => 'PARFUMS DE MARLY · 75 ML',
        'rating' => '4.9',
        'reviews' => '29',
        'price' => '6.950.000₫',
    ],
    [
        'name' => 'Peony & Blush Suede',
        'category' => 'unisex',
        'region' => 'europe',
        'search' => 'Jo Malone Peony Blush Suede Cologne London Anh hoa mẫu đơn da lộn unisex',
        'origin' => 'ANH · LONDON',
        'badge' => 'UNISEX',
        'tone' => 'tone-blush',
        'bottle' => 'bottle-square bottle-clear',
        'label' => 'JO MALONE',
        'label_sub' => 'PEONY & BLUSH',
        'category_label' => 'FLORAL · COLOGNE',
        'brand' => 'JO MALONE LONDON · 100 ML',
        'rating' => '4.8',
        'reviews' => '24',
        'price' => '4.150.000₫',
    ],
    [
        'name' => 'So Scandal',
        'category' => 'floral',
        'region' => 'europe',
        'search' => 'Jean Paul Gaultier So Scandal EDP Pháp Paris hoa trà mật ong nữ',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'NỮ',
        'tone' => 'tone-plum',
        'bottle' => 'bottle-heel',
        'label' => 'JEAN PAUL',
        'label_sub' => 'SO SCANDAL',
        'category_label' => 'FLORAL · EAU DE PARFUM',
        'brand' => 'JEAN PAUL GAULTIER · 80 ML',
        'rating' => '4.8',
        'reviews' => '20',
        'price' => '2.950.000₫',
    ],
    [
        'name' => 'Replica Autumn Vibes',
        'category' => 'unisex',
        'region' => 'europe',
        'search' => 'Maison Martin Margiela Replica Autumn Vibes EDT unisex gỗ thu lá đỏ thông',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'UNISEX',
        'tone' => 'tone-cocoa',
        'bottle' => 'bottle-label bottle-green',
        'label' => 'REPLICA',
        'label_sub' => 'AUTUMN VIBES',
        'category_label' => 'WOODY · EAU DE TOILETTE',
        'brand' => 'MAISON MARGIELA · 100 ML',
        'rating' => '4.7',
        'reviews' => '15',
        'price' => '3.850.000₫',
    ],
    [
        'name' => 'Replica Beach Walk 30 ml',
        'category' => 'small',
        'region' => 'europe',
        'search' => 'Maison Margiela Replica Beach Walk dung tích nhỏ 30 ml mini EDT unisex biển',
        'origin' => 'PHÁP · PARIS',
        'badge' => 'DUNG TÍCH NHỎ',
        'tone' => 'tone-aqua',
        'bottle' => 'bottle-clear bottle-label',
        'label' => 'REPLICA',
        'label_sub' => 'BEACH WALK · 30 ML',
        'category_label' => 'UNISEX · MINI EAU DE TOILETTE',
        'brand' => 'MAISON MARGIELA · 30 ML',
        'rating' => '4.8',
        'reviews' => '14',
        'price' => '1.650.000₫',
    ],
];
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#f8f6f1">
  <meta name="description" content="Khám phá nước hoa chọn lọc từ châu Âu và châu Mỹ cùng những câu chuyện hương thơm tại Sillage.">
  <title>Sillage — Nước hoa &amp; câu chuyện hương thơm</title>
  <link rel="stylesheet" href="assets/css/variables.css">
  <link rel="stylesheet" href="assets/css/style.css">
  <script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=" crossorigin="anonymous" defer></script>
  <script src="js/account.js" defer></script>
  <script src="js/product-store.js" defer></script>
  <script src="js/main.js" defer></script>
</head>
<body>
  <div class="announcement">FREESHIP TOÀN QUỐC CHO ĐƠN TỪ 1.500.000₫ <span>✦</span> CAM KẾT NƯỚC HOA CHÍNH HÃNG</div>

  <header class="site-header">
    <div class="container header-main">
      <a class="logo" href="#home" aria-label="Sillage — Trang chủ">SILLAGE<span>®</span></a>
      <form class="search-form" role="search" onsubmit="return false;">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input id="product-search" type="search" placeholder="Tìm tên nước hoa, thương hiệu, nốt hương..." aria-label="Tìm kiếm nước hoa" autocomplete="off" aria-autocomplete="list" aria-controls="search-suggestions" aria-expanded="false">
        <kbd>⌘ K</kbd>
        <div class="search-suggestions" id="search-suggestions" role="listbox" hidden></div>
      </form>
      <div class="header-actions">
        <nav class="nav-links" aria-label="Điều hướng chính">
          <a href="#collections">Bộ sưu tập</a>
          <a href="#products">Nước hoa</a>
          <a href="#stories">Tạp chí hương</a>
        </nav>
        <div class="account-nav" data-account-nav aria-label="Tài khoản"></div>
        <button class="cart-btn" id="cart-toggle" type="button" aria-live="polite" aria-controls="cart-drawer" aria-expanded="false">
          <span aria-hidden="true">♧</span> Giỏ hàng <span class="cart-count" id="cart-count">0</span>
        </button>
      </div>
    </div>
  </header>

  <main id="home">
    <section class="container hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <span class="eyebrow">THE SCENT EDIT · VOL. 01</span>
        <h1>Mùi hương<br>lưu lại <em>cảm xúc.</em></h1>
        <p>Chạm vào thế giới nước hoa tinh tuyển từ châu Âu đến châu Mỹ. Tìm mùi hương kể câu chuyện của riêng bạn.</p>
        <a class="btn-primary" href="#products">Khám phá bộ sưu tập <span aria-hidden="true">↗</span></a>
        <div class="hero-note"><span class="note-line"></span> Hương thơm có thể đưa ta trở về một nơi chốn.</div>
      </div>
      <div class="hero-art" aria-label="Minh họa chai nước hoa hổ phách trên nền ánh nắng" role="img">
        <div class="hero-orbit orbit-one"></div>
        <div class="hero-orbit orbit-two"></div>
        <span class="hero-stamp">EAU<br>DE<br>PARFUM</span>
        <div class="hero-bottle">
          <span class="hero-cap"></span>
          <span class="hero-label"><small>MAISON</small><strong>SILLAGE</strong><small>PARIS · NEW YORK</small></span>
        </div>
        <span class="hero-art-caption">01 / THE GOLDEN HOUR</span>
      </div>
      <div class="hero-index">01 — 04</div>
    </section>

    <div class="container shop-content">
      <section class="category-section" id="collections" aria-labelledby="collections-title">
        <div class="section-heading">
          <div><span class="section-kicker">Tìm theo cá tính</span><h2 id="collections-title">Một mùi hương, một dấu ấn.</h2></div>
          <p class="section-intro">Từ dịu dàng trong trẻo đến nồng nàn bí ẩn — chọn nốt hương bạn muốn mang theo hôm nay.</p>
        </div>
        <div class="category-grid">
          <button class="category-card" type="button" data-category-link="floral"><span class="category-number">01</span><span class="category-copy"><strong>Hương hoa</strong><small>Mềm mại · lãng mạn</small></span><span class="category-arrow">↗</span></button>
          <button class="category-card" type="button" data-category-link="woody"><span class="category-number">02</span><span class="category-copy"><strong>Hương gỗ</strong><small>Ấm áp · sâu lắng</small></span><span class="category-arrow">↗</span></button>
          <button class="category-card" type="button" data-category-link="fresh"><span class="category-number">03</span><span class="category-copy"><strong>Hương tươi mát</strong><small>Thanh sạch · phóng khoáng</small></span><span class="category-arrow">↗</span></button>
          <button class="category-card" type="button" data-category-link="oriental"><span class="category-number">04</span><span class="category-copy"><strong>Hương phương Đông</strong><small>Gợi cảm · cuốn hút</small></span><span class="category-arrow">↗</span></button>
          <button class="category-card" type="button" data-category-link="unisex"><span class="category-number">05</span><span class="category-copy"><strong>Unisex</strong><small>Không giới tính · đa dạng</small></span><span class="category-arrow">↗</span></button>
          <button class="category-card" type="button" data-category-link="small"><span class="category-number">06</span><span class="category-copy"><strong>Dung tích nhỏ</strong><small>10–30 ml · dễ mang theo</small></span><span class="category-arrow">↗</span></button>
        </div>
      </section>

      <section class="stories-section" id="stories" aria-labelledby="stories-title">
        <div class="section-heading stories-heading">
          <div><span class="section-kicker">Scent journal · Những miền hương</span><h2 id="stories-title">Đi qua những câu chuyện.</h2></div>
          <a class="text-link" href="#stories-grid">Đọc tạp chí <span aria-hidden="true">↗</span></a>
        </div>
        <div class="stories-grid" id="stories-grid">
          <article class="story-card story-paris">
            <div class="story-art"><span class="story-number">01 / FRANCE</span><span class="story-monogram">N°5</span><span class="story-art-label">GRASSE · PARIS</span></div>
            <div class="story-copy">
              <span class="story-region">PARIS, PHÁP · FLORAL ALDEHYDE</span>
              <h3>Chanel N°5 — một ý niệm về sự thanh lịch</h3>
              <p>Không chỉ là mùi hương, N°5 gợi nhớ về nét thanh lịch vượt thời gian của Paris. Hương hoa trắng và aldehyde tạo nên cảm giác vừa cổ điển vừa khác biệt — như một chiếc váy đen nhỏ không bao giờ lỗi mốt.</p>
              <button class="story-link" type="button" data-story-search="Pháp">Khám phá hương Pháp <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article class="story-card story-newyork">
            <div class="story-art"><span class="story-number">02 / NEW YORK</span><span class="story-monogram">S.33</span><span class="story-art-label">WEST VILLAGE · NYC</span></div>
            <div class="story-copy">
              <span class="story-region">NEW YORK, HOA KỲ · WOODY</span>
              <h3>Santal 33 — một buổi chiều ở miền viễn Tây</h3>
              <p>Lấy cảm hứng từ hình ảnh miền viễn Tây nước Mỹ, Santal 33 kết hợp sắc thái gỗ đàn hương, da thuộc và gia vị. Mùi hương khô, ấm và phóng khoáng như một chuyến đi không cần điểm đến.</p>
              <button class="story-link" type="button" data-story-search="Hoa Kỳ">Khám phá hương Mỹ <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article class="story-card story-provence">
            <div class="story-art"><span class="story-number">03 / PROVENCE</span><span class="story-monogram">LIBRE</span><span class="story-art-label">LAVENDER · ORANGE BLOSSOM</span></div>
            <div class="story-copy">
              <span class="story-region">PARIS, PHÁP · FLORAL AMBER</span>
              <h3>Libre — tự do theo cách của riêng mình</h3>
              <p>Lavender gợi nhớ những cánh đồng miền Nam nước Pháp, hòa cùng hoa cam và vanilla ấm áp. Libre là lời mời bước ra khỏi khuôn mẫu, mang theo một nét hương vừa mạnh mẽ vừa mềm mại.</p>
              <button class="story-link" type="button" data-story-search="Pháp">Khám phá hương Pháp <span aria-hidden="true">→</span></button>
            </div>
          </article>
        </div>
      </section>

      <section class="products-section" id="products" aria-labelledby="products-title">
        <div class="section-heading products-heading">
          <div><span class="section-kicker">Được tuyển chọn bởi Sillage</span><h2 id="products-title">Nước hoa nổi bật</h2></div>
          <div class="filter-tabs" role="group" aria-label="Lọc sản phẩm theo nhóm hương">
            <button class="filter-btn active" type="button" data-filter="all" aria-pressed="true">Tất cả</button>
            <button class="filter-btn" type="button" data-filter="floral" aria-pressed="false">Hương hoa</button>
            <button class="filter-btn" type="button" data-filter="woody" aria-pressed="false">Hương gỗ</button>
            <button class="filter-btn" type="button" data-filter="fresh" aria-pressed="false">Tươi mát</button>
            <button class="filter-btn" type="button" data-filter="oriental" aria-pressed="false">Phương Đông</button>
            <button class="filter-btn" type="button" data-filter="unisex" aria-pressed="false">Unisex</button>
            <button class="filter-btn" type="button" data-filter="small" aria-pressed="false">Dung tích nhỏ</button>
          </div>
        </div>
        <p class="empty-state" id="empty-state" role="status" aria-live="polite" hidden>
          <span class="empty-icon" aria-hidden="true">⌕</span>
          <strong>Không tìm thấy sản phẩm phù hợp</strong>
          <small>Hãy thử tên khác, thương hiệu hoặc nốt hương.</small>
        </p>
        <p class="product-data-message" id="product-data-message" role="status" aria-live="polite" hidden></p>
        <div class="product-grid" id="product-grid">
          <?php foreach ($products as $product): ?>
            <article class="product-card" data-category="<?= $escape($product['category']) ?>" data-region="<?= $escape($product['region']) ?>" data-search="<?= $escape($product['search']) ?>">
              <div class="product-thumb <?= $escape($product['tone']) ?>">
                <span class="origin-tag"><?= $escape($product['origin']) ?></span>
                <?php if ($product['badge'] !== ''): ?>
                  <span class="product-badge"><?= $escape($product['badge']) ?></span>
                <?php endif; ?>
                <div class="product-bottle <?= $escape($product['bottle']) ?>" aria-hidden="true"><i><?= nl2br($escape($product['label'])) ?><?php if ($product['label_sub'] !== ''): ?><small><?= $escape($product['label_sub']) ?></small><?php endif; ?></i></div>
              </div>
              <div class="product-info">
                <span class="category-label"><?= $escape($product['category_label']) ?></span>
                <h3><?= $escape($product['name']) ?></h3>
                <p class="product-brand"><?= $escape($product['brand']) ?></p>
                <div class="rating" aria-label="Đánh giá <?= $escape($product['rating']) ?> trên 5">★★★★★ <span><?= $escape($product['rating']) ?> (<?= $escape($product['reviews']) ?>)</span></div>
                <div class="product-bottom">
                  <span class="price"><?= $escape($product['price']) ?></span>
                  <button class="btn-add-cart" type="button" data-name="<?= $escape($product['name']) ?>">Thêm vào giỏ</button>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        </div>
        <div class="region-note"><span>✳</span> Chọn theo nơi chốn <button type="button" data-region-filter="europe">Châu Âu</button><button type="button" data-region-filter="america">Châu Mỹ</button><button type="button" data-region-filter="all">Tất cả</button></div>
      </section>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner"><a class="logo footer-logo" href="#home">SILLAGE<span>®</span></a><p>Một dấu hương riêng. Một câu chuyện của bạn.</p><span>© 2026 Sillage Parfumerie</span></div>
  </footer>
  <div class="toast" id="cart-toast" role="status" aria-live="polite"></div>
  <div class="cart-backdrop" id="cart-backdrop" aria-hidden="true"></div>
  <aside class="cart-drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" aria-hidden="true" inert>
    <header class="cart-drawer__header">
      <h2 id="cart-drawer-title">Giỏ hàng của bạn (<span id="cart-item-count">0</span>)</h2>
      <button class="cart-drawer__close" id="cart-close" type="button" aria-label="Đóng giỏ hàng">×</button>
    </header>
    <section class="cart-shipping" aria-label="Tiến độ miễn phí vận chuyển">
      <p class="cart-shipping__message" id="cart-shipping-message"></p>
      <div class="cart-shipping__track" id="cart-shipping-progress" role="progressbar" aria-label="Tiến độ đạt miễn phí vận chuyển" aria-valuemin="0" aria-valuemax="5000000" aria-valuenow="0">
        <span id="cart-shipping-progress-fill"></span>
      </div>
    </section>
    <div class="cart-drawer__content">
      <div class="cart-empty" id="cart-empty" hidden>
        <span class="cart-empty__mark" aria-hidden="true">S</span>
        <h3>Giỏ hàng đang chờ một mùi hương.</h3>
        <p>Hãy chọn một câu chuyện hương thơm dành riêng cho bạn.</p>
        <a class="cart-empty__link" id="cart-empty-link" href="#products">Khám phá bộ sưu tập <span aria-hidden="true">↗</span></a>
      </div>
      <div class="cart-items" id="cart-items" aria-live="polite"></div>
      <div class="cart-extras" id="cart-extras">
        <section class="cart-samples" aria-labelledby="cart-samples-title">
          <div class="cart-section-heading">
            <h3 id="cart-samples-title">Mẫu thử 2ml miễn phí</h3>
            <span>Tối đa 2 mùi hương</span>
          </div>
          <div class="cart-samples__options">
            <label><input type="checkbox" name="cart-sample" value="Hoa hồng & mẫu đơn"><span>Hoa hồng & mẫu đơn</span></label>
            <label><input type="checkbox" name="cart-sample" value="Cam bergamot"><span>Cam bergamot</span></label>
            <label><input type="checkbox" name="cart-sample" value="Gỗ đàn hương"><span>Gỗ đàn hương</span></label>
            <label><input type="checkbox" name="cart-sample" value="Vanilla & hổ phách"><span>Vanilla & hổ phách</span></label>
          </div>
        </section>
        <section class="cart-gift">
          <label class="cart-gift__toggle" for="cart-gift-wrap">
            <input id="cart-gift-wrap" type="checkbox">
            <span>Gói quà cao cấp & kèm thiệp viết tay</span>
          </label>
          <div class="cart-gift__message" id="cart-gift-message-wrap" hidden>
            <label for="cart-gift-message">Lời chúc ngắn</label>
            <textarea id="cart-gift-message" rows="3" maxlength="160" placeholder="Viết lời nhắn của bạn..."></textarea>
            <span>Tối đa 160 ký tự</span>
          </div>
        </section>
      </div>
    </div>
    <footer class="cart-drawer__footer">
      <div class="cart-subtotal"><span>Tạm tính</span><strong id="cart-subtotal">0₫</strong></div>
      <a class="cart-checkout" id="cart-checkout" href="checkout.html" aria-disabled="true" tabindex="-1">Tiến hành thanh toán <span aria-hidden="true">↗</span></a>
      <p>Phí vận chuyển được xác nhận ở bước tiếp theo.</p>
    </footer>
  </aside>
</body>
</html>


