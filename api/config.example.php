<?php
/**
 * Konfigurasi Database & Aplikasi SI-PUG Tanah Bumbu (Hostinger)
 *
 * Cara pakai di Hostinger:
 * 1. Salin file ini menjadi `api/config.php`
 * 2. Isi DB_NAME, DB_USER, dan DB_PASS sesuai database MySQL yang dibuat di hPanel Hostinger.
 * 3. JANGAN pernah meng-commit `api/config.php` ke Git publik.
 */

return [
    // Driver database: 'mysql' untuk Hostinger (produksi)
    'db_driver' => getenv('SIPUG_DB_DRIVER') ?: 'mysql',

    // Kredensial MySQL Hostinger (lihat di hPanel -> Databases -> Management)
    'db_host' => getenv('SIPUG_DB_HOST') ?: '127.0.0.1',
    'db_port' => getenv('SIPUG_DB_PORT') ?: '3306',
    'db_name' => getenv('SIPUG_DB_NAME') ?: 'uXXXXXXXXX_sipug',
    'db_user' => getenv('SIPUG_DB_USER') ?: 'uXXXXXXXXX_sipug_user',
    'db_pass' => getenv('SIPUG_DB_PASS') ?: 'GANTI_DENGAN_PASSWORD_DB_HOSTINGER',

    // Hanya dipakai untuk pengujian lokal menggunakan SQLite (biarkan default di Hostinger)
    'sqlite_path' => getenv('SIPUG_SQLITE_PATH') ?: dirname(__DIR__) . '/database/local-test.sqlite',

    // Masa berlaku sesi login (hari)
    'session_ttl_days' => 7,

    // Batas ukuran file upload (MB) — pastikan php.ini / hPanel upload_max_filesize juga >= nilai ini
    'max_upload_mb' => 20,

    // Folder penyimpanan upload (relatif terhadap root public_html)
    'uploads_dir' => dirname(__DIR__) . '/uploads',
    'uploads_public_prefix' => '/uploads',

    // Origin CORS untuk pengembangan lokal (kosongkan di produksi karena frontend & API 1 domain)
    'cors_origin' => getenv('SIPUG_CORS_ORIGIN') ?: '',
];
