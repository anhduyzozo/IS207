<?php
declare(strict_types=1);

const FAMILIES = [
    'floral' => 'FLORAL', 'woody' => 'WOODY', 'fresh' => 'FRESH',
    'oriental' => 'ORIENTAL', 'unisex' => 'UNISEX', 'small' => 'MINI',
];

function productView(array $p): array
{
    $media = json_decode($p['media'], true, 16, JSON_THROW_ON_ERROR);
    return [
        'id' => $p['slug'], 'name' => $p['name'], 'brand' => $p['brand'],
        'category' => $p['category'], 'categoryLabel' => $p['scent_family'] . ' · ' . $p['concentration'],
        'concentration' => $p['concentration'], 'size' => $p['volume_ml'] . ' ML',
        'price' => (int)$p['price'], 'image' => $p['image_url'],
        'origin' => $p['origin'], 'region' => $p['region'], 'badge' => $p['badge'],
        'search' => $p['search_text'], 'rating' => (float)$p['rating'], 'reviews' => $p['review_count'],
        'notes' => $p['description'], 'audience' => $p['audience'],
        'stock' => $p['stock'], 'active' => (bool)$p['is_active'], 'version' => $p['version'],
        'photos' => array_values(array_unique(array_filter([$p['image_url'], ...($media['photos'] ?? [])]))),
        'clip' => $media['clip'] ?? '', 'tone' => $media['tone'] ?? 'tone-cocoa',
        'bottleClasses' => $media['bottleClasses'] ?? ['bottle-square'],
        'label' => $media['label'] ?? $p['name'], 'labelSub' => $media['labelSub'] ?? '',
    ];
}

function catalog(bool $admin = false): array
{
    $sql = 'SELECT * FROM products';
    $args = [];
    if (!$admin) {
        $sql .= ' WHERE is_active=1';
        foreach (['slug', 'category', 'brand', 'audience', 'region'] as $key) {
            $value = field($_GET, $key, 150, false);
            if ($value === '') continue;
            if ($key === 'category' && $value === 'small') {
                $sql .= " AND (category='small' OR volume_ml<=30)";
            } else {
                $sql .= " AND $key=?";
                $args[] = $value;
            }
        }
        $q = field($_GET, 'q', 150, false);
        if ($q !== '') {
            $sql .= " AND LOCATE(?,CONCAT_WS(' ',name,brand,origin,description,search_text,concentration,scent_family))>0";
            $args[] = $q;
        }
    }
    return array_map('productView', query($sql . ' ORDER BY id', $args)->fetchAll());
}

function saveProduct(array $data, bool $hide): void
{
    $slug = field($data, 'id', 150, $hide);
    $old = $slug ? query('SELECT * FROM products WHERE slug=?', [$slug])->fetch() : null;
    check(!$slug || $old, 'Sản phẩm không tồn tại.', 404);
    $version = $old ? number($data['version'] ?? null, 1, PHP_INT_MAX) : 0;
    if ($hide) {
        $stmt = query('UPDATE products SET is_active=0,version=version+1 WHERE slug=? AND version=?', [$slug, $version]);
    } else {
        $name = field($data, 'name', 150);
        $brand = field($data, 'brand', 100);
        $category = choice($data['category'] ?? null, array_keys(FAMILIES));
        $family = ($old && $old['category'] === $category) ? $old['scent_family'] : FAMILIES[$category];
        $size = field($data, 'size', 20);
        check((bool)preg_match('/^([1-9]\d{0,3})\s*(ml)?$/iD', $size, $matches), 'Dung tích cần nhập theo ml.');
        $image = field($data, 'image', 255, false);
        if ($image !== '' && !preg_match('~^https?://~i', $image)) {
            check(str_starts_with($image, 'assets/images/') && !str_contains($image, '..')
                && is_file(__DIR__ . '/../' . $image), 'Không tìm thấy ảnh trong assets/images.');
        } elseif ($image !== '') {
            check((bool)filter_var($image, FILTER_VALIDATE_URL), 'Đường dẫn ảnh không hợp lệ.');
        }
        $notes = field($data, 'notes', 500, false);
        $origin = field($data, 'origin', 100);
        $active = $data['active'] ?? true;
        check(is_bool($active), 'Trạng thái bán không hợp lệ.');
        $search = $old && $name === $old['name'] && $brand === $old['brand'] && $notes === $old['description']
            && $origin === $old['origin'] && $category === $old['category'] ? $old['search_text'] : '';
        $values = [$name, $brand, $category, $family, field($data, 'concentration', 50), (int)$matches[1],
            number($data['price'] ?? null, 1, 1000000000), $image, $origin,
            choice($data['region'] ?? null, ['europe', 'america']), choice($data['audience'] ?? null, ['Nam','Nữ','Unisex']),
            $notes, number($data['stock'] ?? null, 0, 1000000), (int)$active, $search];
        $fields = 'name=?,brand=?,category=?,scent_family=?,concentration=?,volume_ml=?,price=?,image_url=?,
            origin=?,region=?,audience=?,description=?,stock=?,is_active=?,search_text=?';
        if (!$old) {
            query("INSERT INTO products SET $fields, slug=?,media='{}',rating=0,review_count=0",
                [...$values, 'sp-' . bin2hex(random_bytes(10))]);
            return;
        }
        $stmt = query("UPDATE products SET $fields, version=version+1 WHERE slug=? AND version=?",
            [...$values, $slug, $version]);
    }
    check($stmt->rowCount() === 1, 'Sản phẩm hoặc tồn kho đã thay đổi. Hãy tải lại trước khi sửa.', 409);
}
