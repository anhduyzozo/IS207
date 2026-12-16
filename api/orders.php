<?php
declare(strict_types=1);

const STANDARD_FEE = 35000;
const EXPRESS_FEE = 60000;
const FREE_FROM = 5000000;
const POINT_VALUE = 100;
const VALID_VOUCHER = 'is_active=1 AND (expired_at IS NULL OR expired_at>=CURRENT_DATE)';

function guestHash(): string
{
    return hash('sha256', $_SESSION['guest']);
}

// Chỉ API quản trị được yêu cầu toàn bộ đơn. Email nhận hàng không xác định chủ đơn.
function ordersFor(?array $user, bool $all = false, ?string $code = null): array
{
    $where = '1=1';
    $args = [];
    if (!$all) {
        $where = $user ? 'o.user_id=?' : 'o.user_id IS NULL AND o.guest_hash=?';
        $args[] = $user['id'] ?? guestHash();
    }
    if ($code !== null) {
        $where .= ' AND o.order_code=?';
        $args[] = $code;
    }
    $rows = query("SELECT o.*,u.email AS account_email,i.product_name,i.brand,i.volume_ml,i.concentration,i.quantity,i.unit_price
        FROM orders o LEFT JOIN users u ON u.id=o.user_id JOIN order_items i ON i.order_id=o.id
        WHERE $where ORDER BY o.id DESC,i.id", $args);
    $orders = [];
    foreach ($rows as $r) {
        $id = $r['order_code'];
        $orders[$id] ??= [
            'id' => $id, 'status' => $r['status'], 'createdAt' => dateIso($r['created_at']),
            'userEmail' => $r['account_email'],
            'recipient' => ['name' => $r['customer_name'], 'email' => $r['customer_email'],
                'phone' => $r['customer_phone'], 'address' => $r['shipping_address']],
            'shippingMethod' => $r['shipping_method'], 'shipping' => (int)$r['shipping_fee'],
            'payment' => $r['payment_method'], 'voucher' => $r['voucher_code'],
            'subtotal' => (int)$r['subtotal'], 'discount' => (int)$r['discount_amount'],
            'pointsUsed' => $r['points_used'], 'pointsDiscount' => (int)$r['points_discount'],
            'pointsEarned' => $r['points_earned'], 'total' => (int)$r['total_amount'],
            'giftWrap' => (bool)$r['gift_wrap'], 'giftMessage' => $r['gift_message'],
            'samples' => json_decode($r['samples_selected'] ?? '[]', true) ?: [], 'note' => $r['note'],
            'items' => [],
        ];
        $orders[$id]['items'][] = [
            'name' => $r['product_name'], 'brand' => $r['brand'], 'size' => $r['volume_ml'] . ' ML',
            'concentration' => $r['concentration'], 'price' => (int)$r['unit_price'], 'quantity' => $r['quantity'],
        ];
    }
    return array_values($orders);
}

function basket(array $data): array
{
    $items = $data['items'] ?? null;
    check(is_array($items) && array_is_list($items) && count($items) >= 1 && count($items) <= 100,
        'Giỏ hàng trống hoặc quá nhiều sản phẩm.');
    $quantities = [];
    foreach ($items as $item) {
        check(is_array($item), 'Sản phẩm không hợp lệ.');
        $id = field($item, 'id', 150);
        check(!isset($quantities[$id]), 'Sản phẩm lặp trong giỏ.');
        $quantities[$id] = number($item['quantity'] ?? null, 1, 99);
    }
    ksort($quantities, SORT_STRING);
    return [
        'quantities' => $quantities,
        'shippingMethod' => choice($data['shippingMethod'] ?? 'standard', ['standard', 'express']),
        'voucher' => strtoupper(field($data, 'voucher', 50, false)),
        'pointsUsed' => number($data['pointsUsed'] ?? 0, 0, 2147483647),
    ];
}

function delivery(array $data): array
{
    $samples = $data['samples'] ?? [];
    check(is_array($samples) && array_is_list($samples) && count($samples) <= 2, 'Chỉ chọn tối đa 2 mẫu thử.');
    foreach ($samples as $sample) {
        choice($sample, ['Hoa hồng & mẫu đơn', 'Cam bergamot', 'Gỗ đàn hương', 'Vanilla & hổ phách']);
    }
    $gift = ($data['giftWrap'] ?? false) === true;
    return [
        'name' => field($data, 'name', 120), 'phone' => phoneOf($data), 'email' => emailOf($data),
        'address' => implode(', ', array_reverse(addressOf($data['address'] ?? null))),
        'payment' => choice($data['payment'] ?? 'cod', ['cod', 'vietqr', 'vnpay']),
        'gift' => (int)$gift, 'message' => $gift ? field($data, 'giftMessage', 160, false) : '',
        'samples' => json_encode(array_values(array_unique($samples)), JSON_UNESCAPED_UNICODE),
        'note' => field($data, 'note', 240, false),
    ];
}

// Cùng quy tắc cho báo giá và ghi đơn. Khóa theo thứ tự thành viên, sản phẩm, voucher.
function priceBasket(array $cart, ?array $user, bool $lock = false): array
{
    $suffix = $lock ? ' FOR UPDATE' : '';
    $balance = $user ? (int)query('SELECT points FROM users WHERE id=?' . $suffix, [$user['id']])->fetchColumn() : 0;
    $lines = [];
    $subtotal = 0;
    $ids = array_keys($cart['quantities']);
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $rows = query("SELECT * FROM products WHERE slug IN ($marks) ORDER BY id" . $suffix, $ids);
    foreach ($rows as $p) {
        $quantity = $cart['quantities'][$p['slug']] ?? 0;
        check($quantity && $p['is_active'], 'Có sản phẩm không còn bán. Hãy cập nhật giỏ hàng.', 409);
        check($quantity <= $p['stock'], $p['name'] . ' chỉ còn ' . $p['stock'] . ' sản phẩm.', 409);
        $subtotal += (int)$p['price'] * $quantity;
        $lines[] = productView($p) + ['productId' => $p['id'], 'quantity' => $quantity];
    }
    check(count($lines) === count($ids), 'Có sản phẩm không còn trong danh mục.', 409);

    $standardShipping = $subtotal >= FREE_FROM ? 0 : STANDARD_FEE;
    $shipping = $cart['shippingMethod'] === 'express' ? EXPRESS_FEE : $standardShipping;
    $shippingDiscount = $discount = 0;
    if ($cart['voucher'] !== '') {
        $voucher = query('SELECT * FROM vouchers WHERE code=? AND ' . VALID_VOUCHER . $suffix, [$cart['voucher']])->fetch();
        check((bool)$voucher, 'Mã giảm giá không hợp lệ hoặc đã hết hạn.');
        $min = (int)$voucher['min_order_amount'];
        check($subtotal >= $min, 'Mã áp dụng cho đơn từ ' . number_format($min, 0, ',', '.') . '₫.');
        $value = max(0, (int)$voucher['discount_value']);
        switch ($voucher['discount_type']) {
            case 'shipping':
                $shippingDiscount = min($shipping, $value);
                $shipping -= $shippingDiscount;
                break;
            case 'fixed':
                $discount = min($subtotal, $value);
                break;
            case 'percent':
                $discount = intdiv($subtotal * min(100, $value), 100);
                break;
        }
    }
    $beforePoints = $subtotal - $discount + $shipping;
    $maxPoints = min($balance, intdiv($beforePoints, POINT_VALUE));
    $pointsUsed = $cart['pointsUsed'];
    check($pointsUsed <= $maxPoints, "Bạn có thể sử dụng tối đa $maxPoints điểm.");
    $pointsDiscount = $pointsUsed * POINT_VALUE;
    $total = $beforePoints - $pointsDiscount;
    return compact('lines', 'subtotal', 'standardShipping', 'shipping', 'shippingDiscount', 'discount',
        'balance', 'maxPoints', 'pointsUsed', 'pointsDiscount', 'total');
}

function existingOrder(string $key, string $hash): ?string
{
    $old = query('SELECT order_code,request_hash FROM orders WHERE request_key=?', [$key])->fetch();
    check(!$old || hash_equals($old['request_hash'], $hash), 'Yêu cầu này đã tạo một đơn khác. Hãy kiểm tra lịch sử đơn.', 409);
    return $old ? $old['order_code'] : null;
}

function placeOrder(array $data, ?array $user): array
{
    $key = keyOf($data, $user ? 'user:' . $user['id'] : 'guest:' . guestHash());
    $cart = basket($data);
    $to = delivery($data);
    $hash = hash('sha256', json_encode([$cart, $to], JSON_THROW_ON_ERROR));
    try {
        $code = transaction(function () use ($cart, $to, $key, $hash, $user, $data) {
            if ($old = existingOrder($key, $hash)) return $old;
            $q = priceBasket($cart, $user, true);
            if (isset($data['expectedTotal'])) {
                check($data['expectedTotal'] === $q['total'], 'Tổng tiền đã thay đổi. Vui lòng kiểm tra và xác nhận lại.', 409);
            }
            $code = 'SL' . date('ymd') . strtoupper(bin2hex(random_bytes(6)));
            query('INSERT INTO orders(order_code,user_id,guest_hash,request_key,request_hash,customer_name,
                customer_phone,customer_email,shipping_address,shipping_method,shipping_fee,payment_method,
                voucher_code,discount_amount,points_used,points_discount,subtotal,total_amount,gift_wrap,
                gift_message,samples_selected,note) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
                $code, $user['id'] ?? null, $user ? null : guestHash(), $key, $hash, $to['name'],
                $to['phone'], $to['email'], $to['address'], $cart['shippingMethod'], $q['shipping'], $to['payment'],
                $cart['voucher'] ?: null, $q['discount'], $q['pointsUsed'], $q['pointsDiscount'], $q['subtotal'],
                $q['total'], $to['gift'], $to['message'], $to['samples'], $to['note'],
            ]);
            $id = (int)database()->lastInsertId();
            foreach ($q['lines'] as $item) {
                $qty = $item['quantity'];
                $updated = query('UPDATE products SET stock=stock-?,version=version+1 WHERE id=? AND stock>=?',
                    [$qty, $item['productId'], $qty]);
                check($updated->rowCount() === 1, 'Không đủ tồn kho.', 409);
                query('INSERT INTO order_items(order_id,product_id,product_name,brand,concentration,volume_ml,unit_price,quantity,line_total)
                    VALUES(?,?,?,?,?,?,?,?,?)', [$id, $item['productId'], $item['name'], $item['brand'], $item['concentration'],
                    (int)$item['size'], $item['price'], $qty, $item['price'] * $qty]);
            }
            if ($q['pointsUsed']) changePoints($user['id'], -$q['pointsUsed'], 'redeem', 'Đổi điểm khi đặt hàng', $code);
            return $code;
        });
    } catch (RequestError | PDOException $e) {
        // Phiên thứ hai có thể đợi khóa rồi gặp hết hàng hoặc đụng khóa duy nhất.
        $code = existingOrder($key, $hash);
        if (!$code) throw $e;
    }
    return ordersFor($user, false, $code)[0];
}

