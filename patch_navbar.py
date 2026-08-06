import re

with open('src/components/Navbar.tsx', 'r') as f:
    content = f.read()

# 1. Combine SI-PUG and Tanah Bumbu, and hide description on smaller screens
old_title_section = """            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-sky-700 transition-colors">
                  SI-PUG
                </span>
                <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full font-bold hidden sm:inline-block">
                  Tanah Bumbu
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium line-clamp-1 hidden md:block">
                Sistem Informasi Pengarusutamaan Gender
              </p>
            </div>"""

new_title_section = """            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-sky-700 transition-colors">
                  SI-PUG Tanah Bumbu
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium line-clamp-1 hidden lg:block">
                Sistem Informasi Pengarusutamaan Gender
              </p>
            </div>"""

content = content.replace(old_title_section, new_title_section)

# 2. Update Alat Analisis tab
old_alat = "<span>Alat Analisis (GAP/GAB)</span>"
new_alat = "<span>Alat Analisis</span>"
content = content.replace(old_alat, new_alat)

# 3. Update Rekap tab
old_rekap = "<span>Rekap & Export APE</span>"
new_rekap = "<span>Rekap</span>"
content = content.replace(old_rekap, new_rekap)

with open('src/components/Navbar.tsx', 'w') as f:
    f.write(content)
