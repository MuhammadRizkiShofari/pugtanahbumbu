import React, { useState } from 'react';
import { SKPDAccount } from '../types';
import { TanahBumbuLogo } from './TanahBumbuLogo';
import { 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  Calendar, 
  BarChart3, 
  FileText, 
  FolderDown, 
  Settings, 
  Users, 
  FileCheck, 
  HelpCircle,
  ChevronDown,
  LogOut,
  Sparkles,
  Newspaper
} from 'lucide-react';

interface NavbarProps {
  currentUser: SKPDAccount;
  allSkpds: SKPDAccount[];
  selectedYear: number;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onYearChange: (year: number) => void;
  onUserSwitch: (user: SKPDAccount) => void;
  onOpenPublishGuide?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allSkpds,
  selectedYear,
  activeTab,
  onTabChange,
  onYearChange,
  onUserSwitch
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-sky-100 text-slate-800 shadow-sm transition-all">
      {/* Top Bar Banner - Pemkab Tanah Bumbu Official Sky Accent */}
      <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-indigo-950 text-xs py-1.5 px-4 text-sky-100 flex justify-between items-center border-b border-sky-700/50 shadow-inner">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-sky-300 animate-pulse"></span>
          <span className="font-semibold tracking-wide text-white">Pemerintah Kabupaten Tanah Bumbu</span>
          <span className="text-sky-300 hidden sm:inline">• Tim Pokja Focal Point PUG/PPRG</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sky-200/80 font-medium">Anugerah Parahita Ekapraya (APE)</span>
        </div>
      </div>

      {/* Main Navbar Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Row 1: Logo & Title (Left) + Controls (Right) */}
        <div className="flex items-center justify-between py-2.5">
          
          {/* Brand Identity - Official Tanbu Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group shrink-0" onClick={() => onTabChange('dashboard')}>
            <div className="relative shrink-0">
              <TanahBumbuLogo className="w-9 h-10 sm:w-10 sm:h-11 drop-shadow-sm group-hover:scale-105 transition-transform" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 group-hover:text-sky-700 transition-colors whitespace-nowrap">
                  SI-PUG Tanah Bumbu
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium hidden sm:block">
                Sistem Informasi Pengarusutamaan Gender
              </p>
            </div>
          </div>

          {/* Controls: Year Selector & Account Switcher */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            
            {/* Year Selector */}
            <div className="relative flex items-center bg-sky-50/80 border border-sky-200 rounded-xl px-2.5 py-1.5 text-xs text-sky-900 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-sky-600 mr-1.5 shrink-0" />
              <span className="text-slate-500 mr-1 hidden sm:inline font-medium">Tahun:</span>
              <select
                value={selectedYear}
                onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
                className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer"
              >
                <option value={2026}>2026 (Aktif)</option>
                <option value={2025}>2025 (Arsip)</option>
                <option value={2024}>2024 (Arsip)</option>
              </select>
            </div>

            {/* Current User & Role Switcher */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center space-x-2 bg-sky-50/80 hover:bg-sky-100/80 border border-sky-200 rounded-xl px-2.5 sm:px-3 py-1.5 transition-all text-left shadow-sm"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                  currentUser.isSuperAdmin 
                    ? 'bg-amber-500 text-white shadow-sm' 
                    : 'bg-sky-600 text-white shadow-sm'
                }`}>
                  {currentUser.isSuperAdmin ? 'ADM' : currentUser.code.substring(0, 3)}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-slate-900 line-clamp-1 max-w-[100px] md:max-w-[140px] xl:max-w-[180px]">{currentUser.name}</p>
                  <p className="text-[10px] text-sky-700 font-semibold capitalize flex items-center">
                    {currentUser.isSuperAdmin ? 'Super Admin' : `Proses: ${currentUser.processType}`}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 ml-0.5 shrink-0" />
              </button>

              {/* User Switcher Dropdown */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-sky-200 rounded-2xl shadow-xl py-2 z-50">
                  <div className="px-3.5 py-2.5 border-b border-sky-100 bg-sky-50/60 rounded-t-2xl">
                    <p className="text-xs font-bold text-slate-900">Ganti Akun SKPD (Simulasi):</p>
                    <p className="text-[10px] text-slate-500">Pilih role untuk menguji hak akses & isian per SKPD</p>
                  </div>
                  <div className="max-h-64 overflow-y-auto py-1">
                    {allSkpds.map((skpd) => (
                      <button
                        key={skpd.id}
                        onClick={() => {
                          onUserSwitch(skpd);
                          setShowUserDropdown(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-sky-50 transition-colors ${
                          skpd.id === currentUser.id ? 'bg-sky-100/70 text-sky-900 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <Building2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-medium">{skpd.name}</p>
                            <span className="text-[10px] text-slate-500 capitalize">Proses: {skpd.processType}</span>
                          </div>
                        </div>
                        {skpd.isSuperAdmin && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded border border-amber-200 shrink-0 ml-2">
                            ADMIN
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>

      {/* Row 2: Navigation Links Bar */}
      <div className="border-t border-sky-100/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto scrollbar-none py-2 text-xs sm:text-sm font-semibold">
            <button
              onClick={() => onTabChange('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:text-sky-700 hover:bg-sky-50'
              }`}
            >
              Dashboard
            </button>

            <button
              onClick={() => onTabChange('questionnaire')}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === 'questionnaire'
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:text-sky-700 hover:bg-sky-50'
              }`}
            >
              Pertanyaan & Bukti Dukung
            </button>

            <button
              onClick={() => onTabChange('tools')}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === 'tools'
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:text-sky-700 hover:bg-sky-50'
              }`}
            >
              Alat Analisis
            </button>

            <button
              onClick={() => onTabChange('rekapitulasi')}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === 'rekapitulasi'
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:text-sky-700 hover:bg-sky-50'
              }`}
            >
              Rekap
            </button>

            <button
              onClick={() => onTabChange('news')}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                activeTab === 'news'
                  ? 'bg-sky-600 text-white font-bold shadow-sm'
                  : 'text-slate-700 hover:text-sky-700 hover:bg-sky-50'
              }`}
            >
              Berita & Informasi
            </button>

            {currentUser.isSuperAdmin && (
              <>
                <button
                  onClick={() => onTabChange('master-tools')}
                  className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                    activeTab === 'master-tools'
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'text-amber-800 hover:text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  Master Alat PUG
                </button>

                <button
                  onClick={() => onTabChange('master')}
                  className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                    activeTab === 'master'
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'text-amber-800 hover:text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  Master Pertanyaan
                </button>

                <button
                  onClick={() => onTabChange('accounts')}
                  className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                    activeTab === 'accounts'
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'text-amber-800 hover:text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  Akun SKPD
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

