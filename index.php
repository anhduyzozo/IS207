<?php
if (PHP_SAPI !== 'cli-server') {
    require_once __DIR__ . '/connect.php';
}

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
        'image' => 'assets/images/COCOMADEMOISELLE121.avif',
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
        'image' => 'assets/images/catalog/sauvage-edp.webp',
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
        'image' => 'assets/images/catalog/ysl-libre.webp',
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
        'image' => 'assets/images/catalog/replica-by-the-fireplace.webp',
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
        'image' => 'assets/images/catalog/santal-33.webp',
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
        'image' => 'assets/images/catalog/black-orchid-edp.webp',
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
        'image' => 'assets/images/catalog/acqua-di-gio-pour-homme.webp',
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
        'image' => 'assets/images/catalog/good-girl.webp',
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
        'image' => 'assets/images/catalog/versace-pour-homme-edt.webp',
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
        'image' => 'assets/images/catalog/encre-noire.webp',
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
        'image' => 'assets/images/catalog/le-male-le-parfum.webp',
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
        'image' => 'assets/images/catalog/parfums-de-marly-delina.webp',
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
        'image' => 'assets/images/catalog/peony-blush-suede.webp',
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
        'image' => 'assets/images/catalog/jean-paul-gaultier-so-scandal.webp',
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
        'image' => 'assets/images/catalog/autumn-vibes.webp',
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
        'image' => 'assets/images/catalog/replica-beach-walk.webp',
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
  <link rel="stylesheet" href="assets/css/product.css">
  <script src="js/vendor/jquery-3.7.1.min.js" defer></script>
  <script src="js/account.js" defer></script>
  <script src="js/product-store.js" defer></script>
  <script src="js/reviews.js" defer></script>
  <script src="js/favorites.js" defer></script>
  <script src="js/previews.js" defer></script>
  <script src="js/main.js" defer></script>
  <link rel="stylesheet" href="assets/css/contact.css">
  <link rel="stylesheet" href="assets/css/home.css">
  <script src="js/showcase.js" defer></script>
  <script src="js/contact.js" defer></script>
  <link rel="stylesheet" href="assets/css/shop.css">
