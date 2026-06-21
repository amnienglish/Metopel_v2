/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Mahasiswa {
  id?: string;
  nim: string;
  nama: string;
  email: string | null;
  password?: string;
  created_at?: string;
}

export interface Materi {
  id?: string;
  ptm: number; // Pertemuan Ke-
  fase: string; // Kategori / Fase (e.g., Fase 1: Fondasi Penelitian)
  judul: string;
  konten: string;
  image_url?: string;
  created_at?: string;
}

export interface Soal {
  id?: string;
  ptm: number;
  judul: string;
  deskripsi: string;
  created_at?: string;
}

export interface Tugas {
  id?: string;
  nim: string;
  ptm: number;
  jawaban: string;
  file_url: string | null;
  edit_count: number;
  status: 'Menunggu' | 'Dinilai';
  created_at?: string;
}

export interface Nilai {
  id?: string;
  nim: string;
  ptm: number;
  skor: number;
  catatan: string;
  created_at?: string;
}

export interface Konsultasi {
  id?: string;
  nim: string;
  pertanyaan: string;
  jawaban?: string | null;
  status: 'Menunggu' | 'Dijawab';
  created_at?: string;
}

export interface Pengumuman {
  id?: string;
  konten: string;
  is_active: boolean;
  created_at?: string;
}
