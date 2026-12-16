(function (window) {
  'use strict';

  const KEY = 'sillage_products';
  const CATEGORY_LABELS = Object.freeze({
    floral: 'Hương hoa',
    woody: 'Hương gỗ',
    fresh: 'Tươi mát',
    oriental: 'Phương Đông',
    unisex: 'Unisex',
    small: 'Dung tích nhỏ'
  });
  const CATEGORY_STYLES = Object.freeze({
    floral: 'FLORAL',
    woody: 'WOODY',
    fresh: 'FRESH',
    oriental: 'ORIENTAL',
    unisex: 'UNISEX',
    small: 'UNISEX'
  });
  const DEFAULT_ROWS = [
    ['Coco Mademoiselle','CHANEL','floral','FLORAL · EAU DE PARFUM','100 ML',4250000,'tone-blush','bottle-square bottle-clear','COCO\nMADEMOISELLE','','PHÁP · PARIS','ĐƯỢC YÊU THÍCH','europe','Chanel Coco Mademoiselle Pháp Paris hoa cam hoa hồng patchouli floral',4.9,32],
    ['Sauvage Eau de Parfum','DIOR','fresh','FRESH · EAU DE PARFUM','100 ML',3850000,'tone-blue','bottle-round bottle-navy','SAUVAGE','DIOR','PHÁP · PARIS','BESTSELLER','europe','Dior Sauvage Pháp tươi mát bergamot ambroxan',4.8,28],
    ['Libre Eau de Parfum','YVES SAINT LAURENT','floral','FLORAL AMBER · EAU DE PARFUM','90 ML',3690000,'tone-gold','bottle-square bottle-amber','LIBRE','YSL','PHÁP · PARIS','MỚI','europe','Yves Saint Laurent Libre Pháp lavender hoa cam vanilla hoa',4.9,21],
    ['By the Fireplace','MAISON MARGIELA','woody','WOODY · EAU DE TOILETTE','100 ML',3950000,'tone-cocoa','bottle-clear bottle-label','REPLICA','BY THE FIREPLACE','PHÁP · PARIS','','europe','Maison Margiela Replica By the Fireplace Pháp gỗ vanilla khói',4.8,17],
    ['Santal 33','LE LABO','woody','WOODY · EAU DE PARFUM','100 ML',7250000,'tone-sage','bottle-label bottle-green','LE LABO','SANTAL 33','HOA KỲ · NEW YORK','','america','Le Labo Santal 33 Hoa Kỳ New York gỗ đàn hương da thuộc',4.9,24],
    ['Black Orchid','TOM FORD','oriental','ORIENTAL · EAU DE PARFUM','100 ML',5850000,'tone-plum','bottle-ribbed bottle-black','TOM FORD','BLACK ORCHID','HOA KỲ · NEW YORK','SIGNATURE','america','Tom Ford Black Orchid Hoa Kỳ New York phương Đông truffle orchid',4.8,19],
    ['Acqua di Giò','GIORGIO ARMANI','fresh','AQUATIC · EAU DE TOILETTE','100 ML',3150000,'tone-aqua','bottle-round bottle-aqua','ACQUA\nDI GIÒ','','Ý · MILAN','','europe','Acqua di Gio Giorgio Armani Ý Italy tươi mát biển citrus',4.7,16],
    ['Good Girl','CAROLINA HERRERA','oriental','ORIENTAL FLORAL · EAU DE PARFUM','80 ML',3490000,'tone-rose','bottle-heel','GOOD\nGIRL','','HOA KỲ · NEW YORK','','america','Carolina Herrera Good Girl Hoa Kỳ New York jasmine tonka phương Đông',4.8,22],
    ['Versace Pour Homme','VERSACE','fresh','FRESH · EAU DE TOILETTE','100 ML',2150000,'tone-aqua','bottle-square bottle-clear','VERSACE','POUR HOMME','Ý · MILAN','NAM','europe','Versace Pour Homme EDT Ý Milan citrus bergamot hoa hương nam',4.7,18],
    ['Encre Noire','LALIQUE','woody','WOODY · EAU DE TOILETTE','100 ML',2650000,'tone-sage','bottle-label bottle-green','LALIQUE','ENCRE NOIRE','PHÁP · PARIS','NAM','europe','Lalique Encre Noire Homme EDT Pháp woody vetiver gỗ vetiver',4.8,26],
    ['Le Male Le Parfum','JEAN PAUL GAULTIER','oriental','ORIENTAL · EAU DE PARFUM','125 ML',3450000,'tone-gold','bottle-round bottle-amber','JEAN PAUL','LE MALE','PHÁP · PARIS','NAM','europe','Jean Paul Gaultier Le Male Le Parfum Pháp Paris vanilla đinh hương phương Đông nam',4.9,31],
    ['Delina','PARFUMS DE MARLY','floral','FLORAL · EAU DE PARFUM','75 ML',6950000,'tone-rose','bottle-square bottle-clear','PARFUMS','DELINA','PHÁP · PARIS','ĐANG THỊNH HÀNH','europe','Parfums de Marly Delina EDP Pháp floral hoa hồng litchi nữ',4.9,29],
    ['Peony & Blush Suede','JO MALONE LONDON','unisex','FLORAL · COLOGNE','100 ML',4150000,'tone-blush','bottle-square bottle-clear','JO MALONE','PEONY & BLUSH','ANH · LONDON','UNISEX','europe','Jo Malone Peony Blush Suede Cologne London Anh hoa mẫu đơn da lộn unisex',4.8,24],
    ['So Scandal','JEAN PAUL GAULTIER','floral','FLORAL · EAU DE PARFUM','80 ML',2950000,'tone-plum','bottle-heel','JEAN PAUL','SO SCANDAL','PHÁP · PARIS','NỮ','europe','Jean Paul Gaultier So Scandal EDP Pháp Paris hoa trà mật ong nữ',4.8,20],
    ['Replica Autumn Vibes','MAISON MARGIELA','unisex','WOODY · EAU DE TOILETTE','100 ML',3850000,'tone-cocoa','bottle-label bottle-green','REPLICA','AUTUMN VIBES','PHÁP · PARIS','UNISEX','europe','Maison Martin Margiela Replica Autumn Vibes EDT unisex gỗ thu lá đỏ thông',4.7,15],
    ['Replica Beach Walk 30 ml','MAISON MARGIELA','small','UNISEX · MINI EAU DE TOILETTE','30 ML',1650000,'tone-aqua','bottle-clear bottle-label','REPLICA','BEACH WALK · 30 ML','PHÁP · PARIS','DUNG TÍCH NHỎ','europe','Maison Margiela Replica Beach Walk dung tích nhỏ 30 ml mini EDT unisex biển',4.8,14]
  ];

  const UPDATE_KEY = 'sillage_catalog_v2';
  const additions = [
    {"name":"Terre d’Hermès","brand":"HERMÈS","category":"woody","concentration":"EAU DE TOILETTE","size":"100 ML","price":2900000,"origin":"Pháp","region":"europe"},
    {"name":"La Vie Est Belle","brand":"LANCÔME","category":"floral","concentration":"EAU DE PARFUM","size":"100 ML","price":2650000,"origin":"Pháp","region":"europe"},
    {"name":"Wood Sage & Sea Salt","brand":"JO MALONE LONDON","category":"fresh","concentration":"COLOGNE","size":"30 ML","price":1590000,"origin":"Anh","region":"europe"},
    {"name":"Black Opium","brand":"YVES SAINT LAURENT","category":"oriental","concentration":"EAU DE PARFUM","size":"90 ML","price":3290000,"origin":"Pháp","region":"europe"},
    {"name":"Eros","brand":"VERSACE","category":"fresh","concentration":"EAU DE TOILETTE","size":"100 ML","price":2090000,"origin":"Ý","region":"europe"},
    {"name":"Miss Dior Blooming Bouquet","brand":"DIOR","category":"floral","concentration":"EAU DE TOILETTE","size":"100 ML","price":3850000,"origin":"Pháp","region":"europe"},
    {"name":"Gypsy Water","brand":"BYREDO","category":"woody","concentration":"EAU DE PARFUM","size":"100 ML","price":4700000,"origin":"Thụy Điển","region":"europe"},
    {"name":"Lost Cherry","brand":"TOM FORD","category":"oriental","concentration":"EAU DE PARFUM","size":"50 ML","price":7950000,"origin":"Hoa Kỳ","region":"america"},
    {"name":"Daisy","brand":"MARC JACOBS","category":"floral","concentration":"EAU DE TOILETTE","size":"100 ML","price":2500000,"origin":"Hoa Kỳ","region":"america"},
    {"name":"Replica Sailing Day","brand":"MAISON MARGIELA","category":"fresh","concentration":"EAU DE TOILETTE","size":"100 ML","price":3500000,"origin":"Pháp","region":"europe"},
    {"name":"Toy Boy","brand":"MOSCHINO","category":"woody","concentration":"EAU DE PARFUM","size":"100 ML","price":1900000,"origin":"Ý","region":"europe"},
    {"name":"English Pear & Freesia","brand":"JO MALONE LONDON","category":"floral","concentration":"COLOGNE","size":"30 ML","price":1590000,"origin":"Anh","region":"europe"},
    {"name":"Bal d’Afrique","brand":"BYREDO","category":"woody","concentration":"EAU DE PARFUM","size":"100 ML","price":4700000,"origin":"Thụy Điển","region":"europe"},
    {"name":"Bright Crystal","brand":"VERSACE","category":"floral","concentration":"EAU DE TOILETTE","size":"90 ML","price":1950000,"origin":"Ý","region":"europe"},
    {"name":"Light Blue Pour Femme","brand":"DOLCE & GABBANA","category":"fresh","concentration":"EAU DE TOILETTE","size":"100 ML","price":2190000,"origin":"Ý","region":"europe"},
    {"name":"Dylan Blue Pour Homme","brand":"VERSACE","category":"fresh","concentration":"EAU DE TOILETTE","size":"100 ML","price":2250000,"origin":"Ý","region":"europe"},
  ];
  const profiles = new Map([
    ["Coco Mademoiselle",{"audience":"Nữ","notes":"Hoa cam, hoa hồng và hoắc hương"}],
    ["Sauvage Eau de Parfum",{"audience":"Nam","notes":"Cam bergamot, tiêu và ambroxan"}],
    ["Libre Eau de Parfum",{"audience":"Nữ","notes":"Oải hương, hoa cam và vani"}],
    ["By the Fireplace",{"audience":"Unisex","notes":"Hạt dẻ, gỗ khói và vani"}],
    ["Santal 33",{"audience":"Unisex","notes":"Đàn hương, da thuộc và diên vĩ"}],
    ["Black Orchid",{"audience":"Unisex","notes":"Phong lan đen, nấm truffle và hoắc hương"}],
    ["Acqua di Giò",{"audience":"Nam","notes":"Hương biển, cam chanh và gỗ tuyết tùng"}],
    ["Good Girl",{"audience":"Nữ","notes":"Hoa nhài, đậu tonka và ca cao"}],
    ["Versace Pour Homme",{"audience":"Nam","notes":"Cam chanh, bergamot và hương hoa"}],
    ["Encre Noire",{"audience":"Nam","notes":"Cỏ hương bài, cây bách và gỗ"}],
    ["Le Male Le Parfum",{"audience":"Nam","notes":"Bạch đậu khấu, oải hương và vani"}],
    ["Delina",{"audience":"Nữ","notes":"Hoa hồng, quả vải và đại hoàng"}],
    ["Peony & Blush Suede",{"audience":"Unisex","notes":"Hoa mẫu đơn, táo đỏ và da lộn"}],
    ["So Scandal",{"audience":"Nữ","notes":"Hoa cam, hoa nhài và hoa huệ"}],
    ["Replica Autumn Vibes",{"audience":"Unisex","notes":"Lá phong, tiêu hồng và gỗ tuyết tùng"}],
    ["Replica Beach Walk 30 ml",{"audience":"Unisex","notes":"Hương biển, dừa và cam bergamot"}],
    ["Terre d’Hermès",{"audience":"Nam","notes":"Cam đắng, tiêu hồng và cỏ hương bài"}],
    ["La Vie Est Belle",{"audience":"Nữ","notes":"Lê, hoa diên vĩ và vani"}],
    ["Wood Sage & Sea Salt",{"audience":"Unisex","notes":"Muối biển, xô thơm và bưởi"}],
    ["Black Opium",{"audience":"Nữ","notes":"Cà phê, hoa nhài và vani"}],
    ["Eros",{"audience":"Nam","notes":"Bạc hà, táo xanh và vani"}],
    ["Miss Dior Blooming Bouquet",{"audience":"Nữ","notes":"Quýt hồng, hoa mẫu đơn và xạ hương trắng"}],
    ["Gypsy Water",{"audience":"Unisex","notes":"Bách xù, gỗ thông và đàn hương"}],
    ["Lost Cherry",{"audience":"Unisex","notes":"Anh đào, hạnh nhân và đậu tonka"}],
    ["Daisy",{"audience":"Nữ","notes":"Dâu dại, hoa tím và hoa sơn chi"}],
    ["Replica Sailing Day",{"audience":"Unisex","notes":"Nước biển, bách xù và gỗ tuyết tùng"}],
    ["Toy Boy",{"audience":"Nam","notes":"Tiêu hồng, hoa hồng và đàn hương"}],
    ["English Pear & Freesia",{"audience":"Nữ","notes":"Lê chín, lan Nam Phi và hoắc hương"}],
    ["Bal d’Afrique",{"audience":"Unisex","notes":"Cam bergamot, hoa tím và cỏ hương bài"}],
    ["Bright Crystal",{"audience":"Nữ","notes":"Lựu, yuzu và hoa sen"}],
    ["Light Blue Pour Femme",{"audience":"Nữ","notes":"Chanh Sicilia, táo xanh và gỗ tuyết tùng"}],
    ["Dylan Blue Pour Homme",{"audience":"Nam","notes":"Bưởi, lá hoa tím và tiêu đen"}],
  ]);
  const CATALOG_IMAGES = new Map([
    ["Terre d’Hermès","catalog/nuoc-hoa-terre-dhermes.webp"],
    ["La Vie Est Belle","catalog/la-vie-est-belle.webp"],
    ["Wood Sage & Sea Salt","catalog/wood-sage-sea-salt.webp"],
    ["Black Opium","catalog/black-opium-edp.webp"],
    ["Eros","catalog/nuoc-hoa-versace-eros.webp"],
    ["Miss Dior Blooming Bouquet","catalog/miss-dior-blooming-bouquet-edt.webp"],
    ["Gypsy Water","catalog/gypsy-water.webp"],
    ["Lost Cherry","catalog/nuoc-hoa-tom-ford-lost-cherry.webp"],
    ["Daisy","catalog/daisy-edt.webp"],
    ["Replica Sailing Day","catalog/replica-sailing-day.webp"],
    ["Toy Boy","catalog/moschino-toy-boy.webp"],
    ["English Pear & Freesia","catalog/english-pear-freesia.webp"],
    ["Bal d’Afrique","catalog/byredo-bal-dafrique.webp"],
    ["Bright Crystal","catalog/bright-crystal-edt.webp"],
    ["Light Blue Pour Femme","catalog/light-blue-pour-femme.webp"],
    ["Dylan Blue Pour Homme","catalog/dylan-blue-edt.webp"],
    ['Coco Mademoiselle', 'COCOMADEMOISELLE121.avif'],
    ['Sauvage Eau de Parfum', 'catalog/sauvage-edp.webp'],
    ['Libre Eau de Parfum', 'catalog/ysl-libre.webp'],
    ['By the Fireplace', 'catalog/replica-by-the-fireplace.webp'],
    ['Santal 33', 'catalog/santal-33.webp'],
    ['Black Orchid', 'catalog/black-orchid-edp.webp'],
    ['Acqua di Giò', 'catalog/acqua-di-gio-pour-homme.webp'],
    ['Good Girl', 'catalog/good-girl.webp'],
    ['Versace Pour Homme', 'catalog/versace-pour-homme-edt.webp'],
    ['Encre Noire', 'catalog/encre-noire.webp'],
    ['Le Male Le Parfum', 'catalog/le-male-le-parfum.webp'],
    ['Delina', 'catalog/parfums-de-marly-delina.webp'],
    ['Peony & Blush Suede', 'catalog/peony-blush-suede.webp'],
    ['So Scandal', 'catalog/jean-paul-gaultier-so-scandal.webp'],
    ['Replica Autumn Vibes', 'catalog/autumn-vibes.webp'],
    ['Replica Beach Walk 30 ml', 'catalog/replica-beach-walk.webp'],
  ]);

  function normalize(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('vi');
  }

  function slug(value) {
    return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function getId(product) {
    const brandParts = [product.brand, product.size].filter(Boolean);
    const categoryParts = String(product.categoryLabel || '').split('·').map((part) => part.trim()).filter(Boolean);
    return slug(`${brandParts.join('-')}-${categoryParts.join('-')}-${product.name}`);
  }

  function safeImageSource(source) {
    const value = typeof source === 'string' ? source.trim() : '';
    if (!value) return '';

    let url;
    try {
      url = new URL(value, window.location.href);
    } catch (error) {
      throw new TypeError('URL ảnh sản phẩm không hợp lệ.');
    }
    if (!['https:', 'http:', 'file:'].includes(url.protocol)) {
      throw new TypeError('URL ảnh chỉ được dùng giao thức HTTP hoặc HTTPS.');
    }
    return url.href;
  }

  function makeCategoryLabel(category, concentration) {
    const style = CATEGORY_STYLES[category];
    if (!style) throw new TypeError('Nhóm hương sản phẩm không hợp lệ.');
    return `${style} · ${concentration}`;
  }

  function normalizeProduct(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new TypeError('Thông tin sản phẩm không hợp lệ.');
    }
    const product = {
      id: typeof input.id === 'string' ? input.id.trim() : '',
      name: typeof input.name === 'string' ? input.name.trim() : '',
      brand: typeof input.brand === 'string' ? input.brand.trim() : '',
      category: typeof input.category === 'string' ? input.category : '',
      categoryLabel: typeof input.categoryLabel === 'string' ? input.categoryLabel.trim() : '',
      concentration: typeof input.concentration === 'string' ? input.concentration.trim() : '',
      size: typeof input.size === 'string' ? input.size.trim() : '',
      price: Number(input.price),
      image: '',
      tone: typeof input.tone === 'string' && /^tone-[a-z0-9-]+$/.test(input.tone) ? input.tone : 'tone-cocoa',
      bottleClasses: Array.isArray(input.bottleClasses)
        ? input.bottleClasses.filter((className) => typeof className === 'string' && /^bottle-[a-z0-9-]+$/.test(className))
        : [],
      label: typeof input.label === 'string' ? input.label : '',
      labelSub: typeof input.labelSub === 'string' ? input.labelSub : '',
      origin: typeof input.origin === 'string' ? input.origin : 'SILLAGE · PARFUMERIE',
      badge: typeof input.badge === 'string' ? input.badge : '',
      region: input.region === 'america' ? 'america' : 'europe',
      search: typeof input.search === 'string' ? input.search : '',
      rating: Number.isFinite(Number(input.rating)) ? Math.max(0, Math.min(5, Number(input.rating))) : 0,
      reviews: Number.isSafeInteger(Number(input.reviews)) && Number(input.reviews) >= 0 ? Number(input.reviews) : 0
    };

    if (!product.name || !product.brand || !product.size || !product.concentration) {
      throw new TypeError('Tên, thương hiệu, nồng độ và dung tích sản phẩm là bắt buộc.');
    }
    if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, product.category)) {
      throw new TypeError('Vui lòng chọn nhóm hương hợp lệ.');
    }
    if (!Number.isSafeInteger(product.price) || product.price < 1) {
      throw new TypeError('Giá bán phải là số nguyên dương theo VNĐ.');
    }
    if (!product.categoryLabel) product.categoryLabel = makeCategoryLabel(product.category, product.concentration);
    const profile = profiles.get(product.name);
    product.audience = ['Nam','Nữ','Unisex'].includes(input.audience) ? input.audience : profile?.audience || 'Unisex';
    product.notes = typeof input.notes === 'string' ? input.notes : profile?.notes || '';
    // Resolve images at read time as older saved catalogs have empty image fields.
    const file = CATALOG_IMAGES.get(product.name);
    const catalogImage = file ? 'assets/images/' + file : '';
    product.image = !input.image || input.image === catalogImage ? catalogImage : safeImageSource(input.image);
    if (!product.id) product.id = getId(product);
    if (!product.label) product.label = product.name;
    return product;
  }

  const DEFAULT_PRODUCTS = DEFAULT_ROWS.map((row) => {
    const [
      name, brand, category, categoryLabel, size, price, tone, bottleClassNames,
      label, labelSub, origin, badge, region, search, rating, reviews
    ] = row;
    const product = {
      name,
      brand,
      category,
      categoryLabel,
      concentration: categoryLabel.split('·').pop().trim(),
      size,
      price,
      image: '',
      tone,
      bottleClasses: bottleClassNames.split(' '),
      label,
      labelSub,
      origin,
      badge,
      region,
      search,
      rating,
      reviews
    };
    product.id = getId(product);
    return normalizeProduct(product);
  });

  const newProducts = additions.map(row => normalizeProduct({ ...row, badge: 'MỚI' }));
  DEFAULT_PRODUCTS.push(...newProducts);

  function writeProducts(products) {
    if (!Array.isArray(products)) throw new TypeError('Danh sách sản phẩm không hợp lệ.');
    const normalized = products.map(normalizeProduct);
    const ids = new Set();
    normalized.forEach((product) => {
      if (ids.has(product.id)) throw new TypeError(`Mã sản phẩm bị trùng: ${product.id}`);
      ids.add(product.id);
    });
    window.localStorage.setItem(KEY, JSON.stringify(normalized));
    window.localStorage.setItem(UPDATE_KEY, '1');
    return normalized;
  }

  function readProducts() {
    const serialized = window.localStorage.getItem(KEY);
    if (serialized === null) return writeProducts(DEFAULT_PRODUCTS);

    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      throw new TypeError('Dữ liệu sản phẩm đã lưu không đúng định dạng.');
    }
    const products = parsed.map(normalizeProduct);
    if (!window.localStorage.getItem(UPDATE_KEY)) {
      const missing = newProducts.filter(p => !products.some(old =>
        old.id === p.id || (old.brand === p.brand && old.name === p.name && old.size === p.size)));
      return writeProducts([...products, ...missing]);
    }
    return products;
  }

  window.SillageProductStore = Object.freeze({
    KEY,
    CATEGORY_LABELS,
    DEFAULT_PRODUCTS,
    getId,
    makeCategoryLabel,
    normalizeProduct,
    readProducts,
    writeProducts
  });
})(window);
