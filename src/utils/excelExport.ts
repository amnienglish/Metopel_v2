/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Mahasiswa, Tugas, Soal, Nilai } from '../types';

/**
 * Utility to strip HTML tags cleanly to get pure text for analysis/Excel
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  // Remove HTML tags
  let doc = html.replace(/<[^>]*>?/gm, ' ');
  // Replace multiple spaces or newlines with simplified spacing
  doc = doc.replace(/\s+/g, ' ').trim();
  return doc;
}

/**
 * Format a string to be safe inside CSV cells
 */
function escapeCsvCell(text: string): string {
  if (!text) return '';
  // Strip HTML and escape double quotes
  const clean = stripHtml(text)
    .replace(/"/g, '""') // Escape double quotes for CSV
    .replace(/\r?\n|\r/g, ' '); // Inline newlines to avoid row breaks in CSV cell
  return `"${clean}"`;
}

/**
 * Exports all students' continuous chronological answers into a structured CSV formatted for Excel
 */
export function exportAllStudentsToCsv(
  students: Mahasiswa[],
  tasks: Tugas[],
  questions: Soal[]
): void {
  // Sort meetings to ensure chronological order
  const activePtms = [...new Set(questions.map((q) => q.ptm))].sort((a, b) => a - b);
  const maxPtm = activePtms.length > 0 ? Math.max(...activePtms) : 16;
  const ptmRange = Array.from({ length: maxPtm }, (_, i) => i + 1);

  // CSV Headers: NIM, Nama, Progress, ..., PTM 1, PTM 2, ..., Combined Complete Manuscript
  const headers = [
    'NIM',
    'Nama Mahasiswa',
    'Email',
    'Tugas Terisi',
    'Progress (%)',
    ...ptmRange.map((num) => `PTM ${num}`),
    'Naskah Terintegrasi (Chapter 1-3)'
  ];

  let csvRows = [];
  csvRows.push(headers.join(';')); // Use semicolon for seamless opening in standard Excel

  students.forEach((mhs) => {
    const studentTasks = tasks.filter((t) => String(t.nim) === String(mhs.nim));
    const completedCount = studentTasks.length;
    const progressPercent = maxPtm > 0 ? Math.round((completedCount / maxPtm) * 100) : 0;

    // Retrieve answers per meeting
    const ptmAnswers = ptmRange.map((num) => {
      const task = studentTasks.find((t) => t.ptm === num);
      return task ? task.jawaban : '';
    });

    // Create a chronological combined manuscript formatted for AI prompt loading
    let continuousManuscript = `=== NASKAH PENELITIAN KESINAMBUNGAN ===\\n`;
    continuousManuscript += `Nama: ${mhs.nama} (${mhs.nim})\\n\\n`;
    ptmRange.forEach((num) => {
      const task = studentTasks.find((t) => t.ptm === num);
      const question = questions.find((q) => q.ptm === num);
      if (task) {
        const title = question ? question.judul : `Materi Pertemuan ${num}`;
        const plainAns = stripHtml(task.jawaban);
        continuousManuscript += `[PERTEMUAN ${num} - ${title}]\\n${plainAns}\\n\\n`;
      }
    });

    const row = [
      escapeCsvCell(mhs.nim),
      escapeCsvCell(mhs.nama),
      escapeCsvCell(mhs.email || '-'),
      completedCount,
      `${progressPercent}%`,
      ...ptmAnswers.map((ans) => escapeCsvCell(ans)),
      escapeCsvCell(continuousManuscript)
    ];

    csvRows.push(row.join(';'));
  });

  // Combine rows with safe newline characters
  const csvContent = csvRows.join('\r\n');

  // Prefix with UTF-8 BOM (\uFEFF) so Excel respects special characters
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `REKAP_METOPEL_INTEGRASI_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Downloads a single student's chronological text manuscript specially formatted for AI copy-pasting
 */
export function downloadSingleStudentDraft(
  mhs: Mahasiswa,
  tasks: Tugas[],
  questions: Soal[]
): void {
  const sortedTasks = tasks
    .filter((t) => String(t.nim) === String(mhs.nim))
    .sort((a, b) => a.ptm - b.ptm);

  let draftText = `==========================================================\n`;
  draftText += `DRAF PROPOSAL PENELITIAN TRANSPORTASI METOPEL (KRONOLOGIS)\n`;
  draftText += `==========================================================\n\n`;
  draftText += `MAHASISWA:\n`;
  draftText += `- Nama: ${mhs.nama}\n`;
  draftText += `- NIM : ${mhs.nim}\n`;
  draftText += `- Email: ${mhs.email || '-'}\n`;
  draftText += `- Disusun Pada: ${new Date().toLocaleDateString('id-ID')}\n\n`;
  draftText += `Analisis ini disusun secara berkesinambungan antara pertemuan satu\nhingga pertemuan berikutnya untuk diumpankan langsung ke Kecerdasan Buatan (AI).\n\n`;

  if (sortedTasks.length === 0) {
    draftText += `[Belum ada jawaban tugas yang terintegrasi]\n`;
  } else {
    sortedTasks.forEach((t) => {
      const q = questions.find((soal) => soal.ptm === t.ptm);
      const title = q ? q.judul : `Topik Pertemuan ${t.ptm}`;
      const plainAnswer = stripHtml(t.jawaban);
      
      draftText += `----------------------------------------------------------\n`;
      draftText += `PERTEMUAN ${t.ptm}: ${title}\n`;
      draftText += `----------------------------------------------------------\n`;
      if (q) {
        draftText += `Tugas: ${q.deskripsi.trim()}\n\n`;
      }
      draftText += `Jawaban Paragraf Mahasiswa:\n"${plainAnswer}"\n\n`;
    });
  }

  draftText += `==========================================================\n`;
  draftText += `PROMPT TEMPLATE UNTUK AI EVALUATOR:\n`;
  draftText += `==========================================================\n`;
  draftText += `"Bertindaklah sebagai Dosen Penguji Metodologi Penelitian S1 Transportasi.\n`;
  draftText += `Evaluasilah naskah kelayakan draf proposal mahasiswa di atas.\n`;
  draftText += `Cermati apakah ada hubungan logis dan konsistensi naskah dari Tugas Pertemuan 1 hingga akhir.\n`;
  draftText += `Berikan umpan balik konstruktif berupa: (A) Aspek Orisinalitas Masalah, (B) Konsistensi Metodologi, dan (C) Rekomendasi Alur Logika."\n`;

  const blob = new Blob([draftText], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `DRAF_KRONOLOGIS_METOPEL_${mhs.nim}_${mhs.nama.replace(/\s+/g, '_')}.txt`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports all students' chronological answers into a structured CSV formatted for AI feedback grading
 */
export function exportEvaluationCsv(
  students: Mahasiswa[],
  tasks: Tugas[],
  questions: Soal[],
  grades: Nilai[]
): void {
  const headers = [
    'NIM',
    'Nama Mahasiswa',
    'PTM',
    'Tugas',
    'Jawaban Mahasiswa',
    'Nilai (0-100)',
    'Catatan Umpan Balik Dosen'
  ];

  let csvRows = [];
  csvRows.push(headers.join(';')); // semicolon delimiter for Microsoft Excel seamless opening

  // Sort students by name
  const sortedStudents = [...students].sort((a, b) => a.nama.localeCompare(b.nama));

  sortedStudents.forEach((mhs) => {
    // Get answers for all active PTMs
    const studentTasks = tasks
      .filter((t) => String(t.nim) === String(mhs.nim))
      .sort((a, b) => a.ptm - b.ptm);

    studentTasks.forEach((task) => {
      const question = questions.find((q) => q.ptm === task.ptm);
      const grade = grades.find((g) => String(g.nim) === String(mhs.nim) && g.ptm === task.ptm);

      const row = [
        escapeCsvCell(mhs.nim),
        escapeCsvCell(mhs.nama),
        task.ptm,
        escapeCsvCell(question ? question.judul : `Tugas Pertemuan ${task.ptm}`),
        escapeCsvCell(task.jawaban),
        grade ? grade.skor : '',
        escapeCsvCell(grade?.catatan || '')
      ];
      csvRows.push(row.join(';'));
    });
  });

  const csvContent = csvRows.join('\r\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `REKAP_JAWABAN_METOPEL_FOR_AI_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Parses double-pass CSV of feedback/grades to import reviews back into the LMS
 */
export function parseEvaluationCsv(
  csvText: string
): Array<{ nim: string; ptm: number; score: number; feedback: string }> {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Parse header to find indices. Semicolon is used by default.
  let delimiter = ';';
  let headerLine = lines[0];
  if (!headerLine.includes(';') && headerLine.includes(',')) {
    delimiter = ',';
  }

  const headers = headerLine.split(delimiter).map(h => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
  
  const nimIdx = headers.findIndex(h => h.includes('nim'));
  const ptmIdx = headers.findIndex(h => h.includes('ptm') || h.includes('pertemuan'));
  const scoreIdx = headers.findIndex(h => h.includes('nilai') || h.includes('skor') || h.includes('score'));
  const feedbackIdx = headers.findIndex(h => h.includes('catatan') || h.includes('feedback') || h.includes('umpan balik') || h.includes('komentar'));

  if (nimIdx === -1 || ptmIdx === -1) {
    throw new Error('Header berkas salah! Kolom "NIM" dan "PTM" wajib disertakan.');
  }

  const results: Array<{ nim: string; ptm: number; score: number; feedback: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Split cell values considering outer quoted sections
    const row = splitCsvLine(line, delimiter);
    if (row.length <= Math.max(nimIdx, ptmIdx)) continue;

    const nim = row[nimIdx].replace(/^["']|["']$/g, '').trim();
    const ptmStr = row[ptmIdx].replace(/^["']|["']$/g, '').trim();
    const ptm = parseInt(ptmStr, 10);

    if (!nim || isNaN(ptm)) continue;

    const scoreStr = scoreIdx !== -1 && row[scoreIdx] ? row[scoreIdx].replace(/^["']|["']$/g, '').trim() : '';
    const score = scoreStr ? parseFloat(scoreStr) : NaN;
    const feedback = feedbackIdx !== -1 && row[feedbackIdx] ? row[feedbackIdx].replace(/^["']|["']$/g, '').trim() : '';

    // Only add if there is score or feedback filled
    if (!isNaN(score) || feedback) {
      results.push({
        nim,
        ptm,
        score: isNaN(score) ? 80 : score,
        feedback: feedback || 'Review draf disetujui.'
      });
    }
  }

  return results;
}

/**
 * Split single CSV string line respecting quotes
 */
function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}
