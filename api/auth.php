<?php
declare(strict_types=1);

function extract_auth_token(): ?string
{
    $authHeader = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($authHeader === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $authHeader = (string)$v;
                    break;
                }
            }
        }
    }

    if (preg_match('/Bearer\s+([a-fA-F0-9]{32,128})/', $authHeader, $matches)) {
        return $matches[1];
    }

    if (!empty($_COOKIE['sipug_token']) && is_string($_COOKIE['sipug_token'])) {
        return $_COOKIE['sipug_token'];
    }

    return null;
}

function format_account_row(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'username' => (string)$row['username'],
        'name' => (string)$row['name'],
        'code' => (string)$row['code'],
        'processType' => (string)$row['process_type'],
        'isSuperAdmin' => (bool)((int)$row['is_super_admin'] === 1),
        'contactPerson' => $row['contact_person'] !== null ? (string)$row['contact_person'] : '',
        'phone' => $row['phone'] !== null ? (string)$row['phone'] : '',
    ];
}

function create_auth_session(PDO $pdo, string $skpdId): string
{
    $cfg = sipug_config();
    $ttlDays = max(1, (int)($cfg['session_ttl_days'] ?? 7));

    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);
    $expiresAt = gmdate('Y-m-d H:i:s', time() + ($ttlDays * 86400));

    // Bersihkan sesi yang sudah kadaluarsa
    $now = gmdate('Y-m-d H:i:s');
    $cleanup = $pdo->prepare('DELETE FROM auth_sessions WHERE expires_at < ?');
    $cleanup->execute([$now]);

    $stmt = $pdo->prepare('INSERT INTO auth_sessions (token_hash, skpd_id, expires_at) VALUES (?, ?, ?)');
    $stmt->execute([$tokenHash, $skpdId, $expiresAt]);

    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

    setcookie('sipug_token', $token, [
        'expires' => time() + ($ttlDays * 86400),
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    return $token;
}

function revoke_auth_session(PDO $pdo): void
{
    $token = extract_auth_token();
    if ($token !== null) {
        $tokenHash = hash('sha256', $token);
        $stmt = $pdo->prepare('DELETE FROM auth_sessions WHERE token_hash = ?');
        $stmt->execute([$tokenHash]);
    }

    setcookie('sipug_token', '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function require_auth(PDO $pdo): array
{
    $token = extract_auth_token();
    if ($token === null) {
        json_error('Sesi login tidak ditemukan. Silakan login kembali.', 401);
    }

    $tokenHash = hash('sha256', $token);
    $now = gmdate('Y-m-d H:i:s');

    $stmt = $pdo->prepare(
        'SELECT a.*
         FROM auth_sessions s
         INNER JOIN skpd_accounts a ON a.id = s.skpd_id
         WHERE s.token_hash = ? AND s.expires_at >= ?
         LIMIT 1'
    );
    $stmt->execute([$tokenHash, $now]);
    $row = $stmt->fetch();

    if (!$row) {
        json_error('Sesi login telah berakhir atau tidak valid. Silakan login kembali.', 401);
    }

    return format_account_row($row);
}

function require_super_admin(PDO $pdo): array
{
    $user = require_auth($pdo);
    if (empty($user['isSuperAdmin'])) {
        json_error('Akses ditolak. Fitur ini hanya untuk Super Admin PUG.', 403);
    }
    return $user;
}
