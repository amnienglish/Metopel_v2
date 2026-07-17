/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Mahasiswa, Materi, Soal, Tugas, Nilai, Konsultasi, Pengumuman } from './types';
import { 
  INITIAL_MAHASISWA, 
  INITIAL_MATERI, 
  INITIAL_SOAL, 
  INITIAL_TUGAS, 
  INITIAL_NILAI, 
  INITIAL_KONSULTASI 
} from './data';
import LoginView from './components/LoginView';
import LecturerProgressDashboard from './components/LecturerProgressDashboard';
import DosenTabs from './components/DosenTabs';
import MahasiswaPortal from './components/MahasiswaPortal';
import { 
  GraduationCap, 
  LogOut, 
  Database, 
  AlertCircle, 
  CheckCircle,
  HelpCircle,
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  Award,
  MessageSquare,
  Megaphone
} from 'lucide-react';

// Supabase Init Credentials (from user code html)
const SUPABASE_URL = 'https://feszjzmuxtoyzoxpkaoi.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZlc3pqem11eHRveXpveHBrYW9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NjI0NDAsImV4cCI6MjA4ODMzODQ0MH0.o5iOh083csvcaUlch0OCfBjbtI2SJzM_dsGVACqRZLc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Memory storage fallback in case localStorage is blocked by sandboxed iframe security policies
const memoryStorage: Record<string, string> = {};
const safeStorage = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("Storage read blocked, using memory fallback", e);
      return memoryStorage[key] || null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage write blocked, using memory fallback", e);
      memoryStorage[key] = value;
    }
  }
};

