/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import RichTextEditor from './RichTextEditor';
import { Mahasiswa, Materi, Soal, Nilai, Tugas, Konsultasi, Pengumuman } from '../types';
import { 
  Users, 
  BookOpen, 
  ClipboardList, 
  Award, 
  MessageSquare, 
  Megaphone,
  UserPlus,
  PlusCircle,
  Save,
  Trash2,
  Upload,
  Edit,
  X,
  Plus,
  Send,
  MessageCircle,
  AlertCircle,
  Search,
  Check,
  ChevronLeft
} from 'lucide-react';

interface DosenTabsProps {
  students: Mahasiswa[];
  materials: Materi[];
  questions: Soal[];
  grades: Nilai[];
  submissions: Tugas[];
  conversations: Konsultasi[];
  announcement: Pengumuman;
  activeDosenTab: 'mhs' | 'materi' | 'soal' | 'nilai' | 'qna' | 'pengumuman';
  onAddStudent: (student: Mahasiswa) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
  onAddMaterial: (material: Materi) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onAddQuestion: (soal: Soal) => Promise<void>;
  onDeleteQuestion: (id: string) => Promise<void>;
  onAddGrade: (nim: string, ptm: number, score: number, feedback: string) => Promise<void>;
  onDeleteGrade: (id: string) => Promise<void>;
  onReplyConsultation: (id: string, response: string) => Promise<void>;
  onLecturerAddConsultation?: (nim: string, text: string) => Promise<void>;
  onSaveAnnouncement: (konten: string, isActive: boolean) => Promise<void>;
  onImportStudents: (csvRows: string) => Promise<void>;
  dbMode?: 'supabase' | 'local';
}

