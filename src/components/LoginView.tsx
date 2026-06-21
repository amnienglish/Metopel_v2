/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Pengumuman } from '../types';
import { 
  BookOpen, 
  Megaphone, 
  User, 
  Lock, 
  Mail, 
  LogIn, 
  UserPlus, 
  ArrowRight,
  ShieldCheck,
  Zap,
  GraduationCap
} from 'lucide-react';

interface LoginViewProps {
  announcement: Pengumuman;
  onLogin: (user: string, pass: string) => Promise<boolean>;
  onRegister: (nim: string, nama: string, email: string, pass: string) => Promise<boolean>;
}

export default function LoginView({
  announcement,
  onLogin,
  onRegister
}: LoginViewProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Login input state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register input state
  const [regNim, setRegNim] = useState('');
  const [regNama, setRegNama] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPassConfirm, setRegPassConfirm] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // Handles client-side logins
  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    try {
      const ok = await onLogin(username.trim(), password);
      if (!ok) {
        setLoginError("ID Pengguna, NIM, atau kata sandi Anda kurang tepat.");
      }
    } catch (err: any) {
      setLoginError(err.message || "Terdapat kendala ketika memproses otentikasi.");
    } finally {
      setIsLoading(false);
    }
  }

  // Handles registrations
  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    if (regPass !== regPassConfirm) {
      return setRegError("Password konfirmasi Anda tidak cocok!");
    }
    if (regPass.length < 6) {
      return setRegError("Password minimal terdiri dari 6 karakter.");
    }

    setIsLoading(true);
    try {
      const ok = await onRegister(regNim.trim(), regNama.trim(), regEmail.trim(), regPass);
      if (ok) {
        setRegSuccess("Registrasi mahasiswa berhasil! Silakan masuk menggunakan akun baru Anda.");
        setRegNim('');
        setRegNama('');
        setRegEmail('');
        setRegPass('');
        setRegPassConfirm('');
        setTimeout(() => setIsRegistering(false), 2000);
      } else {
        setRegError("NIM atau Email tersebut telah terdaftar di database.");
      }
    } catch (err: any) {
      setRegError(err.message || "Terdapat kendala ketika memproses pendaftaran.");
    } finally {
      setIsLoading(false);
    }
  }

  // Autofill helpers for quick-review
  function autoFillAccount(user: string, pass: string) {
    setUsername(user);
    setPassword(pass);
  }

  return (
    <div className="max-w-md mx-auto py-10 space-y-6">
      
      {/* 1. Global Announcement Banner */}
      {announcement && announcement.is_active && announcement.konten && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 shadow-xs relative overflow-hidden animate-fade-in flex items-start gap-3">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
          <Megaphone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-blue-900 leading-none">Pengumuman Akademik</h4>
            <p className="text-[11px] text-blue-700 leading-relaxed font-semibold whitespace-pre-wrap">{announcement.konten}</p>
          </div>
        </div>
      )}

      {/* 2. Primary login card container */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6 text-xs text-slate-600">
        
        {/* Course Logo/Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-slate-100 rounded-xl text-slate-800 border border-slate-200">
            <GraduationCap className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-extrabold text-slate-900 tracking-tight">
              Metopel Transportasi
            </h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5 font-mono">
              S1 Perencanaan Transportasi &bull; UNIMAR AMNI
            </p>
          </div>
        </div>

        {isRegistering ? (
          /* REGISTRATION SCREEN */
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="font-extrabold text-slate-800 text-sm">Registrasi Mahasiswa</h2>
              <p className="text-[10px] text-zinc-400 mt-0.5">Silakan isi form di bawah untuk mendaftar.</p>
            </div>

            {regError && (
              <p className="p-3 bg-red-50 border border-red-200 text-red-600 font-bold rounded-lg">{regError}</p>
            )}
            {regSuccess && (
              <p className="p-3 bg-green-50 border border-green-200 text-green-700 font-bold rounded-lg">{regSuccess}</p>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">NIM (Nomor Induk Mahasiswa)</label>
                <input 
                  type="text" 
                  required
                  placeholder="20240101"
                  value={regNim}
                  onChange={(e) => setRegNim(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nama sesuai KTM"
                  value={regNama}
                  onChange={(e) => setRegNama(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Email Akademik / Pribadi</label>
                <input 
                  type="email" 
                  required
                  placeholder="contoh@amni.ac.id"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Password</label>
                  <input 
                    type="password" 
                    required
                    placeholder="Min 6 dgt"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold focus:outline-none bg-slate-50/50 text-slate-800 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Konfirmasi</label>
                  <input 
                    type="password" 
                    required
                    placeholder="Ketik ulang"
                    value={regPassConfirm}
                    onChange={(e) => setRegPassConfirm(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold focus:outline-none bg-slate-50/50 text-slate-800 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold p-3 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> 
              {isLoading ? "Mengirim..." : "Kirim Pendaftaran"}
            </button>

            <p className="text-center text-xs text-slate-400 mt-4">
              Sudah memiliki akun? <button type="button" onClick={() => setIsRegistering(false)} className="text-blue-600 font-bold hover:underline">Masuk disini</button>
            </p>
          </form>
        ) : (
          /* LOGIN SCREEN */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="font-extrabold text-slate-800 text-sm">Otentikasi Kuliah</h2>
              <p className="text-[10px] text-zinc-400 mt-0.5">Silakan masuk untuk mengakses materi dan draf proposal.</p>
            </div>

            {loginError && (
              <p className="p-3 bg-red-50 border border-red-200 text-red-600 font-bold rounded-lg">{loginError}</p>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1">ID Pengguna / NIM</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                  <input 
                    type="text" 
                    required
                    placeholder="admin atau NIM mahasiswa"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg pl-9 pr-4 py-2.5 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1">Kata Sandi</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg pl-9 pr-4 py-2.5 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold p-3 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-4 h-4 text-blue-400" /> 
              {isLoading ? "Mengautentikasi..." : "Masuk ke Sistem"}
            </button>

            <p className="text-center text-xs text-slate-400 mt-4">
              Pengguna baru? <button type="button" onClick={() => setIsRegistering(true)} className="text-blue-600 font-bold hover:underline">Daftar Student Roster</button>
            </p>
          </form>
        )}

      </div>
    </div>
  );
}
