/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mahasiswa, Materi, Soal, Tugas, Nilai, Konsultasi } from '../types';
import { stripHtml, downloadSingleStudentDraft } from '../utils/excelExport';
import { 
  BookOpen, 
  Send, 
  User, 
  Award, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Paperclip,
  Sliders,
  MessageCircle,
  Download,
  AlertCircle,
  Menu,
  X,
  ChevronRight,
  GraduationCap,
  Sparkles,
  BookMarked
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MahasiswaPortalProps {
  currentStudent: Mahasiswa;
  materials: Materi[];
  questions: Soal[];
  submissions: Tugas[];
  grades: Nilai[];
  conversations: Konsultasi[];
  onAddSubmission: (ptm: number, answer: string, fileUrl: string | null) => Promise<void>;
  onEditSubmission: (tugasId: string, answer: string, fileUrl: string | null) => Promise<void>;
  onAddConsultation: (question: string) => Promise<void>;
  onUpdateProfile: (nama: string, email: string, password?: string) => Promise<void>;
  dbMode?: 'supabase' | 'local';
}

export default function MahasiswaPortal({
  currentStudent,
  materials,
  questions,
  submissions,
  grades,
  conversations,
  onAddSubmission,
  onEditSubmission,
  onAddConsultation,
  onUpdateProfile,
  dbMode
}: MahasiswaPortalProps) {

  // Selected navigation: PTM number (e.g. 1-16) or 'draft' or 'consult' or 'profile'
  const [currentTab, setCurrentTab] = useState<number | 'draft' | 'consult' | 'profile'>(1);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // New task writing form states
  const [typedAnswers, setTypedAnswers] = useState<Record<number, string>>({});
  const [attachedFiles, setAttachedFiles] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<Record<number, boolean>>({});

  // Editing existing task states
  const [editingPtm, setEditingPtm] = useState<number | null>(null);
  const [editedAnswer, setEditedAnswer] = useState('');
  const [editedFile, setEditedFile] = useState<string | null>(null);

  // Consulting forum message states
  const [consultQuestion, setConsultQuestion] = useState('');
  const [isSendingConsult, setIsSendingConsult] = useState(false);

  // Profile management states
  const [profileName, setProfileName] = useState(currentStudent?.nama || '');
  const [profileEmail, setProfileEmail] = useState(currentStudent?.email || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  React.useEffect(() => {
    if (currentStudent) {
      setProfileName(currentStudent.nama || '');
      setProfileEmail(currentStudent.email || '');
    }
  }, [currentStudent]);

  // Sorted list of meetings
  const sortedMaterials = [...materials].sort((a, b) => a.ptm - b.ptm);

  // Student specific filtering
  const mySubmissions = submissions.filter(s => s && currentStudent && s.nim === currentStudent.nim);
  const myGrades = grades.filter(g => g && currentStudent && g.nim === currentStudent.nim);

  // Calculate statistics
  const totalSyllabusCount = questions.length;
  const myCompletedCount = mySubmissions.length;
  const attendanceRate = totalSyllabusCount > 0 
    ? Math.round((myCompletedCount / totalSyllabusCount) * 100) 
    : 100;

  const averageGrade = myGrades.length > 0
    ? (myGrades.reduce((sum, g) => sum + g.skor, 0) / myGrades.length).toFixed(1)
    : '0';

  // Handle addition of a brand new homework submission
  async function submitHomework(ptmNum: number) {
    const textAns = typedAnswers[ptmNum] || '';
    const fileLink = attachedFiles[ptmNum] || null;

    if (!textAns.trim() && !fileLink) {
      return alert("Silakan tulis jawaban paragraf atau cantumkan tautan lampiran file berkas Anda!");
    }

    setIsSubmitting(prev => ({ ...prev, [ptmNum]: true }));
    try {
      await onAddSubmission(ptmNum, textAns, fileLink);
      alert("Tugas Bab Metodologi berhasil dikirim!");
      setTypedAnswers(prev => ({ ...prev, [ptmNum]: '' }));
      setAttachedFiles(prev => ({ ...prev, [ptmNum]: '' }));
    } catch (err: any) {
      alert("Gagal merekam tugas: " + err.message);
    } finally {
      setIsSubmitting(prev => ({ ...prev, [ptmNum]: false }));
    }
  }

  // Handle editing an existing submission (Up to 3x limits)
  async function saveEditedHomework(tugasId: string, ptmNum: number) {
    if (!editedAnswer.trim() && !editedFile) {
      return alert("Jawaban draft tidak boleh kosong!");
    }
    try {
      await onEditSubmission(tugasId, editedAnswer, editedFile);
      alert("Pembaruan draf proposal berhasil diperbarui!");
      setEditingPtm(null);
    } catch (err: any) {
      alert("Gagal mengubah esai: " + err.message);
    }
  }

  // Handle consultation
  async function sendConsultationMsg(e: React.FormEvent) {
    e.preventDefault();
    if (!consultQuestion.trim()) return;
    setIsSendingConsult(true);
    try {
      await onAddConsultation(consultQuestion);
      setConsultQuestion('');
    } catch (err: any) {
      alert("Kendala mengirim konsultasi: " + err.message);
    } finally {
      setIsSendingConsult(false);
    }
  }

  // Handle profile update
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await onUpdateProfile(profileName, profileEmail, profilePassword || undefined);
      alert("Roster profil pribadi berhasil diperbarui!");
      setProfilePassword('');
    } catch (err: any) {
      alert("Gagal mengupdate profil: " + err.message);
    } finally {
      setIsSavingProfile(false);
    }
  }

  // Find selected material if currentTab is numeric PTM key
  const activeMaterial = typeof currentTab === 'number' 
    ? sortedMaterials.find(m => m.ptm === currentTab) 
    : null;

  const hasTask = activeMaterial ? questions.find(q => q.ptm === activeMaterial.ptm) : null;
  const activeSubmission = activeMaterial ? mySubmissions.find(s => s.ptm === activeMaterial.ptm) : null;
  const activeGrade = activeMaterial ? myGrades.find(g => g.ptm === activeMaterial.ptm) : null;
  const isEditingThis = activeMaterial ? editingPtm === activeMaterial.ptm : false;

  // Sidebar Menu List Renderer
  const renderSidebarMenuItems = () => {
    return (
      <div className="space-y-1 ml-1">
        {sortedMaterials.map((item, idx) => {
          const isSelected = currentTab === item.ptm;
          const currentSub = mySubmissions.find(s => s.ptm === item.ptm);
          const currentGr = myGrades.find(g => g.ptm === item.ptm);

          // Work status color coding
          let statusText = '';
          let statusColor = 'text-slate-400 bg-slate-50';
          if (currentSub) {
            if (currentSub.status === 'Dinilai' || currentGr) {
              statusText = '✓ OK';
              statusColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
            } else {
              statusText = 'Review';
              statusColor = 'text-amber-700 bg-amber-50 border-amber-100';
            }
          }

          return (
            <button
              key={item.id || `ptm-sidebar-${item.ptm}-${idx}`}
              onClick={() => {
                setCurrentTab(item.ptm);
                setEditingPtm(null);
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center justify-between gap-2 border font-medium ${
                isSelected 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-bold' 
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-100/50 hover:border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                  isSelected ? 'bg-white text-blue-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.ptm}
                </div>
                <div className="min-w-0">
                  <p className={`text-[9px] font-extrabold uppercase tracking-wide leading-none mb-1 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {item.fase || `Sesi ${item.ptm}`}
                  </p>
                  <p className="text-xs font-bold truncate max-w-[150px] leading-tight">
                    {item.judul}
                  </p>
                </div>
              </div>
              
              {statusText && (
                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 uppercase tracking-wider ${
                  isSelected ? 'bg-blue-500 text-white border-transparent' : statusColor
                }`}>
                  {statusText}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-[750px] bg-slate-50/50 rounded-2xl border border-slate-200/60 overflow-hidden flex flex-col lg:flex-row relative">
      
      {/* 2. Responsive Mobile Bar with trigger */}
      <div className="lg:hidden p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-2xs z-30">
        <div className="flex items-center gap-2">
          <Menu 
            className="w-5 h-5 text-slate-700 cursor-pointer" 
            onClick={() => setIsMobileSidebarOpen(true)}
          />
          <div>
            <span className="text-[9px] text-blue-600 uppercase font-black tracking-wider block">Menu Pembelajaran</span>
            <span className="text-xs font-bold text-slate-800">
              {currentTab === 'draft' ? 'Draf Proposal Gabungan' :
               currentTab === 'consult' ? 'Konsultasi Forum' :
               currentTab === 'profile' ? 'Akun Profil' :
               `Pertemuan ${currentTab}`}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-blue-600" />
          <span className="font-mono text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-lg">
            AKTIF
          </span>
        </div>
      </div>

      {/* 3. Sliding backdrop overlay for mobile navigation menu drawer */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black z-40"
          />
        )}
      </AnimatePresence>

      {/* 4. LEFT SIDEBAR PANEL (Collapsible on Mobile, Fixed Desktop Grid Width) */}
      <div className={`
        fixed lg:static top-0 bottom-0 left-0 w-80 lg:w-76 xl:w-80 bg-white border-r border-slate-200/80 z-50 transform lg:transform-none lg:opacity-100 transition-all duration-300 ease-in-out flex flex-col justify-between shrink-0
        ${isMobileSidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header details */}
        <div className="p-5 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-xs">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 tracking-tight leading-none">Rencana Kuliah</h3>
                <span className="text-[10px] text-slate-400 font-medium">Metopel Berkelanjutan</span>
              </div>
            </div>
            
            {/* Close button on Mobile */}
            <button 
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Student Profile Card directly inside the Sidebar */}
          <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
            <div className="relative z-10 space-y-1">
              <p className="text-[9px] text-blue-600 font-extrabold tracking-widest uppercase">Mahasiswa Aktif</p>
              <h4 className="text-xs font-black text-slate-900 truncate">
                {currentStudent.nama}
              </h4>
              <p className="text-[10px] text-slate-500 font-bold font-mono">
                NIM: {currentStudent.nim}
              </p>
            </div>
            <div className="absolute right-[-10px] bottom-[-15px] opacity-10 pointer-events-none">
              <User className="w-20 h-20 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Dynamic Meeting Selection Scroll list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-clean">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 tracking-widest uppercase block mb-2 font-mono">
              Silabus &amp; Sesi Kuliah
            </span>
            {renderSidebarMenuItems()}
          </div>

          {/* Utilities & Config Tools Menu list */}
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 tracking-widest uppercase block mb-2 font-mono">
              Main Dashboard Menu
            </span>
            <div className="space-y-1 ml-1">
              {/* Draft Option */}
              <button
                onClick={() => {
                  setCurrentTab('draft');
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between border font-medium ${
                  currentTab === 'draft' 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-bold' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-100/50 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold truncate">Draf Proposal Gabungan</span>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 shrink-0 uppercase tracking-widest scale-90">
                  Gabung
                </span>
              </button>

              {/* Consultation Option */}
              <button
                onClick={() => {
                  setCurrentTab('consult');
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between border font-medium ${
                  currentTab === 'consult' 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-bold' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-100/50 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold truncate">Konsultasi Dosen</span>
                </div>
                {conversations && currentStudent && conversations.filter(c => c && c.nim && String(c.nim).trim() === String(currentStudent.nim).trim() && c.status === 'Dijawab').length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                )}
              </button>

              {/* Account Setting Option */}
              <button
                onClick={() => {
                  setCurrentTab('profile');
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all flex items-center border font-medium ${
                  currentTab === 'profile' 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-bold' 
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-100/50 hover:border-slate-200'
                }`}
              >
                <User className="w-4 h-4 mr-2.5 shrink-0" />
                <span className="text-xs font-bold">Profil Akun Anda</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Footer details */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 text-center font-mono">
          <p className="text-[9px] text-slate-400 font-extrabold">S1 TRANSPORTASI UNIMAR</p>
        </div>
      </div>

      {/* 5. MAIN CONTENT FRAME VIEW CONTAINER (Full dynamic right panel space) */}
      <div className="flex-1 bg-white p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[85vh] lg:max-h-none">
        
        {/* Roster Progress Stat card overview shown only on primary learning views */}
        {typeof currentTab === 'number' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 shadow-3xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-150/30 flex items-center justify-center text-blue-600 shrink-0">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Rata Sesi Hadir</span>
                <p className="text-sm font-extrabold font-mono text-slate-800 leading-none">{attendanceRate}% Keaktifan</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 shadow-3xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-150/30 flex items-center justify-center text-indigo-600 shrink-0">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Tugas Terkirim</span>
                <p className="text-sm font-extrabold font-mono text-slate-800 leading-none">{myCompletedCount} / {totalSyllabusCount} Selesai</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 shadow-3xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-150/30 flex items-center justify-center text-purple-600 shrink-0">
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Nilai Rata-rata</span>
                <p className="text-sm font-extrabold font-mono text-slate-800 leading-none">{averageGrade} / 100 IP</p>
              </div>
            </div>
          </div>
        )}

        {/* CONDITION 1: MOUNTED SPECIFIC CLASS MEETING PTM */}
        {activeMaterial && (
          <div className="space-y-6 animate-fade-in">
            {/* Cover Layout & Phase header */}
            <div className="border-b border-slate-100 pb-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-blue-800 bg-blue-100 px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                  {activeMaterial.fase || `Sesi Pembelajaran`}
                </span>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md font-mono">
                  Pertemuan {activeMaterial.ptm}
                </span>
              </div>
              
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 font-sans tracking-tight leading-snug">
                {activeMaterial.judul}
              </h2>
            </div>

            {activeMaterial.image_url && (
              <img 
                src={activeMaterial.image_url} 
                alt="Banner Kuliah" 
                className="w-full h-48 md:h-56 object-cover rounded-2xl shadow-3xs border border-slate-100" 
              />
            )}

            {/* Part A: Comprehensive Theory / Konten */}
            <div className="space-y-2 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Uraian Pokok Pembahasan</h4>
              </div>
              
              <div 
                className="text-xs sm:text-sm text-slate-600 leading-relaxed font-semibold prose prose-slate max-w-none prose-sm p-4.5 bg-slate-50/50 rounded-2xl border border-slate-100"
                dangerouslySetInnerHTML={{ __html: activeMaterial.konten }}
              />
            </div>

            {/* Part B: Tasks guidelines & assessment console */}
            {hasTask ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-800">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider font-sans">
                    Tugas Progresif Bab: <strong className="text-blue-700">{hasTask.judul}</strong>
                  </h4>
                </div>
                
                {/* Specific descriptions */}
                <div 
                  className="text-xs text-slate-700 bg-blue-50/30 p-4 rounded-2xl border border-blue-100/50 leading-relaxed font-semibold prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: hasTask.deskripsi }}
                />

                {/* Submissions form card block inside work canvas */}
                <div className="mt-4">
                  {activeSubmission ? (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
                      
                      {isEditingThis ? (
                        /* Editing panel configuration inline */
                        <div className="space-y-3">
                          <div className="flex justify-between items-center bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                            <span className="text-[10px] font-extrabold text-amber-800">
                              Koleksi Perubahan Ke-{activeSubmission.edit_count + 1}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              Maksimal 3x pengeditan
                            </span>
                          </div>
                          
                          <textarea 
                            rows={6}
                            value={editedAnswer}
                            onChange={(e) => setEditedAnswer(e.target.value)}
                            className="w-full border border-orange-200 rounded-xl p-3 text-xs md:text-sm font-semibold focus:ring-1 focus:ring-orange-400 focus:outline-none bg-slate-50/50 leading-relaxed"
                            placeholder="Tuliskan pembetulan uraian draft metodologi di sini..."
                          />

                          <div>
                            <label className="block text-[10px] font-extrabold text-gray-500 mb-1 uppercase tracking-wide">
                              Sematkan URL Perbaikan Dokumen Lampiran
                            </label>
                            <input 
                              type="url" 
                              placeholder="Tautan PDF/Doc di cloud drive Anda..."
                              value={editedFile || ''}
                              onChange={(e) => setEditedFile(e.target.value)}
                              className="w-full border border-gray-200 rounded-xl p-2.5 text-xs font-semibold focus:outline-none bg-white"
                            />
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => setEditingPtm(null)}
                              className="flex-1 bg-gray-150 text-slate-600 font-extrabold text-xs py-2 rounded-lg cursor-pointer hover:bg-gray-200"
                            >
                              Batal
                            </button>
                            
                            <button 
                              onClick={() => saveEditedHomework(activeSubmission.id || '', activeMaterial.ptm)}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2 rounded-lg shadow-3xs cursor-pointer"
                            >
                              Simpan &amp; Perbarui
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Static review card of student's own response */
                        <div className="space-y-4">
                          <div>
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block font-mono">
                              Jawaban Esai Anda saat ini:
                            </span>
                            <p className="text-xs text-slate-700 bg-slate-50 p-4 rounded-xl italic mt-1 font-semibold leading-relaxed border border-slate-150 break-words">
                              "{stripHtml(activeSubmission.jawaban)}"
                            </p>
                          </div>

                          {activeSubmission.file_url && (
                            <div>
                              <span className="text-[10px] font-extrabold text-slate-400 uppercase block font-mono tracking-wider">
                                File Lampiran Pendukung:
                              </span>
                              <a 
                                href={activeSubmission.file_url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-xs text-blue-600 hover:underline font-bold inline-flex items-center gap-1.5 mt-1 bg-blue-50/50 px-2.5 py-1 rounded-lg border border-blue-100"
                              >
                                <Paperclip className="w-3.5 h-3.5" /> Buka File Terlampir
                              </a>
                            </div>
                          )}

                          {/* Evaluation scores from DB */}
                          <div className="border-t border-slate-100 pt-3 flex flex-wrap justify-between items-center gap-2">
                            <span className="text-[10px] text-slate-400 font-medium">
                              Sisa hak edit tugas: <strong className="text-slate-700 font-bold font-mono">{3 - activeSubmission.edit_count} kali</strong>
                            </span>
                            
                            {activeGrade ? (
                              <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1">
                                <Award className="w-4 h-4 text-emerald-600" />
                                Hasil Penilaian (Skor: {activeGrade.skor})
                              </div>
                            ) : (
                              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[10px] font-black border border-amber-200">
                                Menunggu Review Pembimbing
                              </span>
                            )}
                          </div>

                          {/* Written review notes */}
                          {activeGrade && activeGrade.catatan && (
                            <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 shadow-3xs">
                              <p className="text-[9px] font-extrabold text-blue-700 uppercase tracking-widest mb-1.5 flex items-center gap-1 font-mono">
                                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Catatan Masukan Pembimbing:
                              </p>
                              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                                {activeGrade.catatan}
                              </p>
                            </div>
                          )}

                          {/* Trigger state changes */}
                          {activeSubmission.edit_count < 3 && (
                            <button 
                              onClick={() => {
                                setEditingPtm(activeMaterial.ptm);
                                setEditedAnswer(activeSubmission.jawaban);
                                setEditedFile(activeSubmission.file_url);
                              }}
                              className="w-full bg-slate-50 hover:bg-slate-150 border border-slate-200 text-slate-700 mt-2 font-black py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-3xs cursor-pointer"
                            >
                              <Sliders className="w-4 h-4 text-slate-500" /> Edit Koreksi Bab Metodologi Ini
                            </button>
                          )}
                        </div>
                      )}

                    </div>
                  ) : (
                    /* Initial write submission console block */
                    <div className="space-y-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs">
                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 font-mono tracking-wider">
                          Uraian Hasil Penulisan Anda pada Sesi Ini (Paragraf):
                        </label>
                        <textarea 
                          rows={6}
                          value={typedAnswers[activeMaterial.ptm] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTypedAnswers(prev => ({ ...prev, [activeMaterial.ptm]: val }));
                          }}
                          className="w-full border border-slate-200 rounded-xl p-3 text-xs md:text-sm font-semibold focus:ring-1 focus:ring-blue-500 focus:outline-none leading-relaxed bg-slate-50/30"
                          placeholder="Penyusunan minimal 1 paragraf ilmiah sistematis sesuai ulasan teori di atas..."
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 font-mono tracking-wider flex items-center gap-1">
                          <Paperclip className="w-3.5 h-3.5 text-teal-600" /> Tautan Lampiran Word/Excel/Dokumen (Opsional)
                        </label>
                        <input 
                          type="url" 
                          placeholder="Masukkan link drive atau file pendukung draf proposal..."
                          value={attachedFiles[activeMaterial.ptm] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAttachedFiles(prev => ({ ...prev, [activeMaterial.ptm]: val }));
                          }}
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-semibold focus:outline-none bg-white"
                        />
                      </div>

                      <button 
                        onClick={() => submitHomework(activeMaterial.ptm)}
                        disabled={isSubmitting[activeMaterial.ptm]}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> 
                        {isSubmitting[activeMaterial.ptm] ? "Sedang Mengirim..." : "Kirim Tugas Akademik Sesi Ini"}
                      </button>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="p-4 bg-slate-50 border rounded-xl text-center text-slate-400 font-medium text-xs">
                Tidak ada tugas mandiri terprogram untuk pertemuan ke-{activeMaterial.ptm}.
              </div>
            )}
          </div>
        )}

        {/* CONDITION 2: MOUNTED COMPILED PROPOSAL TABS SUMMARY */}
        {currentTab === 'draft' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-6 animate-fade-in text-xs text-slate-600">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-150 pb-5">
              <div>
                <h3 className="text-sm sm:text-md font-black text-slate-800 tracking-tight leading-none mb-1 flex items-center gap-1.5">
                  <FileText className="w-5 h-5 text-blue-600" /> Draf Gabungan Proposal Metopel Anda
                </h3>
                <p className="text-[11px] text-slate-400 font-bold">Otomatis menyatukan seluruh progres bab demi bab dari Tugas Pertemuan 1 s.d Akhir.</p>
              </div>
              
              <button 
                onClick={() => downloadSingleStudentDraft(currentStudent, submissions, questions)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-2 px-4 rounded-lg flex items-center gap-2 transition-all shadow-xs cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" /> Unduh Draft (.txt)
              </button>
            </div>

            {/* Timeless chronology compilation scroll list */}
            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 scrollbar-clean">
              {mySubmissions.length === 0 ? (
                <div className="py-16 text-center text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed space-y-2">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">Naskah proposal belum terbentuk.</p>
                  <p className="text-[11px] max-w-xs mx-auto text-slate-400">Mulailah dengan mengirimkan tugas metodologi Bab I di Pertemuan 1 pada opsi sidebar kiri!</p>
                </div>
              ) : (
                [...mySubmissions].sort((a,b) => a.ptm - b.ptm).map((sub, idx) => {
                  const matchedQ = questions.find(q => q.ptm === sub.ptm);
                  return (
                    <div key={sub.id || `draft-compiled-${sub.ptm}-${idx}`} className="border-l-4 border-blue-600 pl-4 py-1 space-y-2 relative">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[9px] font-black text-white bg-blue-600 px-2.5 py-0.5 rounded-md leading-none">
                          SESI {sub.ptm}
                        </span>
                        <h4 className="text-xs font-black text-slate-800">
                          {matchedQ ? matchedQ.judul : `Penyusunan Pertemuan Ke-${sub.ptm}`}
                        </h4>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-150 italic font-semibold break-words">
                        "{stripHtml(sub.jawaban)}"
                      </p>

                      {sub.file_url && (
                        <p className="text-[10px] text-blue-600 font-bold inline-flex items-center gap-1">
                          &bull; Dokumen Lampiran: <a href={sub.file_url} target="_blank" rel="noreferrer" className="underline hover:text-blue-800">{sub.file_url}</a>
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>


          </div>
        )}

        {/* CONDITION 3: INTEGRATED CONSULTATION MESSAGING PAGE VIEW */}
        {currentTab === 'consult' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 flex flex-col h-[calc(100vh-280px)] min-h-[500px] max-h-[720px] overflow-hidden animate-fade-in">
            {/* Header chat room */}
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <h3 className="text-xs font-black text-slate-800 leading-none">Saluran Konsultasi Akademik</h3>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">Chat bimbingan metodologi langsung dengan Dosen Pembimbing</p>
                </div>
              </div>
              <span className="font-mono text-[9px] font-black bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 uppercase tracking-widest">
                LMS Terpadu
              </span>
            </div>

            {dbMode === 'local' && (
              <div className="mx-4 mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-[10px] leading-relaxed flex items-start gap-2 shadow-3xs shrink-0">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <strong className="font-extrabold block">💡 Mode Sandbox Aktif (Offline):</strong>
                  Saluran bimbingan Anda saat ini berjalan pada penyimpanan lokal peramban. Agar pertanyaan bimbingan proposal Anda dapat dibaca dan dijawab langsung oleh dosen di perangkat terpisah, pastikan <strong>database Supabase terhubung</strong> & aktif pada status koordinasi di halaman dosen!
                </div>
              </div>
            )}

            {/* Body contents */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/40 space-y-4 scrollbar-clean">
              {!conversations || !currentStudent || conversations.filter(c => c && c.nim && String(c.nim).trim() === String(currentStudent.nim).trim()).length === 0 ? (
                <div className="text-center py-24 text-slate-400 space-y-2">
                  <MessageCircle className="w-12 h-12 text-slate-200 mx-auto" />
                  <p className="text-xs font-black text-slate-600">Belum ada percakapan konsultasi.</p>
                  <p className="text-[11px] max-w-xs mx-auto text-slate-400">Ajukan pertanyaan pertama Anda tentang metodologi penelitian dengan formulir di bawah!</p>
                </div>
              ) : (
                conversations.filter(c => c && c.nim && currentStudent && String(c.nim).trim() === String(currentStudent.nim).trim()).map((item, idx) => (
                  <div key={item.id || `con-box-${idx}`} className="space-y-1.5 animate-fade-in text-xs">
                    {/* Student msg side bubble */}
                    <div className="flex justify-end">
                      <div className="bg-blue-600 text-white p-3.5 rounded-2xl rounded-tr-xs max-w-[80%] shadow-3xs leading-normal font-bold">
                        {item.pertanyaan}
                      </div>
                    </div>
                    {/* Teacher respond side bubble */}
                    {item.status === 'Dijawab' && item.jawaban ? (
                      <div className="flex justify-start">
                        <div className="bg-white text-slate-800 p-3.5 rounded-2xl rounded-tl-xs max-w-[80%] border border-slate-200/80 shadow-3xs leading-relaxed">
                          <p className="text-[8px] font-black text-indigo-600 uppercase tracking-widest font-mono mb-1">
                            Ulasan Pembimbing
                          </p>
                          <p className="font-semibold text-xs text-slate-700">
                            {item.jawaban}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-start">
                        <span className="text-[9px] font-black text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200 animate-pulse">
                          Sedang diproses / Menunggu Balasan Dosen...
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Form actions shrink box */}
            <form onSubmit={sendConsultationMsg} className="p-3 bg-white border-t border-slate-100 flex gap-2 shrink-0">
              <input 
                type="text" 
                required
                placeholder="Tuliskan kendala penyusunan bab proposal Anda di sini..."
                value={consultQuestion}
                onChange={(e) => setConsultQuestion(e.target.value)}
                className="flex-grow border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:ring-1 focus:ring-blue-500 focus:outline-none bg-slate-50/50"
              />
              <button 
                type="submit"
                disabled={isSendingConsult}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-xl font-black text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs shrink-0"
              >
                Kiriman <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* CONDITION 4: ACCOUNT AND CREDENTIAL VALUES */}
        {currentTab === 'profile' && (
          <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 max-w-lg space-y-4 animate-fade-in text-xs text-slate-500">
            <div>
              <h3 className="text-sm sm:text-md font-black text-slate-850 tracking-tight leading-none mb-1">Pengaturan Profil &amp; Akun</h3>
              <p className="text-[10px] text-slate-400 font-medium">Ubah data kepengurusan profil mahasiswa S1 Transportasi Anda.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[9px] font-extrabold text-slate-400 mb-1 uppercase tracking-widest font-mono">Nomor Induk Mahasiswa (NIM)</label>
                <input 
                  type="text" 
                  disabled
                  value={currentStudent.nim}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-400 rounded-xl p-2.5 font-mono select-none cursor-not-allowed text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-slate-400 mb-1 uppercase tracking-widest">Nama Lengkap Mahasiswa</label>
                <input 
                  type="text" 
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 font-bold focus:ring-1 focus:ring-blue-500 focus:outline-none text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-slate-400 mb-1 uppercase tracking-widest">Alamat Email Utama</label>
                <input 
                  type="email" 
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 font-bold focus:ring-1 focus:ring-blue-500 focus:outline-none text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-slate-400 mb-1 uppercase tracking-widest">Sandi Password Baru (Kosongkan bila tidak ingin diganti)</label>
                <input 
                  type="password" 
                  placeholder="Min. 6 digit karakter"
                  value={profilePassword}
                  onChange={(e) => setProfilePassword(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 font-bold focus:ring-1 focus:ring-blue-500 focus:outline-none text-xs"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSavingProfile}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2.5 px-5 rounded-lg shadow-xs transition-all cursor-pointer inline-flex items-center gap-2"
            >
              {isSavingProfile ? "Menyimpan..." : "Simpan Profil Akun"}
            </button>
          </form>
        )}

      </div>

    </div>
  );
}
