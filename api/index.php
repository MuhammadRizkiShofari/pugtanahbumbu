<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/auth.php';

apply_cors_headers();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

// Normalisasi path agar cocok untuk /api/..., /api/index.php/..., maupun subdirektori
$path = $requestUri;
if (($apiPos = strpos($path, '/api/')) !== false) {
    $path = substr($path, $apiPos + 4); // mulai dari '/' setelah '/api'
} elseif (str_ends_with($path, '/api')) {
    $path = '/';
}
if (str_starts_with($path, '/index.php')) {
    $path = substr($path, strlen('/index.php')) ?: '/';
}
$path = '/' . trim($path, '/');

try {
    $pdo = sipug_db();

    // =========================================================================
    // 1. HEALTH CHECK
    // =========================================================================
    if ($method === 'GET' && $path === '/health') {
        $pdo->query('SELECT 1');
        $count = (int)$pdo->query('SELECT COUNT(*) FROM skpd_accounts')->fetchColumn();
        json_response([
            'status' => 'ok',
            'phpVersion' => PHP_VERSION,
            'driver' => $pdo->getAttribute(PDO::ATTR_DRIVER_NAME),
            'accountsSeeded' => $count,
            'timestamp' => gmdate('c'),
        ]);
    }

    // =========================================================================
    // 2. AUTENTIKASI (LOGIN / ME / LOGOUT)
    // =========================================================================
    if ($method === 'POST' && $path === '/auth/login') {
        $body = read_json_body();
        $username = strtolower(trim((string)($body['username'] ?? '')));
        $password = (string)($body['password'] ?? '');

        if ($username === '' || $password === '') {
            json_error('Username dan kata sandi wajib diisi.', 400);
        }

        $stmt = $pdo->prepare('SELECT * FROM skpd_accounts WHERE LOWER(username) = ? LIMIT 1');
        $stmt->execute([$username]);
        $account = $stmt->fetch();

        if (!$account || !password_verify($password, (string)$account['password_hash'])) {
            json_error('Username atau kata sandi salah. Silakan periksa kembali.', 401);
        }

        $token = create_auth_session($pdo, (string)$account['id']);
        json_response([
            'token' => $token,
            'user' => format_account_row($account),
        ]);
    }

    if ($method === 'GET' && $path === '/auth/me') {
        $user = require_auth($pdo);
        json_response(['user' => $user]);
    }

    if ($method === 'POST' && $path === '/auth/logout') {
        revoke_auth_session($pdo);
        json_response(['ok' => true]);
    }

    // =========================================================================
    // 3. BOOTSTRAP DATA APLIKASI
    // =========================================================================
    if ($method === 'GET' && $path === '/bootstrap') {
        $user = require_auth($pdo);
        json_response(load_bootstrap_payload($pdo, $user));
    }

    // =========================================================================
    // 4. UPLOAD FILE (BUKTI DUKUNG, ALAT ANALISIS, BERITA)
    // =========================================================================
    if ($method === 'POST' && $path === '/uploads/proof') {
        $user = require_auth($pdo);
        if (empty($_FILES['file'])) {
            json_error('File bukti dukung wajib disertakan (field: file).', 400);
        }
        $proofFieldId = trim((string)($_POST['proofFieldId'] ?? ''));
        if ($proofFieldId === '') {
            json_error('Parameter proofFieldId wajib diisi.', 400);
        }

        $saved = save_uploaded_file($_FILES['file'], 'proofs');
        json_response([
            'file' => [
                'id' => $saved['id'],
                'proofFieldId' => $proofFieldId,
                'name' => $saved['originalName'],
                'size' => $saved['size'],
                'type' => $saved['mimeType'],
                'fileUrl' => $saved['filePath'],
                'uploadedAt' => gmdate('c'),
                'uploadedBy' => $user['name'],
            ],
        ], 201);
    }

    if ($method === 'DELETE' && preg_match('#^/uploads/proof/([a-zA-Z0-9._-]+)$#', $path, $m)) {
        $user = require_auth($pdo);
        $fileId = $m[1];

        $stmt = $pdo->prepare(
            'SELECT pf.id, pf.file_path, qa.skpd_id
             FROM proof_files pf
             INNER JOIN question_answers qa ON qa.id = pf.answer_id
             WHERE pf.id = ?
             LIMIT 1'
        );
        $stmt->execute([$fileId]);
        $row = $stmt->fetch();

        if ($row) {
            if (!$user['isSuperAdmin'] && $row['skpd_id'] !== $user['id']) {
                json_error('Anda tidak memiliki izin menghapus berkas SKPD lain.', 403);
            }
            $del = $pdo->prepare('DELETE FROM proof_files WHERE id = ?');
            $del->execute([$fileId]);
            delete_local_upload_if_exists((string)$row['file_path']);
        } else {
            // Jika file baru saja di-upload sebelum answer disimpan, izinkan hapus via body fileUrl
            $body = read_json_body();
            $fileUrl = isset($body['fileUrl']) ? (string)$body['fileUrl'] : '';
            if (str_starts_with($fileUrl, '/uploads/proofs/')) {
                delete_local_upload_if_exists($fileUrl);
            }
        }

        json_response(['ok' => true]);
    }

    if ($method === 'POST' && $path === '/uploads/tool') {
        require_super_admin($pdo);
        if (empty($_FILES['file'])) {
            json_error('File alat analisis wajib disertakan (field: file).', 400);
        }
        $category = (string)($_POST['category'] ?? 'template');
        $allowedCats = ['template', 'panduan', 'juknis', 'form', 'instrumen'];
        if (!in_array($category, $allowedCats, true)) {
            $category = 'template';
        }

        $saved = save_uploaded_file($_FILES['file'], 'tools');
        json_response([
            'file' => [
                'id' => $saved['id'],
                'name' => $saved['originalName'],
                'category' => $category,
                'fileUrl' => $saved['filePath'],
                'fileType' => $saved['mimeType'],
                'size' => $saved['size'],
                'uploadedAt' => gmdate('c'),
            ],
        ], 201);
    }

    if ($method === 'POST' && $path === '/uploads/news') {
        require_super_admin($pdo);
        if (empty($_FILES['file'])) {
            json_error('File berita/dokumentasi wajib disertakan (field: file).', 400);
        }
        $saved = save_uploaded_file($_FILES['file'], 'news');
        json_response([
            'file' => [
                'id' => $saved['id'],
                'fileName' => $saved['originalName'],
                'fileType' => $saved['ext'],
                'mimeType' => $saved['mimeType'],
                'fileSize' => format_human_size($saved['size']),
                'size' => $saved['size'],
                'fileUrl' => $saved['filePath'],
            ],
        ], 201);
    }

    // =========================================================================
    // 5. JAWABAN KUESIONER (SAVE & VERIFY)
    // =========================================================================
    if ($method === 'POST' && $path === '/answers/save') {
        $user = require_auth($pdo);
        $body = read_json_body();

        $questionId = trim((string)($body['questionId'] ?? ''));
        $year = (int)($body['year'] ?? 0);
        if ($questionId === '' || $year < 2000 || $year > 2100) {
            json_error('Parameter questionId dan year wajib valid.', 400);
        }

        // Non-Super Admin selalu dipaksa menyimpan atas skpd_id miliknya sendiri
        $targetSkpdId = $user['isSuperAdmin']
            ? trim((string)($body['skpdId'] ?? $user['id']))
            : $user['id'];

        if ($targetSkpdId === '') {
            $targetSkpdId = $user['id'];
        }

        $requestedStatus = (string)($body['status'] ?? 'draft');
        $validStatuses = ['belum_diisi', 'draft', 'terkirim', 'perlu_revisi', 'disetujui'];
        if (!in_array($requestedStatus, $validStatuses, true)) {
            json_error('Status jawaban tidak valid.', 400);
        }

        // Cek apakah jawaban sudah ada
        $existingStmt = $pdo->prepare(
            'SELECT id, status, admin_note FROM question_answers WHERE question_id = ? AND skpd_id = ? AND year = ? LIMIT 1'
        );
        $existingStmt->execute([$questionId, $targetSkpdId, $year]);
        $existing = $existingStmt->fetch();

        if (!$user['isSuperAdmin']) {
            if ($existing && $existing['status'] === 'disetujui') {
                json_error('Jawaban yang sudah disetujui Admin tidak dapat diubah lagi.', 403);
            }
            if ($requestedStatus === 'disetujui') {
                json_error('Hanya Super Admin yang dapat menyetujui jawaban.', 403);
            }
        }

        $booleanAnswer = isset($body['booleanAnswer']) && in_array($body['booleanAnswer'], ['ya', 'tidak'], true)
            ? (string)$body['booleanAnswer']
            : null;
        $numericAnswer = isset($body['numericAnswer']) && $body['numericAnswer'] !== ''
            ? (string)$body['numericAnswer']
            : null;
        $narrationAnswer = isset($body['narrationAnswer']) && $body['narrationAnswer'] !== ''
            ? (string)$body['narrationAnswer']
            : null;
        $adminNote = $user['isSuperAdmin']
            ? (isset($body['adminNote']) ? (string)$body['adminNote'] : ($existing['admin_note'] ?? null))
            : ($existing['admin_note'] ?? null);
        $updatedAt = gmdate('Y-m-d H:i:s');
        $updatedBy = $user['name'];

        $pdo->beginTransaction();
        try {
            if ($existing) {
                $answerId = (int)$existing['id'];
                $upd = $pdo->prepare(
                    'UPDATE question_answers
                     SET boolean_answer = ?, numeric_answer = ?, narration_answer = ?, status = ?, admin_note = ?, updated_by = ?, updated_at = ?
                     WHERE id = ?'
                );
                $upd->execute([$booleanAnswer, $numericAnswer, $narrationAnswer, $requestedStatus, $adminNote, $updatedBy, $updatedAt, $answerId]);
            } else {
                $ins = $pdo->prepare(
                    'INSERT INTO question_answers
                     (question_id, skpd_id, year, boolean_answer, numeric_answer, narration_answer, status, admin_note, updated_by, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                );
                $ins->execute([$questionId, $targetSkpdId, $year, $booleanAnswer, $numericAnswer, $narrationAnswer, $requestedStatus, $adminNote, $updatedBy, $updatedAt]);
                $answerId = (int)$pdo->lastInsertId();
            }

            // Sinkronkan proof_files untuk answer_id ini
            $incomingFiles = is_array($body['files'] ?? null) ? $body['files'] : [];
            $oldFilesStmt = $pdo->prepare('SELECT id, file_path FROM proof_files WHERE answer_id = ?');
            $oldFilesStmt->execute([$answerId]);
            $oldFiles = $oldFilesStmt->fetchAll();

            $incomingIds = [];
            foreach ($incomingFiles as $f) {
                if (!empty($f['id'])) {
                    $incomingIds[(string)$f['id']] = true;
                }
            }

            // Hapus file lama yang dibuang oleh user
            foreach ($oldFiles as $old) {
                if (!isset($incomingIds[(string)$old['id']])) {
                    $delF = $pdo->prepare('DELETE FROM proof_files WHERE id = ?');
                    $delF->execute([$old['id']]);
                    delete_local_upload_if_exists((string)$old['file_path']);
                }
            }

            // Upsert file yang masih terlampir
            $delAll = $pdo->prepare('DELETE FROM proof_files WHERE answer_id = ?');
            $delAll->execute([$answerId]);

            $insFile = $pdo->prepare(
                'INSERT INTO proof_files (id, answer_id, proof_field_id, file_name, file_path, file_size, mime_type, uploaded_by, uploaded_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($incomingFiles as $f) {
                $fid = trim((string)($f['id'] ?? ''));
                $pfId = trim((string)($f['proofFieldId'] ?? ''));
                $fName = trim((string)($f['name'] ?? 'berkas'));
                $fPath = trim((string)($f['fileUrl'] ?? $f['filePath'] ?? ''));
                if ($fid === '' || $pfId === '' || $fPath === '') {
                    continue;
                }
                $insFile->execute([
                    $fid,
                    $answerId,
                    $pfId,
                    $fName,
                    $fPath,
                    (int)($f['size'] ?? 0),
                    (string)($f['type'] ?? 'application/octet-stream'),
                    (string)($f['uploadedBy'] ?? $user['name']),
                    gmdate('Y-m-d H:i:s'),
                ]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }

        $savedAnswer = fetch_single_answer($pdo, $questionId, $targetSkpdId, $year);
        json_response(['answer' => $savedAnswer]);
    }

    if ($method === 'POST' && $path === '/answers/verify') {
        $admin = require_super_admin($pdo);
        $body = read_json_body();

        $questionId = trim((string)($body['questionId'] ?? ''));
        $skpdId = trim((string)($body['skpdId'] ?? ''));
        $year = (int)($body['year'] ?? 0);
        $status = (string)($body['status'] ?? '');
        $adminNote = isset($body['adminNote']) ? trim((string)$body['adminNote']) : null;

        if ($questionId === '' || $skpdId === '' || $year < 2000 || $year > 2100) {
            json_error('Parameter questionId, skpdId, dan year wajib diisi.', 400);
        }
        if (!in_array($status, ['disetujui', 'perlu_revisi', 'terkirim', 'draft'], true)) {
            json_error('Status verifikasi tidak valid.', 400);
        }

        $now = gmdate('Y-m-d H:i:s');
        $existingStmt = $pdo->prepare(
            'SELECT id FROM question_answers WHERE question_id = ? AND skpd_id = ? AND year = ? LIMIT 1'
        );
        $existingStmt->execute([$questionId, $skpdId, $year]);
        $existing = $existingStmt->fetch();

        if ($existing) {
            $upd = $pdo->prepare(
                'UPDATE question_answers SET status = ?, admin_note = ?, updated_by = ?, updated_at = ? WHERE id = ?'
            );
            $upd->execute([$status, $adminNote, $admin['name'], $now, (int)$existing['id']]);
        } else {
            $ins = $pdo->prepare(
                'INSERT INTO question_answers (question_id, skpd_id, year, status, admin_note, updated_by, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $ins->execute([$questionId, $skpdId, $year, $status, $adminNote, $admin['name'], $now]);
        }

        $savedAnswer = fetch_single_answer($pdo, $questionId, $skpdId, $year);
        json_response(['answer' => $savedAnswer]);
    }

    // =========================================================================
    // 6. AKUN SKPD (UPDATE KONTAK & KELOLA AKUN OLEH SUPER ADMIN)
    // =========================================================================
    if ($method === 'PATCH' && preg_match('#^/accounts/([a-zA-Z0-9._-]+)/contact$#', $path, $m)) {
        $user = require_auth($pdo);
        $targetId = $m[1];
        if (!$user['isSuperAdmin'] && $user['id'] !== $targetId) {
            json_error('Anda hanya dapat mengubah kontak SKPD milik sendiri.', 403);
        }

        $body = read_json_body();
        $contactPerson = trim((string)($body['contactPerson'] ?? ''));
        $phone = trim((string)($body['phone'] ?? ''));

        $stmt = $pdo->prepare('UPDATE skpd_accounts SET contact_person = ?, phone = ? WHERE id = ?');
        $stmt->execute([$contactPerson, $phone, $targetId]);

        json_response(['accounts' => fetch_all_accounts($pdo)]);
    }

    if ($method === 'PUT' && $path === '/accounts') {
        $admin = require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['accounts'] ?? null;
        if (!is_array($items) || count($items) === 0) {
            json_error('Daftar akun SKPD tidak boleh kosong.', 400);
        }

        $hasSuperAdmin = false;
        $hasCurrentAdmin = false;
        foreach ($items as $acc) {
            if (!empty($acc['isSuperAdmin']) || ($acc['processType'] ?? '') === 'semua') {
                $hasSuperAdmin = true;
            }
            if (($acc['id'] ?? '') === $admin['id']) {
                $hasCurrentAdmin = true;
            }
        }
        if (!$hasSuperAdmin || !$hasCurrentAdmin) {
            json_error('Minimal satu akun Super Admin (termasuk akun Anda sendiri) harus tetap aktif.', 400);
        }

        $existingRows = $pdo->query('SELECT id, password_hash FROM skpd_accounts')->fetchAll();
        $existingMap = [];
        foreach ($existingRows as $r) {
            $existingMap[(string)$r['id']] = (string)$r['password_hash'];
        }

        $pdo->beginTransaction();
        try {
            $incomingIds = [];
            foreach ($items as $idx => $acc) {
                $id = trim((string)($acc['id'] ?? ''));
                $username = strtolower(trim((string)($acc['username'] ?? '')));
                $name = trim((string)($acc['name'] ?? ''));
                $code = trim((string)($acc['code'] ?? ''));
                $processType = (string)($acc['processType'] ?? 'pelaksanaan');
                $isSuper = (!empty($acc['isSuperAdmin']) || $processType === 'semua') ? 1 : 0;
                $contactPerson = trim((string)($acc['contactPerson'] ?? ''));
                $phone = trim((string)($acc['phone'] ?? ''));
                $rawPassword = isset($acc['password']) ? trim((string)$acc['password']) : '';

                if ($id === '' || $username === '' || $name === '' || $code === '') {
                    throw new RuntimeException('Data akun SKPD tidak lengkap (id, username, name, code wajib diisi).');
                }
                $incomingIds[] = $id;

                if (isset($existingMap[$id])) {
                    $hash = $rawPassword !== ''
                        ? password_hash($rawPassword, PASSWORD_BCRYPT)
                        : $existingMap[$id];
                    $upd = $pdo->prepare(
                        'UPDATE skpd_accounts
                         SET username = ?, password_hash = ?, name = ?, code = ?, process_type = ?, is_super_admin = ?, contact_person = ?, phone = ?, sort_order = ?
                         WHERE id = ?'
                    );
                    $upd->execute([$username, $hash, $name, $code, $processType, $isSuper, $contactPerson, $phone, $idx, $id]);
                } else {
                    $plain = $rawPassword !== '' ? $rawPassword : ($username . '123');
                    $hash = password_hash($plain, PASSWORD_BCRYPT);
                    $ins = $pdo->prepare(
                        'INSERT INTO skpd_accounts
                         (id, username, password_hash, name, code, process_type, is_super_admin, contact_person, phone, sort_order)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                    );
                    $ins->execute([$id, $username, $hash, $name, $code, $processType, $isSuper, $contactPerson, $phone, $idx]);
                }
            }

            // Hapus akun yang dihapus oleh Super Admin
            foreach (array_keys($existingMap) as $oldId) {
                if (!in_array($oldId, $incomingIds, true)) {
                    $del = $pdo->prepare('DELETE FROM skpd_accounts WHERE id = ?');
                    $del->execute([$oldId]);
                }
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan akun SKPD: ' . $e->getMessage(), 400);
        }

        json_response(['accounts' => fetch_all_accounts($pdo)]);
    }

    // =========================================================================
    // 7. MASTER PERTANYAAN (SUPER ADMIN)
    // =========================================================================
    if ($method === 'PUT' && $path === '/questions') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['questions'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter questions wajib berupa array.', 400);
        }

        $existingIds = $pdo->query('SELECT id FROM questions')->fetchAll(PDO::FETCH_COLUMN);
        $pdo->beginTransaction();
        try {
            $incomingIds = [];
            foreach ($items as $idx => $q) {
                $id = trim((string)($q['id'] ?? ''));
                if ($id === '') {
                    continue;
                }
                $incomingIds[] = $id;
                $proofFieldsJson = json_encode($q['proofFields'] ?? [], JSON_UNESCAPED_UNICODE);

                if (in_array($id, $existingIds, true)) {
                    $upd = $pdo->prepare(
                        'UPDATE questions
                         SET component_code = ?, component_name = ?, indicator_code = ?, indicator_name = ?, code = ?, title = ?, explanation = ?, answer_type = ?, proof_fields = ?, default_assigned_process = ?, sort_order = ?
                         WHERE id = ?'
                    );
                    $upd->execute([
                        (string)($q['componentCode'] ?? ''),
                        (string)($q['componentName'] ?? ''),
                        (string)($q['indicatorCode'] ?? '1'),
                        (string)($q['indicatorName'] ?? ''),
                        (string)($q['code'] ?? ''),
                        (string)($q['title'] ?? ''),
                        (string)($q['explanation'] ?? ''),
                        (string)($q['answerType'] ?? 'ya_tidak'),
                        $proofFieldsJson,
                        isset($q['defaultAssignedProcess']) ? (string)$q['defaultAssignedProcess'] : null,
                        $idx,
                        $id,
                    ]);
                } else {
                    $ins = $pdo->prepare(
                        'INSERT INTO questions
                         (id, component_code, component_name, indicator_code, indicator_name, code, title, explanation, answer_type, proof_fields, default_assigned_process, sort_order)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                    );
                    $ins->execute([
                        $id,
                        (string)($q['componentCode'] ?? ''),
                        (string)($q['componentName'] ?? ''),
                        (string)($q['indicatorCode'] ?? '1'),
                        (string)($q['indicatorName'] ?? ''),
                        (string)($q['code'] ?? ''),
                        (string)($q['title'] ?? ''),
                        (string)($q['explanation'] ?? ''),
                        (string)($q['answerType'] ?? 'ya_tidak'),
                        $proofFieldsJson,
                        isset($q['defaultAssignedProcess']) ? (string)$q['defaultAssignedProcess'] : null,
                        $idx,
                    ]);
                }
            }

            foreach ($existingIds as $oldId) {
                if (!in_array((string)$oldId, $incomingIds, true)) {
                    $del = $pdo->prepare('DELETE FROM questions WHERE id = ?');
                    $del->execute([$oldId]);
                }
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan master pertanyaan: ' . $e->getMessage(), 400);
        }

        json_response(['questions' => fetch_all_questions($pdo)]);
    }

    // =========================================================================
    // 8. MASTER ALAT ANALISIS (SUPER ADMIN)
    // =========================================================================
    if ($method === 'PUT' && $path === '/analysis-tools') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['tools'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter tools wajib berupa array.', 400);
        }

        $pdo->beginTransaction();
        try {
            $pdo->exec('DELETE FROM tool_files');
            $pdo->exec('DELETE FROM analysis_tools');

            $insTool = $pdo->prepare(
                'INSERT INTO analysis_tools
                 (id, process_code, process_name, code, title, description, template_file_name, guide_file_name, template_file_type, sort_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $insFile = $pdo->prepare(
                'INSERT INTO tool_files (id, tool_id, name, category, file_path, file_type, file_size, uploaded_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );

            foreach ($items as $idx => $tool) {
                $tid = trim((string)($tool['id'] ?? ''));
                if ($tid === '') {
                    continue;
                }
                $insTool->execute([
                    $tid,
                    (string)($tool['processCode'] ?? 'perencanaan'),
                    (string)($tool['processName'] ?? 'Perencanaan'),
                    (string)($tool['code'] ?? ''),
                    (string)($tool['title'] ?? ''),
                    (string)($tool['description'] ?? ''),
                    isset($tool['templateFileName']) ? (string)$tool['templateFileName'] : null,
                    isset($tool['guideFileName']) ? (string)$tool['guideFileName'] : null,
                    isset($tool['templateFileType']) ? (string)$tool['templateFileType'] : null,
                    $idx,
                ]);

                if (is_array($tool['files'] ?? null)) {
                    foreach ($tool['files'] as $f) {
                        $fid = trim((string)($f['id'] ?? ''));
                        if ($fid === '') {
                            continue;
                        }
                        $insFile->execute([
                            $fid,
                            $tid,
                            (string)($f['name'] ?? 'berkas'),
                            (string)($f['category'] ?? 'template'),
                            isset($f['fileUrl']) ? (string)$f['fileUrl'] : (isset($f['filePath']) ? (string)$f['filePath'] : null),
                            isset($f['fileType']) ? (string)$f['fileType'] : null,
                            isset($f['size']) ? (int)$f['size'] : null,
                            gmdate('Y-m-d H:i:s'),
                        ]);
                    }
                }
            }

            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan master alat analisis: ' . $e->getMessage(), 400);
        }

        json_response(['analysisTools' => fetch_all_analysis_tools($pdo)]);
    }

    // =========================================================================
    // 9. TIMELINE, INDIKATOR MAKRO, INDIKATOR KINERJA, & BERITA (SUPER ADMIN)
    // =========================================================================
    if ($method === 'PUT' && $path === '/timeline-events') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['events'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter events wajib berupa array.', 400);
        }

        $pdo->beginTransaction();
        try {
            $pdo->exec('DELETE FROM timeline_events');
            $ins = $pdo->prepare(
                'INSERT INTO timeline_events (id, title, event_date, description, status, category, sort_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($items as $idx => $ev) {
                $ins->execute([
                    (string)($ev['id'] ?? ('evt-' . $idx)),
                    (string)($ev['title'] ?? ''),
                    (string)($ev['date'] ?? ''),
                    (string)($ev['description'] ?? ''),
                    (string)($ev['status'] ?? 'upcoming'),
                    (string)($ev['category'] ?? 'deadline'),
                    $idx,
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan timeline: ' . $e->getMessage(), 400);
        }

        json_response(['timelineEvents' => fetch_all_timeline_events($pdo)]);
    }

    if ($method === 'PUT' && $path === '/macro-indicators') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['indicators'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter indicators wajib berupa array.', 400);
        }

        $pdo->beginTransaction();
        try {
            $pdo->exec('DELETE FROM macro_indicators');
            $ins = $pdo->prepare(
                'INSERT INTO macro_indicators (year, ipg, ikg, target_ipg, target_ikg, last_updated)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            foreach ($items as $m) {
                $ins->execute([
                    (int)($m['year'] ?? 2026),
                    (float)($m['ipg'] ?? 0),
                    (float)($m['ikg'] ?? 0),
                    (float)($m['targetIpg'] ?? 0),
                    (float)($m['targetIkg'] ?? 0),
                    (string)($m['lastUpdated'] ?? gmdate('Y-m-d')),
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan indikator makro: ' . $e->getMessage(), 400);
        }

        json_response(['macroIndicators' => fetch_all_macro_indicators($pdo)]);
    }

    if ($method === 'PUT' && $path === '/performance-indicators') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['indicators'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter indicators wajib berupa array.', 400);
        }

        $pdo->beginTransaction();
        try {
            $pdo->exec('DELETE FROM performance_indicators');
            $ins = $pdo->prepare(
                'INSERT INTO performance_indicators (id, code, name, unit, higher_is_better, color, is_built_in, yearly_data, sort_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($items as $idx => $ind) {
                $ins->execute([
                    (string)($ind['id'] ?? ('ind-' . $idx)),
                    (string)($ind['code'] ?? ''),
                    (string)($ind['name'] ?? ''),
                    (string)($ind['unit'] ?? 'Skor'),
                    isset($ind['higherIsBetter']) && $ind['higherIsBetter'] === false ? 0 : 1,
                    (string)($ind['color'] ?? '#0ea5e9'),
                    !empty($ind['isBuiltIn']) ? 1 : 0,
                    json_encode($ind['yearlyData'] ?? [], JSON_UNESCAPED_UNICODE),
                    $idx,
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan indikator kinerja: ' . $e->getMessage(), 400);
        }

        json_response(['performanceIndicators' => fetch_all_performance_indicators($pdo)]);
    }

    if ($method === 'PUT' && $path === '/news') {
        require_super_admin($pdo);
        $body = read_json_body();
        $items = $body['news'] ?? null;
        if (!is_array($items)) {
            json_error('Parameter news wajib berupa array.', 400);
        }

        $pdo->beginTransaction();
        try {
            $pdo->exec('DELETE FROM news_items');
            $ins = $pdo->prepare(
                'INSERT INTO news_items
                 (id, title, category, description, published_at, file_name, file_type, file_size, file_url, youtube_url, youtube_embed_id, image_url, image_urls, uploaded_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            foreach ($items as $n) {
                $imageUrls = is_array($n['imageUrls'] ?? null)
                    ? json_encode($n['imageUrls'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                    : null;
                $ins->execute([
                    (string)($n['id'] ?? ('news-' . time())),
                    (string)($n['title'] ?? ''),
                    (string)($n['category'] ?? 'peraturan'),
                    isset($n['description']) ? (string)$n['description'] : null,
                    (string)($n['publishedAt'] ?? gmdate('Y-m-d')),
                    isset($n['fileName']) ? (string)$n['fileName'] : null,
                    isset($n['fileType']) ? (string)$n['fileType'] : null,
                    isset($n['fileSize']) ? (string)$n['fileSize'] : null,
                    isset($n['fileUrl']) ? (string)$n['fileUrl'] : null,
                    isset($n['youtubeUrl']) ? (string)$n['youtubeUrl'] : null,
                    isset($n['youtubeEmbedId']) ? (string)$n['youtubeEmbedId'] : null,
                    isset($n['imageUrl']) ? (string)$n['imageUrl'] : null,
                    $imageUrls,
                    isset($n['uploadedBy']) ? (string)$n['uploadedBy'] : null,
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            json_error('Gagal menyimpan berita & informasi: ' . $e->getMessage(), 400);
        }

        json_response(['news' => fetch_all_news($pdo)]);
    }

    json_error('Endpoint API tidak ditemukan: ' . $method . ' ' . $path, 404);
} catch (PDOException $e) {
    error_log('[SI-PUG DB Error] ' . $e->getMessage());
    json_error('Terjadi kesalahan koneksi/query database. Periksa konfigurasi api/config.php dan struktur tabel MySQL.', 500);
} catch (Throwable $e) {
    error_log('[SI-PUG Server Error] ' . $e->getMessage());
    json_error('Terjadi kesalahan internal server: ' . $e->getMessage(), 500);
}

// =============================================================================
// QUERY HELPERS
// =============================================================================

function fetch_all_accounts(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM skpd_accounts ORDER BY sort_order ASC, id ASC')->fetchAll();
    return array_map('format_account_row', $rows);
}

function fetch_all_questions(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM questions ORDER BY sort_order ASC, id ASC')->fetchAll();
    return array_map(static function (array $r): array {
        $proofFields = json_decode((string)$r['proof_fields'], true);
        return [
            'id' => (string)$r['id'],
            'componentCode' => (string)$r['component_code'],
            'componentName' => (string)$r['component_name'],
            'indicatorCode' => (string)$r['indicator_code'],
            'indicatorName' => (string)$r['indicator_name'],
            'code' => (string)$r['code'],
            'title' => (string)$r['title'],
            'explanation' => (string)($r['explanation'] ?? ''),
            'answerType' => (string)$r['answer_type'],
            'proofFields' => is_array($proofFields) ? $proofFields : [],
            'defaultAssignedProcess' => $r['default_assigned_process'] ?: undefined_omit(),
        ];
    }, $rows);
}

function undefined_omit(): null
{
    return null;
}

function fetch_answers_for_user(PDO $pdo, array $user): array
{
    if (!empty($user['isSuperAdmin'])) {
        $ansRows = $pdo->query('SELECT * FROM question_answers ORDER BY year DESC, id ASC')->fetchAll();
    } else {
        $stmt = $pdo->prepare('SELECT * FROM question_answers WHERE skpd_id = ? ORDER BY year DESC, id ASC');
        $stmt->execute([$user['id']]);
        $ansRows = $stmt->fetchAll();
    }

    if (empty($ansRows)) {
        return [];
    }

    $answerIds = array_map(static fn(array $r) => (int)$r['id'], $ansRows);
    $placeholders = implode(',', array_fill(0, count($answerIds), '?'));
    $fileStmt = $pdo->prepare("SELECT * FROM proof_files WHERE answer_id IN ($placeholders) ORDER BY uploaded_at ASC");
    $fileStmt->execute($answerIds);
    $fileRows = $fileStmt->fetchAll();

    $filesByAnswer = [];
    foreach ($fileRows as $fr) {
        $aid = (int)$fr['answer_id'];
        $filesByAnswer[$aid][] = [
            'id' => (string)$fr['id'],
            'proofFieldId' => (string)$fr['proof_field_id'],
            'name' => (string)$fr['file_name'],
            'size' => (int)$fr['file_size'],
            'type' => (string)$fr['mime_type'],
            'fileUrl' => (string)$fr['file_path'],
            'uploadedAt' => (string)$fr['uploaded_at'],
            'uploadedBy' => (string)$fr['uploaded_by'],
        ];
    }

    return array_map(static function (array $r) use ($filesByAnswer): array {
        $aid = (int)$r['id'];
        $item = [
            'questionId' => (string)$r['question_id'],
            'skpdId' => (string)$r['skpd_id'],
            'year' => (int)$r['year'],
            'files' => $filesByAnswer[$aid] ?? [],
            'status' => (string)$r['status'],
            'updatedAt' => (string)$r['updated_at'],
            'updatedBy' => (string)$r['updated_by'],
        ];
        if ($r['boolean_answer'] !== null) {
            $item['booleanAnswer'] = (string)$r['boolean_answer'];
        }
        if ($r['numeric_answer'] !== null) {
            $item['numericAnswer'] = (string)$r['numeric_answer'];
        }
        if ($r['narration_answer'] !== null) {
            $item['narrationAnswer'] = (string)$r['narration_answer'];
        }
        if ($r['admin_note'] !== null) {
            $item['adminNote'] = (string)$r['admin_note'];
        }
        return $item;
    }, $ansRows);
}

function fetch_single_answer(PDO $pdo, string $questionId, string $skpdId, int $year): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM question_answers WHERE question_id = ? AND skpd_id = ? AND year = ? LIMIT 1');
    $stmt->execute([$questionId, $skpdId, $year]);
    $r = $stmt->fetch();
    if (!$r) {
        return null;
    }

    $fileStmt = $pdo->prepare('SELECT * FROM proof_files WHERE answer_id = ? ORDER BY uploaded_at ASC');
    $fileStmt->execute([(int)$r['id']]);
    $files = array_map(static fn(array $fr): array => [
        'id' => (string)$fr['id'],
        'proofFieldId' => (string)$fr['proof_field_id'],
        'name' => (string)$fr['file_name'],
        'size' => (int)$fr['file_size'],
        'type' => (string)$fr['mime_type'],
        'fileUrl' => (string)$fr['file_path'],
        'uploadedAt' => (string)$fr['uploaded_at'],
        'uploadedBy' => (string)$fr['uploaded_by'],
    ], $fileStmt->fetchAll());

    $item = [
        'questionId' => (string)$r['question_id'],
        'skpdId' => (string)$r['skpd_id'],
        'year' => (int)$r['year'],
        'files' => $files,
        'status' => (string)$r['status'],
        'updatedAt' => (string)$r['updated_at'],
        'updatedBy' => (string)$r['updated_by'],
    ];
    if ($r['boolean_answer'] !== null) {
        $item['booleanAnswer'] = (string)$r['boolean_answer'];
    }
    if ($r['numeric_answer'] !== null) {
        $item['numericAnswer'] = (string)$r['numeric_answer'];
    }
    if ($r['narration_answer'] !== null) {
        $item['narrationAnswer'] = (string)$r['narration_answer'];
    }
    if ($r['admin_note'] !== null) {
        $item['adminNote'] = (string)$r['admin_note'];
    }
    return $item;
}

function fetch_all_analysis_tools(PDO $pdo): array
{
    $tools = $pdo->query('SELECT * FROM analysis_tools ORDER BY sort_order ASC, id ASC')->fetchAll();
    $files = $pdo->query('SELECT * FROM tool_files ORDER BY uploaded_at ASC, id ASC')->fetchAll();

    $filesByTool = [];
    foreach ($files as $f) {
        $tid = (string)$f['tool_id'];
        $entry = [
            'id' => (string)$f['id'],
            'name' => (string)$f['name'],
            'category' => (string)$f['category'],
            'uploadedAt' => (string)$f['uploaded_at'],
        ];
        if (!empty($f['file_path'])) {
            $entry['fileUrl'] = (string)$f['file_path'];
        }
        if (!empty($f['file_type'])) {
            $entry['fileType'] = (string)$f['file_type'];
        }
        if ($f['file_size'] !== null) {
            $entry['size'] = (int)$f['file_size'];
        }
        $filesByTool[$tid][] = $entry;
    }

    return array_map(static function (array $t) use ($filesByTool): array {
        $tid = (string)$t['id'];
        $item = [
            'id' => $tid,
            'processCode' => (string)$t['process_code'],
            'processName' => (string)$t['process_name'],
            'code' => (string)$t['code'],
            'title' => (string)$t['title'],
            'description' => (string)($t['description'] ?? ''),
        ];
        if (!empty($t['template_file_name'])) {
            $item['templateFileName'] = (string)$t['template_file_name'];
        }
        if (!empty($t['guide_file_name'])) {
            $item['guideFileName'] = (string)$t['guide_file_name'];
        }
        if (!empty($t['template_file_type'])) {
            $item['templateFileType'] = (string)$t['template_file_type'];
        }
        if (!empty($filesByTool[$tid])) {
            $item['files'] = $filesByTool[$tid];
        }
        return $item;
    }, $tools);
}

function fetch_all_timeline_events(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM timeline_events ORDER BY sort_order ASC, event_date ASC')->fetchAll();
    return array_map(static fn(array $r): array => [
        'id' => (string)$r['id'],
        'title' => (string)$r['title'],
        'date' => (string)$r['event_date'],
        'description' => (string)($r['description'] ?? ''),
        'status' => (string)$r['status'],
        'category' => (string)$r['category'],
    ], $rows);
}

function fetch_all_macro_indicators(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM macro_indicators ORDER BY year ASC')->fetchAll();
    return array_map(static fn(array $r): array => [
        'year' => (int)$r['year'],
        'ipg' => (float)$r['ipg'],
        'ikg' => (float)$r['ikg'],
        'targetIpg' => (float)$r['target_ipg'],
        'targetIkg' => (float)$r['target_ikg'],
        'lastUpdated' => (string)$r['last_updated'],
    ], $rows);
}

function fetch_all_performance_indicators(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM performance_indicators ORDER BY sort_order ASC, id ASC')->fetchAll();
    return array_map(static function (array $r): array {
        $yearly = json_decode((string)$r['yearly_data'], true);
        return [
            'id' => (string)$r['id'],
            'code' => (string)$r['code'],
            'name' => (string)$r['name'],
            'unit' => (string)$r['unit'],
            'higherIsBetter' => (bool)((int)$r['higher_is_better'] === 1),
            'color' => (string)($r['color'] ?? '#0ea5e9'),
            'isBuiltIn' => (bool)((int)$r['is_built_in'] === 1),
            'yearlyData' => is_array($yearly) ? $yearly : [],
        ];
    }, $rows);
}

function fetch_all_news(PDO $pdo): array
{
    $rows = $pdo->query('SELECT * FROM news_items ORDER BY published_at DESC, created_at DESC')->fetchAll();
    return array_map(static function (array $r): array {
        $item = [
            'id' => (string)$r['id'],
            'title' => (string)$r['title'],
            'category' => (string)$r['category'],
            'publishedAt' => (string)$r['published_at'],
        ];
        if ($r['description'] !== null) {
            $item['description'] = (string)$r['description'];
        }
        if ($r['file_name'] !== null) {
            $item['fileName'] = (string)$r['file_name'];
        }
        if ($r['file_type'] !== null) {
            $item['fileType'] = (string)$r['file_type'];
        }
        if ($r['file_size'] !== null) {
            $item['fileSize'] = (string)$r['file_size'];
        }
        if ($r['file_url'] !== null) {
            $item['fileUrl'] = (string)$r['file_url'];
        }
        if ($r['youtube_url'] !== null) {
            $item['youtubeUrl'] = (string)$r['youtube_url'];
        }
        if ($r['youtube_embed_id'] !== null) {
            $item['youtubeEmbedId'] = (string)$r['youtube_embed_id'];
        }
        if ($r['image_url'] !== null) {
            $item['imageUrl'] = (string)$r['image_url'];
        }
        if (!empty($r['image_urls'])) {
            $decoded = json_decode((string)$r['image_urls'], true);
            if (is_array($decoded)) {
                $item['imageUrls'] = $decoded;
            }
        }
        if ($r['uploaded_by'] !== null) {
            $item['uploadedBy'] = (string)$r['uploaded_by'];
        }
        return $item;
    }, $rows);
}

function load_bootstrap_payload(PDO $pdo, array $user): array
{
    return [
        'user' => $user,
        'accounts' => fetch_all_accounts($pdo),
        'questions' => fetch_all_questions($pdo),
        'answers' => fetch_answers_for_user($pdo, $user),
        'analysisTools' => fetch_all_analysis_tools($pdo),
        'timelineEvents' => fetch_all_timeline_events($pdo),
        'macroIndicators' => fetch_all_macro_indicators($pdo),
        'performanceIndicators' => fetch_all_performance_indicators($pdo),
        'news' => fetch_all_news($pdo),
    ];
}
