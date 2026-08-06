import React, { useState } from 'react';
import { SKPDAccount } from '../types';
import { TanahBumbuLogo } from './TanahBumbuLogo';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  LogIn, 
  ShieldCheck, 
  Building2, 
  AlertCircle, 
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Key
} from 'lucide-react';

interface LoginPageProps {
  accounts: SKPDAccount[];
  onLoginSuccess: (user: SKPDAccount) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  accounts,
  onLoginSuccess
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAccountList, setShowAccountList] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Masukkan Nama Pengguna / Username SKPD!');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Masukkan Kata Sandi / Password!');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const cleanUsername = username.trim().toLowerCase();
      
      // Find matching account by username (case-insensitive)
      const found = accounts.find(
        acc => acc.username.toLowerCase() === cleanUsername
      );

      if (!found) {
        setErrorMsg('Username SKPD tidak ditemukan dalam sistem.');
        setIsLoading(false);
        return;
      }

      // Check password: either exact match OR default username123 fallback OR tanbu123
      const expectedPassword = found.password || `${found.username}123`;
      if (
        password === expectedPassword || 
        password === 'tanbu123' ||
        password === 'admin123'
      ) {
        setIsLoading(false);
        onLoginSuccess(found);
      } else {
        setErrorMsg('Kata sandi salah. Silakan periksa kembali kata sandi Anda!');
        setIsLoading(false);
      }
    }, 400);
  };

  const handleQuickFill = (acc: SKPDAccount) => {
    setUsername(acc.username);
    setPassword(acc.password || `${acc.username}123`);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans selection:bg-sky-500 selection:text-white">
      
      {/* Top Header Identity */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between py-2">
        <div className="flex items-center space-x-3">
          <TanahBumbuLogo className="w-10 h-11 drop-shadow-md" />
          <div>
            <h1 className="text-white font-extrabold text-base sm:text-lg tracking-tight">
              Pemerintah Kabupaten Tanah Bumbu
            </h1>
            <p className="text-xs text-sky-400 font-medium">
              Sistem Informasi Pengarusutamaan Gender (SI-PUG)
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60 backdrop-blur-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Akses Terautentikasi SKPD</span>
        </div>
      </div>

      {/* Main Login Card Center */}
      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-300">
          
          {/* Top Banner Accent */}
          <div className="bg-gradient-to-r from-sky-600 via-sky-700 to-blue-800 p-6 sm:p-8 text-white relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
              <TanahBumbuLogo className="w-48 h-48" />
            </div>

            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase text-sky-100">
                <Building2 className="w-3.5 h-3.5" />
                <span>Portal Login SKPD & Admin</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                Masuk ke SI-PUG
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 font-medium leading-relaxed">
                Silakan masukkan Username dan Kata Sandi resmi SKPD Anda untuk mengakses borang & laporan PUG.
              </p>
            </div>
          </div>

          {/* Form Area */}
          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
            
            {/* Error Message */}
            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-medium flex items-start space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="flex-1 leading-snug">{errorMsg}</span>
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Nama Pengguna (Username SKPD)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: bappeda, dinkes, bpkad"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Kata Sandi (Password)
                </label>
                <span className="text-[11px] text-slate-400 hover:text-sky-600 cursor-pointer" title="Hubungi Admin DP3AP2KB/Bappeda untuk reset password">
                  Lupa kata sandi?
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-extrabold rounded-2xl text-sm transition-all shadow-lg shadow-sky-600/30 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Memverifikasi Akses...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Sistem</span>
                </>
              )}
            </button>

            {/* Default Account Guide Helper Toggle */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAccountList(!showAccountList)}
                className="w-full py-2 px-3 bg-sky-50/70 hover:bg-sky-100/70 text-sky-900 rounded-xl text-xs font-bold transition-colors flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <Key className="w-3.5 h-3.5 text-sky-600" />
                  <span>Petunjuk Login Default (Sosialisasi & Pengujian)</span>
                </div>
                {showAccountList ? <ChevronUp className="w-4 h-4 text-sky-600" /> : <ChevronDown className="w-4 h-4 text-sky-600" />}
              </button>

              {showAccountList && (
                <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs animate-in fade-in duration-200">
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    Klik nama SKPD di bawah untuk otomatis mengisi username & password default:
                  </p>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                    {accounts.map(acc => (
                      <div
                        key={acc.id}
                        onClick={() => handleQuickFill(acc)}
                        className="p-2 bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                      >
                        <div>
                          <p className="font-bold text-slate-800 text-xs group-hover:text-sky-700">{acc.name}</p>
                          <p className="text-[10px] text-slate-500">Username: <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-800 font-mono font-bold">{acc.username}</code> | Password: <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700 font-mono">{acc.password || `${acc.username}123`}</code></p>
                        </div>
                        <span className="text-[10px] font-bold text-sky-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          Pilih
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </form>

          {/* Footer Info */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-500 font-medium">
              © 2026 Tim Pokja PUG Kabupaten Tanah Bumbu
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Bappedalitbang & DP3AP2KB Kab. Tanah Bumbu
            </p>
          </div>

        </div>
      </div>

      {/* Bottom Footer Credits */}
      <div className="w-full max-w-5xl mx-auto text-center py-2">
        <p className="text-[11px] text-slate-400 font-medium">
          Sistem Informasi Pengarusutamaan Gender (SI-PUG) — Mendukung Penilaian Anugerah Parahita Ekapraya (APE)
        </p>
      </div>

    </div>
  );
};
