<?php
declare(strict_types=1);

function sipug_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $localConfigPath = __DIR__ . '/config.php';
    $exampleConfigPath = __DIR__ . '/config.example.php';

    if (file_exists($localConfigPath)) {
        $config = require $localConfigPath;
    } else {
        $config = require $exampleConfigPath;
    }

    return $config;
}

function sipug_db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $cfg = sipug_config();
    $driver = $cfg['db_driver'] ?? 'mysql';

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    if ($driver === 'sqlite') {
        $path = $cfg['sqlite_path'] ?? (dirname(__DIR__) . '/database/local-test.sqlite');
        $dir = dirname($path);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        $pdo = new PDO('sqlite:' . $path, null, null, $options);
        $pdo->exec('PRAGMA foreign_keys = ON;');
        return $pdo;
    }

    $host = $cfg['db_host'] ?? '127.0.0.1';
    $port = $cfg['db_port'] ?? '3306';
    $name = $cfg['db_name'] ?? '';
    $user = $cfg['db_user'] ?? '';
    $pass = $cfg['db_pass'] ?? '';

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);
    $pdo = new PDO($dsn, $user, $pass, $options);
    return $pdo;
}
