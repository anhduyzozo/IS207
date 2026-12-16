<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function reviewText($input, int $limit): string {
    if (!is_string($input) || mb_strlen($input, 'UTF-8') > $limit) {
        respond(['error' => 'Vui lòng kiểm tra độ dài nội dung.'], 422);
    }
    return trim($input);
}

try {
    // Store the database outside the public project directory.
    $public = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: dirname(__DIR__);
    $path = getenv('SILLAGE_REVIEWS_DB') ?: dirname($public) . '/sillage-reviews.sqlite';
    $db = new PDO('sqlite:' . $path, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=3000');
    $db->exec('CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product TEXT NOT NULL, author TEXT NOT NULL, owner TEXT NOT NULL,
        stars INTEGER CHECK(stars BETWEEN 1 AND 5), body TEXT NOT NULL,
        created INTEGER NOT NULL
    )');
    $db->exec('CREATE INDEX IF NOT EXISTS product_reviews ON reviews(product, id)');
    $db->exec('CREATE UNIQUE INDEX IF NOT EXISTS single_rating ON reviews(product, owner) WHERE stars IS NOT NULL');
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET' && !isset($_GET['product'])) {
        $rows = $db->query('SELECT product, COUNT(stars) AS votes, AVG(stars) AS score,
            COUNT(*) AS total FROM reviews GROUP BY product')->fetchAll(PDO::FETCH_ASSOC);
        respond(['stats' => $rows]);
    }
    $product = reviewText($_GET['product'] ?? '', 220);
    if ($product === '') respond(['error' => 'Thiếu mã sản phẩm.'], 422);
    $key = $_SERVER['HTTP_X_SILLAGE_KEY'] ?? '';
    $owner = preg_match('/^[a-f0-9]{64}$/D', $key) ? hash('sha256', $key) : '';
    if ($method === 'POST') {
        if (!$owner || !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
            respond(['error' => 'Phiên gửi không hợp lệ.'], 403);
        }
        $data = json_decode(file_get_contents('php://input', false, null, 0, 12000), true);
        if (!is_array($data)) respond(['error' => 'Nội dung không hợp lệ.'], 422);
        $id = $data['id'] ?? null;
        if ($id !== null && (!is_int($id) || $id < 1)) respond(['error' => 'Mã không hợp lệ.'], 422);
        if (($data['action'] ?? '') === 'delete' && $id) {
            $q = $db->prepare('DELETE FROM reviews WHERE id=? AND product=? AND owner=?');
            $q->execute([$id, $product, $owner]);
        } else {
            $name = reviewText($data['author'] ?? '', 50);
            $body = reviewText($data['body'] ?? '', 1200);
            $stars = $data['stars'] ?? null;
            if ($stars !== null && (!is_int($stars) || $stars < 1 || $stars > 5)) {
                respond(['error' => 'Chọn từ 1 đến 5 sao.'], 422);
            }
            if ($name === '' || ($body === '' && !$stars)) {
                respond(['error' => 'Nhập tên và viết bình luận hoặc chọn số sao.'], 422);
            }
            if ($id) {
                $q = $db->prepare('UPDATE reviews SET author=?, body=?, stars=? WHERE id=? AND product=? AND owner=?');
                $q->execute([$name, $body, $stars, $id, $product, $owner]);
            } else {
                $q = $db->prepare('INSERT INTO reviews(product,author,owner,stars,body,created) VALUES(?,?,?,?,?,?)');
                $q->execute([$product, $name, $owner, $stars, $body, time()]);
            }
        }
        if (!$q->rowCount()) respond(['error' => 'Bạn chỉ có thể thay đổi bài viết của mình.'], 403);
    } elseif ($method !== 'GET') {
        respond(['error' => 'Phương thức không được hỗ trợ.'], 405);
    }
    $q = $db->prepare('SELECT id, author, stars, body, created, owner=? AS mine
        FROM reviews WHERE product=? ORDER BY id DESC');
    $q->execute([$owner, $product]);
    respond(['entries' => $q->fetchAll(PDO::FETCH_ASSOC)]);
} catch (Throwable $error) {
    if ($error instanceof PDOException && $error->getCode() === '23000') {
        respond(['error' => 'Bạn đã chấm sao. Hãy sửa đánh giá trước đó để đổi điểm.'], 409);
    }
    respond(['error' => 'Không kết nối được kho đánh giá. Vui lòng thử lại.'], 503);
}
