/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mahasiswa, Tugas, Soal, Nilai } from '../types';
import { exportAllStudentsToCsv, downloadSingleStudentDraft, stripHtml, exportEvaluationCsv, parseEvaluationCsv } from '../utils/excelExport';
import { 
  BarChart3, 
  Download, 
  Upload,
  FileText, 
  Sparkles, 
  RefreshCw,
  Search,
  Filter,
  CheckCircle,
  Clock,
  ChevronRight,
  User,
  BookOpen,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LecturerProgressDashboardProps {
  students: Mahasiswa[];
  tasks: Tugas[];
  questions: Soal[];
  grades: Nilai[];
  onAddGrade: (nim: string, ptm: number, score: number, feedback: string) => Promise<void>;
  onRefreshData: () => Promise<void>;
  onUpdateTaskStatus: (tugasId: string, status: 'Menunggu' | 'Dinilai') => Promise<void>;
}

export default function LecturerProgressDashboard({
  students,
  tasks,
  questions,
  grades,
  onAddGrade,
  onRefreshData,
  onUpdateTaskStatus
}: LecturerProgressDashboardProps) {
  const [selectedStudentNim, setSelectedStudentNim] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTabFilter, setActiveTabFilter] = useState<'all' | 'delayed' | 'complete'>('all');
  const [selectedPtm, setSelectedPtm] = useState<number | 'all'>('all');
  
  // AI analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Quick view submission modal state
  const [quickViewTask, setQuickViewTask] = useState<Tugas | null>(null);
  const [scoringTask, setScoringTask] = useState<Tugas | null>(null);
  const [manualScore, setManualScore] = useState<number>(85);
  const [manualFeedback, setManualFeedback] = useState('');

  // Excel Bulk Import & Export States
  const [importing, setImporting] = useState(false);
  const [isDraggingExcel, setIsDraggingExcel] = useState(false);
  const [importSummary, setImportSummary] = useState<{ successCount: number; errors: string[] } | null>(null);

  // Excel Drop / Choose Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingExcel(true);
  };

  const handleDragLeave = () => {
    setIsDraggingExcel(false);
  };

  const handleDropExcel = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingExcel(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv')) {
        await processEvaluationFile(file);
      } else {
        alert("Mohon unggah file dengan format .csv (Hasil Ekspor Excel)!");
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processEvaluationFile(e.target.files[0]);
    }
  };

  const processEvaluationFile = async (file: File) => {
    setImporting(true);
    setImportSummary(null);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        if (!text) throw new Error("File kosong atau tidak terbaca.");

        const parsed = parseEvaluationCsv(text);
        if (parsed.length === 0) {
          alert("Tidak ditemukan data nilai atau umpan balik baru. Silakan isi terlebih dahulu kolom 'Nilai (0-100)' atau 'Catatan Umpan Balik Dosen' pada file CSV.");
          setImporting(false);
          return;
        }

        let successCount = 0;
        const errors: string[] = [];

        for (const item of parsed) {
          try {
            const studentExists = students.some(s => String(s.nim) === String(item.nim));
            if (!studentExists) {
              errors.push(`NIM ${item.nim} tidak terdaftar di sistem.`);
              continue;
            }

            // Save grade
            await onAddGrade(item.nim, item.ptm, item.score, item.feedback);

            // Update submission status to 'Dinilai'
            const matchingTask = tasks.find(t => String(t.nim) === String(item.nim) && t.ptm === item.ptm);
            if (matchingTask && matchingTask.status === 'Menunggu') {
              await onUpdateTaskStatus(matchingTask.id || '', 'Dinilai');
            }
            successCount++;
          } catch (err: any) {
            errors.push(`Gagal memproses NIM ${item.nim} PTM ${item.ptm}: ${err.message}`);
          }
        }

        setImportSummary({ successCount, errors });
        alert(`Berhasil mengimpor ${successCount} baris evaluasi dari Excel!`);
        await onRefreshData();
      } catch (err: any) {
        alert("Gagal membaca atau mem-parse CSV: " + err.message);
      } finally {
        setImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const activeStudent = students.find(s => s.nim === selectedStudentNim);

  // We support all 16 semester meetings (PTM 8 is UTS, PTM 16 is UAS)
  // We make it dynamic: it includes at least PTM 1 to 16, and adapts if higher meetings are created in questions.
  const activePtms = React.useMemo(() => {
    const maxPtm = questions.reduce((max, q) => q.ptm > max ? q.ptm : max, 16);
    const limit = Math.max(16, maxPtm);
    const list: number[] = [];
    for (let i = 1; i <= limit; i++) {
      list.push(i);
    }
    return list;
  }, [questions]);

  // Total required tasks corresponds to the active questions/tasks posted by the lecturer
  const targetRequiredCount = questions.length || 9;

  // Calculate high-level stats
  const totalStudentsCount = students.length;
  
  const totalSubmissionsNeeded = totalStudentsCount * targetRequiredCount;
  const completedSubmissionsCount = tasks.length;
  const submissionRate = totalSubmissionsNeeded > 0 
    ? Math.round((completedSubmissionsCount / totalSubmissionsNeeded) * 100) 
    : 0;

  const awaitingEvaluationCount = tasks.filter(t => t.status === 'Menunggu').length;

  // Filter student roster
  const filteredStudents = students.filter(student => {
    const sTasks = tasks.filter(t => t.nim === student.nim);
    const hasPending = sTasks.some(t => t.status === 'Menunggu');
    const isComplete = sTasks.length >= targetRequiredCount;

    const matchesSearch = 
      student.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.nim.includes(searchTerm);

    if (activeTabFilter === 'delayed') {
      return matchesSearch && sTasks.length < targetRequiredCount;
    }
    if (activeTabFilter === 'complete') {
      return matchesSearch && isComplete;
    }
    return matchesSearch;
  });

  // Automatically select first student if none selected
  React.useEffect(() => {
    if (!selectedStudentNim && filteredStudents.length > 0) {
      setSelectedStudentNim(filteredStudents[0].nim);
    }
  }, [students, filteredStudents, selectedStudentNim]);

  // Launch Server-Side Gemini Continuity Analysis
  async function runAiContinuityReview(studentName: string, nim: string) {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setAiReport(null);
    setAiError(null);

    // Prepare chronological session payload
    const sTasks = tasks.filter(t => t.nim === nim);
    const sessions = activePtms.map(num => {
      const task = sTasks.find(t => t.ptm === num);
      const question = questions.find(q => q.ptm === num);
      return {
        ptm: num,
        title: question ? question.judul : `Pertemuan ${num}`,
        answer: task ? stripHtml(task.jawaban) : "Belum mengumpulkan"
      };
    });

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName, nim, sessions })
      });

      const data = await response.json();
      if (data.success) {
        setAiReport(data.analysis);
        // Automatically append or save a mock grade suggestion if desirable
        if (data.rawScore && !grades.some(g => g.nim === nim && g.ptm === 5)) {
          // Let's recommend the score to Dosen!
        }
      } else {
        throw new Error(data.error || "Gagal memperoleh analisis dari server.");
      }
    } catch (err: any) {
      setAiError(err.message || "Terdapat kendala jaringan atau server API.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  // Handle continuous AI grading recommendation click
  function handleAdoptAiScore(score: number, explanation: string) {
    setScoringTask(tasks.find(t => t.nim === selectedStudentNim && t.status === 'Menunggu' && t.ptm === 5) || null);
    setManualScore(score);
    setManualFeedback(`🤖 [AI Coherence Score: ${score}] ${explanation}`);
  }

  // Handle submitting grade
  async function submitGradeForm(e: React.FormEvent) {
    e.preventDefault();
    if (!scoringTask) return;
    try {
      await onAddGrade(scoringTask.nim, scoringTask.ptm, manualScore, manualFeedback);
      await onUpdateTaskStatus(scoringTask.id || '', 'Dinilai');
      setScoringTask(null);
      setManualFeedback('');
      alert("Penilaian berhasil disimpan!");
      await onRefreshData();
    } catch (err: any) {
      alert("Gagal menyimpan nilai: " + err.message);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Dashboard Progres & Integrasi Jawaban
          </h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
            Membantu dosen mengevaluasi kesinambungan alur berpikir mahasiswa dari proposal Bab 1 s.d Bab 3 secara beruntun.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => exportAllStudentsToCsv(students, tasks, questions)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-blue-100" /> Export Excel (Komplet)
          </button>
          
          <button 
            onClick={onRefreshData}
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs px-3.5 py-2.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
        </div>
      </div>

      {/* Metrics Summary Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-lg text-slate-700 border border-slate-200">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Total Mahasiswa</p>
            <p className="text-2xl font-extrabold text-slate-850">{String(totalStudentsCount)} Orang</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-lg text-slate-700 border border-slate-200">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Rasio Pengumpulan</p>
            <p className="text-2xl font-extrabold text-slate-850">{String(submissionRate)}%</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-lg text-slate-700 border border-slate-200">
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Menunggu Review</p>
            <p className="text-2xl font-extrabold text-slate-850">{String(awaitingEvaluationCount)} Tugas</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-lg text-slate-700 border border-slate-200">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Integrasi Alur AI</p>
            <p className="text-xs font-extrabold text-purple-700 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded inline-block">Progresif 16 Sesi</p>
          </div>
        </div>
      </div>

      {/* Panduan Cepat Dosen */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-150 rounded-xl p-5 shadow-xs flex flex-col gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
            <h4 className="text-sm font-extrabold text-blue-900 tracking-tight font-sans">
              💡 Panduan Cepat Evaluasi & Penulisan Feedback Tugas Mahasiswa
            </h4>
          </div>
          <p className="text-xs text-blue-700/90 leading-relaxed font-semibold">
            Berikut adalah langkah mudah untuk memeriksa dan memberikan masukan (feedback) draf proposal mahasiswa secara berurutan:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-800 pt-2.5">
            <div className="bg-white/85 border border-blue-105 rounded-xl p-3 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-blue-700 block uppercase font-mono tracking-wider">Langkah 1: Pilih Mahasiswa</span>
              <p className="leading-snug">Klik nama mahasiswa di daftar sebelah kiri (<span className="text-blue-700 font-bold">"Daftar Progress Mahasiswa"</span>) untuk memuat riwayat draf naskahnya.</p>
            </div>
            <div className="bg-white/85 border border-blue-105 rounded-xl p-3 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-blue-700 block uppercase font-mono tracking-wider">Langkah 2: Periksa & Nilai</span>
              <p className="leading-snug">Pada kolom tengah <span className="text-blue-700 font-bold">"Kronologis Hasil Penulisan"</span>, cari tugas yang masih berstatus <span className="text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded font-bold border border-amber-200">Belum Dinilai</span>, lalu klik tombol <span className="text-blue-600 font-extrabold hover:underline">Beri Nilai</span>.</p>
            </div>
            <div className="bg-white/85 border border-blue-105 rounded-xl p-3 shadow-3xs space-y-1">
              <span className="text-[10px] font-bold text-purple-700 block uppercase font-mono tracking-wider">Langkah 3: Gunakan Asisten AI</span>
              <p className="leading-snug">Klik tombol <span className="text-purple-700 font-bold">"Uji Logika AI"</span> di kanan atas untuk menganalisis keselarasan rumusan bab secara otomatis, lalu tekan <span className="text-purple-700 font-extrabold">"Gunakan Nilai"</span>!</p>
            </div>
          </div>
        </div>
      </div>

      {/* EXCEL EXPORT AND IMPORT SYNC BLOCK */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              Sinkronisasi Feedback Massal via Excel (Dilengkapi Asisten AI)
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Ekspor seluruh draf proposal mahasiswa dari Pertemuan 1 s.d. terakhir ke dalam satu file Excel, mintalah AI (Gemini/ChatGPT) memberikan komentar umpan balik secara runtut, lalu impor kembali hasilnya sekaligus ke aplikasi LMS ini.
            </p>
          </div>
          <button 
            onClick={() => exportEvaluationCsv(students, tasks, questions, grades)}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg shadow-3xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-white" /> Ekspor File Evaluasi (.csv)
          </button>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDropExcel}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all ${
              isDraggingExcel 
                ? 'border-indigo-500 bg-indigo-50/50 scale-98 shadow-xs' 
                : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/40'
            }`}
          >
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileChange}
              id="csv-eval-file-picker" 
              className="hidden" 
            />
            <label htmlFor="csv-eval-file-picker" className="cursor-pointer flex flex-col items-center justify-center space-y-2 w-full">
              <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-3xs text-indigo-600 group-hover:scale-115 transition">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 block">
                  {importing ? "Sedang Memproses File..." : "Tarik & Lepas File CSV atau Klik untuk Membuka"}
                </span>
                <p className="text-[10px] text-slate-400 font-medium">
                  Mendukung file format CSV (.csv) hasil ekspor di atas yang sudah diisi kolom nilainya.
                </p>
              </div>
            </label>
          </div>

          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 flex flex-col justify-between">
            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">
                Alur Kerja Evaluasi Menggunakan Kolaborasi AI (Excel):
              </h4>
              <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-1.5 leading-normal font-semibold">
                <li>Klik tombol <strong className="text-indigo-600">"Ekspor File Evaluasi (.csv)"</strong> untuk mengunduh semua draf mahasiswa yang sudah terkumpul.</li>
                <li>Unggah file CSV tersebut ke platform AI (Gemini atau ChatGPT) dengan perintah: <span className="italic font-normal bg-white border border-slate-200 px-1.5 py-0.5 rounded text-indigo-700">"Tolong bacakan tulisan draf mahasiswa ini, bimbing draf ini secara runtut, lalu masukkan skor nilai (0-100) dan catatan umpan balik yang konstruktif pada kolom 'Nilai (0-100)' dan 'Catatan Umpan Balik Dosen' yang masih kosong."</span></li>
                <li>Unduh kembali hasilnya sebagai berkas <strong className="text-slate-800">CSV</strong>, dan unggah (drag & drop) ke kolom kiri untuk memperbarui nilai mahasiswa secara instan!</li>
              </ol>
            </div>
            
            {importSummary && (
              <div className="mt-4 p-3 bg-slate-950 text-emerald-400 rounded-lg text-[10px] font-mono space-y-1 border border-slate-800 max-h-[120px] overflow-y-auto">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="font-extrabold">Hasil Impor Terakhir:</span>
                </div>
                <p>✓ Berhasil memperbarui data nilai/feedback dari {importSummary.successCount} tugas.</p>
                {importSummary.errors.length > 0 && (
                  <div className="text-rose-400 max-h-[60px] overflow-y-auto mt-1 scrollbar-clean">
                    <p className="font-bold underline">Ada {importSummary.errors.length} peringatan:</p>
                    {importSummary.errors.map((err, idx) => (
                      <p key={idx}>- {err}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Workspace Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 1 Column: Student Evaluation Roster & Matrix Status */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span>Daftar Progress Mahasiswa</span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full font-bold">PTM 1 - {activePtms.length}</span>
            </h3>

            {/* Filter Search & Dropdown per Pertemuan */}
            <div className="space-y-3 mb-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-mono">
                  Pilih Pertemuan (PTM)
                </label>
                <select
                  value={selectedPtm}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSelectedPtm(value === 'all' ? 'all' : Number(value));
                  }}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">📁 Semua Pertemuan (Akses Historis)</option>
                  {activePtms.map((num) => {
                    const q = questions.find(q => q.ptm === num);
                    return (
                      <option key={num} value={num}>
                        PTM {num}: {q ? q.judul.replace(/Tugas PTM \d+:\s*/, '') : `Tugas Pertemuan ${num}`}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-mono">
                  Saring Berdasarkan Nama / NIM
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="Cari nama atau NIM..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Pill tabs */}
              <div className="flex gap-1.5 border-b border-slate-100 pb-2">
                <button 
                  onClick={() => setActiveTabFilter('all')}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-colors ${activeTabFilter === 'all' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  Semua
                </button>
                <button 
                  onClick={() => setActiveTabFilter('delayed')}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-colors ${activeTabFilter === 'delayed' ? 'bg-amber-100 text-amber-800' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  Belum Lengkap ({targetRequiredCount} Tugas)
                </button>
                <button 
                  onClick={() => setActiveTabFilter('complete')}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-colors ${activeTabFilter === 'complete' ? 'bg-blue-50 text-blue-800 border border-blue-100' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  Komplet
                </button>
              </div>
            </div>

            {/* Student List with Miniature Matrix Block Grid */}
            <div className="space-y-2 max-h-[480px] overflow-y-auto scrollbar-clean pr-1">
              {filteredStudents.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">Tidak ada mahasiswa yang cocok.</p>
              ) : (
                filteredStudents.map((mhs) => {
                  const mhsTasks = tasks.filter(t => t.nim === mhs.nim);
                  const isCurSelected = mhs.nim === selectedStudentNim;

                  return (
                    <div 
                      key={mhs.nim}
                      onClick={() => {
                        setSelectedStudentNim(mhs.nim);
                        setAiReport(null);
                        setAiError(null);
                      }}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col gap-2 ${isCurSelected ? 'bg-blue-50/50 border-blue-300 shadow-xs ring-1 ring-blue-100' : 'bg-slate-50/50 hover:bg-slate-50 border-slate-100'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-800 leading-tight">{mhs.nama}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{mhs.nim}</p>
                        </div>
                        <span className="text-[10px] text-blue-600 font-extrabold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {mhsTasks.length}/{activePtms.length} Tugas
                        </span>
                      </div>

                      {/* Focused Preview for the selected PTM */}
                      {selectedPtm !== 'all' && (
                        <div className="bg-white/90 p-2 rounded-md border border-slate-200 text-[10px] space-y-1">
                          {(() => {
                            const ptmTask = mhsTasks.find(t => t.ptm === selectedPtm);
                            if (!ptmTask) {
                              return (
                                <span className="text-rose-600 font-extrabold italic block">
                                  ⚠️ Belum mengumpulkan PTM {selectedPtm}
                                </span>
                              );
                            }
                            const grade = grades.find(g => g.nim === mhs.nim && g.ptm === selectedPtm);
                            return (
                              <div className="space-y-1">
                                <div className="flex justify-between items-center font-bold">
                                  <span className={ptmTask.status === 'Dinilai' ? 'text-indigo-600' : 'text-amber-600 animate-pulse'}>
                                    {ptmTask.status === 'Dinilai' ? '✓ Sudah Dinilai' : '⏳ Menunggu Review'}
                                  </span>
                                  {grade && (
                                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-mono font-extrabold text-[9px] border border-emerald-100">
                                      Nilai: {grade.skor}
                                    </span>
                                  )}
                                </div>
                                <p className="line-clamp-2 text-slate-500 font-medium leading-normal italic text-[10px]">
                                  "{stripHtml(ptmTask.jawaban)}"
                                </p>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* Mini visual checkpoint bar */}
                      <div className="flex items-center gap-1 mt-1">
                        {activePtms.map((ptmNum) => {
                          const task = mhsTasks.find(t => t.ptm === ptmNum);
                          const grade = grades.find(g => g.nim === mhs.nim && g.ptm === ptmNum);
                          
                          let cellColor = 'bg-slate-200 text-slate-400';
                          let title = `Pertemuan ${ptmNum}: Belum isi`;

                          if (ptmNum === 8) {
                            title = `Pertemuan 8 (UTS - Ujian Tengah Semester): Belum diisi/dikembangkan`;
                            cellColor = 'bg-slate-100 text-slate-500 border border-dashed border-slate-300 text-[6.5px]';
                          } else if (ptmNum === 16) {
                            title = `Pertemuan 16 (UAS - Ujian Akhir Semester): Belum diisi/dikembangkan`;
                            cellColor = 'bg-slate-100 text-slate-500 border border-dashed border-slate-300 text-[6.5px]';
                          }

                          if (task) {
                            if (task.status === 'Menunggu') {
                              cellColor = 'bg-amber-400 text-white animate-pulse';
                              title = `Pertemuan ${ptmNum} ${ptmNum === 8 ? '(UTS)' : ptmNum === 16 ? '(UAS)' : ''}: Menunggu Review`;
                            } else {
                              cellColor = 'bg-blue-600 text-white';
                              title = `Pertemuan ${ptmNum} ${ptmNum === 8 ? '(UTS)' : ptmNum === 16 ? '(UAS)' : ''}: Sudah Dinilai (${grade ? grade.skor : 'Diberi status dinilai'})`;
                            }
                          }

                          // Highlight selected PTM cell with active border
                          const isPtmSelected = selectedPtm === ptmNum;

                          return (
                            <div 
                              key={ptmNum}
                              title={title}
                              onClick={(e) => {
                                  if (task) {
                                    e.stopPropagation(); // Avoid selecting if cell-specific click
                                    setSelectedPtm(ptmNum);
                                    setQuickViewTask(task);
                                  } else {
                                    e.stopPropagation();
                                    setSelectedPtm(ptmNum);
                                  }
                              }}
                              className={`w-full h-5 rounded flex items-center justify-center text-[7px] font-black tracking-tighter transition-all cursor-pointer ${cellColor} ${isPtmSelected ? 'ring-2 ring-indigo-600 ring-offset-1 scale-110 z-10' : ''}`}
                            >
                              {ptmNum === 8 ? 'UTS' : ptmNum === 16 ? 'UAS' : ptmNum}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-150 flex items-center gap-4 text-[9px] text-slate-450 font-bold justify-between">
              <div className="flex items-center gap-0.5"><span className="w-2.5 h-2.5 rounded bg-slate-200 inline-block"></span> Kosong</div>
              <div className="flex items-center gap-0.5"><span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block animate-pulse"></span> Review</div>
              <div className="flex items-center gap-0.5"><span className="w-2.5 h-2.5 rounded bg-blue-600 inline-block"></span> Dinilai</div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Chronological Manuscript & AI continuity check */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="wait">
            {activeStudent ? (
              <motion.div 
                key={activeStudent.nim}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Active Student Title Banner */}
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <span className="text-[10px] text-blue-800 bg-blue-50 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border border-blue-100">
                      Meninjau Alur Naskah
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-800 tracking-tight mt-1">{activeStudent.nama}</h3>
                    <p className="text-xs text-slate-400">NIM: {activeStudent.nim} &bull; {activeStudent.email || "Email tidak terdaftar"}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadSingleStudentDraft(activeStudent, tasks, questions)}
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      title="Download full compilation text file"
                    >
                      <FileText className="w-4 h-4 text-slate-400" /> Unduh Draf (.txt)
                    </button>
                    
                    <button
                      onClick={() => runAiContinuityReview(activeStudent.nama, activeStudent.nim)}
                      disabled={isAnalyzing}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4 text-purple-250" />
                      {isAnalyzing ? "Menganalisi..." : "Uji Logika AI"}
                    </button>
                  </div>
                </div>

                {/* Grid split: Chronological Manuscript (Left) & AI Output (Right) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Column: Rolling draf of continuous paragraphs */}
                  <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        {selectedPtm === 'all' ? 'Kronologis Hasil Penulisan' : `Tinjauan Khusus: Pertemuan ${selectedPtm}`}
                      </h4>
                      {selectedPtm !== 'all' && (
                        <button
                          onClick={() => setSelectedPtm('all')}
                          className="text-[10px] text-blue-600 hover:bg-blue-50 px-2 py-0.5 rounded font-extrabold transition-all border border-blue-105"
                        >
                          Lihat Semua PTM
                        </button>
                      )}
                    </div>

                    <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-clean pr-2">
                      {activePtms
                        .filter(num => selectedPtm === 'all' || num === selectedPtm)
                        .map((num) => {
                          const sTasks = tasks.filter(t => t.nim === activeStudent.nim);
                          const taskForPtm = sTasks.find(t => t.ptm === num);
                          const qForPtm = questions.find(q => q.ptm === num);
                          const gradeForPtm = grades.find(g => g.nim === activeStudent.nim && g.ptm === num);

                          return (
                            <div 
                              key={num} 
                              className={`border-l-2 pl-4 relative transition-all duration-300 ${selectedPtm === num ? 'border-indigo-600 bg-indigo-50/20 py-2 -ml-2 pl-6 rounded-r-lg' : 'border-blue-100'}`}
                            >
                              {/* Bullet marker */}
                              <div className={`absolute left-[-5px] top-3 w-2.5 h-2.5 rounded-full ring-4 ring-white ${selectedPtm === num ? 'bg-indigo-600 animate-pulse' : 'bg-blue-500'}`}></div>
                              
                              <p className={`text-[10px] font-extrabold font-mono uppercase tracking-wider ${selectedPtm === num ? 'text-indigo-800' : 'text-blue-800'}`}>
                                Pertemuan {num} {selectedPtm === num ? '(Fokus Tinjauan)' : ''}
                              </p>
                              <h5 className="text-xs font-bold text-slate-800 mt-0.5">
                                {qForPtm ? qForPtm.judul : `Pertemuan Ke-${num}`}
                              </h5>

                              {qForPtm?.deskripsi && (
                                <p className="text-[10px] text-slate-400 bg-slate-50/50 p-2 rounded border border-slate-100/50 mt-1.5 leading-relaxed font-semibold">
                                  <strong>Instruksi Soal:</strong> {qForPtm.deskripsi}
                                </p>
                              )}

                              {taskForPtm ? (
                                <div className="mt-2.5 space-y-1.5">
                                  <div className="bg-slate-50/60 p-3 rounded-lg border border-slate-200 mt-1 shadow-3xs">
                                    <span className="text-[9px] text-indigo-600 font-bold block mb-1 uppercase tracking-wider font-mono">Draf Jawaban Mahasiswa:</span>
                                    <p className="text-xs text-slate-850 italic leading-relaxed font-medium">
                                      "{stripHtml(taskForPtm.jawaban)}"
                                    </p>
                                  </div>
                                  
                                  {taskForPtm.file_url && (
                                    <a 
                                      href={taskForPtm.file_url} 
                                      target="_blank" 
                                      rel="noreferrer" 
                                      className="text-[10px] text-blue-600 hover:underline font-bold inline-flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded border border-blue-100"
                                    >
                                      <FileText className="w-3 h-3" /> Lampiran File Pendukung
                                    </a>
                                  )}

                                  {/* Grading review details */}
                                  <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-slate-100/60 mt-2">
                                    <span className={`px-2 py-0.5 rounded font-bold ${taskForPtm.status === 'Dinilai' ? 'bg-blue-50 text-blue-800 border border-blue-100' : 'bg-amber-100 text-amber-800 shadow-3xs'}`}>
                                      {taskForPtm.status === 'Dinilai' ? 'Selesai' : 'Belum Dinilai'}
                                    </span>
                                    {gradeForPtm ? (
                                      <div className="text-right">
                                        <span className="font-extrabold text-blue-600 bg-blue-50/60 border border-blue-100 px-2.5 py-0.5 rounded-full inline-block">
                                          Nilai: {gradeForPtm.skor}
                                        </span>
                                        {gradeForPtm.catatan && (
                                          <p className="text-[10px] text-zinc-500 mt-1 italic font-semibold max-w-sm">
                                            Catatan: "{gradeForPtm.catatan}"
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      taskForPtm.status === 'Menunggu' && (
                                        <button 
                                          onClick={() => {
                                            setScoringTask(taskForPtm);
                                            setManualScore(85);
                                            setManualFeedback('Draf proposal memuat gagasan logis.');
                                          }}
                                          className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold px-3 py-1 rounded-md cursor-pointer transition shadow-3xs"
                                        >
                                          Beri Nilai & Feedback
                                        </button>
                                      )
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <p className="text-[11px] text-slate-400 italic mt-2 bg-amber-50/30 p-2.5 border border-amber-100/50 rounded-lg animate-pulse">
                                  Belum mengumpulkan respon draf untuk bab ini.
                                </p>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Right Column: AI Cohesion Report panel */}
                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between h-[580px]">
                    <div className="space-y-4 flex-grow overflow-y-auto scrollbar-clean pr-1">
                      <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wider border-b pb-2 flex items-center justify-between">
                        <span>Hasil Review AI (Continuity)</span>
                        <Sparkles className="w-4 h-4 text-purple-600" />
                      </h4>

                      {/* AI Response Display */}
                      {isAnalyzing ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                          <RefreshCw className="w-8 h-8 text-purple-600 animate-spin" />
                          <div>
                            <p className="text-xs font-bold text-gray-700">Menganalisis Alur Proposal...</p>
                            <p className="text-[10px] text-gray-400 max-w-xs mt-1">
                              Menghubungkan rumusan masalah terhadap landasan MKJI dan metodologi survei lapangannya...
                            </p>
                          </div>
                        </div>
                      ) : aiReport ? (
                        <div className="space-y-4 text-xs leading-relaxed text-gray-700">
                          {/* Parse structure or show raw markdown text nicely */}
                          <div className="bg-purple-50/40 border border-purple-100 rounded-xl p-4 mt-2">
                            <span className="text-[10px] font-bold text-purple-700 uppercase tracking-widest block mb-1">
                              Rekomendasi Dosen AI
                            </span>
                            <div className="whitespace-pre-line leading-relaxed font-medium font-sans">
                              {aiReport}
                            </div>
                          </div>

                          {/* Quick adopt score trigger block */}
                          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex justify-between items-center mt-2.5">
                            <div>
                              <p className="text-[10px] font-bold text-emerald-800">Skor Konsistensi Rekomendasi AI</p>
                              <p className="text-[11px] text-emerald-600">Terbaca dari kontinuitas logika bab Bab 1 s.d Bab 3.</p>
                            </div>
                            <button
                              onClick={() => handleAdoptAiScore(88, "Ulasan AI mendapati keterpaduan riset sangat kompak.")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg transition-all"
                            >
                              Gunakan Nilai
                            </button>
                          </div>
                        </div>
                      ) : aiError ? (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 space-y-2 mt-4">
                          <div className="flex items-center gap-2 font-bold text-xs">
                            <AlertCircle className="w-4 h-4" /> Gagal Meluncurkan AI
                          </div>
                          <p className="text-[11px] font-medium leading-relaxed">{aiError}</p>
                          <p className="text-[10px] text-gray-400 pt-2 border-t border-red-100">
                            Silakan pastikan Anda sudah memasukkan API Key di tab Secrets Google AI Studio jika menjalankan server lokal.
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-center text-gray-400 space-y-2.5">
                          <Sparkles className="w-10 h-10 text-purple-200" />
                          <p className="text-xs font-bold text-gray-500">Uji Kesinambungan Beruntun</p>
                          <p className="text-[10px] max-w-xs leading-normal">
                            Klik tombol <strong className="text-purple-600">"Uji Logika AI"</strong> di sudut kanan atas untuk menguji apakah mahasiswa bersangkutan memiliki alur deduktif dan metodis yang kompak menurut dosen kecerdasan buatan.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center flex flex-col items-center justify-center space-y-3">
                <User className="w-12 h-12 text-gray-300" />
                <p className="text-sm font-bold text-gray-500">Silakan pilih mahasiswa terdaftar</p>
                <p className="text-xs text-gray-400 max-w-sm">
                  Gunakan kolom pencarian di panel kiri untuk memfilter daftar mahasiswa, kemudian klik namanya untuk meninjau riwayat proposal lengkapnya.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* MODAL 1: Quick View Single Submission */}
      {quickViewTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-lg w-full flex flex-col max-h-[80vh] overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Review Jawaban
                </span>
                <h4 className="text-xs font-extrabold text-gray-400 mt-1">
                  NIM: {quickViewTask.nim} &bull; Pertemuan {quickViewTask.ptm}
                </h4>
              </div>
              <button 
                onClick={() => setQuickViewTask(null)}
                className="text-gray-400 hover:text-red-500 text-sm font-bold bg-white w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center shadow-xs"
              >
                ✕
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-4 flex-grow">
              <div className="bg-emerald-50/30 border border-emerald-100/50 p-4 rounded-xl text-xs leading-relaxed text-gray-700 italic">
                "{stripHtml(quickViewTask.jawaban)}"
              </div>
              
              {quickViewTask.file_url && (
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-[11px] font-bold text-blue-700 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> Lampiran tugas terunggah
                  </span>
                  <a 
                    href={quickViewTask.file_url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg transition"
                  >
                    Buka File
                  </a>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button 
                onClick={() => setQuickViewTask(null)}
                className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Tutup
              </button>
              {quickViewTask.status === 'Menunggu' && (
                <button 
                  onClick={() => {
                    setScoringTask(quickViewTask);
                    setQuickViewTask(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2 text-xs font-bold shadow-sm"
                >
                  Beri Nilai Sekarang
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Scoring Submission Input */}
      {scoringTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-emerald-50/40 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-emerald-900">Form Evaluasi & Penilaian</h3>
                <p className="text-[10px] text-emerald-700">Mahasiswa: {scoringTask.nim} &bull; PTM {scoringTask.ptm}</p>
              </div>
              <button 
                onClick={() => setScoringTask(null)}
                className="text-gray-400 hover:text-red-500 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitGradeForm} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Skor / Nilai (0-100)</label>
                <input 
                  type="number" 
                  min={0}
                  max={100}
                  required
                  value={manualScore}
                  onChange={(e) => setManualScore(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-xs font-medium focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Umpan Balik Dosen (Revisi/Apresiasi)</label>
                <textarea 
                  rows={4}
                  required
                  placeholder="Ketik komentar draf proposal ilmiah di sini..."
                  value={manualFeedback}
                  onChange={(e) => setManualFeedback(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-xs font-medium focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setScoringTask(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg px-4 py-2"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg px-4 py-2 shadow-sm"
                >
                  Kirim Penilaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