export default function DosenTabs({
  students,
  materials,
  questions,
  grades,
  submissions,
  conversations,
  announcement,
  activeDosenTab,
  onAddStudent,
  onDeleteStudent,
  onAddMaterial,
  onDeleteMaterial,
  onAddQuestion,
  onDeleteQuestion,
  onAddGrade,
  onDeleteGrade,
  onReplyConsultation,
  onLecturerAddConsultation,
  onSaveAnnouncement,
  onImportStudents,
  dbMode
}: DosenTabsProps) {

  // Student form state
  const [studentId, setStudentId] = useState('');
  const [studentNim, setStudentNim] = useState('');
  const [studentNama, setStudentNama] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('mhs123');
  const [csvText, setCsvText] = useState('');

  // Material form state
  const [materialId, setMaterialId] = useState('');
  const [materialPtm, setMaterialPtm] = useState(1);
  const [materialFase, setMaterialFase] = useState('Fase 1: Fondasi');
  const [materialJudul, setMaterialJudul] = useState('');
  const [materialKonten, setMaterialKonten] = useState('');
  const [materialImage, setMaterialImage] = useState('');

  // Question form state
  const [soalId, setSoalId] = useState('');
  const [soalPtm, setSoalPtm] = useState(1);
  const [soalJudul, setSoalJudul] = useState('');
  const [soalDeskripsi, setSoalDeskripsi] = useState('');

  // Grade form state
  const [nilaiId, setNilaiId] = useState('');
  const [nilaiNim, setNilaiNim] = useState('');
  const [nilaiPtm, setNilaiPtm] = useState(1);
  const [nilaiSkor, setNilaiSkor] = useState(85);
  const [nilaiCatatan, setNilaiCatatan] = useState('');

  // QnA State
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  
  // WhatsApp Style QnA State
  const [activeChatNim, setActiveChatNim] = useState<string | null>(null);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<'all' | 'unanswered' | 'active'>('all');
  
  // Bulletin state
  const [bulletinText, setBulletinText] = useState(announcement?.konten || '');
  const [bulletinActive, setBulletinActive] = useState(announcement?.is_active || false);

  // Search local stats
  const [mhsSearch, setMhsSearch] = useState('');

  // Sync bulletin props once loaded
  React.useEffect(() => {
    if (announcement) {
      setBulletinText(announcement.konten);
      setBulletinActive(announcement.is_active);
    }
  }, [announcement]);

  // Reset reply states when active chat student changes
  React.useEffect(() => {
    setReplyId(null);
    setReplyText('');
  }, [activeChatNim]);

  // Handle addition of student
  async function submitStudent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await onAddStudent({
        id: studentId || undefined,
        nim: studentNim,
        nama: studentNama,
        email: studentEmail || null,
        password: studentPassword
      });
      alert("Data mahasiswa berhasil disimpan!");
      setStudentId('');
      setStudentNim('');
      setStudentNama('');
      setStudentEmail('');
      setStudentPassword('mhs123');
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // Handle addition of Syllabus Material
  async function submitMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!materialPtm || materialPtm < 1 || materialPtm > 16) {
      return alert("Pertemuan Ke- harus diisi di antara 1 dan 16!");
    }
    if (!materialFase || !materialFase.trim()) {
      return alert("Fase / Kategori tidak boleh kosong!");
    }
    if (!materialJudul || !materialJudul.trim()) {
      return alert("Judul Topik tidak boleh kosong!");
    }
    const cleanKonten = materialKonten.replace(/<[^>]*>?/gm, '').trim();
    if (!cleanKonten && !materialKonten.includes('<img') && !materialKonten.includes('<iframe')) {
      return alert("Konten panduan akademik tidak boleh kosong!");
    }
    try {
      await onAddMaterial({
        id: materialId || undefined,
        ptm: materialPtm,
        fase: materialFase,
        judul: materialJudul,
        konten: materialKonten,
        image_url: materialImage || undefined
      });
      alert("Materi berhasil disimpan!");
      setMaterialId('');
      setMaterialJudul('');
      setMaterialKonten('');
      setMaterialImage('');
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // Handle Question task
  async function submitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!soalPtm || soalPtm < 1 || soalPtm > 16) {
      return alert("Target Pertemuan Ke- harus diisi di antara 1 dan 16!");
    }
    if (!soalJudul || !soalJudul.trim()) {
      return alert("Judul Tugas tidak boleh kosong!");
    }
    const cleanDeskripsi = soalDeskripsi.replace(/<[^>]*>?/gm, '').trim();
    if (!cleanDeskripsi && !soalDeskripsi.includes('<img') && !soalDeskripsi.includes('<iframe')) {
      return alert("Petunjuk Pengisian / Deskripsi Soal tidak boleh kosong!");
    }
    try {
      await onAddQuestion({
        id: soalId || undefined,
        ptm: soalPtm,
        judul: soalJudul,
        deskripsi: soalDeskripsi
      });
      alert("Tugas/Soal berhasil disimpan!");
      setSoalId('');
      setSoalJudul('');
      setSoalDeskripsi('');
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // Handle grade manual save
  async function submitGrade(e: React.FormEvent) {
    e.preventDefault();
    if (!nilaiNim) return alert("Pilih Nim mahasiswa terlebih dahulu!");
    try {
      await onAddGrade(nilaiNim, nilaiPtm, nilaiSkor, nilaiCatatan);
      alert("Nilai berhasil disimpan!");
      setNilaiId('');
      setNilaiNim('');
      setNilaiCatatan('');
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // Handle reply consultation
  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyId || !replyText.trim()) return;
    try {
      await onReplyConsultation(replyId, replyText);
      alert("Balasan konsultasi terkirim!");
      setReplyId(null);
      setReplyText('');
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // Handle Bulletin save
  async function submitBulletin(e: React.FormEvent) {
    e.preventDefault();
    try {
      await onSaveAnnouncement(bulletinText, bulletinActive);
      alert("Pengumuman berhasil diperbarui!");
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  }

  // CSV importer helper
  async function triggerCsvImport() {
    if (!csvText.trim()) return alert("Masukkan teks CSV terlebih dahulu!");
    try {
      await onImportStudents(csvText);
      alert("Roster massal berhasil diimport!");
      setCsvText('');
    } catch (err: any) {
      alert("Gagal mengimport CSV: " + err.message);
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      {/* Tab Panel 1: Manage Students */}
      {activeDosenTab === 'mhs' && (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Creator form */}
          <div className="lg:col-span-1 space-y-4 bg-slate-50/50 p-5 rounded-xl border border-slate-200/75 h-fit">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2 font-sans">
              <UserPlus className="w-4 h-4 text-blue-600" />
              {studentId ? 'Perbarui Mahasiswa' : 'Tambah Mahasiswa'}
            </h3>
            
            <form onSubmit={submitStudent} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono">NIM</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: 20240101"
                  value={studentNim}
                  onChange={(e) => setStudentNim(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nama sesuai roster"
                  value={studentNama}
                  onChange={(e) => setStudentNama(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono">Email Akademik</label>
                <input 
                  type="email" 
                  placeholder="email@amni.ac.id"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono">Password</label>
                <input 
                  type="text" 
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              <div className="flex gap-1.5 pt-2">
                <button 
                  type="submit"
                  className="flex-grow bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition shadow-md flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Simpan
                </button>
                {studentId && (
                  <button 
                    type="button"
                    onClick={() => {
                      setStudentId('');
                      setStudentNim('');
                      setStudentNama('');
                      setStudentEmail('');
                      setStudentPassword('mhs123');
                    }}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs p-2.5 rounded-xl transition"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {/* Mass CSV Roster Section */}
            <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
              <h4 className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-blue-500" /> Import Massal (CSV)
              </h4>
              <p className="text-[9px] text-gray-400">Format: NIM;Nama;Email;Password (Pemisah Titik Koma)</p>
              <textarea 
                rows={3}
                placeholder="20240106;Ahmad Ridwan;ahmad@amni.ac.id;password&#10;20240107;Rosa Linda;rosa@amni.ac.id;password"
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-2 text-[10px] font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
              />
              <button 
                onClick={triggerCsvImport}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs p-2 rounded-xl transition flex items-center justify-center gap-1"
              >
                Kirim Bulk Roster
              </button>
            </div>
          </div>

          {/* Student Directory */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                Roster Mahasiswa Terdaftar ({students.length})
              </h3>
              
              <input 
                type="text" 
                placeholder="Saring roster..."
                value={mhsSearch}
                onChange={(e) => setMhsSearch(e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 w-44"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-600">
                <thead className="bg-gray-50 text-[10px] uppercase text-gray-400 font-bold border-b rounded-t-xl">
                  <tr>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Nama Mahasiswa</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Default Sandi</th>
                    <th className="px-4 py-3 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.filter(s => s.nama.toLowerCase().includes(mhsSearch.toLowerCase()) || String(s.nim).includes(mhsSearch)).map((s) => (
                    <tr key={s.nim} className="hover:bg-gray-50/50 transition">
                      <td className="px-4 py-3 font-mono font-bold text-gray-800">{s.nim}</td>
                      <td className="px-4 py-3 font-semibold">{s.nama}</td>
                      <td className="px-4 py-3 text-gray-400">{s.email || '-'}</td>
                      <td className="px-4 py-3 font-mono text-gray-400">{s.password || 'mhs123'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button 
                            onClick={() => {
                              setStudentId(s.id || '');
                              setStudentNim(s.nim);
                              setStudentNama(s.nama);
                              setStudentEmail(s.email || '');
                              setStudentPassword(s.password || 'mhs123');
                            }}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm(`Yakin ingin mengeluarkan ${s.nama} dari roster Metopel?`)) {
                                await onDeleteStudent(s.id || '');
                              }
                            }}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel 2: Manege Syllabus (Materi) */}
      {activeDosenTab === 'materi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-1 bg-gray-50/50 p-5 rounded-2xl border border-gray-200/60 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 border-b pb-2">
              <BookOpen className="w-4 h-4 text-teal-600" />
              Kelola Pertemuan RPS
            </h3>

            <form onSubmit={submitMaterial} className="space-y-3 text-xs text-gray-600">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Pertemuan Ke-</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={16}
                    value={materialPtm}
                    onChange={(e) => setMaterialPtm(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Fase / Kategori</label>
                  <input 
                    type="text" 
                    placeholder="Fase 1: Kualitatif"
                    value={materialFase}
                    onChange={(e) => setMaterialFase(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Judul Topik</label>
                <input 
                  type="text" 
                  placeholder="Model Evaluasi Volume Simpang..."
                  value={materialJudul}
                  onChange={(e) => setMaterialJudul(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Gambar Cover (URL)</label>
                <input 
                  type="url" 
                  placeholder="https://images.unsplash.com/photo-..."
                  value={materialImage}
                  onChange={(e) => setMaterialImage(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Konten Panduan Akademik</label>
                <RichTextEditor 
                  value={materialKonten}
                  onChange={setMaterialKonten}
                  placeholder="Masukkan pedoman teori disini..."
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="submit"
                  className="flex-grow bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-md transition flex items-center justify-center gap-1"
                >
                  <Save className="w-4 h-4" /> Simpan Materi
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              Syllabus Pertemuan (RPS)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((m, idx) => (
                <div key={m.id || `m-${m.ptm}-${idx}`} className="bg-gray-50/50 border border-gray-200/50 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
                  {m.image_url && <img src={m.image_url} alt="Cover" className="w-full h-32 object-cover" />}
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-100">
                        {m.fase}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-teal-600">
                        PTM {m.ptm}
                      </span>
                    </div>

                    <h4 className="text-xs font-extrabold text-gray-800 leading-snug">{m.judul}</h4>
                    <p className="text-[10px] text-gray-400 line-clamp-2">{m.konten.replace(/<[^>]*>?/gm, '')}</p>
                  </div>

                  <div className="bg-gray-100/50 px-4 py-2 border-t flex justify-end gap-2 text-[10px]">
                    <button 
                      onClick={() => {
                        setMaterialId(m.id || '');
                        setMaterialPtm(m.ptm);
                        setMaterialFase(m.fase);
                        setMaterialJudul(m.judul);
                        setMaterialKonten(m.konten);
                        setMaterialImage(m.image_url || '');
                      }}
                      className="text-blue-600 hover:underline font-bold"
                    >
                      Koreksi
                    </button>
                    <button 
                      onClick={async () => {
                        if (confirm(`Hapus materi PTM ${m.ptm} dari database?`)) {
                          await onDeleteMaterial(m.id || '');
                        }
                      }}
                      className="text-red-500 hover:underline font-bold"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel 3: Manage Assignments (Soal) */}
      {activeDosenTab === 'soal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-1 bg-gray-50/50 p-5 rounded-2xl border border-gray-200/60 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 border-b pb-2">
              <ClipboardList className="w-4 h-4 text-emerald-600" />
              Buat Tugas Baru
            </h3>

            <form onSubmit={submitQuestion} className="space-y-3 text-xs text-gray-600">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Target Pertemuan Ke-</label>
                <input 
                  type="number" 
                  min={1} 
                  max={16}
                  value={soalPtm}
                  onChange={(e) => setSoalPtm(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Judul Tugas</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Menulis Bab II Tinjauan Pustaka"
                  value={soalJudul}
                  onChange={(e) => setSoalJudul(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Petunjuk Pengisian / Deskripsi Soal</label>
                <RichTextEditor 
                  value={soalDeskripsi}
                  onChange={setSoalDeskripsi}
                  placeholder="Tuliskan petunjuk operasional pengisian dan target esai di sini..."
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-md transition flex items-center justify-center gap-1"
              >
                <Save className="w-4 h-4" /> Publikasikan Tugas
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              Daftar Tugas Berkesinambungan ({questions.length})
            </h3>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={q.id || `q-${q.ptm}-${idx}`} className="p-4 bg-gray-50 border border-gray-200/50 rounded-2xl flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        PTM {q.ptm}
                      </span>
                      <h4 className="text-xs font-extrabold text-gray-800">{q.judul}</h4>
                    </div>
                    <div 
                      className="text-[11px] text-gray-600 mt-2 font-medium prose max-w-none"
                      dangerouslySetInnerHTML={{ __html: q.deskripsi }}
                    />
                  </div>

                  <div className="flex gap-2 text-xs ml-4">
                    <button 
                      onClick={() => {
                        setSoalId(q.id || '');
                        setSoalPtm(q.ptm);
                        setSoalJudul(q.judul);
                        setSoalDeskripsi(q.deskripsi);
                      }}
                      className="text-blue-500 hover:underline"
                    >
                      Ubah
                    </button>
                    <button 
                      onClick={async () => {
                        if (confirm(`Yakin ingin membatalkan tugas PTM ${q.ptm}?`)) {
                          await onDeleteQuestion(q.id || '');
                        }
                      }}
                      className="text-red-500 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel 4: Manage Grades (Nilai) */}
      {activeDosenTab === 'nilai' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-1 bg-gray-50/50 p-5 rounded-2xl border border-gray-200/60 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 border-b pb-2">
              <Award className="w-4 h-4 text-emerald-600" />
              Input Nilai Manual
            </h3>

            <form onSubmit={submitGrade} className="space-y-3 text-xs text-gray-600">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Mahasiswa (Roster)</label>
                <select 
                  required
                  value={nilaiNim}
                  onChange={(e) => setNilaiNim(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none bg-white font-semibold cursor-pointer"
                >
                  <option value="">Pilih Mahasiswa...</option>
                  {students.map(s => <option key={s.nim} value={s.nim}>{s.nama} ({s.nim})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Pertemuan</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={16}
                    required
                    value={nilaiPtm}
                    onChange={(e) => setNilaiPtm(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Skor Akhir (0-100)</label>
                  <input 
                    type="number" 
                    min={0} 
                    max={100}
                    required
                    value={nilaiSkor}
                    onChange={(e) => setNilaiSkor(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl p-2 focus:outline-none bg-white font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Saran / Catatan Evaluatif</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Ketik komentar draf proposal..."
                  value={nilaiCatatan}
                  onChange={(e) => setNilaiCatatan(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2 text-xs font-semibold focus:outline-none bg-white leading-relaxed"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-md transition flex items-center justify-center gap-1"
              >
                <Save className="w-4 h-4" /> Simpan Nilai
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 border-b pb-2">
              Rekapitulasi Nilai Angka Proposal ({grades.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-600">
                <thead className="bg-gray-50 text-[10px] uppercase text-gray-400 font-bold border-b">
                  <tr>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3 text-center">PTM</th>
                    <th className="px-4 py-3 text-center">Skor</th>
                    <th className="px-4 py-3">Ulasan Catatan Dosen</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {grades.map((g) => {
                    const matchedStudent = students.find(s => String(s.nim).trim() === String(g.nim).trim());
                    return (
                      <tr key={g.id} className="hover:bg-gray-50/40 transition">
                        <td className="px-4 py-3 font-mono font-bold text-gray-800">{g.nim}</td>
                        <td className="px-4 py-3 font-semibold">{matchedStudent ? matchedStudent.nama : 'Unknown'}</td>
                        <td className="px-4 py-3 text-center font-bold text-teal-600">Sesi {g.ptm}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-emerald-50 text-emerald-800 font-extrabold py-0.5 px-2 rounded border border-emerald-100">
                            {g.skor}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate" title={g.catatan}>{g.catatan}</td>
                        <td className="px-4 py-3 text-right">
                          <button 
                            onClick={async () => {
                              if (confirm(`Hapus entri nilai NIM ${g.nim} pada PTM ${g.ptm}?`)) {
                                await onDeleteGrade(g.id || '');
                              }
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel 5: Consultations / Messages (QnA) */}
      {activeDosenTab === 'qna' && (() => {
        // Find if there are orphan conversations (conversations with NIM not present in students list)
        const activeStudentNims = new Set(students.map(s => s && s.nim ? String(s.nim).trim() : '').filter(Boolean));
        const uniqueNimsInConsultations = Array.from(new Set(conversations.map(c => c && c.nim ? String(c.nim).trim() : '').filter(Boolean)));
        const orphanNims = uniqueNimsInConsultations.filter(nim => nim && !activeStudentNims.has(nim));

        const consolidatedStudents = [
          ...students.filter(s => s && s.nim),
          ...orphanNims.map(nim => ({
            id: `orphan-${nim}`,
            nim: nim,
            test: true,
            nama: `Mahasiswa No-Roster (NIM: ${nim})`,
            email: `nim-${nim}@mhs.ac.id`,
            password: '123'
          }))
        ];

        // Group and sort students for the chat list
        const studentChats = consolidatedStudents.map(student => {
          const studentMessages = conversations.filter(c => c && c.nim && student && student.nim && String(c.nim).trim() === String(student.nim).trim());
          const pendingCount = studentMessages.filter(c => c && c.status === 'Menunggu').length;
          
          let latestTime = 0;
          let latestText = '';
          if (studentMessages.length > 0) {
            const sortedMsgs = [...studentMessages].sort((a, b) => {
              const tA = a.created_at ? new Date(a.created_at).getTime() : 0;
              const tB = b.created_at ? new Date(b.created_at).getTime() : 0;
              return tB - tA;
            });
            const latest = sortedMsgs[0];
            latestTime = latest && latest.created_at ? new Date(latest.created_at).getTime() : 0;
            latestText = latest && latest.pertanyaan ? latest.pertanyaan : '';
          }
          
          return {
            student,
            messages: studentMessages,
            pendingCount,
            latestTime,
            latestText
          };
        }).filter(chat => {
          if (!chat || !chat.student) return false;
          const studentNama = chat.student.nama || '';
          const studentNim = chat.student.nim || '';
          const matchSearch = 
            studentNama.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
            String(studentNim).includes(chatSearchQuery);
            
          if (!matchSearch) return false;
          
          if (chatFilter === 'unanswered') {
            return chat.pendingCount > 0;
          }
          if (chatFilter === 'active') {
            return chat.messages.length > 0;
          }
          return true; // 'all' filter
        }).sort((a, b) => {
          if (!a || !b) return 0;
          // Priority 1: Has pending count (more pending at the top)
          if (a.pendingCount !== b.pendingCount) {
            return b.pendingCount - a.pendingCount;
          }
          // Priority 2: Has messages vs no messages
          if (a.messages.length > 0 && b.messages.length === 0) return -1;
          if (a.messages.length === 0 && b.messages.length > 0) return 1;
          
          // Priority 3: Latest message timestamp
          if (a.messages.length > 0 && b.messages.length > 0) {
            return b.latestTime - a.latestTime;
          }
          // Default: Name alignment
          const nameA = a.student.nama || '';
          const nameB = b.student.nama || '';
          return nameA.localeCompare(nameB);
        });

        const activeChat = activeChatNim ? studentChats.find(c => c && c.student && c.student.nim && String(c.student.nim).trim() === String(activeChatNim).trim()) || null : null;
        const currentActiveNim = activeChat ? activeChat.student.nim : null;

        // Colors preset generator for avatars based on name letters
        const getAvatarBg = (name: string) => {
          const safeName = name || 'M';
          const char = safeName.charCodeAt(0) || 0;
          const colors = [
            'bg-slate-500', 'bg-blue-600', 'bg-emerald-600', 'bg-indigo-600', 
            'bg-amber-600', 'bg-red-600', 'bg-teal-600', 'bg-indigo-500', 'bg-purple-600'
          ];
          return colors[char % colors.length];
        };

        return (
          <div className="space-y-4 animate-fade-in text-xs">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b pb-3 shrink-0">
              <div>
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  Forum QnA & Konsultasi Proposal Mahasiswa (WhatsApp Style)
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Balas bimbingan draf proposal dan respon kendala metodologi per nama mahasiswa.</p>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setChatFilter('all')}
                  className={`px-3 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wider transition ${chatFilter === 'all' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setChatFilter('unanswered')}
                  className={`px-3 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wider transition flex items-center gap-1 ${chatFilter === 'unanswered' ? 'bg-amber-500 text-white shadow-3xs' : 'text-amber-600 hover:text-amber-700'}`}
                >
                  Belum Dijawab
                  {conversations.filter(c => c.status === 'Menunggu').length > 0 && (
                    <span className="bg-white text-amber-600 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black leading-none">
                      {conversations.filter(c => c.status === 'Menunggu').length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setChatFilter('active')}
                  className={`px-3 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wider transition ${chatFilter === 'active' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Ada Riwayat
                </button>
              </div>
            </div>

            {dbMode === 'local' && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-[11px] leading-relaxed flex items-start gap-2.5 shadow-3xs">
                <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold block mb-0.5">💡 Tip Sinkronisasi (Mode Sandbox Aktif):</span>
                  Anda saat ini berada dalam <strong>Mode Sandbox Offline</strong>. Semua data konsultasi disimpan secara lokal pada peramban web masing-masing. Untuk menerima pertanyaan baru dan berkonsultasi secara seketika (real-time) dengan mahasiswa di komputer yang berbeda, pastikan Dosen dan Mahasiswa mengeklik tombol <strong>Hubungkan Database Supabase</strong> di panel status atas!
                </div>
              </div>
            )}

            {/* Main messenger container with double column */}
            <div className="grid grid-cols-1 md:grid-cols-12 bg-white rounded-2xl border border-slate-200/80 h-[calc(100vh-280px)] min-h-[500px] max-h-[720px] overflow-hidden shadow-3xs">
              
              {/* LEFT SIDEBAR: Student List (NIM & Name chat threads) */}
              <div className={`${activeChat ? 'hidden md:flex' : 'flex'} md:col-span-4 border-r border-slate-200 flex flex-col h-full bg-slate-50/50`}>
                {/* Search header inside sidebar */}
                <div className="p-3 border-b border-slate-200 bg-white shrink-0">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Cari nama atau NIM..."
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 pl-8 pr-3 py-1.5 text-xs rounded-xl border-none focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                {/* List items scroll area */}
                <div className="flex-1 overflow-y-auto scrollbar-clean divide-y divide-slate-100">
                  {studentChats.length === 0 ? (
                    <div className="text-center py-12 px-3 text-slate-400">
                      <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                      <p className="font-bold">Tidak ada mahasiswa.</p>
                      <p className="text-[10px] text-slate-400">Coba ubah kata kunci pencarian atau filter tab.</p>
                    </div>
                  ) : (
                    studentChats.map((chat) => {
                      const isActive = chat.student && chat.student.nim && String(chat.student.nim).trim() === String(currentActiveNim).trim();
                      const hasMessages = chat.messages.length > 0;
                      const safeName = chat.student.nama || 'Mahasiswa';
                      const initials = safeName.split(' ').filter(Boolean).map(n => n[0] || 'M').slice(0, 2).join('').toUpperCase();
                      
                      return (
                        <button
                          key={chat.student.nim}
                          onClick={() => {
                            setActiveChatNim(chat.student.nim);
                            setReplyId(null);
                            setReplyText('');
                          }}
                          className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors ${isActive ? 'bg-emerald-50 border-r-4 border-emerald-600' : 'bg-white hover:bg-slate-50'}`}
                        >
                          {/* Student Avatar */}
                          <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-white font-extrabold text-[11px] ${getAvatarBg(safeName)}`}>
                            {initials}
                          </div>

                          {/* Student Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-0.5">
                              <h4 className="font-black text-slate-800 text-xs truncate uppercase">{safeName}</h4>
                              <span className="text-[9px] text-slate-400 font-bold font-mono shrink-0">{chat.student.nim}</span>
                            </div>

                            {/* Latest text snippet */}
                            <p className="text-[10px] text-slate-400 font-semibold truncate leading-tight">
                              {chat.pendingCount > 0 ? (
                                <span className="text-amber-600 font-extrabold">
                                  Menunggu balasan: "{chat.latestText}"
                                </span>
                              ) : hasMessages ? (
                                chat.latestText
                              ) : (
                                <span className="text-slate-300 italic font-normal">Belum ada percakapan konsultasi</span>
                              )}
                            </p>
                          </div>

                          {/* Unread Questions counter box */}
                          {chat.pendingCount > 0 && (
                            <span className="bg-amber-500 text-white font-extrabold min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9px] px-1.5 shrink-0 align-middle">
                              {chat.pendingCount}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* RIGHT SPLASH / CHAT AREA: Message Thread with WhatsApp UI */}
              <div className={`${activeChat ? 'flex' : 'hidden md:flex'} md:col-span-8 flex flex-col h-full bg-[#f8f9fa] relative`}>
                
                {!activeChat ? (
                  // Splash background (no active student selected)
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-emerald-600 shadow-3xs">
                      <MessageSquare className="w-8 h-8" />
                    </div>
                    <h4 className="text-sm font-black text-slate-700">Forum Tanya Jawab & Konsultasi Metopel</h4>
                    <p className="text-xs text-slate-400 max-w-sm mt-1.5 font-medium leading-relaxed">
                      Silakan pilih salah satu mahasiswa di daftar sebelah kiri untuk melihat riwayat obrolan konsultasi draf proposal, menjawab pertanyaan baru, atau memberikan masukan akademik.
                    </p>
                    <div className="mt-4 px-3 py-1.5 bg-emerald-50 rounded-xl border border-dashed border-emerald-200 text-[11px] text-emerald-800 font-bold">
                      Gunakan tab filter di atas untuk melihat tugas konsultasi yang belum dibalas!
                    </div>
                  </div>
                ) : (
                  // Chat interface
                  <>
                    {/* Active student top header bar */}
                    <div className="p-3.5 bg-white border-b border-slate-200 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-3">
                        {/* Mobile back button */}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChatNim(null);
                          }}
                          className="md:hidden flex items-center justify-center p-1.5 -ml-1 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-250 rounded-lg cursor-pointer mr-0.5"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-[10px] ${getAvatarBg(activeChat.student.nama || 'Mahasiswa')}`}>
                          {(activeChat.student.nama || 'Mahasiswa').split(' ').filter(Boolean).map(n => n[0] || 'M').slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-800 text-xs uppercase leading-tight">{activeChat.student.nama || 'Mahasiswa'}</h4>
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                            NIM: <span className="font-mono text-indigo-700 font-extrabold">{activeChat.student.nim}</span> &bull; {activeChat.student.email || 'Email tidak tercantum'}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${activeChat.pendingCount > 0 ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-emerald-100 text-emerald-800'}`}>
                          {activeChat.pendingCount > 0 ? `${activeChat.pendingCount} Pertanyaan Baru` : 'Semua Terjawab'}
                        </span>
                      </div>
                    </div>

                    {/* Chat Messages flow stream */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-clean bg-[#efeae2]/40" style={{ backgroundImage: "radial-gradient(#10b98108 1.5px, transparent 1.5px)", backgroundSize: "20px 20px" }}>
                      
                      {activeChat.messages.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                          <MessageCircle className="w-12 h-12 text-slate-200 mx-auto" strokeWidth={1.5} />
                          <p className="font-bold text-slate-500 mt-2">Belum ada riwayat pesan.</p>
                          <p className="text-[10px] text-slate-400 max-w-xs mx-auto mt-0.5">Mahasiswa ini belum mengajukan pertanyaan apapun di portal konsultasi akademik mereka.</p>
                        </div>
                      ) : (
                        activeChat.messages.map((msg, index) => {
                          const isReplyingThis = replyId === msg.id;
                          
                          return (
                            <div key={msg.id || `msg-${index}`} className="space-y-2 animate-fade-in">
                              
                              {/* Left Bubble (Student Question) */}
                              {msg.pertanyaan !== "Bimbingan / Masukan Dosen" && (
                                <div className="flex justify-start items-start gap-1.5">
                                  <div className="bg-white p-3.5 rounded-2xl rounded-tl-xs shadow-3xs max-w-[85%] border border-slate-200/50 text-xs">
                                    <div className="flex justify-between items-center gap-4 mb-1 text-[8px] font-bold text-indigo-600 font-mono tracking-wider uppercase">
                                      <span>Kendala Mahasiswa</span>
                                      {msg.created_at && (
                                        <span className="text-gray-400">
                                          {new Date(msg.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-semibold text-slate-800 leading-normal mb-1.5 select-text">
                                      "{msg.pertanyaan}"
                                    </p>
                                    
                                    {/* Reply label if unanswered */}
                                    {msg.status === 'Menunggu' && !msg.jawaban && (
                                      <div className="mt-1 flex items-center justify-between">
                                        <span className="bg-amber-100 text-amber-800 font-bold text-[9px] px-2 py-0.5 rounded border border-amber-200">
                                          Butuh Balasan
                                        </span>
                                        <button
                                          onClick={() => {
                                            setReplyId(msg.id || null);
                                            setReplyText('');
                                          }}
                                          className="text-emerald-700 hover:text-emerald-900 font-extrabold text-[9px] flex items-center gap-0.5 cursor-pointer"
                                        >
                                          <Send className="w-2.5 h-2.5" /> Jawab Sekarang
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Right Bubble (Lecturer Response) */}
                              {msg.jawaban ? (
                                <div className="flex justify-end items-start gap-1.5">
                                  <div className="bg-emerald-600 p-3.5 rounded-2xl rounded-tr-xs text-white max-w-[85%] shadow-3xs text-xs">
                                    <div className="flex justify-between items-center gap-4 mb-1 text-[8px] font-black text-emerald-200 uppercase tracking-widest font-mono">
                                      <span>Dosen Pembimbing (Anda)</span>
                                      <span className="text-emerald-300 font-bold">TERKIRIM</span>
                                    </div>
                                    <p className="font-semibold leading-normal mb-1.5 text-white select-text">
                                      {msg.jawaban}
                                    </p>
                                    
                                    <div className="text-right">
                                      <button
                                        onClick={() => {
                                          setReplyId(msg.id || null);
                                          setReplyText(msg.jawaban || '');
                                        }}
                                        className="text-emerald-200 hover:text-white font-extrabold text-[9px] tracking-wide uppercase underline cursor-pointer"
                                      >
                                        Ubah / Edit Balasan
                                      </button>
                                    </div>
                                  </div>
                                  <div className="w-5 h-5 bg-emerald-700 rounded-full flex items-center justify-center text-white font-black text-[8px] mt-1 shadow-3xs">
                                    DS
                                  </div>
                                </div>
                              ) : null}

                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Bottom quick chat reply field for active student (WhatsApp style shortcut) */}
                    {activeChat && (
                      <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                        {replyId ? (() => {
                          const replyingItem = activeChat.messages.find(c => c.id === replyId);
                          const isEditMode = replyingItem?.jawaban ? true : false;
                          return (
                            <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-250 text-[10px] text-emerald-800 font-semibold mb-2 leading-normal flex justify-between items-center gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="shrink-0 font-black px-1.5 py-0.5 bg-emerald-600 text-white rounded text-[8px] uppercase">
                                  {isEditMode ? 'EDIT BALASAN' : 'MEMBALAS'}
                                </span>
                                <span className="truncate">
                                  {isEditMode 
                                    ? `Mengubah jawaban untuk kendala: "${replyingItem?.pertanyaan}"` 
                                    : `Membalas kendala: "${replyingItem?.pertanyaan}"`
                                  }
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyId(null);
                                  setReplyText('');
                                }}
                                className="text-rose-600 font-extrabold hover:underline shrink-0 uppercase tracking-wider text-[8px] cursor-pointer flex items-center gap-0.5"
                              >
                                <X className="w-3 h-3" /> BATAL
                              </button>
                            </div>
                          );
                        })() : activeChat.pendingCount > 0 ? (
                          <div className="bg-amber-50 rounded-xl p-2 border border-amber-200/70 text-[10px] text-amber-800 font-semibold mb-2 leading-normal flex justify-between items-center gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="shrink-0 font-black px-1.5 py-0.5 bg-amber-500 text-white rounded text-[8px]">AUTO-REPLY</span>
                              <span>Akan langsung membalas pertanyaan lama mahasiswa: <strong className="font-extrabold">"{activeChat.messages.find(c => c.status === 'Menunggu')?.pertanyaan}"</strong></span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const pendingItem = activeChat.messages.find(c => c.status === 'Menunggu');
                                if (pendingItem) {
                                  setReplyId(pendingItem.id || null);
                                  setReplyText('');
                                }
                              }}
                              className="text-emerald-700 font-extrabold underline shrink-0 hover:text-emerald-950 uppercase tracking-wider text-[9px] cursor-pointer"
                            >
                              Fokus Membalas
                            </button>
                          </div>
                        ) : (
                          <div className="bg-teal-50 rounded-xl p-2 border border-teal-200/70 text-[10px] text-teal-800 font-semibold mb-2 leading-normal flex items-center gap-1.5">
                            <span className="shrink-0 font-black px-1.5 py-0.5 bg-teal-600 text-white rounded text-[8px]">KONSULTASI AKTIF</span>
                            <span>Kirim masukan atau catatan bimbingan proposal baru seputar draf/metodologi.</span>
                          </div>
                        )}
                        
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!replyText.trim()) return;

                            if (replyId) {
                              onReplyConsultation(replyId, replyText)
                                .then(() => {
                                  alert("Balasan berhasil disimpan/diperbarui!");
                                  setReplyText('');
                                  setReplyId(null);
                                })
                                .catch(err => alert("Gagal mengirim balasan: " + err.message));
                            } else {
                              const pendingItem = activeChat.messages.find(c => c.status === 'Menunggu');
                              if (activeChat.pendingCount > 0 && pendingItem) {
                                onReplyConsultation(pendingItem.id || '', replyText)
                                  .then(() => {
                                    alert("Balasan bimbingan terkirim!");
                                    setReplyText('');
                                    setReplyId(null);
                                  })
                                  .catch(err => alert("Gagal mengirim balasan: " + err.message));
                              } else {
                                if (onLecturerAddConsultation) {
                                  onLecturerAddConsultation(activeChat.student.nim, replyText)
                                    .then(() => {
                                      alert("Pesan/masukan bimbingan berhasil terkirim!");
                                      setReplyText('');
                                      setReplyId(null);
                                    })
                                    .catch(err => alert("Gagal mengirim pesan: " + err.message));
                                } else {
                                  alert("Fitur inisiasi pesan belum didukung.");
                                }
                              }
                            }
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            required
                            placeholder="Ketik balasan atau catatan bimbingan ke mahasiswa..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800"
                          />
                          <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition duration-150 flex items-center justify-center shrink-0 cursor-pointer shadow-3xs"
                            title="Kirim balasan"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Tab Panel 6: Announcements Bulletins */}
      {activeDosenTab === 'pengumuman' && (
        <form onSubmit={submitBulletin} className="space-y-6 max-w-xl animate-fade-in">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-600" />
              Kelola Pengumuman LMS
            </h3>
            <p className="text-xs text-gray-400">Pengumuman akan langsung tampil di halaman login mahasiswa sebelum mereka memasuki sistem.</p>
          </div>

          <div className="space-y-3">
            <textarea 
              rows={5}
              placeholder="Contoh: Kuliah Pengganti Metopel Pertemuan 4 dilaksanakan daring hari sabtu..."
              value={bulletinText}
              onChange={(e) => setBulletinText(e.target.value)}
              className="w-full border border-gray-200 rounded-2xl p-4 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none bg-white leading-relaxed"
            />

            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex justify-between items-center">
              <div>
                <p className="text-xs font-extrabold text-gray-700">Publikasikan Pengumuman</p>
                <p className="text-[10px] text-gray-400">Nyalakan saklar untuk menampilkan pesan ini di pintu masuk mahasiswa.</p>
              </div>
              <input 
                type="checkbox" 
                checked={bulletinActive}
                onChange={(e) => setBulletinActive(e.target.checked)}
                className="w-10 h-5 accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs p-3 px-5 rounded-xl shadow-md transition"
          >
            Simpan Pengumuman
          </button>
        </form>
      )}
    </div>
  );
}
