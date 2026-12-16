<?php
declare(strict_types=1);

function database(): PDO
{
    static $db;
    if (!$db) {
        $host = getenv('SILLAGE_DB_HOST') ?: '127.0.0.1';
        $port = (int)(getenv('SILLAGE_DB_PORT') ?: 3306);
        $name = getenv('SILLAGE_DB_NAME') ?: 'sillage_db';
        $db = new PDO("mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4",
            getenv('SILLAGE_DB_USER') ?: 'root', (string)getenv('SILLAGE_DB_PASSWORD'), [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        $db->exec("SET time_zone = '+07:00'");
    }
    return $db;
}
