<?php
declare(strict_types=1);

require_once __DIR__ . '/../connect.php';

class RequestError extends RuntimeException {}

function check(bool $valid, string $message, int $status = 422): void
{
    if (!$valid) throw new RequestError($message, $status);
}

function query(string $sql, array $params = []): PDOStatement
{
    $stmt = database()->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}

function transaction(callable $work): mixed
{
    $db = database();
    $db->beginTransaction();
    try {
        $result = $work();
        $db->commit();
        return $result;
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}

function field(array $data, string $key, int $limit, bool $required = true): string
{
    $value = $data[$key] ?? '';
    check(is_string($value), 'Trường văn bản không hợp lệ.');
    $value = trim($value);
    check((!$required || $value !== '') && mb_strlen($value, 'UTF-8') <= $limit && !str_contains($value, "\0"),
        'Vui lòng kiểm tra các trường bắt buộc và độ dài thông tin.');
    return $value;
}

function number(mixed $value, int $min, int $max): int
{
    check(is_int($value) && $value >= $min && $value <= $max, "Cần nhập số nguyên từ $min đến $max.");
    return $value;
}

function choice(mixed $value, array $options): string
{
    check(in_array($value, $options, true), 'Lựa chọn không hợp lệ.');
    return $value;
}

function emailOf(array $data): string
{
    $email = strtolower(field($data, 'email', 120));
    check((bool)filter_var($email, FILTER_VALIDATE_EMAIL), 'Email không hợp lệ.');
    return $email;
}

function phoneOf(array $data): string
{
    $phone = preg_replace('/[\s().-]/', '', field($data, 'phone', 20));
    check((bool)preg_match('/^0[0-9]{9}$/D', $phone), 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.');
    return $phone;
}

// Dùng chung danh mục hành chính với các ô chọn của giao diện.
function addressOf(mixed $data): array
{
    check(is_array($data), 'Thiếu địa chỉ nhận hàng.');
    $province = field($data, 'province', 100);
    $district = field($data, 'district', 100);
    $ward = field($data, 'ward', 100);
    $street = field($data, 'street', 255);
    $js = file_get_contents(__DIR__ . '/../js/vietnam-address.js');
    $start = strpos($js, '{');
    $areas = json_decode(substr($js, $start, strrpos($js, '}') - $start + 1), true, 16, JSON_THROW_ON_ERROR);
    foreach ($areas['provinces'] as $p) {
        if ($p['name'] !== $province) continue;
        foreach ($p['districts'] as $d) {
            if ($d['name'] === $district && in_array($ward, $d['wards'], true)) {
                return [$province, $district, $ward, $street];
            }
        }
    }
    throw new RequestError('Tỉnh, quận hoặc phường không khớp.', 422);
}

function keyOf(array $data, string $scope): string
{
    $key = field($data, 'requestId', 80);
    check((bool)preg_match('/^[a-zA-Z0-9_-]{16,80}$/D', $key), 'Mã yêu cầu không hợp lệ.');
    return hash('sha256', $scope . ':' . $key);
}

function dateIso(string $value): string
{
    return str_replace(' ', 'T', $value) . '+07:00';
}

function sessionUser(): ?array
{
    if (!isset($_SESSION['uid'])) return null;
    $user = query('SELECT * FROM users WHERE id=?', [$_SESSION['uid']])->fetch();
    check((bool)$user, 'Phiên đăng nhập không hợp lệ.', 401);
    return $user;
}

function userView(array $row): array
{
    return [
        'id' => $row['id'], 'name' => $row['full_name'], 'email' => $row['email'],
        'phone' => $row['phone'], 'role' => $row['role'], 'points' => $row['points'],
        'lifetimePoints' => $row['lifetime_points'], 'tier' => $row['tier'],
        'createdAt' => dateIso($row['created_at']),
        'defaultAddress' => $row['city'] ? [
            'province' => $row['city'], 'district' => $row['district'],
            'ward' => $row['ward'], 'street' => $row['street'],
        ] : null,
    ];
}

function authenticate(array $data, bool $register): void
{
    $email = emailOf($data);
    $password = $data['password'] ?? null;
    check(is_string($password) && !str_contains($password, "\0") && strlen($password) <= 72,
        'Mật khẩu không hợp lệ hoặc dài hơn 72 byte.');
    if ($register) {
        check(mb_strlen(trim($password), 'UTF-8') >= 6, 'Mật khẩu cần ít nhất 6 ký tự.');
        $name = field($data, 'name', 120);
        $phone = phoneOf($data);
        $hash = password_hash($password, PASSWORD_DEFAULT);
        try {
            $id = transaction(function () use ($name, $phone, $email, $hash) {
                query("INSERT INTO users(full_name,phone,email,password,role,points,lifetime_points)
                    VALUES(?,?,?,?,'user',0,0)", [$name, $phone, $email, $hash]);
                $id = (int)database()->lastInsertId();
                changePoints($id, 50, 'welcome', 'Điểm chào mừng thành viên');
                return $id;
            });
        } catch (PDOException $e) {
            check(($e->errorInfo[1] ?? 0) !== 1062, 'Email này đã được đăng ký.', 409);
            throw $e;
        }
    } else {
        $row = query('SELECT id,password FROM users WHERE email=?', [$email])->fetch();
        check($row && password_verify($password, $row['password']), 'Email hoặc mật khẩu chưa chính xác.', 401);
        $id = $row['id'];
    }
    if (!session_regenerate_id(true)) throw new RuntimeException();
    $_SESSION = ['uid' => $id, 'csrf' => bin2hex(random_bytes(32))];
}

function updateProfile(int $id, array $data): void
{
    $address = isset($data['defaultAddress']) ? addressOf($data['defaultAddress']) : [null,null,null,null];
    query('UPDATE users SET full_name=?,phone=?,city=?,district=?,ward=?,street=? WHERE id=?',
        [field($data, 'name', 120), phoneOf($data), ...$address, $id]);
}

function profile(array $user): array
{
    $history = query('SELECT id,order_code,change_amount,description,created_at,transaction_type
        FROM point_transactions WHERE user_id=? ORDER BY id DESC', [$user['id']])->fetchAll();
    return userView($user) + [
        'orders' => ordersFor($user),
        'pointsHistory' => array_map(fn($t) => [
            'id' => $t['id'], 'points' => $t['change_amount'], 'description' => $t['description'],
            'orderId' => $t['order_code'], 'type' => $t['transaction_type'], 'createdAt' => dateIso($t['created_at']),
        ], $history),
    ];
}

// Gọi trong transaction, kể cả khi điều chỉnh thủ công.
function changePoints(int $id, int $amount, string $type, string $description,
    ?string $order = null, ?string $key = null, ?int $admin = null): void
{
    $user = query('SELECT points,lifetime_points FROM users WHERE id=? FOR UPDATE', [$id])->fetch();
    check((bool)$user, 'Không tìm thấy thành viên.', 404);
    $balance = $user['points'] + $amount;
    $lifetime = $user['lifetime_points'] + ($type === 'refund' ? 0 : max(0, $amount));
    check($balance >= 0 && $lifetime <= 2147483647, 'Số điểm vượt giới hạn.', 409);
    $tier = $lifetime >= 500 ? 'Gold' : ($lifetime >= 200 ? 'Silver' : 'Member');
    query('INSERT INTO point_transactions(user_id,order_code,change_amount,transaction_type,description,adjustment_key,admin_id)
        VALUES(?,?,?,?,?,?,?)', [$id, $order, $amount, $type, $description, $key, $admin]);
    query('UPDATE users SET points=?,lifetime_points=?,tier=? WHERE id=?', [$balance, $lifetime, $tier, $id]);
}

function adjustPoints(array $data, int $admin): void
{
    $amount = number($data['amount'] ?? null, -1000000, 1000000);
    check($amount !== 0, 'Điểm điều chỉnh phải khác 0.');
    $reason = field($data, 'reason', 255);
    $key = keyOf($data, "admin:$admin");
    $email = emailOf($data);
    transaction(function () use ($amount, $reason, $key, $email, $admin) {
        $id = query("SELECT id FROM users WHERE email=? AND role='user' FOR UPDATE", [$email])->fetchColumn();
        check((bool)$id, 'Không tìm thấy khách hàng.', 404);
        $old = query('SELECT * FROM point_transactions WHERE adjustment_key=?', [$key])->fetch();
        if ($old) {
            check($old['user_id'] === $id && $old['change_amount'] === $amount && $old['description'] === $reason,
                'Mã điều chỉnh đã được sử dụng.', 409);
            return;
        }
        changePoints($id, $amount, 'admin_adjust', $reason, null, $key, $admin);
    });
}
