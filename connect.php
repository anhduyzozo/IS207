<?php
$db_host = '127.0.0.1';
$db_port = 3306;
$db_user = 'root';
$db_pass = '';
$db_name = 'sillage_db';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli($db_host, $db_user, $db_pass, $db_name, $db_port);
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    die('Lỗi kết nối cơ sở dữ liệu sillage_db: ' . $e->getMessage());
}

if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'])) {
    header('Content-Type: text/html; charset=utf-8');
    $result = $conn->query("SELECT id, name, brand, price FROM products LIMIT 3");
    $countResult = $conn->query("SELECT COUNT(*) AS total FROM products")->fetch_assoc();

    echo "<h3>Kết nối thành công tới cơ sở dữ liệu: <code>{$db_name}</code></h3>";
    echo "<p>Tổng số sản phẩm hiện có trong bảng <strong>products</strong>: <strong>{$countResult['total']}</strong> sản phẩm.</p>";
    echo "<ul>";
    while ($row = $result->fetch_assoc()) {
        $formattedPrice = number_format((float)$row['price'], 0, ',', '.');
        echo "<li>#{$row['id']} — <strong>{$row['name']}</strong> ({$row['brand']}): {$formattedPrice}₫</li>";
    }
    echo "</ul>";
}
?>