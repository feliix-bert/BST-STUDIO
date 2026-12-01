# ISPU Tree

**Penerapan Binary Search Tree untuk Pengurutan Data Indeks Standar Pencemar Udara (ISPU) di Indonesia**

Aplikasi web interaktif untuk mendemonstrasikan pembentukan struktur data **Binary Search Tree (BST)** dari dataset yang belum terurut serta pengurutan data secara *ascending* menggunakan **Inorder Traversal (`Left → Root → Right`)**.

---

## Informasi Akademik

- **Judul**: Penerapan Binary Search Tree untuk Pengurutan Data Indeks Standar Pencemar Udara (ISPU) di Indonesia
- **Nama Aplikasi**: ISPU Tree
- **Mata Kuliah**: Struktur Diskrit 2
- **Program Studi**: Teknik Informatika
- **Fakultas**: Ilmu Komputer
- **Universitas**: Universitas Sriwijaya
- **Tahun**: 2026

---

## Teknologi yang Digunakan

- **HTML5** — Struktur semantik antarmuka aplikasi empat halaman.
- **CSS3** — Sistem desain minimalis modern dengan tipografi tabular dan tata letak responsif tanpa framework CSS.
- **Vanilla JavaScript (ES6+)** — Implementasi murni struktur data Binary Search Tree, pembaca/penulis berkas CSV dan OOXML Excel (`.xlsx`), tata letak pohon SVG dinamis, serta penelusuran Inorder Traversal tanpa ketergantungan framework frontend.

---

## Struktur Proyek

```text
ISPU-TREE/
├── index.html          # Halaman utama aplikasi (Dataset, BST Visualizer, Inorder Results, About Project)
├── css/
│   └── style.css       # Desain antarmuka minimalis dan styling komponen SVG BST
├── js/
│   ├── bst.js          # Implementasi murni algoritma Binary Search Tree (terpisah dari DOM)
│   ├── dataset.js      # Parser CSV & Excel (.xlsx), validasi data, mapping kolom, & asal data
│   ├── visualizer.js   # Visualisasi pohon SVG dinamis, zoom/pan, inspector node, & animasi insertion
│   ├── traversal.js    # Eksekusi Inorder Traversal, ringkasan hasil, urutan node, & ekspor CSV/XLSX
│   └── main.js         # Koordinasi halaman, navigasi sidebar, & sinkronisasi status alur kerja
├── assets/
│   └── favicon.svg     # Ikon aplikasi ISPU Tree
└── README.md           # Dokumentasi dan panduan penggunaan aplikasi
```

---

## Cara Menjalankan Aplikasi

Aplikasi dirancang agar dapat langsung dijalankan melalui browser modern (Google Chrome, Microsoft Edge, Mozilla Firefox, atau Safari) tanpa proses *build* maupun instalasi paket tambahan:

### Cara 1: Buka Langsung di Browser
1. Buka folder proyek di File Explorer.
2. Klik dua kali pada berkas **`index.html`** untuk membukanya langsung di browser.

### Cara 2: Menggunakan Local Web Server (Opsional)
Jika ingin menjalankan melalui server lokal (misalnya ekstensi *Live Server* di VS Code atau Python):
```bash
python -m http.server 8080
```
Kemudian buka `http://localhost:8080` pada browser.

---

## Panduan Penggunaan Alur Kerja BST

1. **Halaman Dataset**
   - Unggah berkas dataset berformat **`.csv`** atau **`.xlsx`** melalui klik tombol atau *drag and drop*.
   - Dataset wajib memiliki minimal **15 record valid** dengan kolom **Nama Lokasi**, **Provinsi**, dan **Nilai ISPU** (numerik $\ge 0$). Kolom tambahan seperti *Kategori*, *Tanggal*, *Waktu*, atau *Parameter Pencemar* akan otomatis dipertahankan.
   - Jika nama kolom pada berkas berbeda, buka panel **Identifikasi & Mapping Kolom** untuk memetakan kolom secara manual.
   - Lengkapi formulir **Informasi Asal Dataset** (nama sumber, URL/referensi, tanggal pengambilan, dan keterangan dataset).
   - Tinjau tabel preview yang menampilkan data sesuai **urutan baris asli berkas** tanpa pengurutan awal.

2. **Halaman BST Visualizer**
   - Gunakan **Build BST** untuk membentuk seluruh pohon sekaligus sesuai urutan asli dataset.
   - Gunakan **Step by Step** atau **Play** (dengan pilihan kecepatan *Lambat*, *Normal*, *Cepat*, hingga *Turbo* untuk 100–200 data) untuk mengamati perbandingan nilai dari `Root` ke cabang kiri (`<`) atau kanan (`>`).
   - Klik simpul mana pun pada kanvas untuk memeriksa relasi `parent`, `left`, `right`, serta daftar lokasi di dalam array `node.records` apabila terdapat nilai ISPU duplikat (`×n`).
   - Tersedia pula fitur uji operasi **`search()`**, **`delete()`**, dan **`insert()`** langsung pada pohon.

3. **Halaman Inorder Results**
   - Menampilkan hasil penelusuran **Inorder Traversal (`Left → Root → Right`)** yang menghasilkan tabel data terurut dari nilai ISPU terkecil hingga terbesar tanpa `Array.sort()`.
   - Tinjau **Urutan Kunjungan Node (Traversal Sequence)** untuk melihat hubungan langsung antara simpul BST dan baris data terurut.
   - Unduh seluruh data hasil pengurutan menggunakan tombol **Export CSV** atau **Export Excel (.xlsx)**.

4. **Halaman About Project**
   - Memuat identitas akademik mata kuliah Struktur Diskrit 2 Universitas Sriwijaya, ringkasan konsep teoritis BST & Inorder Traversal, serta dokumentasi sumber dataset aktif.
