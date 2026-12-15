# Panduan Deploy SI-PUG Tanah Bumbu ke Hostinger (Shared Hosting)

Aplikasi **SI-PUG Kabupaten Tanah Bumbu** sekarang menggunakan arsitektur mandiri **React + Vite (Frontend)** + **PHP 8 REST API (Backend)** + **MySQL (Database)** + **Folder `uploads/` (Penyimpanan File)** sehingga bisa langsung di-hosting dalam satu akun **Hostinger Shared Hosting** (Single / Premium / Business) tanpa Firebase maupun Node.js server.

---

## Struktur Folder di `public_html/` Hostinger

```text
public_html/
├── index.html
├── .htaccess              # Routing SPA React + meneruskan /api/* ke api/index.php
├── assets/                # Bundle CSS & JS hasil build Vite
├── api/
│   ├── .htaccess          # Melindungi file config.php dan helper dari akses publik
│   ├── config.php         # Kredensial MySQL Hostinger (dibuat dari config.example.php)
│   ├── config.example.php
│   ├── db.php
│   ├── auth.php
│   ├── helpers.php
│   └── index.php          # Endpoint REST API (/api/...)
└── uploads/
    ├── .htaccess          # Mematikan eksekusi PHP di folder uploads (keamanan)
    ├── proofs/            # Bukti dukung PDF/gambar/Excel dari SKPD
    ├── tools/             # Template & panduan Alat Analisis PUG
    └── news/              # Dokumen & foto dokumentasi Berita/Informasi
```

---

## Langkah-Langkah Deploy di hPanel Hostinger

### 1. Bangun Paket Deploy (di Komputer / Lingkungan Dev)

Jalankan perintah berikut di root repositori:

```bash
bun install --frozen-lockfile
bun run build:hostinger
```

Perintah ini akan menghasilkan folder `deploy/` berisi:
- `deploy/si-pug-hostinger-public_html.zip` → file ZIP yang siap di-upload & extract ke `public_html/`.
- `deploy/database/schema.sql` → struktur tabel MySQL.
- `deploy/database/seed.sql` → data awal (11 akun SKPD dengan password hash `bcrypt`, 56 pertanyaan APE/PUG, 8 alat analisis, timeline, indikator makro/kinerja, dan berita awal).

### 2. Buat Database MySQL di hPanel Hostinger

1. Buka **hPanel Hostinger** → menu **Databases** → **Management**.
2. Buat database MySQL baru dan catat 3 informasi berikut:
   - **Database Name** (misal: `u123456789_sipug`)
   - **Database Username** (misal: `u123456789_sipug_user`)
   - **Database Password**
3. Pastikan versi PHP domain di menu **Advanced → PHP Configuration** minimal **PHP 8.1** (disarankan **PHP 8.2 / 8.3**).
4. Di tab **PHP Options**, atur batas upload minimal:
   - `upload_max_filesize = 32M`
   - `post_max_size = 32M`

### 3. Import Database lewat phpMyAdmin

1. Dari menu **Databases → Management**, klik **Enter phpMyAdmin** pada database yang baru dibuat.
2. Buka tab **Import**, pilih file **`database/schema.sql`**, lalu klik **Import / Go**.
3. Ulangi tab **Import**, pilih file **`database/seed.sql`**, lalu klik **Import / Go**.
4. Pastikan 11 tabel sudah terbentuk (termasuk `skpd_accounts`, `auth_sessions`, `questions`, `question_answers`, `proof_files`, `analysis_tools`, `tool_files`, `timeline_events`, `macro_indicators`, `performance_indicators`, `news_items`).

### 4. Upload Aplikasi ke `public_html/`

1. Buka **hPanel → Files → File Manager**, masuk ke folder `public_html/`.
2. Hapus file bawaan `default.php` jika ada.
3. Upload file `deploy/si-pug-hostinger-public_html.zip` ke `public_html/`, lalu klik kanan → **Extract** ke dalam folder `public_html/` (pastikan `index.html`, `.htaccess`, folder `api/`, `assets/`, dan `uploads/` berada langsung di dalam `public_html/`).
4. Hapus file `.zip` setelah selesai diekstrak.

### 5. Atur Kredensial Database (`api/config.php`)

1. Di dalam `public_html/api/`, duplikat / rename **`config.example.php`** menjadi **`config.php`**.
2. Edit `public_html/api/config.php` dan isi nilai dari Langkah 2:

```php
'db_host' => '127.0.0.1', // atau 'localhost' sesuai info hPanel
'db_name' => 'u123456789_sipug',
'db_user' => 'u123456789_sipug_user',
'db_pass' => 'PASSWORD_DATABASE_ANDA',
```

### 6. Verifikasi Instalasi

1. Buka browser dan kunjungi: `https://domain-anda.com/api/health`
   Jika berhasil, akan tampil JSON seperti:
   ```json
   {
     "status": "ok",
     "phpVersion": "8.2.x",
     "driver": "mysql",
     "accountsSeeded": 11
   }
   ```
2. Buka halaman utama `https://domain-anda.com` dan login menggunakan akun Super Admin awal:
   - **Username**: `admin`
   - **Password**: `admin123`
3. **Wajib demi keamanan**: segera ganti kata sandi akun `admin` dan akun SKPD melalui menu **Akun SKPD** setelah berhasil login.

---

## Pengembangan Lokal (Dev Mode)

Untuk menjalankan frontend + backend PHP secara lokal:

1. Terminal 1 (Backend PHP di port 8000):
   ```bash
   SIPUG_DB_DRIVER=sqlite php -S 127.0.0.1:8000 scripts/dev-router.php
   ```
   *(atau arahkan `api/config.php` ke MySQL lokal Anda)*
2. Terminal 2 (Frontend Vite di port 3000):
   ```bash
   bun run dev
   ```
   Vite otomatis meneruskan `/api/*` dan `/uploads/*` ke `http://127.0.0.1:8000`.