</head>
<body class="storefront">
  <div class="announcement">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 17V5h12v12H8m7-9h3l4 5v4h-2m-5 0h1M1 9h7m-7 3h4"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>
    Miễn phí vận chuyển cho đơn từ 5.000.000₫
    <span>Cam kết nước hoa chính hãng</span>
  </div>
  <header class="site-header">
    <div class="container header-main">
      <a class="logo" href="#home" aria-label="Sillage — Trang chủ">SILLAGE</a>
      <nav class="nav-links" id="navigation" aria-label="Điều hướng chính">
        <a href="#home" aria-current="location">Trang chủ</a>
        <div class="perfume-menu">
          <a href="#products" aria-expanded="false" aria-controls="perfume-options">Nước hoa<svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.5 5 5 5-5"/></svg></a>
          <div class="perfume-options" id="perfume-options" hidden>
            <div>
              <strong>Khám phá</strong>
              <button data-pick="all">Tất cả nước hoa</button>
              <button data-pick="Nam">Nước hoa nam</button>
              <button data-pick="Nữ">Nước hoa nữ</button>
              <button data-pick="unisex">Unisex</button>
              <button data-pick="small">Dung tích nhỏ</button>
            </div>
            <div>
              <strong>Nhóm hương</strong>
              <button data-pick="floral">Hương hoa</button>
              <button data-pick="woody">Hương gỗ</button>
              <button data-pick="fresh">Tươi mát</button>
              <button data-pick="oriental">Phương Đông</button>
            </div>
            <div class="perfume-links"><button data-pick="new">Mới về</button><button data-pick="saved">Đã yêu thích</button></div>
          </div>
        </div>
        <a href="#stories">Tạp chí hương</a>
      </nav>
      <form class="search-form" role="search">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/></svg>
        <input id="product-search" type="search" placeholder="Tìm nước hoa, thương hiệu" aria-label="Tìm kiếm nước hoa" autocomplete="off" aria-autocomplete="list" aria-controls="search-suggestions" aria-expanded="false">
        <div class="search-suggestions" id="search-suggestions" role="listbox" hidden></div>
      </form>
      <div class="header-actions">
        <div class="account-nav" data-account-nav aria-label="Tài khoản"></div>
        <button class="cart-btn" id="cart-toggle" type="button" aria-controls="cart-drawer" aria-expanded="false">
          <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l1.3 14H3.7L5 7Zm4 2V5a3 3 0 0 1 6 0v4"/></svg>
          <span class="visually-hidden">Giỏ hàng</span><span class="cart-count" id="cart-count" aria-live="polite">0</span>
        </button>
        <button type="button" class="menu-toggle" aria-label="Menu" aria-controls="navigation" aria-expanded="false">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
        </button>
      </div>
    </div>
  </header>
  <main id="home">
    <h1 class="visually-hidden">Nước hoa Sillage</h1>
    <section class="showcase" aria-label="Hương thơm được tuyển chọn" aria-roledescription="Trình chiếu">
      <div class="showcase-slides" aria-live="off">
        <article class="campaign is-active" data-perfume="Delina" aria-label="1 trên 3">
          <img width="2098" height="749" fetchpriority="high" src="assets/images/banners/delina.webp" alt="Chai Delina màu hồng giữa những đóa hoa mẫu đơn" draggable="false">
          <div class="campaign-copy">
            <p class="campaign-brand">Parfums de Marly</p>
            <h2>Delina</h2>
            <p class="campaign-notes">Hương hoa hồng mềm mại quyện cùng vị ngọt thanh của quả vải.</p>
            <a href="#products">Khám phá ngay <svg width="22" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg></a>
          </div>
        </article>
        <article class="campaign" data-perfume="Sauvage Eau de Parfum" aria-label="2 trên 3" aria-hidden="true" inert>
          <img width="2098" height="749" fetchpriority="low" src="assets/images/banners/sauvage.webp" alt="Chai Sauvage trên đá bên mặt nước lúc chạng vạng" draggable="false">
          <div class="campaign-copy">
            <p class="campaign-brand">Dior</p>
            <h2>Sauvage</h2>
            <p class="campaign-notes">Cam bergamot mở đầu tươi mát, để lại dư hương ambroxan ấm và sâu.</p>
            <a href="#products">Khám phá ngay <svg width="22" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg></a>
          </div>
        </article>
        <article class="campaign" data-perfume="Libre Eau de Parfum" aria-label="3 trên 3" aria-hidden="true" inert>
          <img width="2098" height="749" fetchpriority="low" src="assets/images/banners/libre.webp" alt="Chai Libre bên những nhành oải hương và hoa cam trong nắng" draggable="false">
          <div class="campaign-copy">
            <p class="campaign-brand">Yves Saint Laurent</p>
            <h2>Libre</h2>
            <p class="campaign-notes">Oải hương và hoa cam trắng trên nền vani dịu ấm.</p>
            <a href="#products">Khám phá ngay <svg width="22" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg></a>
          </div>
        </article>
      </div>
      <div class="slide-controls">
        <div class="slide-picker">
          <button type="button" aria-label="Xem Delina" aria-current="true"></button>
          <button type="button" aria-label="Xem Sauvage"></button>
          <button type="button" aria-label="Xem Libre"></button>
          <button type="button" class="playback" aria-label="Tạm dừng trình chiếu">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path class="pause-mark" d="M5 4h3v12H5zm7 0h3v12h-3z"/><path class="play-mark" d="M5 3l12 7-12 7z"/></svg>
          </button>
        </div>
        <div class="slide-arrows">
          <button type="button" aria-label="Ảnh trước" data-direction="-1"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg></button>
          <button type="button" aria-label="Ảnh sau" data-direction="1"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>
        </div>
      </div>
      <span class="visually-hidden" role="status"></span>
    </section>

    <div class="container shop-content" id="collections">
      <section class="products-section" id="products" aria-labelledby="products-title">
        <div class="section-heading products-heading">
          <h2 id="products-title">Nước hoa nổi bật</h2>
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
        <div class="shop-tools" role="group" aria-label="Bộ lọc sản phẩm">
          <select id="audience" aria-label="Đối tượng">
            <option value="">Đối tượng</option><option>Nam</option><option>Nữ</option><option>Unisex</option>
          </select>
          <select id="brand" aria-label="Thương hiệu"><option value="">Thương hiệu</option></select>
          <select id="budget" aria-label="Khoảng giá">
            <option value="">Khoảng giá</option><option value="low">Dưới 2 triệu</option>
            <option value="mid">2 đến dưới 4 triệu</option><option value="high">Từ 4 triệu</option>
          </select>
          <button id="saved-only" type="button" aria-pressed="false"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.5C-1.9 6.7 5.6-.5 11 5l1 1 1-1c5.4-5.5 12.9 1.7 7.6 7.5Z"/></svg>Yêu thích <span>0</span></button>
          <div class="result-tools">
            <output id="product-count" aria-live="polite"></output>
            <button type="button" id="clear-filters" hidden>Xóa lọc</button>
            <select id="order-by" aria-label="Sắp xếp">
              <option value="">Đề xuất</option><option value="new">Mới về</option>
              <option value="asc">Giá tăng dần</option><option value="desc">Giá giảm dần</option>
              <option value="rated">Đánh giá cao</option>
            </select>
          </div>
        </div>
        <p class="empty-state" id="empty-state" role="status" aria-live="polite" hidden>
          <strong>Không tìm thấy sản phẩm phù hợp</strong>
          <small>Hãy thử tên khác, thương hiệu hoặc nốt hương.</small>
        </p>
        <p class="product-data-message" id="product-data-message" role="status" aria-live="polite" hidden></p>
        <div class="product-grid" id="product-grid">
          <?php foreach ($products as $product): ?>
            <article class="product-card" data-category="<?= $escape($product['category']) ?>" data-region="<?= $escape($product['region']) ?>" data-search="<?= $escape($product['search']) ?>">
              <div class="product-thumb product-thumb--photo">
                <?php if ($product['badge'] !== ''): ?>
                  <span class="product-badge"><?= $escape($product['badge']) ?></span>
                <?php endif; ?>
                <img class="product-photo" src="<?= $escape($product['image']) ?>" loading="lazy" alt="<?= $escape($product['name']) ?>">
              </div>
              <div class="product-info">
                <span class="category-label"><?= $escape($product['category_label']) ?></span>
                <h3><?= $escape($product['name']) ?></h3>
                <p class="product-brand"><?= $escape($product['brand']) ?></p>
                <div class="rating" aria-label="Đánh giá <?= $escape($product['rating']) ?> trên 5">★★★★★ <span><?= $escape($product['rating']) ?> (<?= $escape($product['reviews']) ?>)</span> <small class="demo-label">Mẫu</small></div>
                <div class="product-bottom">
                  <span class="price"><?= $escape($product['price']) ?></span>
                  <button class="btn-add-cart" type="button" data-name="<?= $escape($product['name']) ?>">Thêm vào giỏ</button>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        </div>
        <button type="button" id="more-products" hidden>Xem thêm nước hoa</button>
        <div class="region-note">Xuất xứ <button type="button" data-region-filter="europe">Châu Âu</button><button type="button" data-region-filter="america">Châu Mỹ</button><button type="button" data-region-filter="all">Tất cả</button></div>
      </section>

      <section class="stories-section" id="stories" aria-labelledby="stories-title">
        <div class="section-heading"><h2 id="stories-title">Tạp chí hương</h2></div>
        <div class="stories-grid" id="stories-grid">
          <article class="story-card story-paris">
            <img class="story-art" src="assets/images/paris.webp" alt="Paris và tháp Eiffel" loading="lazy">
            <div class="story-copy">
              <span class="story-region">PARIS, PHÁP · FLORAL ALDEHYDE</span>
              <h3>Chanel N°5 — một ý niệm về sự thanh lịch</h3>
              <p>Không chỉ là mùi hương, N°5 gợi nhớ về nét thanh lịch vượt thời gian của Paris. Hương hoa trắng và aldehyde tạo nên cảm giác vừa cổ điển vừa khác biệt — như một chiếc váy đen nhỏ không bao giờ lỗi mốt.</p>
              <button class="story-link" type="button" data-story-search="Pháp">Khám phá hương Pháp <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article class="story-card story-newyork">
            <img class="story-art" src="assets/images/newyork.webp" alt="Thành phố New York" loading="lazy">
            <div class="story-copy">
              <span class="story-region">NEW YORK, HOA KỲ · WOODY</span>
              <h3>Santal 33 — một buổi chiều ở miền viễn Tây</h3>
              <p>Lấy cảm hứng từ hình ảnh miền viễn Tây nước Mỹ, Santal 33 kết hợp sắc thái gỗ đàn hương, da thuộc và gia vị. Mùi hương khô, ấm và phóng khoáng như một chuyến đi không cần điểm đến.</p>
              <button class="story-link" type="button" data-story-search="Hoa Kỳ">Khám phá hương Mỹ <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article class="story-card story-provence">
            <img class="story-art" src="assets/images/provence.webp" alt="Cánh đồng oải hương" loading="lazy">
            <div class="story-copy">
              <span class="story-region">PARIS, PHÁP · FLORAL AMBER</span>
              <h3>Libre — tự do theo cách của riêng mình</h3>
              <p>Lavender gợi nhớ những cánh đồng miền Nam nước Pháp, hòa cùng hoa cam và vanilla ấm áp. Libre là lời mời bước ra khỏi khuôn mẫu, mang theo một nét hương vừa mạnh mẽ vừa mềm mại.</p>
              <button class="story-link" type="button" data-story-search="Pháp">Khám phá hương Pháp <span aria-hidden="true">→</span></button>
            </div>
          </article>
        </div>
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