export default function App() {
  // Database Mode State: 'local' (LocalStorage sandbox) or 'supabase' (Live database)
  const [dbMode, setDbMode] = useState<'supabase' | 'local'>('local');
  const [dbStatusMsg, setDbStatusMsg] = useState<string>('Berjalan dalam Sandbox Offline');

  // Unified application state
  const [students, setStudents] = useState<Mahasiswa[]>([]);
  const [materials, setMaterials] = useState<Materi[]>([]);
  const [questions, setSoal] = useState<Soal[]>([]);
  const [submissions, setSubmissions] = useState<Tugas[]>([]);
  const [grades, setGrades] = useState<Nilai[]>([]);
  const [conversations, setConversations] = useState<Konsultasi[]>([]);
  const [announcement, setAnnouncement] = useState<Pengumuman>({ konten: '', is_active: false });

  // Session user state
  const [loggedInUser, setLoggedInUser] = useState<'admin' | Mahasiswa | null>(null);
  const [activeDosenTab, setActiveDosenTab] = useState<'dashboard' | 'mhs' | 'materi' | 'soal' | 'nilai' | 'qna' | 'pengumuman'>('dashboard');

  // Load and seed initial database collections
  const seedLocalDB = () => {
    try {
      const getOrSet = (key: string, initialData: any) => {
        const stored = safeStorage.getItem(key);
        if (!stored) {
          safeStorage.setItem(key, JSON.stringify(initialData));
          return initialData;
        }
        return JSON.parse(stored);
      };

      setStudents(getOrSet('metopel_mahasiswa', INITIAL_MAHASISWA));
      setMaterials(getOrSet('metopel_materi', INITIAL_MATERI));
      setSoal(getOrSet('metopel_soal', INITIAL_SOAL));
      setSubmissions(getOrSet('metopel_tugas', INITIAL_TUGAS));
      setGrades(getOrSet('metopel_nilai', INITIAL_NILAI));
      setConversations(getOrSet('metopel_konsultasi', INITIAL_KONSULTASI));
      
      const defaultAnn = { id: 'ann-1', konten: 'Selamat Datang di Portal LMS Metodologi Penelitian Transportasi S1.', is_active: true };
      setAnnouncement(getOrSet('metopel_pengumuman', defaultAnn));
      
      setDbMode('local');
      setDbStatusMsg('Bekerja dalam Sandbox Lokal');
    } catch (e) {
      console.error("Local Storage seeding failed:", e);
    }
  };

  // Attempt live connection with Supabase on startup
  useEffect(() => {
    async function testSupabase() {
      try {
        const { data, error } = await supabase.from('mahasiswa').select('nim').limit(1);
        if (error) {
          console.warn("Supabase returned error on select, defaulting to Sandbox fallback:", error);
          seedLocalDB();
        } else {
          setDbMode('supabase');
          setDbStatusMsg('Koneksi Supabase Aktif & Sinkron');
          await fetchAllFromSupabase();
        }
      } catch (err) {
        console.warn("Supabase network failure, running fallback Sandbox:", err);
        seedLocalDB();
      }
    }
    testSupabase();
  }, []);

  // Set up background polling system for seamless real-time student-teacher synchronization
  useEffect(() => {
    if (dbMode !== 'supabase') return;
    const intervalId = setInterval(async () => {
      try {
        // Quietly fetch updates in background to keep data automatically in sync
        const [resMhs, resTug, resNil, resKon, resAnn] = await Promise.all([
          supabase.from('mahasiswa').select('*'),
          supabase.from('tugas').select('*').order('created_at', { ascending: false }),
          supabase.from('nilai').select('*'),
          supabase.from('konsultasi').select('*').order('created_at', { ascending: true }),
          supabase.from('pengumuman').select('*').limit(1)
        ]);

        if (resMhs.data) setStudents(prev => JSON.stringify(prev) !== JSON.stringify(resMhs.data) ? resMhs.data : prev);
        if (resTug.data) setSubmissions(prev => JSON.stringify(prev) !== JSON.stringify(resTug.data) ? resTug.data : prev);
        if (resNil.data) setGrades(prev => JSON.stringify(prev) !== JSON.stringify(resNil.data) ? resNil.data : prev);
        if (resKon.data) setConversations(prev => JSON.stringify(prev) !== JSON.stringify(resKon.data) ? resKon.data : prev);
        if (resAnn.data && resAnn.data.length > 0) {
          const ann = resAnn.data[0];
          setAnnouncement(prev => JSON.stringify(prev) !== JSON.stringify(ann) ? ann : prev);
        }
      } catch (err) {
        console.debug("Quiet background polling debug:", err);
      }
    }, 3000); // Sync every 3 seconds for extremely fast real-time update feel!

    return () => clearInterval(intervalId);
  }, [dbMode]);

  // Local Sandbox cross-tab sync and storage event listener
  useEffect(() => {
    if (dbMode !== 'local') return;

    const syncFromLocalStorage = () => {
      try {
        const storedCons = safeStorage.getItem('metopel_konsultasi');
        if (storedCons) {
          const parsed = JSON.parse(storedCons);
          setConversations(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedMhs = safeStorage.getItem('metopel_mahasiswa');
        if (storedMhs) {
          const parsed = JSON.parse(storedMhs);
          setStudents(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedTugas = safeStorage.getItem('metopel_tugas');
        if (storedTugas) {
          const parsed = JSON.parse(storedTugas);
          setSubmissions(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedNilai = safeStorage.getItem('metopel_nilai');
        if (storedNilai) {
          const parsed = JSON.parse(storedNilai);
          setGrades(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedMat = safeStorage.getItem('metopel_materi');
        if (storedMat) {
          const parsed = JSON.parse(storedMat);
          setMaterials(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedSoal = safeStorage.getItem('metopel_soal');
        if (storedSoal) {
          const parsed = JSON.parse(storedSoal);
          setSoal(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }

        const storedAnn = safeStorage.getItem('metopel_pengumuman');
        if (storedAnn) {
          const parsed = JSON.parse(storedAnn);
          setAnnouncement(prev => JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev);
        }
      } catch (err) {
        console.warn("Offline sync error:", err);
      }
    };

    // Run immediately on tab focus or visibility change to ensure latest data is loaded
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromLocalStorage();
      }
    };

    const intervalId = setInterval(syncFromLocalStorage, 2000);
    window.addEventListener('storage', syncFromLocalStorage);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('storage', syncFromLocalStorage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [dbMode]);

  // Fetch full datasets from Live Supabase
  const fetchAllFromSupabase = async () => {
    try {
      const resMhs = await supabase.from('mahasiswa').select('*');
      const resMat = await supabase.from('materi').select('*').order('ptm', { ascending: true });
      const resSoal = await supabase.from('soal').select('*').order('ptm', { ascending: true });
      const resTug = await supabase.from('tugas').select('*').order('created_at', { ascending: false });
      const resNil = await supabase.from('nilai').select('*');
      const resKon = await supabase.from('konsultasi').select('*').order('created_at', { ascending: true });
      const resAnn = await supabase.from('pengumuman').select('*').limit(1);

      if (resMhs.data) setStudents(resMhs.data);
      if (resMat.data) setMaterials(resMat.data);
      if (resSoal.data) setSoal(resSoal.data);
      if (resTug.data) setSubmissions(resTug.data);
      if (resNil.data) setGrades(resNil.data);
      if (resKon.data) setConversations(resKon.data);
      if (resAnn.data && resAnn.data.length > 0) {
        setAnnouncement(resAnn.data[0]);
      } else {
        setAnnouncement({ konten: 'Gunakan panel pengumuman untuk menyusun buletin perdana.', is_active: false });
      }
    } catch (e: any) {
      console.error("Gagal menaruh kumpulan database dari live Supabase:", e);
      seedLocalDB(); // Fall back cleanly
    }
  };

  // Refreshes data dynamically across operations
  const handleDataRefresh = async () => {
    if (dbMode === 'supabase') {
      await fetchAllFromSupabase();
    } else {
      seedLocalDB();
    }
  };

  // Switch database states manually for sandbox demonstration
  const handleDbModeToggle = async () => {
    if (dbMode === 'supabase') {
      seedLocalDB();
    } else {
      try {
        setDbStatusMsg('Menghubungkan Supabase...');
        const { error } = await supabase.from('mahasiswa').select('nim').limit(1);
        if (error) throw error;
        setDbMode('supabase');
        setDbStatusMsg('Koneksi Supabase Aktif & Sinkron');
        await fetchAllFromSupabase();
      } catch (err: any) {
        alert("Gagal terhubung ke Supabase. Sandbox local storage diaktifkan kembali. Detail: " + err.message);
        seedLocalDB();
      }
    }
  };

  // AUTH ACTIONS
  const handleLogin = async (user: string, pass: string): Promise<boolean> => {
    if (user === 'admin' && pass === 'guru123') {
      setLoggedInUser('admin');
      setActiveDosenTab('dashboard');
      return true;
    }

    // Student Login
    const found = students.find(s => (s.nim === user || s.email === user) && (s.password === pass || !s.password));
    if (found) {
      setLoggedInUser(found);
      return true;
    }
    return false;
  };

  const handleRegister = async (nim: string, nama: string, email: string, pass: string): Promise<boolean> => {
    const isExisted = students.some(s => s.nim === nim || s.email === email);
    if (isExisted) return false;

    const payload: Mahasiswa = {
      nim,
      nama,
      email: email || null,
      password: pass
    };

    if (dbMode === 'supabase') {
      try {
        const { error } = await supabase.from('mahasiswa').insert([payload]);
        if (error) throw error;
        await fetchAllFromSupabase();
        return true;
      } catch (e: any) {
        console.error("Register Supabase error:", e);
        return false;
      }
    } else {
      const updated = [...students, payload];
      safeStorage.setItem('metopel_mahasiswa', JSON.stringify(updated));
      setStudents(updated);
      return true;
    }
  };

  // ROSTER ACTIONS
  const handleAddStudent = async (mhs: Mahasiswa) => {
    if (dbMode === 'supabase') {
      if (mhs.id) {
        await supabase.from('mahasiswa').update({ nim: mhs.nim, nama: mhs.nama, email: mhs.email, password: mhs.password }).eq('id', mhs.id);
      } else {
        await supabase.from('mahasiswa').insert([mhs]);
      }
      await fetchAllFromSupabase();
    } else {
      let updated;
      if (mhs.id) {
        updated = students.map(s => String(s.id) === String(mhs.id) ? { ...s, ...mhs } : s);
      } else {
        const newMhs = { ...mhs, id: `mhs-${Date.now()}` };
        updated = [...students, newMhs];
      }
      safeStorage.setItem('metopel_mahasiswa', JSON.stringify(updated));
      setStudents(updated);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (dbMode === 'supabase') {
      await supabase.from('mahasiswa').delete().eq('id', id);
      await fetchAllFromSupabase();
    } else {
      const updated = students.filter(s => s.id !== id);
      safeStorage.setItem('metopel_mahasiswa', JSON.stringify(updated));
      setStudents(updated);
    }
  };

  const handleImportStudents = async (csvText: string) => {
    // Parser for nim;nama;email;password
    const lines = csvText.split('\n');
    const newStudents: Mahasiswa[] = [];

    lines.forEach(line => {
      const parts = line.split(';');
      if (parts.length >= 2) {
        newStudents.push({
          nim: parts[0].trim(),
          nama: parts[1].trim(),
          email: parts[2] ? parts[2].trim() : null,
          password: parts[3] ? parts[3].trim() : 'mhs123',
          id: `mhs-csv-${Math.random().toString(36).substring(7)}`
        });
      }
    });

    if (newStudents.length === 0) throw new Error("Format CSV salah atau baris kosong!");

    if (dbMode === 'supabase') {
      // Supabase insert expects arrays of clean payload
      const payloads = newStudents.map(({ id, ...rest }) => rest);
      const { error } = await supabase.from('mahasiswa').insert(payloads);
      if (error) throw error;
      await fetchAllFromSupabase();
    } else {
      const updated = [...students, ...newStudents];
      safeStorage.setItem('metopel_mahasiswa', JSON.stringify(updated));
      setStudents(updated);
    }
  };

  // SYLLABUS ACTIONS
  const handleAddMaterial = async (materi: Materi) => {
    if (dbMode === 'supabase') {
      if (materi.id) {
        await supabase.from('materi').update({ ptm: materi.ptm, fase: materi.fase, judul: materi.judul, konten: materi.konten, image_url: materi.image_url }).eq('id', materi.id);
      } else {
        await supabase.from('materi').insert([materi]);
      }
      await fetchAllFromSupabase();
    } else {
      let updated;
      if (materi.id) {
        updated = materials.map(m => String(m.id) === String(materi.id) ? { ...m, ...materi } : m);
      } else {
        const newMat = { ...materi, id: `mat-${Date.now()}` };
        updated = [...materials, newMat];
      }
      safeStorage.setItem('metopel_materi', JSON.stringify(updated));
      setMaterials(updated);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (dbMode === 'supabase') {
      await supabase.from('materi').delete().eq('id', id);
      await fetchAllFromSupabase();
    } else {
      const updated = materials.filter(m => m.id !== id);
      safeStorage.setItem('metopel_materi', JSON.stringify(updated));
      setMaterials(updated);
    }
  };

  // TASK ACTIONS
  const handleAddQuestion = async (q: Soal) => {
    if (dbMode === 'supabase') {
      if (q.id) {
        await supabase.from('soal').update({ ptm: q.ptm, judul: q.judul, deskripsi: q.deskripsi }).eq('id', q.id);
      } else {
        await supabase.from('soal').insert([q]);
      }
      await fetchAllFromSupabase();
    } else {
      let updated;
      if (q.id) {
        updated = questions.map(item => String(item.id) === String(q.id) ? { ...item, ...q } : item);
      } else {
        const newSoal = { ...q, id: `soal-${Date.now()}` };
        updated = [...questions, newSoal];
      }
      safeStorage.setItem('metopel_soal', JSON.stringify(updated));
      setSoal(updated);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (dbMode === 'supabase') {
      await supabase.from('soal').delete().eq('id', id);
      await fetchAllFromSupabase();
    } else {
      const updated = questions.filter(q => q.id !== id);
      safeStorage.setItem('metopel_soal', JSON.stringify(updated));
      setSoal(updated);
    }
  };

  // GRADING ACTIONS
  const handleAddGrade = async (nim: string, ptm: number, score: number, feedback: string) => {
    const payload: Nilai = {
      nim,
      ptm,
      skor: score,
      catatan: feedback
    };

    if (dbMode === 'supabase') {
      // Find if score already exists to update
      const existing = grades.find(g => g.nim === nim && g.ptm === ptm);
      if (existing) {
        await supabase.from('nilai').update({ skor: score, catatan: feedback }).eq('id', existing.id);
      } else {
        await supabase.from('nilai').insert([payload]);
      }
      await fetchAllFromSupabase();
    } else {
      let updated;
      const index = grades.findIndex(g => g.nim === nim && g.ptm === ptm);
      if (index !== -1) {
        updated = [...grades];
        updated[index] = { ...updated[index], skor: score, catatan: feedback };
      } else {
        const newNilai = { ...payload, id: `grade-${Date.now()}` };
        updated = [...grades, newNilai];
      }
      safeStorage.setItem('metopel_nilai', JSON.stringify(updated));
      setGrades(updated);
    }
  };

  const handleDeleteGrade = async (id: string) => {
    if (dbMode === 'supabase') {
      await supabase.from('nilai').delete().eq('id', id);
      await fetchAllFromSupabase();
    } else {
      const updated = grades.filter(g => g.id !== id);
      safeStorage.setItem('metopel_nilai', JSON.stringify(updated));
      setGrades(updated);
    }
  };

  const handleUpdateTaskStatus = async (tugasId: string, status: 'Menunggu' | 'Dinilai') => {
    if (dbMode === 'supabase') {
      await supabase.from('tugas').update({ status }).eq('id', tugasId);
      await fetchAllFromSupabase();
    } else {
      const updated = submissions.map(t => t.id === tugasId ? { ...t, status } : t);
      safeStorage.setItem('metopel_tugas', JSON.stringify(updated));
      setSubmissions(updated);
    }
  };

  // CONSULTATION ACTIONS
  const handleReplyConsultation = async (id: string, response: string) => {
    if (dbMode === 'supabase') {
      await supabase.from('konsultasi').update({ jawaban: response, status: 'Dijawab' }).eq('id', id);
      await fetchAllFromSupabase();
    } else {
      const updated = conversations.map(c => String(c.id) === String(id) ? { ...c, jawaban: response, status: 'Dijawab' as const } : c);
      safeStorage.setItem('metopel_konsultasi', JSON.stringify(updated));
      setConversations(updated);
    }
  };

  const handleLecturerAddConsultation = async (nim: string, text: string) => {
    const payload: Konsultasi = {
      nim,
      pertanyaan: "Bimbingan / Masukan Dosen",
      jawaban: text,
      status: 'Dijawab'
    };

    if (dbMode === 'supabase') {
      await supabase.from('konsultasi').insert([payload]);
      await fetchAllFromSupabase();
    } else {
      const newCons = { ...payload, id: `cons-${Date.now()}` };
      const updated = [...conversations, newCons];
      safeStorage.setItem('metopel_konsultasi', JSON.stringify(updated));
      setConversations(updated);
    }
  };

  const handleAddConsultation = async (question: string) => {
    if (loggedInUser === 'admin' || !loggedInUser) return;
    const payload: Konsultasi = {
      nim: loggedInUser.nim,
      pertanyaan: question,
      status: 'Menunggu'
    };

    if (dbMode === 'supabase') {
      await supabase.from('konsultasi').insert([payload]);
      await fetchAllFromSupabase();
    } else {
      const newCons = { ...payload, id: `cons-${Date.now()}` };
      const updated = [...conversations, newCons];
      safeStorage.setItem('metopel_konsultasi', JSON.stringify(updated));
      setConversations(updated);
    }
  };

  // BULLETIN ACTIONS
  const handleSaveAnnouncement = async (konten: string, isActive: boolean) => {
    const payload = { konten, is_active: isActive };
    if (dbMode === 'supabase') {
      if (announcement.id) {
        await supabase.from('pengumuman').update(payload).eq('id', announcement.id);
      } else {
        await supabase.from('pengumuman').insert([payload]);
      }
      await fetchAllFromSupabase();
    } else {
      const updated = { ...announcement, konten, is_active: isActive };
      safeStorage.setItem('metopel_pengumuman', JSON.stringify(updated));
      setAnnouncement(updated);
    }
  };

  // STUDENT TASK SUBMISSION
  const handleAddSubmission = async (ptm: number, answer: string, fileUrl: string | null) => {
    if (loggedInUser === 'admin' || !loggedInUser) return;
    const payload: Tugas = {
      nim: loggedInUser.nim,
      ptm,
      jawaban: answer,
      file_url: fileUrl,
      edit_count: 0,
      status: 'Menunggu'
    };

    if (dbMode === 'supabase') {
      const { error } = await supabase.from('tugas').insert([payload]);
      if (error) throw error;
      await fetchAllFromSupabase();
    } else {
      const newTug = { ...payload, id: `tug-${Date.now()}` };
      const updated = [...submissions, newTug];
      safeStorage.setItem('metopel_tugas', JSON.stringify(updated));
      setSubmissions(updated);
    }
  };

  const handleEditSubmission = async (tugasId: string, answer: string, fileUrl: string | null) => {
    if (loggedInUser === 'admin' || !loggedInUser) return;
    const existing = submissions.find(t => t.id === tugasId);
    if (!existing) return;

    const newEditCount = (existing.edit_count || 0) + 1;

    if (dbMode === 'supabase') {
      const { error } = await supabase.from('tugas').update({
        jawaban: answer,
        file_url: fileUrl,
        edit_count: newEditCount,
        status: 'Menunggu'
      }).eq('id', tugasId);
      if (error) throw error;
      await fetchAllFromSupabase();
    } else {
      const updated = submissions.map(t => t.id === tugasId ? { ...t, jawaban: answer, file_url: fileUrl, edit_count: newEditCount, status: 'Menunggu' as const } : t);
      safeStorage.setItem('metopel_tugas', JSON.stringify(updated));
      setSubmissions(updated);
    }
  };

  const handleUpdateProfile = async (nama: string, email: string, password?: string) => {
    if (loggedInUser === 'admin' || !loggedInUser) return;
    const id = loggedInUser.id;
    const updatePayload: Partial<Mahasiswa> = { nama, email };
    if (password) updatePayload.password = password;

    if (dbMode === 'supabase') {
      await supabase.from('mahasiswa').update(updatePayload).eq('id', id);
      await fetchAllFromSupabase();
      // Update session state
      const { data } = await supabase.from('mahasiswa').select('*').eq('id', id).single();
      if (data) setLoggedInUser(data);
    } else {
      const updated = students.map(s => s.id === id ? { ...s, ...updatePayload } : s);
      safeStorage.setItem('metopel_mahasiswa', JSON.stringify(updated));
      setStudents(updated);
      const freshlyUpdated = updated.find(s => s.id === id);
      if (freshlyUpdated) setLoggedInUser(freshlyUpdated);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* 2. Top Coordinator warning database status banner */}
      {loggedInUser === 'admin' && (
        <div className="bg-slate-900 text-slate-300 px-4 py-2 text-[10px] md:text-xs text-center border-b border-slate-800 flex flex-wrap items-center justify-center gap-1.5 focus:outline-none">
          <Database className={`w-3.5 h-3.5 ${dbMode === 'supabase' ? 'text-green-400' : 'text-amber-400 animate-pulse'}`} />
          <span className="font-extrabold font-mono text-white">Status Database:</span>
          <span className="font-medium mr-1.5">{dbStatusMsg}</span>
          <button 
            onClick={handleDbModeToggle}
            className="bg-slate-800 hover:bg-slate-700 text-white font-extrabold px-3 py-1 rounded border border-slate-700 transition"
          >
            {dbMode === 'supabase' ? 'Buka Sandbox Lokal' : 'Aktifkan Supabase'}
          </button>
        </div>
      )}

      {/* 3. Global course navigation top header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-extrabold text-slate-900 tracking-tight leading-none">
                LMS Metodologi Penelitian Transportasi S1
              </h1>
              <p className="text-[10px] text-zinc-500 font-extrabold mt-0.5 font-mono">
                UNIVERSITAS MARITIM AMNI
              </p>
            </div>
          </div>

          {/* Connected User identity bar / logout */}
          {loggedInUser && (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex flex-col items-end text-right">
                <span className="text-xs font-extrabold text-slate-800 leading-none">
                  {loggedInUser === 'admin' ? 'Dosen Pembimbing' : loggedInUser.nama}
                </span>
                <span className="text-[9px] text-zinc-400 font-mono mt-0.5">
                  {loggedInUser === 'admin' ? 'NIDN. 042109 Semarang' : `NIM. ${loggedInUser.nim}`}
                </span>
              </div>
              <button 
                onClick={() => setLoggedInUser(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold p-2 md:px-3 md:py-1.5 rounded-lg border border-slate-200 transition flex items-center gap-1.5 shadow-xs"
                title="Keluar akun"
              >
                <LogOut className="w-4 h-4 text-slate-500" /> <span className="hidden md:inline">Keluar</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 4. Core layout workspace routing router container */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-6 lg:px-8 py-8">
        {!loggedInUser ? (
          /* LOGIN OR REGISTRATION VIEW */
          <LoginView 
            announcement={announcement}
            onLogin={handleLogin}
            onRegister={handleRegister}
          />
        ) : loggedInUser === 'admin' ? (
          /* DOSEN (TEACHER) DUAL SECTION WORKSPACE */
          <div className="space-y-6">
            
            {/* Lecturer Workspace Navigation */}
            <div className="flex border-b border-gray-200 overflow-x-auto pb-1 scrollbar-clean gap-1">
              <button 
                onClick={() => setActiveDosenTab('dashboard')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'dashboard' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Progres Integrasi
              </button>
              
              <button 
                onClick={() => setActiveDosenTab('mhs')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'mhs' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <Users className="w-4 h-4" /> Kelola Roster
              </button>

              <button 
                onClick={() => setActiveDosenTab('materi')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'materi' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <BookOpen className="w-4 h-4" /> Kelola RPS
              </button>

              <button 
                onClick={() => setActiveDosenTab('soal')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'soal' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <ClipboardList className="w-4 h-4" /> Kelola Tugas
              </button>

              <button 
                onClick={() => setActiveDosenTab('nilai')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'nilai' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <Award className="w-4 h-4" /> Input Nilai
              </button>

              <button 
                onClick={() => setActiveDosenTab('qna')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'qna' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <MessageSquare className="w-4 h-4" /> QnA Forum
              </button>

              <button 
                onClick={() => setActiveDosenTab('pengumuman')}
                className={`py-2.5 px-4 text-xs font-bold border-b-2 transition-all shrink-0 flex items-center gap-1.5 ${activeDosenTab === 'pengumuman' ? 'border-blue-600 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                <Megaphone className="w-4 h-4" /> Buletin Pengumuman
              </button>
            </div>

            {/* Dosen Sub Tab Router Render */}
            {activeDosenTab === 'dashboard' ? (
              <LecturerProgressDashboard 
                students={students}
                tasks={submissions}
                questions={questions}
                grades={grades}
                onAddGrade={handleAddGrade}
                onRefreshData={handleDataRefresh}
                onUpdateTaskStatus={handleUpdateTaskStatus}
              />
            ) : (
              <DosenTabs 
                students={students}
                materials={materials}
                questions={questions}
                grades={grades}
                submissions={submissions}
                conversations={conversations}
                announcement={announcement}
                activeDosenTab={activeDosenTab as any}
                onAddStudent={handleAddStudent}
                onDeleteStudent={handleDeleteStudent}
                onAddMaterial={handleAddMaterial}
                onDeleteMaterial={handleDeleteMaterial}
                onAddQuestion={handleAddQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onAddGrade={handleAddGrade}
                onDeleteGrade={handleDeleteGrade}
                onReplyConsultation={handleReplyConsultation}
                onLecturerAddConsultation={handleLecturerAddConsultation}
                onSaveAnnouncement={handleSaveAnnouncement}
                onImportStudents={handleImportStudents}
                dbMode={dbMode}
              />
            )}
          </div>
        ) : (
          /* MAHASISWA STUDENT VIEW */
          <MahasiswaPortal 
            currentStudent={loggedInUser}
            materials={materials}
            questions={questions}
            submissions={submissions}
            grades={grades}
            conversations={conversations}
            onAddSubmission={handleAddSubmission}
            onEditSubmission={handleEditSubmission}
            onAddConsultation={handleAddConsultation}
            onUpdateProfile={handleUpdateProfile}
            dbMode={dbMode}
          />
        )}
      </main>

      {/* Sustainable footer info */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-16 text-center text-[10px] md:text-xs font-semibold text-gray-400 tracking-wide uppercase font-mono select-none">
        <div className="max-w-7xl mx-auto px-4">
          &copy; 2026 LMS METOPEL TRANSPORTASI S1 &bull; KAJIAN TERINTEGRASI AKADEMIK &bull; UNIMAR AMNI
        </div>
      </footer>
    </div>
  );
}
