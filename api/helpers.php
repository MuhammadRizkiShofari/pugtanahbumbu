<?php
declare(strict_types=1);

function json_response(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_error(string $message, int $status = 400, array $extra = []): never
{
    json_response(array_merge(['error' => $message], $extra), $status);
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_error('Format JSON pada request tidak valid.', 400);
    }
    return $decoded;
}

function apply_cors_headers(): void
{
    $cfg = sipug_config();
    $allowedOrigin = $cfg['cors_origin'] ?? '';
    $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($allowedOrigin !== '' && $requestOrigin !== '') {
        if ($allowedOrigin === '*' || $allowedOrigin === $requestOrigin) {
            header('Access-Control-Allow-Origin: ' . $requestOrigin);
            header('Access-Control-Allow-Credentials: true');
            header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
            header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
            header('Vary: Origin');
        }
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function get_allowed_extensions_for_category(string $category): array
{
    return match ($category) {
        'proofs' => ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip'],
        'tools' => ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'txt', 'csv', 'png', 'jpg', 'jpeg'],
        'news' => ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'webp', 'gif'],
        default => ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
    };
}

function sanitize_original_filename(string $name): string
{
    $base = basename(str_replace('\\', '/', $name));
    $clean = preg_replace('/[^\p{L}\p{N}\s._-]/u', '_', $base) ?? 'file';
    $clean = trim($clean, ". \t\n\r\0\x0B");
    return $clean !== '' ? mb_substr($clean, 0, 180) : 'berkas';
}

function save_uploaded_file(array $fileInfo, string $category): array
{
    if (!isset($fileInfo['error']) || is_array($fileInfo['error'])) {
        json_error('Parameter upload file tidak valid.', 400);
    }

    if ($fileInfo['error'] !== UPLOAD_ERR_OK) {
        $msg = match ($fileInfo['error']) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Ukuran file melebihi batas maksimal server.',
            UPLOAD_ERR_NO_FILE => 'Tidak ada file yang dipilih.',
            default => 'Gagal mengunggah file (kode error: ' . $fileInfo['error'] . ').',
        };
        json_error($msg, 400);
    }

    $cfg = sipug_config();
    $maxBytes = ((int)($cfg['max_upload_mb'] ?? 20)) * 1024 * 1024;
    $size = (int)($fileInfo['size'] ?? 0);
    if ($size <= 0) {
        json_error('File kosong tidak dapat diunggah.', 400);
    }
    if ($size > $maxBytes) {
        json_error('Ukuran file maksimal ' . ((int)($cfg['max_upload_mb'] ?? 20)) . ' MB.', 413);
    }

    $originalName = sanitize_original_filename((string)($fileInfo['name'] ?? 'berkas'));
    $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
    $allowedExts = get_allowed_extensions_for_category($category);

    if ($ext === '' || !in_array($ext, $allowedExts, true)) {
        json_error('Tipe file .' . ($ext ?: '?') . ' tidak diizinkan. Format yang didukung: ' . implode(', ', $allowedExts) . '.', 415);
    }

    $tmpPath = (string)$fileInfo['tmp_name'];
    $mime = 'application/octet-stream';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo !== false) {
            $detected = finfo_file($finfo, $tmpPath);
            if (is_string($detected) && $detected !== '') {
                $mime = $detected;
            }
            finfo_close($finfo);
        }
    }

    // Tolak file script/executable berdasarkan MIME meskipun ekstensi dipalsukan
    $blockedMimes = ['text/x-php', 'application/x-httpd-php', 'application/x-php', 'application/x-sh', 'application/x-executable'];
    if (in_array(strtolower($mime), $blockedMimes, true)) {
        json_error('Konten file tidak diizinkan demi keamanan server.', 415);
    }

    $uploadsRoot = rtrim((string)($cfg['uploads_dir'] ?? (dirname(__DIR__) . '/uploads')), '/');
    $publicPrefix = rtrim((string)($cfg['uploads_public_prefix'] ?? '/uploads'), '/');
    $subDir = $category . '/' . date('Y') . '/' . date('m');
    $targetDir = $uploadsRoot . '/' . $subDir;

    if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
        json_error('Server gagal membuat folder penyimpanan upload.', 500);
    }

    $uniqueToken = bin2hex(random_bytes(8));
    $safeStem = preg_replace('/[^a-zA-Z0-9_-]/', '_', pathinfo($originalName, PATHINFO_FILENAME)) ?? 'file';
    $safeStem = trim(substr($safeStem, 0, 48), '_') ?: 'file';
    $storedName = date('Ymd_His') . '_' . $uniqueToken . '_' . $safeStem . '.' . $ext;
    $destPath = $targetDir . '/' . $storedName;

    $moved = is_uploaded_file($tmpPath)
        ? move_uploaded_file($tmpPath, $destPath)
        : rename($tmpPath, $destPath);

    if (!$moved) {
        json_error('Gagal menyimpan file ke direktori server.', 500);
    }

    $publicUrl = $publicPrefix . '/' . $subDir . '/' . $storedName;

    return [
        'id' => 'file_' . date('YmdHis') . '_' . $uniqueToken,
        'originalName' => $originalName,
        'storedName' => $storedName,
        'filePath' => $publicUrl,
        'size' => $size,
        'mimeType' => $mime,
        'ext' => $ext,
    ];
}

function delete_local_upload_if_exists(?string $publicPath): void
{
    if (!$publicPath || !str_starts_with($publicPath, '/uploads/')) {
        return;
    }
    $cfg = sipug_config();
    $uploadsRoot = realpath((string)($cfg['uploads_dir'] ?? (dirname(__DIR__) . '/uploads')));
    if ($uploadsRoot === false) {
        return;
    }
    $rel = ltrim(substr($publicPath, strlen('/uploads/')), '/');
    if (str_contains($rel, '..')) {
        return;
    }
    $fullPath = $uploadsRoot . DIRECTORY_SEPARATOR . $rel;
    if (is_file($fullPath)) {
        @unlink($fullPath);
    }
}

function format_human_size(int $bytes): string
{
    if ($bytes >= 1024 * 1024) {
        return number_format($bytes / (1024 * 1024), 1) . ' MB';
    }
    return number_format(max($bytes, 1024) / 1024, 1) . ' KB';
}