function changeStatus(array $data): void
{
    $code = field($data, 'id', 30);
    $next = choice($data['status'] ?? null, ['Chờ xác nhận','Đang giao hàng','Hoàn thành','Đã hủy']);
    transaction(function () use ($code, $next) {
        $order = query('SELECT * FROM orders WHERE order_code=? FOR UPDATE', [$code])->fetch();
        check((bool)$order, 'Không tìm thấy đơn hàng.', 404);
        if ($order['status'] === $next) return;
        check(!in_array($order['status'], ['Hoàn thành','Đã hủy'], true) && $next !== 'Chờ xác nhận',
            'Không thể chuyển về trạng thái trước hoặc thay đổi đơn đã kết thúc.', 409);
        $uid = $order['user_id'];
        $earned = 0;
        if ($next === 'Hoàn thành' && $uid) {
            $paid = (int)$order['subtotal'] - (int)$order['discount_amount'] - (int)$order['points_discount'];
            $earned = intdiv(max(0, $paid), 100000) * 10;
            if ($earned) changePoints($uid, $earned, 'earn', 'Tích điểm đơn hoàn thành', $code);
        }
        if ($next === 'Đã hủy') {
            if ($uid && $order['points_used']) {
                changePoints($uid, $order['points_used'], 'refund', 'Hoàn điểm đơn đã hủy', $code);
            }
            $items = query('SELECT product_id,quantity FROM order_items WHERE order_id=? ORDER BY product_id', [$order['id']]);
            foreach ($items as $item) {
                query('UPDATE products SET stock=stock+?,version=version+1 WHERE id=?', [$item['quantity'], $item['product_id']]);
            }
        }
        query('UPDATE orders SET status=?,points_earned=? WHERE id=?', [$next, $earned, $order['id']]);
    });
}
