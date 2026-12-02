<div align="center">

# ISPU Tree — BST Studio

**Penerapan Binary Search Tree untuk Pengurutan Data Indeks Standar Pencemar Udara (ISPU) di Indonesia**

[![Live Demo](https://img.shields.io/badge/Live_Demo-bst--studio.vercel.app-1D4ED8?style=for-the-badge&logo=vercel&logoColor=white)](https://bst-studio.vercel.app/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#teknologi-yang-digunakan)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#teknologi-yang-digunakan)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#teknologi-yang-digunakan)

[**Buka Aplikasi Live &rarr;**](https://bst-studio.vercel.app/) &nbsp;&middot;&nbsp; [Fitur Utama](#fitur-utama) &nbsp;&middot;&nbsp; [Arsitektur Algoritma](#arsitektur-algoritma--kompleksitas) &nbsp;&middot;&nbsp; [Cara Menjalankan](#cara-menjalankan-secara-lokal)

</div>

---

## Ringkasan Proyek

**ISPU Tree** adalah aplikasi web interaktif berbasis **Vanilla JavaScript** yang dirancang untuk mendemonstrasikan bagaimana struktur data **Binary Search Tree (BST)** dibangun dari dataset Indeks Standar Pencemar Udara (ISPU) yang belum terurut, lalu diurutkan secara *ascending* menggunakan **Inorder Traversal (`Left → Root → Right`)** tanpa menggunakan `Array.prototype.sort()`.

Aplikasi ini memisahkan implementasi murni algoritma BST (`js/bst.js`) dari lapisan antarmuka dan visualisasi (`js/visualizer.js`), sehingga alur perbandingan nilai dari `Root` hingga pengurutan akhir dapat diamati secara transparan.

---

## Live Deployment

Aplikasi versi produksi dapat langsung diakses melalui browser tanpa instalasi:

> **URL:** **https://bst-studio.vercel.app/**

---

## Fitur Utama

### 1. Manajemen & Validasi Dataset (`.csv` & `.xlsx`)
- **Unggah Mandiri**: Mendukung unggah file **CSV (`.csv`)** dan **Excel (`.xlsx`)** via klik maupun *drag-and-drop*, tanpa data *hardcoded*.
- **Zero-Dependency Excel Engine**: Membaca dan menghasilkan file OOXML Excel (`.xlsx`) secara langsung di browser menggunakan `DecompressionStream` dan `DOMParser`.
- **Preservasi Urutan Asli**: Baris data dipertahankan 100% sesuai urutan file sebelum dimasukkan ke BST.
- **Validasi & Mapping Kolom**: Validasi minimal **15 record valid**, deteksi kolom otomatis, serta pemetaan kolom manual (*Nama Lokasi*, *Provinsi*, *Nilai ISPU*, *Kategori*, *Tanggal*, dan kolom tambahan lainnya).
- **Dokumentasi Asal Data**: Formulir sumber dataset (nama sumber, URL/referensi, tanggal pengambilan, dan keterangan) yang tersinkronisasi ke halaman *About Project*.

### 2. Visualisasi BST Dinamis & Animasi
- **Tata Letak SVG Non-Overlap**: Algoritma penempatan koordinat *bottom-up* & *top-down* menjaga seluruh node tetap rapi dan tidak saling bertumpuk untuk 15 hingga 200+ data.
- **Kontrol Pembentukan**: Mendukung mode **Build BST** (instan), **Step by Step** (perbandingan demi perbandingan dari Root), **Play / Pause** (dengan kecepatan *Lambat* hingga *Turbo*), dan **Reset**.
- **Penanganan Nilai Duplikat**: Nilai ISPU yang sama disimpan ke dalam satu simpul dengan array `node.records` (ditandai lencana `×n`) agar tidak ada lokasi yang hilang.
- **Operasi Interaktif & Inspector**: Mendukung operasi `search()`, `delete()` (3 kasus standar BST), uji `insert()` manual, pan/zoom/fit kanvas, serta inspeksi detail relasi `parent`, `left`, `right`, dan isi `records`.

### 3. Hasil Inorder Traversal & Ekspor
- **Pengurutan Murni BST**: Menghasilkan tabel data terurut dari nilai ISPU terkecil ke terbesar menggunakan `Left → Root → Right`.
- **Traversal Sequence**: Menampilkan urutan simpul yang dikunjungi selama penelusuran dan dapat diklik untuk memfilter baris terkait pada tabel.
- **Ekspor Penuh**: Mengunduh **seluruh** hasil pengurutan Inorder Traversal (bukan hanya halaman aktif) ke format **CSV (`.csv`)** dan **Excel (`.xlsx`)**.

---

## Arsitektur Algoritma & Kompleksitas

Setiap simpul pada `js/bst.js` direpresentasikan oleh `BSTNode`:
```text
BSTNode {
  key     : Number         // Nilai numerik ISPU
  records : Array<Object>  // Seluruh record lokasi dengan nilai ISPU yang sama
  left    : BSTNode | null // Subtree kiri  (key < node.key)
  right   : BSTNode | null // Subtree kanan (key > node.key)
}
```

| Operasi | Metode di `js/bst.js` | Rata-rata (*Balanced*) | Terburuk (*Skewed*) | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| **Insert** | `insert(key, record)` | $O(\log n)$ | $O(n)$ | Nilai sama digabung ke `node.records` |
| **Search** | `search(key)` / `searchWithTrace(key)` | $O(\log n)$ | $O(n)$ | Mengembalikan node & jalur perbandingan |
| **Delete** | `delete(key)` | $O(\log n)$ | $O(n)$ | Menangani *leaf*, 1 anak, & 2 anak (*Inorder Successor*) |
| **Inorder** | `inorderTraversalDetailed()` | $O(N)$ | $O(N)$ | Mengunjungi `Left → Root → Right` atas seluruh $N$ record |
| **Min / Max** | `getMin()` / `getMax()` | $O(\log n)$ | $O(n)$ | Menelusuri cabang paling kiri / paling kanan |
| **Height / Count** | `getHeight()` / `countNodes()` | $O(n)$ | $O(n)$ | Menghitung kedalaman level & jumlah simpul unik |

---

## Teknologi yang Digunakan

- **HTML5** — Struktur semantik antarmuka 4 halaman (*Dataset*, *BST Visualizer*, *Inorder Results*, *About Project*).
- **CSS3** — Sistem desain minimalis modern dengan tipografi tabular dan tata letak responsif tanpa framework eksternal.
- **Vanilla JavaScript (ES6+)** — Implementasi murni BST, parser/generator CSV & `.xlsx`, renderer SVG dinamis, dan kontrol paginasi/ekspor.
- **Python (`main.py`)** — Implementasi referensi struktur `Node`, `insert`, dan `inorder` dalam bahasa Python.

---

## Struktur Proyek

```text
BST-STUDIO/
├── index.html          # Entry point aplikasi web (4 halaman utama)
├── css/
│   └── style.css       # Desain antarmuka minimalis & styling SVG BST
├── js/
│   ├── bst.js          # Implementasi murni Binary Search Tree (terpisah dari DOM)
│   ├── dataset.js      # Parser & writer CSV/XLSX, validasi data, mapping kolom
│   ├── visualizer.js   # Tata letak SVG anti-overlap, animasi insertion, & inspector
│   ├── traversal.js    # Eksekusi Inorder Traversal, urutan node, & ekspor CSV/XLSX
│   └── main.js         # Koordinasi navigasi, workflow tracker, & halaman About
├── assets/
│   └── favicon.svg     # Ikon aplikasi ISPU Tree
├── main.py             # Implementasi referensi BST sederhana dalam Python
└── README.md           # Dokumentasi proyek
```

---

## Cara Menjalankan Secara Lokal

### Opsi 1: Akses Langsung (Online)
Buka versi *deployed* di **[https://bst-studio.vercel.app/](https://bst-studio.vercel.app/)**.

### Opsi 2: Buka Langsung di Browser
1. Unduh atau *clone* repositori ini:
   ```bash
   git clone https://github.com/feliix-bert/BST-STUDIO.git
   ```
2. Buka folder proyek dan klik dua kali berkas **`index.html`**.

### Opsi 3: Melalui Local Web Server
```bash
python -m http.server 8080
```
Lalu akses `http://localhost:8080` melalui browser.

---

## Panduan Singkat Penggunaan

1. **Dataset** — Unggah file `.csv` atau `.xlsx` (minimal 15 record valid belum terurut), periksa *Mapping Kolom*, lalu isi *Informasi Asal Dataset*.
2. **BST Visualizer** — Klik **Build BST** untuk membentuk pohon sekaligus, atau gunakan **Step by Step** / **Play** untuk mengamati proses insertion dari Root.
3. **Inorder Results** — Tinjau tabel data terurut *ascending*, urutan kunjungan node, lalu unduh hasilnya melalui **Export CSV** atau **Export Excel (.xlsx)**.
4. **About Project** — Lihat identitas akademik, ringkasan konsep BST, dan dokumentasi asal dataset aktif.

---

## Identitas Akademik

- **Judul**: Penerapan Binary Search Tree untuk Pengurutan Data Indeks Standar Pencemar Udara (ISPU) di Indonesia
- **Mata Kuliah**: Struktur Diskrit 2
- **Program Studi**: Teknik Informatika
- **Fakultas**: Ilmu Komputer
- **Universitas**: Universitas Sriwijaya
- **Tahun**: 2026
