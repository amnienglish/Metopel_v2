/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Mahasiswa, Materi, Soal, Tugas, Nilai, Konsultasi } from './types';

export const INITIAL_MATERI: Materi[] = [
  {
    ptm: 1,
    fase: "Fase 1: Fondasi Masalah",
    judul: "Identifikasi Masalah & Latar Belakang Penelitian Transportasi",
    konten: `<p>Mata kuliah Metodologi Penelitian (Metopel) Transportasi diawali dengan kemampuan menemukan fenomena empiris lalu lintas atau pelayanan transportasi. Latar belakang yang baik harus memuat <strong>'Gap Analysis'</strong> &mdash; perbedaan antara kondisi ideal (das sollen) dengan kondisi aktual di lapangan (das sein).</p><p>Misalnya, penumpukan penumpang di halte integrasi BRT, kemacetan di persimpangan akibat hambatan samping tinggi, atau penurunan utilitas angkutan umum pengumpan (feeder).</p><p><strong>Materi Pokok:</strong></p><ul><li>Fenomena kemacetan, tundaan, dan penurunan tingkat pelayanan (LOS)</li><li>Penyusunan latar belakang deduktif (dari umum ke khusus)</li><li>Identifikasi masalah operasional vs kebijakan transportasi</li></ul><p><em>Pahamilah bahwa topik yang Anda pilih pada pertemuan pertama ini akan dilanjutkan terus menjadi proposal penelitian utuh Bab I, II, dan III pada pertemuan berikutnya.</em></p>`,
    image_url: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 2,
    fase: "Fase 1: Fondasi Masalah",
    judul: "Rumusan Masalah, Pembatasan Studi, dan Tujuan Penelitian",
    konten: `<p>Setelah berhasil menetapkan fenomena kemacetan atau layanan transportasi pada PTM 1, mahasiswa diharuskan merumuskan pertanyaan penelitian yang tajam.</p><p><strong>Prinsip Rumusan Masalah Transportasi:</strong></p><ul><li>Berbentuk kalimat tanya yang padat, jelas, dan mengarahkan ke metode pengukuran kuantitatif.</li><li>Contoh: "Bagaimana efektivitas waktu tunggu (headway) armada Transjakarta koridor 13 pasca pembukaan shelter baru?"</li><li>Menetapkan batasan studi: lokasi simpang/ruas, periode survei lalu lintas (peak vs off-peak hours), dan batasan jenis kendaraan yang dicatat (MKJI 1997).</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 3,
    fase: "Fase 2: Tinjauan Akademik",
    judul: "Tinjauan Pustaka & Landasan Teori Transportasi (MKJI & Transport Planning)",
    konten: `<p>Proposal penelitian wajib memiliki landasan ilmiah yang kuat agar kajian lalu lintas Anda tidak sekadar menjadi laporan jurnalistik biasa.</p><p><strong>Referensi Teoretis Utama:</strong></p><ul><li><strong>Manual Kapasitas Jalan Indonesia (MKJI 1997)</strong> untuk kapasitas, derajat kejenuhan (DS), tundaan, dan peluang antrean.</li><li>Teori Transport Planning &amp; Modeling (Sistem Transportasi Makro &amp; Mikro) oleh para ahli transportasi nasional/internasional.</li><li>Model tingkat pelayanan jalan (Level of Service / LOS A sampai F).</li><li>Indeks kepuasan konsumen (e.g. <i>Customer Satisfaction Index</i> atau CSI/IPA) untuk evaluasi halte/stasiun integrasi.</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 4,
    fase: "Fase 3: Rancangan Lapangan",
    judul: "Metode Pengumpulan Data Primer & Sekunder Lalu Lintas",
    konten: `<p>Metodologi penelitian transportasi sangat bertumpu pada keandalan survei lapangan. Di bab metodologi (Bab III), Anda harus menegaskan rancangan survei Anda.</p><p><strong>Macam-Macam Survei Transportasi:</strong></p><ul><li><strong>Traffic Counting (TC)</strong>: Penghitungan volume kendaraan bermotor menggunakan satuan mobil penumpang (smp) per jam.</li><li><strong>Survei Tundaan &amp; Panjang Antrean</strong> di lengan simpang bersinyal (APILL).</li><li><strong>Survei Kemauan Membayar (Willingness to Pay / WTP)</strong> untuk tarif transportasi publik alternatif.</li><li><strong>Kuesioner Wawancara Halte</strong>: Menjaring persepsi penumpang terkait waktu tunggu dan fasilitas transit.</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 5,
    fase: "Fase 3: Rancangan Lapangan",
    judul: "Metode Analisis Data & Penyusunan Flowchart Proposal",
    konten: `<p>Pada pertemuan kelima, mahasiswa mengintegrasikan data lapangan yang dikumpulkan dari PTM 4 ke dalam kerangka rumus analisis.</p><p><strong>Submateri Utama:</strong></p><ul><li>Aplikasi Formula Matrikologi / Rumus derajat kejenuhan DS = Q / C.</li><li>Langkah-langkah evaluasi kinerja angkutan umum berdasarkan standar Direktorat Jenderal Perhubungan Darat (1996).</li><li>Sistematika Diagram Alir (Flowchart) Penelitian dari Mulai, Studi Pustaka, Survei Lapangan, Analisis Kapasitas, hingga Penarikan Kesimpulan.</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 6,
    fase: "Fase 4: Penajaman Akademik",
    judul: "Tinjauan Pustaka Lanjutan & Penyusunan Matriks Orisinalitas",
    konten: `<p>Pada pertemuan keenam, mahasiswa menyusun draf tinjauan pustaka yang mencakup penelitian terdahulu tingkat nasional maupun internasional yang sejenis.</p><p><strong>Materi Pokok:</strong></p><ul><li>Penyusunan tabel sintesis penelitian terdahulu (nama peneliti, tahun, metode, kegunaan, dan hasil utama)</li><li>Penentuan kesenjangan (gap) keilmuan penelitian Anda terhadap publikasi sejenis</li><li>Teori pendukung tambahan seperti pemodelan bangkitan dan tarikan perjalanan (trip generation)</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 7,
    fase: "Fase 4: Penajaman Akademik",
    judul: "Analisis Kebutuhan Sampel & Pola Penyebaran Kuesioner",
    konten: `<p>Pertemuan ketujuh memfokuskan mahasiswa pada penentuan kecukupan sampel untuk survei persepsi/kuesioner.</p><p><strong>Materi Pokok:</strong></p><ul><li>Rumus Slavin atau metode Jacob Cohen untuk mendefinisikan batas minimum jumlah responden</li><li>Teknik sampling: Probability vs Non-probability sampling (Convenience & Purposive Sampling)</li><li>Uji validitas dan reliabilitas instrumen kuesioner sebelum disebar penuh</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 8,
    fase: "Fase 5: Validasi Akhir",
    judul: "Pengumpulan Data Sekunder & Instansi Hubungan Sektoral",
    konten: `<p>Pertemuan kedelapan mengulas tata cara permohonan data institusional dari dinas dan instansi terkait.</p><p><strong>Materi Pokok:</strong></p><ul><li>Data sekunder krusial: Peta RTRW (Rencana Tata Ruang Wilayah), angka pertumbuhan kendaraan (Samsat/BPS)</li><li>Data kecelakaan lalu lintas (Polda/Satlantas) dan rute trayek (Dinas Perhubungan)</li><li>Penulisan lampiran surat izin survei akademik</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800"
  },
  {
    ptm: 9,
    fase: "Fase 5: Validasi Akhir",
    judul: "Uji Penyempurnaan Bab I-III & Struktur Draf Berkesinambungan",
    konten: `<p>Materi terakhir berfokus pada tahapan review akhir (self-evaluation) draf gabungan naskah dari Bab I, II, sampai dengan Bab III secara utuh.</p><p><strong>Materi Pokok:</strong></p><ul><li>Pengecekan keselarasan (coherence) antara Judul - Latar Belakang - Rumusan Masalah - Landasan Teori - hingga Metode Analisis</li><li>Ketentuan penulisan sitasi formal dengan standar APA Style 7th Edition</li><li>Persiapan draf kompilasi naskah siap cetak untuk diserahkan ke Dosen Pembimbing</li></ul>`,
    image_url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=800"
  }
];

export const INITIAL_SOAL: Soal[] = [
  {
    ptm: 1,
    judul: "Tugas PTM 1: Deskripsi Fenomena & Latar Belakang Masalah",
    deskripsi: "Pilihlah satu objek studi transportasi (misal: satu persimpangan, rute angkot koridor tertentu, atau satu stasiun integrasi/halte BRT) yang memiliki masalah nyata (bottleneck, antrean panjang, transit buruk). Tuliskan latar belakang masalah tersebut sebanyak 1-2 paragraf yang menunjukkan 'Das Sollen' vs 'Das Sein'."
  },
  {
    ptm: 2,
    judul: "Tugas PTM 2: Perumusan Pertanyaan Penelitian & Batasan Studi",
    deskripsi: "Berdasarkan masalah di PTM 1, susunlah minimal 2 Pertanyaan Penelitian (Rumusan Masalah) yang mengarah ke pencarian empiris kuantitatif. Tentukan pula batas wilayah studi Anda (nama jalan/nama persimpangan bersinyal) serta periode waktu pelaksanaan studi Anda secara rinci."
  },
  {
    ptm: 3,
    judul: "Tugas PTM 3: Pemilihan Teori Utama (MKJI atau Standard Pelayanan)",
    deskripsi: "Sebutkan standar atau teori utama yang akan menjadi landasan analisis Anda yang berkesinambungan dengan rumusan masalah PTM 2. Jelaskan mengapa teori tersebut relevan (Contoh: Menggunakan MKJI 1997 karena fokus pada evaluasi derajat kejenuhan simpang bersinyal lengan barat, atau keputusan Dirjen Hubdat 1996 untuk menilai load factor angkutan feeder)."
  },
  {
    ptm: 4,
    judul: "Tugas PTM 4: Desain Lembar Survei & Tata Cara Pengambilan Data",
    deskripsi: "Uraikan rincian rancangan tata cara survei lapangan Anda. Apa nama instrumen formulirnya, berapa personel yang disiapkan, di pos mana saja personel diletakkan, serta bagaimana cara membedakan satuan mobil penumpang (smp) kendaraan roda dua dan roda empat dalam formulir survei Anda."
  },
  {
    ptm: 5,
    judul: "Tugas PTM 5: Formulasi Analisis & Sintesis Diagram Alir",
    deskripsi: "Tuliskan langkah-langkah analitis pengolahan data mentah menjadi kesimpulan kinerja secara kronologis. Tuliskan pula 1 formula utama yang Anda gunakan (misal: rumus kapasitas $C = C_0 \\times FC_W \\times FC_{SP}$ dsb) beserta keterangannya dan simulasikan bagaimana flowchart Anda mengalir."
  },
  {
    ptm: 6,
    judul: "Tugas PTM 6: Penyusunan Matriks Orisinalitas & Penelitian Terdahulu",
    deskripsi: "Sebutkan minimal 2 publikasi/penelitian terdahulu yang sejenis dengan judul riset Anda. Jelaskan dalam 1 paragraf apa letak kesamaan dan apa perbedaan mutlak (orisinalitas/gap) penelitian yang Anda lakukan dibandingkan 2 riset tersebut."
  },
  {
    ptm: 7,
    judul: "Tugas PTM 7: Desain Populasi & Penentuan Jumlah Sampel Kuesioner",
    deskripsi: "Apabila riset Anda menggunakan kuesioner/survei persepsi, tentukan populasi sasaran dan hitung jumlah sampel responden menggunakan salah satu metode formal (seperti rumus Slovin). Jika studi Anda hanya berupa survei rekayasa lalu lintas murni, jelaskan alasan mengapa riset tersebut bebas kuesioner."
  },
  {
    ptm: 8,
    judul: "Tugas PTM 8: Identifikasi Kebutuhan Data Sekunder & Instansi Sektoral",
    deskripsi: "Sebutkan jenis data sekunder yang wajib Anda miliki untuk menunjang analisis primer Anda (misal: data jumlah rute angkutan dari Dishub, data volume historis dari Jasa Marga). Tuliskan pula dinas/instansi mana saja yang wajib Anda datangi untuk meminta data tersebut."
  },
  {
    ptm: 9,
    judul: "Tugas PTM 9: Sinkronisasi Seluruh Narasi Bab I, II & III",
    deskripsi: "Tuliskan ringkasan 1 paragraf yang merajut benang merah secara meyakinkan mulai dari Judul, Rumusan Masalah (PTM 2), Teori (PTM 3), Survei Lapangan (PTM 4 & 7), hingga metode analisis (PTM 5) yang menunjukkan keutuhan naskah proposal Anda."
  }
];

export const INITIAL_MAHASISWA: Mahasiswa[] = [
  {
    nim: "20240101",
    nama: "Andi Wijaya",
    email: "andi.wijaya@amni.ac.id",
    password: "mhs123"
  },
  {
    nim: "20240102",
    nama: "Siti Rahmawati",
    email: "siti.rahma@amni.ac.id",
    password: "mhs123"
  },
  {
    nim: "20240103",
    nama: "Budi Santoso",
    email: "budi.santoso@amni.ac.id",
    password: "mhs123"
  },
  {
    nim: "20240104",
    nama: "Rian Pratama",
    email: "rian.pratama@amni.ac.id",
    password: "mhs123"
  },
  {
    nim: "20240105",
    nama: "Lia Lestari",
    email: "lia.lestari@amni.ac.id",
    password: "mhs123"
  }
];

export const INITIAL_TUGAS: Tugas[] = [
  // Andi Wijaya - Completed all meetings and graded
  {
    nim: "20240101",
    ptm: 1,
    jawaban: "Penelitian saya berfokus pada kemacetan parah di Simpang Jalan Pemuda - Jalan Kaliwaru Semarang. Hal ini dipicu oleh bottle neck jembatan kereta api serta angkutan umum yang kerap mengetem sembarangan tepat setelah persimpangan. Das Soll-nya, persimpangan memiliki tundaan minimal dengan sistem lampu lalu lintas terkoordinasi. Das Sein-nya, antrean kendaraan saat jam pulang kerja sore hari mencapai lebih dari 500 meter, menyumbat arus transportasi logistik pelabuhan.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240101",
    ptm: 2,
    jawaban: "Rumusan Masalah: 1. Bagaimana derajat kejenuhan (DS) ruas Jalan Kaliwaru akibat aktivitas hambatan samping angkutan umum mengetem pada jam sibuk? 2. Berapa durasi waktu siklus APILL optimal untuk meminimalkan tundaan rata-rata kendaraan? Pembatasan studi dilakukan di Simpang Jalan Pemuda - Jalan Kaliwaru Semarang, survei lalu lintas sore hari pukul 16.00 - 18.00 WIB selama 3 hari kerja.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240101",
    ptm: 3,
    jawaban: "Teori utama yang digunakan adalah Manual Kapasitas Jalan Indonesia (MKJI 1997) khusus kapasitas simpang bersinyal. Relevan karena rumusan masalah pertama mencari Derajat Kejenuhan (DS) dan panjang antrean kendaraan bermotor secara numerik, yang mana MKJI menyediakan tabel faktor penyesuaian hambatan samping (SF) dan penyesuaian ukuran kota (CS) yang sangat pas untuk Kota Semarang.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240101",
    ptm: 4,
    jawaban: "Tata cara survei pengumpulan data primer dilakukan dengan meletakkan 3 surveyor: Surveyor A di mulut simpang Pemuda merekam klasifikasi kendaraan (MC, LV, HV) per interval 15 menit. Surveyor B mencatat panjang antrean (m) dan jumlah kendaraan terhenti. Surveyor C khusus mengukur interval hambatan samping (frekuensi kendaraan parkir/mengetem, pejalan kaki menyeberang) dengan stopwatch.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240101",
    ptm: 5,
    jawaban: "Formulasi analisis mengacu pada MKJI 1997: DS = Q / C. Dimana Q adalah arus lalu lintas total dalam smp/jam dan C adalah kapasitas lengan simpang (smp/jam) yang dihitung dari Lebar Efektif (We) dsb. Flowchart penelitian dimulai dari Studi Pustaka -> Survei Lapangan Primer (Volume, Antrean, Hambatan) -> Pengolahan Data smp/jam -> Perhitungan Tundaan draf MKJI -> Desain Alternatif Geometri -> Kesimpulan Selesai.",
    file_url: null,
    edit_count: 0,
    status: "Menunggu" // Andi is waiting review for final task
  },

  // Siti Rahmawati - Partially completed, waiting reviews
  {
    nim: "20240102",
    ptm: 1,
    jawaban: "Topik integrasi antarmoda stasiun KA Tawang Semarang dengan BRT Trans Semarang. Das soll-nya perpindahan penumpang antar moda kereta api ke bus berlangsung cepat (kurang dari 5 menit) dan ramah disabilitas. Das sein-nya, posisi selasar penghubung sangat licin ketika hujan, tidak beratap penuh, dan minim papan petunjuk arah (signage), menyebabkan penumpukan penumpang saat jam kedatangan kereta api eksekutif.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240102",
    ptm: 2,
    jawaban: "Rumusan Masalah: 1. Bagaimana indeks kepuasan pengguna jasa integrasi antarmoda di Stasiun Tawang Semarang? 2. Fasilitas apa saja yang paling mendesak untuk ditingkatkan guna menunjang kelancaran transfer antar stasiun kereta dan feeder bus? Batasan: Stasiun Tawang, survei pagi hari pukul 08.00 - 10.00 WIB bertepatan dengan kedatangan KA Joglosemarkerto.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  },
  {
    nim: "20240102",
    ptm: 3,
    jawaban: "Metode evaluasi yang dipilih adalah Importance-Performance Analysis (IPA) dan Customer Satisfaction Index (CSI). Teori ini menjembatani rumusan masalah 1 dan 2 dengan menganalisis kesenjangan (gap) antara persepsi pentingnya fasilitas (importance) dengan kinerja aktual (performance) sarana koridor pedestrian integrasi.",
    file_url: null,
    edit_count: 1,
    status: "Menunggu"
  },

  // Budi Santoso - Only completed meeting 1
  {
    nim: "20240103",
    ptm: 1,
    jawaban: "Saya mengangkat masalah kecelakaan lalu lintas di jalur menurun tanjakan Gombel Semarang. Fenomena empiris menunjukkan truk bermuatan berat sering mengalami rem blong akibat geometris alinyemen vertikal jalan yang ekstrem dan keterbatasan lajur penyelamat (escape lane). Das soll-nya, lajur penyelamat selalu tersedia dalam kondisi bersih dan bersuspensi empuk (pasir halus). Das sein-nya lajur penyelamat terhalang oleh tumpukan ban bekas industri lokal.",
    file_url: null,
    edit_count: 0,
    status: "Dinilai"
  }
];

export const INITIAL_NILAI: Nilai[] = [
  {
    nim: "20240101",
    ptm: 1,
    skor: 92,
    catatan: "Sangat baik. Latar belakang yang diajukan memiliki analisis gap (Das Sollen vs Das Sein) yang tajam, sangat kontekstual dengan Simpang Jalan Pemuda Semarang. Pertahankan argumentasi logis ini ke rumusan masalah."
  },
  {
    nim: "20240101",
    ptm: 2,
    skor: 88,
    catatan: "Bagus. Rumusan masalah memuat parameter operasional teknik yang jelas (derajat kejenuhan dan siklus APILL). Pembatasan jam survei peak hours pukul 16.00 - 18.00 sudah sangat representatif."
  },
  {
    nim: "20240101",
    ptm: 3,
    skor: 90,
    catatan: "Sangat relevan menggunakan MKJI 1997 karena mengukur simpang bersinyal di Kota Semarang. Pilihan landasan kajian teorinya presis."
  },
  {
    nim: "20240101",
    ptm: 4,
    skor: 85,
    catatan: "Penempatan surveyor logis. Pastikan surveyor volume lalu lintas sudah dibekali alat hand-counter agar klasifikasi kendaraan un-motorized, LV, dan HV tidak rancu saat jam sibuk teriritasi."
  },
  {
    nim: "20240102",
    ptm: 1,
    skor: 85,
    catatan: "Pemilihan topik integrasi pedestrian Stasiun Tawang sangat orisinal dan humanis. Anda telah menangkap esensi multimodal planning secara komprehensif."
  },
  {
    nim: "20240102",
    ptm: 2,
    skor: 80,
    catatan: "Pertanyaan penelitian sinkron. Namun pastikan pembatasan studi tidak hanya pada satu jenis KA saja, melainkan gabungan KA jarak dekat dan jauh."
  },
  {
    nim: "20240103",
    ptm: 1,
    skor: 95,
    catatan: "Luar biasa! Kasus geometris Tanjakan Gombel ini sangat kritis dalam transportasi keselamatan jalan raya. Deskripsi lajur penyelamat yang terhalang adalah temuan lapangan yang fantastis."
  }
];

export const INITIAL_KONSULTASI: Konsultasi[] = [
  {
    nim: "20240101",
    pertanyaan: "Pak dosen, untuk survei lalu lintas pengerjaan PTM 4 besok, apakah saya perlu membedakan kendaraan bermotor roda dua (MC) ber-cc besar dengan cc standar dalam formulir MKJI?",
    jawaban: "Tidak perlu dibedakan, Andi. Dalam MKJI 1997, semua sepeda motor dikelompokkan dalam kategori MC (Motorcycle) dengan koefisien smp yang seragam (umumnya 0.2 atau 0.25 tergantung tipe simpang/ruas). Fokus saja pada pencatatan akurat unitnya.",
    status: "Dijawab"
  },
  {
    nim: "20240102",
    pertanyaan: "Izin bertanya Pak, untuk menyebarkan kuesioner stasiun Tawang di PTM 4 nanti, sebaiknya menggunakan metode acak (random sampling) atau menyasar responden tertentu saja?",
    jawaban: null,
    status: "Menunggu"
  }
];
