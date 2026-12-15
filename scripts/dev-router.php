<?php
/**
 * Router pengembangan lokal untuk PHP built-in server:
 *   php -S 127.0.0.1:8000 scripts/dev-router.php
 *
 * Meniru aturan .htaccess Hostinger secara lokal:
 * - /api/*     -> api/index.php
 * - /uploads/* -> file statis (tanpa eksekusi PHP)
 */

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$root = dirname(__DIR__);

if (str_starts_with($uri, '/api/') || $uri === '/api') {
    require $root . '/api/index.php';
    return true;
}

if (str_starts_with($uri, '/uploads/')) {
    $rel = ltrim(substr($uri, strlen('/uploads/')), '/');
    if (str_contains($rel, '..') || preg_match('/\.php\d*$/i', $rel)) {
        http_response_code(403);
        echo 'Forbidden';
        return true;
    }
    $file = $root . '/uploads/' . $rel;
    if (is_file($file)) {
        return false; // Biarkan PHP built-in server menyajikan file statis
    }
    http_response_code(404);
    echo 'Not Found';
    return true;
}

// Untuk dev Vite, file dist jika ada
$distFile = $root . '/dist' . $uri;
if ($uri !== '/' && is_file($distFile)) {
    return false;
}
if (is_file($root . '/dist/index.html')) {
    readfile($root . '/dist/index.html');
    return true;
}

http_response_code(404);
echo 'Not Found';
return true;
