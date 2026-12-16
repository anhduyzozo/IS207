<?php
declare(strict_types=1);

ini_set('display_errors', '0');
date_default_timezone_set('Asia/Ho_Chi_Minh');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

require_once __DIR__ . '/core.php';
require_once __DIR__ . '/catalog.php';
require_once __DIR__ . '/orders.php';

function dispatch(): array
{
    $action = field($_GET, 'action', 40);
    $method = $_SERVER['REQUEST_METHOD'];
    $reads = ['products','session','profile','orders','admin','vouchers'];
    check($method === (in_array($action, $reads, true) ? 'GET' : 'POST'), 'Phương thức không hợp lệ.', 405);
    if ($action === 'products') return ['products' => catalog(), 'freeFrom' => FREE_FROM];
    if ($action === 'vouchers') {
        return ['vouchers' => query('SELECT code FROM vouchers WHERE ' . VALID_VOUCHER . ' ORDER BY id')->fetchAll(PDO::FETCH_COLUMN)];
    }

    // Các bản chạy song song trên cùng host phải tách phiên theo CSDL.
    $scope = implode('|', [getenv('SILLAGE_DB_HOST'), getenv('SILLAGE_DB_PORT'), getenv('SILLAGE_DB_NAME')]);
    session_name('sillage_' . substr(hash('sha256', $scope), 0, 16));
    session_set_cookie_params([
        'httponly' => true, 'samesite' => 'Lax', 'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    if (!session_start(['use_strict_mode' => 1, 'use_only_cookies' => 1])) throw new RuntimeException();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    $_SESSION['guest'] ??= bin2hex(random_bytes(32));
    $user = sessionUser();
    if (in_array($action, ['admin','saveProduct','deleteProduct','status','adjustPoints'], true)) {
        check(($user['role'] ?? '') === 'admin', 'Bạn không có quyền quản trị.', 403);
    }
    if (in_array($action, ['profile','saveProfile'], true)) {
        check((bool)$user, 'Vui lòng đăng nhập để xem hồ sơ.', 401);
    }
    if ($method === 'POST') {
        check(hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''), 'Phiên đã thay đổi. Hãy tải lại trang.', 403);
        $raw = file_get_contents('php://input', false, null, 0, 65537);
        check(strlen($raw) <= 65536, 'Yêu cầu quá lớn.', 413);
        $data = json_decode($raw, true, 16);
        check(is_array($data), 'Dữ liệu không hợp lệ.', 400);
    }
    $result = [];
    switch ($action) {
        case 'session': break;
        case 'login':
        case 'register':
            authenticate($data, $action === 'register');
            break;
        case 'logout':
            $_SESSION = [];
            setcookie(session_name(), '', ['path' => '/', 'expires' => time()-3600, 'httponly' => true, 'samesite' => 'Lax']);
            session_destroy();
            return ['user' => null];
        case 'saveProfile':
            updateProfile($user['id'], $data);
            break;
        case 'profile':
            $result['profile'] = profile($user);
            break;
        case 'orders':
            $result['orders'] = ordersFor($user);
            break;
        case 'quote':
            $result['quote'] = priceBasket(basket($data), $user);
            break;
        case 'placeOrder':
            $result['order'] = placeOrder($data, $user);
            break;
        case 'admin':
            $result = [
                'products' => catalog(true), 'orders' => ordersFor($user, true),
                'users' => array_map('userView', query('SELECT * FROM users ORDER BY id')->fetchAll()),
            ];
            break;
        case 'saveProduct':
        case 'deleteProduct':
            saveProduct($data, $action === 'deleteProduct');
            break;
        case 'status':
            changeStatus($data);
            break;
        case 'adjustPoints':
            adjustPoints($data, $user['id']);
            break;
        default: throw new RequestError('Không tìm thấy chức năng.', 404);
    }
    if ($method === 'POST') $user = sessionUser();
    return $result + ['user' => $user ? userView($user) : null, 'csrf' => $_SESSION['csrf']];
}

try {
    echo json_encode(dispatch(), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (RequestError $e) {
    http_response_code($e->getCode());
    echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('Sillage ' . get_class($e) . ' ' . $e->getCode() . ' at ' . basename($e->getFile()) . ':' . $e->getLine());
    http_response_code(500);
    echo json_encode(['error' => 'Không thể xử lý yêu cầu. Vui lòng thử lại sau.'], JSON_UNESCAPED_UNICODE);
}
