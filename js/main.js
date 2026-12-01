/**
 * ============================================================================
 * FILE: js/main.js
 * Penghubung Utama Navigasi Halaman, Indikator Alur Kerja, & Halaman About
 * Mata Kuliah: Struktur Diskrit 2 — Universitas Sriwijaya (2026)
 * ============================================================================
 */

/**
 * Menampilkan pesan notifikasi singkat (toast) di pojok kanan bawah layar.
 */
function tampilkanToast(pesan, tipe) {
  const wadah = document.getElementById('toast-container');
  if (!wadah) return;

  const elemen = document.createElement('div');
  let kelasTambahan = '';
  if (tipe === 'success') kelasTambahan = 'toast-success';
  else if (tipe === 'error') kelasTambahan = 'toast-error';

  elemen.className = 'toast ' + kelasTambahan;
  elemen.textContent = pesan;
  wadah.appendChild(elemen);

  window.setTimeout(function () {
    if (elemen.parentNode) {
      elemen.parentNode.removeChild(elemen);
    }
  }, 3400);
}

/**
 * Menjalankan aplikasi setelah seluruh elemen HTML selesai dimuat.
 */
function jalankanAplikasi() {
  const tombolNavigasi = document.querySelectorAll('.nav-item[data-page]');
  const daftarHalaman = {
    dataset: document.getElementById('page-dataset'),
    visualizer: document.getElementById('page-visualizer'),
    inorder: document.getElementById('page-inorder'),
    about: document.getElementById('page-about')
  };

  // Elemen lencana (badge) dan indikator tahapan di sidebar
  const badgeDataset = document.getElementById('nav-badge-dataset');
  const badgeVisualizer = document.getElementById('nav-badge-visualizer');
  const badgeInorder = document.getElementById('nav-badge-inorder');
  const stepDataset = document.getElementById('wf-step-dataset');
  const stepBst = document.getElementById('wf-step-bst');
  const stepInorder = document.getElementById('wf-step-inorder');

  // Elemen menu layar kecil (mobile)
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const btnMobileMenu = document.getElementById('btn-mobile-menu');

  // Elemen sumber dataset pada halaman About Project
  const aboutSourceBadge = document.getElementById('about-source-badge');
  const aboutSourceEmpty = document.getElementById('about-source-empty');
  const aboutSourceDetails = document.getElementById('about-source-details');
  const aboutSrcName = document.getElementById('about-src-name');
  const aboutSrcUrl = document.getElementById('about-src-url');
  const aboutSrcDate = document.getElementById('about-src-date');
  const aboutSrcFile = document.getElementById('about-src-file');
  const aboutSrcNotes = document.getElementById('about-src-notes');
  const btnAboutEditSource = document.getElementById('btn-about-edit-source');

  let halamanAktif = 'dataset';

  function tutupMenuMobile() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.hidden = true;
  }

  /**
   * Berpindah antar empat halaman utama: dataset, visualizer, inorder, about.
   */
  function pindahHalaman(namaHalaman) {
    if (!daftarHalaman[namaHalaman]) return;
    halamanAktif = namaHalaman;

    const semuaNama = Object.keys(daftarHalaman);
    for (let i = 0; i < semuaNama.length; i += 1) {
      const kode = semuaNama[i];
      const sedangAktif = kode === namaHalaman;
      daftarHalaman[kode].hidden = !sedangAktif;
      daftarHalaman[kode].classList.toggle('active', sedangAktif);
    }

    for (let i = 0; i < tombolNavigasi.length; i += 1) {
      const tombol = tombolNavigasi[i];
      tombol.classList.toggle('active', tombol.getAttribute('data-page') === namaHalaman);
    }

    tutupMenuMobile();

    if (namaHalaman === 'visualizer') {
      visualizerCtrl.onPageShown();
    } else if (namaHalaman === 'inorder') {
      traversalCtrl.refreshGuardOrResults();
    } else if (namaHalaman === 'about') {
      perbaruiSumberDiHalamanAbout(datasetCtrl.getSourceMetadata());
    }
  }

  /**
   * Menampilkan informasi asal dataset yang diketik pengguna ke halaman About Project.
   */
  function perbaruiSumberDiHalamanAbout(meta) {
    const adaTeksSumber = Boolean(meta.name || meta.url || meta.date || meta.notes);
    const adaFile = Boolean(meta.fileName);

    if (!adaTeksSumber && !adaFile) {
      aboutSourceBadge.textContent = 'Belum Diisi';
      aboutSourceBadge.className = 'panel-badge';
      aboutSourceEmpty.hidden = false;
      aboutSourceDetails.hidden = true;
      return;
    }

    aboutSourceEmpty.hidden = true;
    aboutSourceDetails.hidden = false;

    if (meta.name && (meta.url || meta.notes)) {
      aboutSourceBadge.textContent = 'Terdokumentasi';
      aboutSourceBadge.className = 'panel-badge badge-ok';
    } else {
      aboutSourceBadge.textContent = 'Sebagian Terisi';
      aboutSourceBadge.className = 'panel-badge badge-warn';
    }

    aboutSrcName.textContent = meta.name || 'Belum diisi pengguna';

    if (meta.url && /^https?:\/\//i.test(meta.url)) {
      aboutSrcUrl.innerHTML = '';
      const tautan = document.createElement('a');
      tautan.href = meta.url;
      tautan.target = '_blank';
      tautan.rel = 'noopener noreferrer';
      tautan.textContent = meta.url;
      tautan.style.color = 'var(--accent)';
      aboutSrcUrl.appendChild(tautan);
    } else {
      aboutSrcUrl.textContent = meta.url || 'Belum diisi pengguna';
    }

    aboutSrcDate.textContent = meta.date || 'Belum diisi pengguna';
    aboutSrcFile.textContent = adaFile
      ? (meta.fileName + ' (' + meta.validCount + ' record valid)')
      : 'Belum ada file aktif';
    aboutSrcNotes.textContent = meta.notes || 'Belum ada keterangan tambahan.';
  }

  // 1. Inisialisasi pengatur halaman BST Visualizer
  const visualizerCtrl = new VisualizerController({
    notify: tampilkanToast,
    onNavigateDataset: function () {
      pindahHalaman('dataset');
    },
    onNavigateInorder: function () {
      traversalCtrl.executeInorderTraversal(true);
      pindahHalaman('inorder');
    },
    onTreeChanged: function (infoPohon) {
      badgeVisualizer.textContent = infoPohon.nodeCount > 0 ? String(infoPohon.nodeCount) : '—';
      stepBst.classList.toggle('done', infoPohon.nodeCount > 0);
      traversalCtrl.onTreeChanged();
    }
  });

  // 2. Inisialisasi pengatur halaman Inorder Results
  const traversalCtrl = new TraversalController({
    notify: tampilkanToast,
    getBst: function () {
      return visualizerCtrl.getBstInstance();
    },
    onNavigateDataset: function () {
      pindahHalaman('dataset');
    },
    onNavigateVisualizer: function () {
      pindahHalaman('visualizer');
    },
    onBuildAndTraverseRequested: function () {
      visualizerCtrl.buildFullTree();
      traversalCtrl.executeInorderTraversal(false);
      pindahHalaman('inorder');
    },
    onTraversalExecuted: function (infoHasil) {
      const sudahTerurut = infoHasil.executed && infoHasil.sortedCount > 0;
      badgeInorder.textContent = sudahTerurut ? String(infoHasil.sortedCount) : '—';
      stepInorder.classList.toggle('done', sudahTerurut);
    }
  });

  // 3. Inisialisasi pengatur halaman Dataset
  const datasetCtrl = new DatasetController({
    notify: tampilkanToast,
    onNavigateVisualizer: function () {
      pindahHalaman('visualizer');
    },
    onSourceChanged: function (metaSumber) {
      perbaruiSumberDiHalamanAbout(metaSumber);
    },
    onDatasetChanged: function (ringkasan) {
      badgeDataset.textContent = String(ringkasan.validCount);
      stepDataset.classList.toggle('done', ringkasan.meetsMinimum);

      visualizerCtrl.setDataset(ringkasan);
      traversalCtrl.setDataset(ringkasan);
      perbaruiSumberDiHalamanAbout(datasetCtrl.getSourceMetadata());
    }
  });

  // Pasang event klik pada menu sidebar
  for (let i = 0; i < tombolNavigasi.length; i += 1) {
    tombolNavigasi[i].addEventListener('click', function () {
      pindahHalaman(this.getAttribute('data-page'));
    });
  }

  if (btnMobileMenu) {
    btnMobileMenu.addEventListener('click', function () {
      const terbuka = sidebar.classList.toggle('open');
      backdrop.hidden = !terbuka;
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', tutupMenuMobile);
  }

  if (btnAboutEditSource) {
    btnAboutEditSource.addEventListener('click', function () {
      pindahHalaman('dataset');
    });
  }

  // Simpan referensi aplikasi agar mudah diperiksa
  window.ISPUTree = window.ISPUTree || {};
  window.ISPUTree.app = {
    navigateTo: pindahHalaman,
    getActivePage: function () { return halamanAktif; },
    datasetCtrl: datasetCtrl,
    visualizerCtrl: visualizerCtrl,
    traversalCtrl: traversalCtrl
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', jalankanAplikasi);
} else {
  jalankanAplikasi();
}
