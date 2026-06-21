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
  AlertCircle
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
  onSaveAnnouncement: (konten: string, isActive: boolean) => Promise<void>;
  onImportStudents: (csvRows: string) => Promise<void>;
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
  onSaveAnnouncement,
  onImportStudents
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
                  {students.filter(s => s.nama.toLowerCase().includes(mhsSearch.toLowerCase()) || s.nim.includes(mhsSearch)).map((s) => (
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
                    const matchedStudent = students.find(s => s.nim === g.nim);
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
      {activeDosenTab === 'qna' && (
        <div className="space-y-4 animate-fade-in text-xs">
          <h3 className="text-sm font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            Media Tanya Jawab & Konsultasi Proposal
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {conversations.map((item) => {
              const matchedMhs = students.find(s => s.nim === item.nim);
              const isReplying = replyId === item.id;

              return (
                <div key={item.id} className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${item.status === 'Menunggu' ? 'bg-amber-50/40 border-amber-200' : 'bg-gray-50/50 border-gray-200/50'}`}>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-gray-700">{matchedMhs ? matchedMhs.nama : 'Unknown'} ({item.nim})</span>
                      <span className={`px-2 py-0.5 rounded font-bold ${item.status === 'Menunggu' ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-green-100 text-green-800'}`}>
                        {item.status === 'Menunggu' ? 'Belum Dijawab' : 'Sudah Dijawab'}
                      </span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-xs">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-0.5 font-mono">Tanya:</p>
                      <p className="font-semibold text-gray-700 leading-normal">"{item.pertanyaan}"</p>
                    </div>

                    {item.jawaban && (
                      <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 text-teal-800 leading-normal">
                        <p className="text-[10px] text-teal-600 font-bold uppercase mb-0.5 font-mono">Balas:</p>
                        <p className="font-medium">"{item.jawaban}"</p>
                      </div>
                    )}
                  </div>

                  <div>
                    {isReplying ? (
                      <form 
                        onSubmit={submitReply}
                        className="space-y-2 pt-2 border-t border-gray-100"
                      >
                        <textarea 
                          rows={3}
                          required
                          placeholder="Tuliskan respon/jawaban dosen pembimbing..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full border border-emerald-200 rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                        />
                        <div className="flex gap-2 justify-end">
                          <button 
                            type="button" 
                            onClick={() => setReplyId(null)}
                            className="text-gray-500 font-bold px-3 py-1.5 rounded-lg text-[11px]"
                          >
                            Batal
                          </button>
                          <button 
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-1.5 rounded-lg text-[11px] shadow-xs flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> Balas Konsul
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button 
                        onClick={() => {
                          setReplyId(item.id || null);
                          setReplyText(item.jawaban || '');
                        }}
                        className="text-emerald-700 hover:underline font-bold flex items-center gap-1 pt-2 border-t text-[11px] w-full"
                      >
                        <MessageCircle className="w-4 h-4" /> {item.status === 'Menunggu' ? 'Tulis Balasan Pembimbing' : 'Koreksi Balasan Sebelumnya'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
