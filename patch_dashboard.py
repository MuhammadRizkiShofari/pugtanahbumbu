import re

with open('src/components/DashboardOverview.tsx', 'r') as f:
    content = f.read()

# Remove "(56 Indikator)" or similar
old_btn = "<span>Isi Bukti Dukung ({totalQuestions} Indikator)</span>"
new_btn = "<span>Isi Bukti Dukung</span>"
content = content.replace(old_btn, new_btn)

# Remove "resmi"
old_portal = "Portal resmi pengumpulan bukti dukung penyelenggaraan Pengarusutamaan Gender (PUG) Kabupaten Tanah Bumbu. Silakan pastikan seluruh bukti dukung wajib per pertanyaan telah terunggah untuk persiapan Anugerah Parahita Ekapraya (APE) Kemen PPPA RI."
new_portal = "Portal pengumpulan bukti dukung penyelenggaraan Pengarusutamaan Gender (PUG) Kabupaten Tanah Bumbu. Silakan pastikan seluruh bukti dukung wajib per pertanyaan telah terunggah untuk persiapan Anugerah Parahita Ekapraya (APE) Kemen PPPA RI."
content = content.replace(old_portal, new_portal)

with open('src/components/DashboardOverview.tsx', 'w') as f:
    f.write(content)
