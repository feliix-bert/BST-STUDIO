/**
 * ============================================================================
 * FILE: js/traversal.js
 * Eksekusi Inorder Traversal (Left -> Root -> Right), Tabel Hasil, & Ekspor File
 * Mata Kuliah: Struktur Diskrit 2 — Universitas Sriwijaya (2026)
 * ============================================================================
 *
 * Catatan Integritas Algoritma:
 * - Seluruh hasil pengurutan berasal murni dari metode `bst.inorderTraversalDetailed()`.
 * - Tidak menggunakan `Array.sort()` sama sekali.
 * - Ekspor CSV dan Excel (.xlsx) menyertakan seluruh record hasil pengurutan,
 *   bukan hanya baris pada halaman paginasi yang sedang terlihat.
 */

const BATAS_RINGKAS_URUTAN_NODE = 45;

/* ============================================================================
   BAGIAN 1: Penyusunan Kolom Tabel & Format Ekspor CSV
   ============================================================================ */

/**
 * Membungkus teks dengan tanda kutip ganda apabila mengandung koma, titik koma, atau baris baru.
 */
function formatSelCsv(nilai) {
  const teks = nilai === null || nilai === undefined ? '' : String(nilai);
  if (/[",\r\n;]/.test(teks)) {
    return '"' + teks.replace(/"/g, '""') + '"';
  }
  return teks;
}

/**
 * Menyusun daftar kolom untuk tabel hasil pengurutan dan file ekspor
 * (mempertahankan kolom opsional Kategori, Tanggal, serta atribut tambahan asli).
 */
function buildExportSchema(daftarTerurut, ringkasanDataset) {
  const mapping = (ringkasanDataset && ringkasanDataset.mapping) ? ringkasanDataset.mapping : {};
  const kolomTambahan = (ringkasanDataset && ringkasanDataset.extraColumns) ? ringkasanDataset.extraColumns : [];

  let punyaKategori = Boolean(mapping.category);
  let punyaTanggal = Boolean(mapping.date);

  for (let i = 0; i < daftarTerurut.length; i += 1) {
    if (daftarTerurut[i].category) punyaKategori = true;
    if (daftarTerurut[i].date) punyaTanggal = true;
  }

  const daftarKolom = [
    { key: '__rank', label: 'No', isNumeric: true },
    { key: '__location', label: 'Nama Lokasi', isNumeric: false },
    { key: '__province', label: 'Provinsi', isNumeric: false },
    { key: '__ispu', label: 'Nilai ISPU', isNumeric: true }
  ];

  if (punyaKategori) {
    daftarKolom.push({
      key: '__category',
      label: mapping.category || 'Kategori',
      isNumeric: false
    });
  }

  if (punyaTanggal) {
    daftarKolom.push({
      key: '__date',
      label: mapping.date || 'Tanggal Pengukuran',
      isNumeric: false
    });
  }

  for (let i = 0; i < kolomTambahan.length; i += 1) {
    daftarKolom.push({
      key: 'raw:' + kolomTambahan[i],
      label: kolomTambahan[i],
      rawKey: kolomTambahan[i],
      isNumeric: false
    });
  }

  daftarKolom.push({
    key: '__origOrder',
    label: 'Baris Asli Dataset',
    isNumeric: false
  });

  return {
    columns: daftarKolom,
    hasCategory: punyaKategori,
    hasDate: punyaTanggal
  };
}

/**
 * Mengambil nilai tiap kolom dari sebuah objek record sesuai urutan skema kolom.
 */
function ambilNilaiBarisRecord(record, nomorUrut, daftarKolom) {
  const hasilBaris = [];

  for (let i = 0; i < daftarKolom.length; i += 1) {
    const kol = daftarKolom[i];

    if (kol.key === '__rank') {
      hasilBaris.push(nomorUrut);
    } else if (kol.key === '__location') {
      hasilBaris.push(record.location);
    } else if (kol.key === '__province') {
      hasilBaris.push(record.province);
    } else if (kol.key === '__ispu') {
      hasilBaris.push(record.ispu);
    } else if (kol.key === '__category') {
      hasilBaris.push(record.category || '');
    } else if (kol.key === '__date') {
      hasilBaris.push(record.date || '');
    } else if (kol.key === '__origOrder') {
      hasilBaris.push(record.originalOrder);
    } else if (kol.rawKey) {
      const nilaiMentah = record.rawAttributes ? record.rawAttributes[kol.rawKey] : '';
      hasilBaris.push(nilaiMentah === null || nilaiMentah === undefined ? '' : nilaiMentah);
    } else {
      hasilBaris.push('');
    }
  }

  return hasilBaris;
}

/**
 * Membuat isi teks file CSV dari seluruh record hasil pengurutan Inorder Traversal.
 */
function buildCsvContent(daftarTerurut, ringkasanDataset) {
  const skema = buildExportSchema(daftarTerurut, ringkasanDataset);
  const daftarKolom = skema.columns;
  const kumpulanBarisCsv = [];

  // Baris judul (header)
  const barisHeader = [];
  for (let c = 0; c < daftarKolom.length; c += 1) {
    barisHeader.push(formatSelCsv(daftarKolom[c].label));
  }
  kumpulanBarisCsv.push(barisHeader.join(','));

  // Seluruh baris data hasil Inorder
  for (let r = 0; r < daftarTerurut.length; r += 1) {
    const nilaiSel = ambilNilaiBarisRecord(daftarTerurut[r], r + 1, daftarKolom);
    const teksSel = [];
    for (let c = 0; c < nilaiSel.length; c += 1) {
      teksSel.push(formatSelCsv(nilaiSel[c]));
    }
    kumpulanBarisCsv.push(teksSel.join(','));
  }

  // Karakter BOM (\uFEFF) membantu Microsoft Excel mengenali UTF-8 secara otomatis
  return '\uFEFF' + kumpulanBarisCsv.join('\r\n');
}

/**
 * Memicu pengunduhan file pada browser pengguna.
 */
function unduhBlobSebagaiFile(blob, namaFile) {
  const urlSementara = URL.createObjectURL(blob);
  const tautan = document.createElement('a');
  tautan.href = urlSementara;
  tautan.download = namaFile;
  document.body.appendChild(tautan);
  tautan.click();
  document.body.removeChild(tautan);

  window.setTimeout(function () {
    URL.revokeObjectURL(urlSementara);
  }, 1500);
}

/* ============================================================================
   BAGIAN 2: TraversalController — Mengatur Halaman Inorder Results
   ============================================================================ */

class TraversalController {
  constructor(callbacks) {
    this.getBst = callbacks.getBst || function () { return null; };
    this.onBuildAndTraverseRequested = callbacks.onBuildAndTraverseRequested || function () {};
    this.onNavigateDataset = callbacks.onNavigateDataset || function () {};
    this.onNavigateVisualizer = callbacks.onNavigateVisualizer || function () {};
    this.onTraversalExecuted = callbacks.onTraversalExecuted || function () {};
    this.notify = callbacks.notify || function () {};

    this.datasetSummary = {
      hasDataset: false,
      meetsMinimum: false,
      validCount: 0,
      extraColumns: [],
      mapping: null
    };

    this.sortedRecords = [];
    this.nodeSequence = [];
    this.hasExecutedTraversal = false;

    this.viewState = {
      search: '',
      filterNodeKey: null,
      sequenceExpanded: false,
      pageSize: 25,
      currentPage: 1
    };

    this.hubungkanElemenDom();
  }

  hubungkanElemenDom() {
    this.guardBox = document.getElementById('inorder-guard-state');
    this.guardTitle = document.getElementById('inorder-guard-title');
    this.guardDesc = document.getElementById('inorder-guard-desc');
    this.btnGuardPrimary = document.getElementById('btn-inorder-guard-primary');
    this.btnGuardSecondary = document.getElementById('btn-inorder-guard-secondary');

    this.workspace = document.getElementById('inorder-workspace');
    this.headerActions = document.getElementById('inorder-header-actions');

    this.btnRunInorder = document.getElementById('btn-run-inorder');
    this.btnExportCsv = document.getElementById('btn-export-csv');
    this.btnExportXlsx = document.getElementById('btn-export-xlsx');

    this.statTotalRecords = document.getElementById('inorder-total-records');
    this.statIntegrityNote = document.getElementById('inorder-integrity-note');
    this.statMinIspu = document.getElementById('inorder-min-ispu');
    this.statMinLoc = document.getElementById('inorder-min-loc');
    this.statMaxIspu = document.getElementById('inorder-max-ispu');
    this.statMaxLoc = document.getElementById('inorder-max-loc');
    this.statNodeCount = document.getElementById('inorder-node-count');
    this.statDupSummary = document.getElementById('inorder-dup-summary');

    this.sequenceCountLabel = document.getElementById('sequence-count-label');
    this.sequenceList = document.getElementById('traversal-sequence-list');
    this.btnClearSeqFilter = document.getElementById('btn-clear-seq-filter');
    this.btnToggleSeqExpand = document.getElementById('btn-toggle-seq-expand');

    this.filterIndicator = document.getElementById('inorder-filter-indicator');
    this.inputSearch = document.getElementById('inorder-search');
    this.selectPageSize = document.getElementById('inorder-page-size');
    this.thead = document.getElementById('inorder-results-thead');
    this.tbody = document.getElementById('inorder-results-tbody');
    this.pagination = document.getElementById('inorder-pagination');

    if (!this.workspace) return;

    this.btnGuardPrimary.addEventListener('click', () => {
      if (!this.datasetSummary.hasDataset || !this.datasetSummary.meetsMinimum) {
        this.onNavigateDataset();
      } else {
        this.onBuildAndTraverseRequested();
      }
    });

    this.btnGuardSecondary.addEventListener('click', () => {
      this.onNavigateVisualizer();
    });

    this.btnRunInorder.addEventListener('click', () => {
      this.executeInorderTraversal(true);
    });

    this.btnExportCsv.addEventListener('click', () => this.eksporKeCsv());
    this.btnExportXlsx.addEventListener('click', () => this.eksporKeExcel());

    this.btnClearSeqFilter.addEventListener('click', () => {
      this.viewState.filterNodeKey = null;
      this.viewState.currentPage = 1;
      this.tampilkanUrutanKunjunganNode();
      this.tampilkanTabelTerurut();
    });

    this.btnToggleSeqExpand.addEventListener('click', () => {
      this.viewState.sequenceExpanded = !this.viewState.sequenceExpanded;
      this.tampilkanUrutanKunjunganNode();
    });

    this.inputSearch.addEventListener('input', () => {
      this.viewState.search = this.inputSearch.value.trim().toLowerCase();
      this.viewState.currentPage = 1;
      this.tampilkanTabelTerurut();
    });

    this.selectPageSize.addEventListener('change', () => {
      const nilai = this.selectPageSize.value;
      this.viewState.pageSize = nilai === 'all' ? 'all' : parseInt(nilai, 10);
      this.viewState.currentPage = 1;
      this.tampilkanTabelTerurut();
    });
  }

  setDataset(ringkasan) {
    this.datasetSummary = ringkasan;
    this.bersihkanHasil();
    this.refreshGuardOrResults();
  }

  onTreeChanged() {
    const bst = this.getBst();
    if (!bst || bst.root === null) {
      this.bersihkanHasil();
      this.refreshGuardOrResults();
      return;
    }

    // Perbarui hasil Inorder secara otomatis setiap kali struktur BST berubah
    this.executeInorderTraversal(false);
  }

  bersihkanHasil() {
    this.sortedRecords = [];
    this.nodeSequence = [];
    this.hasExecutedTraversal = false;
    this.viewState.filterNodeKey = null;
    this.viewState.search = '';
    this.viewState.currentPage = 1;
    if (this.inputSearch) this.inputSearch.value = '';
    this.onTraversalExecuted({ sortedCount: 0, executed: false });
  }

  refreshGuardOrResults() {
    const bst = this.getBst();
    const pohonSudahAda = Boolean(bst && bst.root !== null);

    if (!this.datasetSummary.hasDataset || !this.datasetSummary.meetsMinimum) {
      this.guardBox.hidden = false;
      this.workspace.hidden = true;
      this.headerActions.hidden = true;

      if (!this.datasetSummary.hasDataset) {
        this.guardTitle.textContent = 'Dataset Belum Diunggah';
      } else {
        this.guardTitle.textContent = 'Data Valid Kurang dari 15 Record';
      }
      this.guardDesc.textContent =
        'Unggah dataset minimal 15 record valid pada halaman Dataset sebelum menjalankan pengurutan Inorder Traversal.';
      this.btnGuardPrimary.textContent = 'Buka Halaman Dataset';
      this.btnGuardSecondary.hidden = true;
      return;
    }

    if (!pohonSudahAda) {
      this.guardBox.hidden = false;
      this.workspace.hidden = true;
      this.headerActions.hidden = true;

      this.guardTitle.textContent = 'Struktur BST Belum Dibentuk';
      this.guardDesc.textContent =
        'Dataset "' + this.datasetSummary.fileName + '" (' + this.datasetSummary.validCount + ' data valid) sudah siap. Bentuk BST terlebih dahulu untuk menghasilkan urutan data melalui Inorder Traversal.';
      this.btnGuardPrimary.textContent = 'Bangun BST & Jalankan Inorder';
      this.btnGuardSecondary.hidden = false;
      return;
    }

    this.guardBox.hidden = true;
    this.workspace.hidden = false;
    this.headerActions.hidden = false;
  }

  /**
   * Menjalankan Inorder Traversal (Left -> Root -> Right) pada objek BST aktif.
   */
  executeInorderTraversal(tampilkanNotifikasi) {
    const bst = this.getBst();
    if (!bst || bst.root === null) {
      this.refreshGuardOrResults();
      return;
    }

    const hasilTraversal = bst.inorderTraversalDetailed();
    this.sortedRecords = hasilTraversal.records;
    this.nodeSequence = hasilTraversal.nodeSequence;
    this.hasExecutedTraversal = true;

    this.refreshGuardOrResults();
    this.tampilkanRingkasanSorting(bst);
    this.tampilkanUrutanKunjunganNode();
    this.tampilkanTabelTerurut();

    this.onTraversalExecuted({
      sortedCount: this.sortedRecords.length,
      executed: true
    });

    if (tampilkanNotifikasi) {
      this.notify(
        'Inorder Traversal selesai: ' + this.sortedRecords.length + ' record berhasil diurutkan secara ascending.',
        'success'
      );
    }
  }

  tampilkanRingkasanSorting(bst) {
    const totalTerurut = this.sortedRecords.length;
    const totalRecordPohon = bst.countRecords();
    const jumlahNode = bst.countNodes();
    const nodeMin = bst.getMinNode();
    const nodeMax = bst.getMaxNode();

    this.statTotalRecords.textContent = String(totalTerurut);

    if (totalTerurut === this.datasetSummary.validCount && totalTerurut === totalRecordPohon) {
      this.statIntegrityNote.textContent = '100% utuh (' + totalTerurut + '/' + this.datasetSummary.validCount + ' record dataset)';
    } else {
      this.statIntegrityNote.textContent = totalTerurut + '/' + totalRecordPohon + ' record dari struktur BST aktif';
    }

    if (nodeMin !== null) {
      this.statMinIspu.textContent = String(nodeMin.key);
      const daftarLokasiMin = [];
      for (let i = 0; i < nodeMin.records.length; i += 1) {
        daftarLokasiMin.push(nodeMin.records[i].location);
      }
      const teksLokasiMin = daftarLokasiMin.join(', ');
      this.statMinLoc.textContent = teksLokasiMin;
      this.statMinLoc.title = teksLokasiMin;
    } else {
      this.statMinIspu.textContent = '—';
      this.statMinLoc.textContent = '—';
    }

    if (nodeMax !== null) {
      this.statMaxIspu.textContent = String(nodeMax.key);
      const daftarLokasiMax = [];
      for (let i = 0; i < nodeMax.records.length; i += 1) {
        daftarLokasiMax.push(nodeMax.records[i].location);
      }
      const teksLokasiMax = daftarLokasiMax.join(', ');
      this.statMaxLoc.textContent = teksLokasiMax;
      this.statMaxLoc.title = teksLokasiMax;
    } else {
      this.statMaxIspu.textContent = '—';
      this.statMaxLoc.textContent = '—';
    }

    this.statNodeCount.textContent = String(jumlahNode);
    const selisihDuplikat = Math.max(0, totalTerurut - jumlahNode);
    if (selisihDuplikat > 0) {
      this.statDupSummary.textContent = selisihDuplikat + ' record duplikat terjaga';
    } else {
      this.statDupSummary.textContent = 'Tidak ada nilai duplikat';
    }
  }

  tampilkanUrutanKunjunganNode() {
    const totalNode = this.nodeSequence.length;
    this.sequenceCountLabel.textContent = totalNode + ' node dikunjungi';
    this.btnClearSeqFilter.hidden = this.viewState.filterNodeKey === null;

    if (totalNode > BATAS_RINGKAS_URUTAN_NODE) {
      this.btnToggleSeqExpand.hidden = false;
      this.btnToggleSeqExpand.textContent = this.viewState.sequenceExpanded
        ? 'Ringkas Urutan'
        : ('Tampilkan Semua (' + totalNode + ' Node)');
    } else {
      this.btnToggleSeqExpand.hidden = true;
    }

    let daftarTampil = this.nodeSequence;
    if (!this.viewState.sequenceExpanded && totalNode > BATAS_RINGKAS_URUTAN_NODE) {
      daftarTampil = this.nodeSequence.slice(0, BATAS_RINGKAS_URUTAN_NODE);
    }

    const potonganHtml = [];
    for (let i = 0; i < daftarTampil.length; i += 1) {
      const item = daftarTampil[i];
      const sedangAktif = this.viewState.filterNodeKey === item.key;
      const badgeDuplikat = item.recordCount > 1
        ? ('<span class="seq-dup">&times;' + item.recordCount + '</span>')
        : '';

      potonganHtml.push(
        '<button type="button" class="seq-chip ' + (sedangAktif ? 'active' : '') + '" data-node-key="' + item.key + '" title="Urutan kunjungan ke-' + item.order + ': Nilai ISPU ' + item.key + ' (' + item.recordCount + ' lokasi)">' +
        '<span class="seq-idx">#' + item.order + '</span>' +
        '<span class="seq-key">' + item.key + '</span>' +
        badgeDuplikat +
        '</button>'
      );

      if (i < daftarTampil.length - 1) {
        potonganHtml.push('<span class="seq-arrow" aria-hidden="true">&rarr;</span>');
      }
    }

    if (!this.viewState.sequenceExpanded && totalNode > BATAS_RINGKAS_URUTAN_NODE) {
      potonganHtml.push(
        '<span class="subtle-tag">+ ' + (totalNode - BATAS_RINGKAS_URUTAN_NODE) + ' node berikutnya</span>'
      );
    }

    this.sequenceList.innerHTML = potonganHtml.join('');

    const semuaChip = this.sequenceList.querySelectorAll('button[data-node-key]');
    for (let i = 0; i < semuaChip.length; i += 1) {
      semuaChip[i].addEventListener('click', () => {
        const nilaiKlik = Number(semuaChip[i].getAttribute('data-node-key'));
        if (this.viewState.filterNodeKey === nilaiKlik) {
          this.viewState.filterNodeKey = null;
        } else {
          this.viewState.filterNodeKey = nilaiKlik;
        }
        this.viewState.currentPage = 1;
        this.tampilkanUrutanKunjunganNode();
        this.tampilkanTabelTerurut();
      });
    }
  }

  tampilkanTabelTerurut() {
    const skema = buildExportSchema(this.sortedRecords, this.datasetSummary);
    const daftarKolom = skema.columns;

    // 1. Tampilkan baris judul kolom (thead)
    const daftarTh = [];
    for (let i = 0; i < daftarKolom.length; i += 1) {
      const kelasKolom = daftarKolom[i].key === '__rank' ? 'col-num' : '';
      daftarTh.push('<th class="' + kelasKolom + '">' + escapeXml(daftarKolom[i].label) + '</th>');
    }
    this.thead.innerHTML = '<tr>' + daftarTh.join('') + '</tr>';

    // 2. Saring baris untuk tampilan (tanpa mengubah isi sortedRecords asli)
    const daftarBerperingkat = [];
    for (let i = 0; i < this.sortedRecords.length; i += 1) {
      const rec = this.sortedRecords[i];
      const peringkatAsli = i + 1;

      if (this.viewState.filterNodeKey !== null && rec.ispu !== this.viewState.filterNodeKey) {
        continue;
      }

      if (this.viewState.search !== '') {
        const gabunganTeks = (
          rec.location + ' ' +
          rec.province + ' ' +
          rec.ispu + ' ' +
          (rec.category || '') + ' ' +
          (rec.date || '')
        ).toLowerCase();

        if (!gabunganTeks.includes(this.viewState.search)) {
          continue;
        }
      }

      daftarBerperingkat.push({ rank: peringkatAsli, record: rec });
    }

    if (this.viewState.filterNodeKey !== null) {
      this.filterIndicator.textContent =
        'Filter aktif: Node ISPU = ' + this.viewState.filterNodeKey + ' (' + daftarBerperingkat.length + ' record)';
    } else {
      this.filterIndicator.textContent = 'Urutan Ascending (Terkecil → Terbesar)';
    }

    // 3. Hitung paginasi halaman tabel
    const totalTampil = daftarBerperingkat.length;
    const ukuranHalaman = this.viewState.pageSize === 'all'
      ? Math.max(1, totalTampil)
      : this.viewState.pageSize;
    const totalHalaman = Math.max(1, Math.ceil(totalTampil / ukuranHalaman));

    if (this.viewState.currentPage > totalHalaman) {
      this.viewState.currentPage = totalHalaman;
    }

    const indeksMulai = (this.viewState.currentPage - 1) * ukuranHalaman;
    const potonganHalaman = daftarBerperingkat.slice(indeksMulai, indeksMulai + ukuranHalaman);

    // 4. Render baris ke tbody
    if (potonganHalaman.length === 0) {
      this.tbody.innerHTML =
        '<tr><td colspan="' + daftarKolom.length + '" class="empty-table-cell">Tidak ada data terurut yang cocok dengan filter tampilan.</td></tr>';
    } else {
      const barisHtml = [];

      for (let r = 0; r < potonganHalaman.length; r += 1) {
        const item = potonganHalaman[r];
        const nilaiBaris = ambilNilaiBarisRecord(item.record, item.rank, daftarKolom);
        const selTd = [];

        for (let c = 0; c < daftarKolom.length; c += 1) {
          const kol = daftarKolom[c];
          const val = nilaiBaris[c];

          if (kol.key === '__rank') {
            selTd.push('<td class="col-num">' + val + '</td>');
          } else if (kol.key === '__ispu') {
            const kelasBadge = getIspuBadgeClass(item.record.ispu);
            selTd.push('<td><span class="ispu-badge ' + kelasBadge + '">' + escapeXml(val) + '</span></td>');
          } else if (kol.key === '__origOrder') {
            selTd.push('<td class="mono">#' + escapeXml(val) + '</td>');
          } else {
            const teks = String(val === null || val === undefined ? '' : val).trim();
            if (teks !== '') {
              selTd.push('<td>' + escapeXml(teks) + '</td>');
            } else {
              selTd.push('<td><span class="opt-mark">—</span></td>');
            }
          }
        }

        const kelasSorot = this.viewState.filterNodeKey === item.record.ispu ? 'row-highlighted' : '';
        barisHtml.push('<tr class="' + kelasSorot + '">' + selTd.join('') + '</tr>');
      }

      this.tbody.innerHTML = barisHtml.join('');
    }

    renderPaginationControls(this.pagination, {
      totalItems: totalTampil,
      currentPage: this.viewState.currentPage,
      totalPages: totalHalaman,
      startIdx: indeksMulai,
      shownCount: potonganHalaman.length,
      onPageChange: (halamanBaru) => {
        this.viewState.currentPage = halamanBaru;
        this.tampilkanTabelTerurut();
      }
    });
  }

  /**
   * Ekspor SELURUH data terurut ke format CSV (.csv).
   */
  eksporKeCsv() {
    if (this.sortedRecords.length === 0) {
      this.notify('Belum ada hasil Inorder Traversal untuk diekspor.', 'error');
      return;
    }

    const isiCsv = buildCsvContent(this.sortedRecords, this.datasetSummary);
    const blob = new Blob([isiCsv], { type: 'text/csv;charset=utf-8;' });
    const namaDasar = (this.datasetSummary.fileName || 'dataset_ispu').replace(/\.[^.]+$/, '');

    unduhBlobSebagaiFile(blob, namaDasar + '_inorder_sorted.csv');
    this.notify(
      'Berhasil mengekspor seluruh ' + this.sortedRecords.length + ' data terurut ke CSV.',
      'success'
    );
  }

  /**
   * Ekspor SELURUH data terurut ke format Excel (.xlsx).
   */
  eksporKeExcel() {
    if (this.sortedRecords.length === 0) {
      this.notify('Belum ada hasil Inorder Traversal untuk diekspor.', 'error');
      return;
    }

    const skema = buildExportSchema(this.sortedRecords, this.datasetSummary);
    const judulKolom = [];
    for (let c = 0; c < skema.columns.length; c += 1) {
      judulKolom.push(skema.columns[c].label);
    }

    const semuaBarisData = [];
    for (let r = 0; r < this.sortedRecords.length; r += 1) {
      semuaBarisData.push(ambilNilaiBarisRecord(this.sortedRecords[r], r + 1, skema.columns));
    }

    const bytesXlsx = createXlsxBinary(judulKolom, semuaBarisData, 'Hasil Inorder ISPU');
    const blob = new Blob([bytesXlsx], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const namaDasar = (this.datasetSummary.fileName || 'dataset_ispu').replace(/\.[^.]+$/, '');

    unduhBlobSebagaiFile(blob, namaDasar + '_inorder_sorted.xlsx');
    this.notify(
      'Berhasil mengekspor seluruh ' + this.sortedRecords.length + ' data terurut ke Excel (.xlsx).',
      'success'
    );
  }
}

// Ekspos ke global browser & Node.js
const eksporTraversal = {
  buildExportSchema: buildExportSchema,
  buildCsvContent: buildCsvContent,
  TraversalController: TraversalController
};

if (typeof window !== 'undefined') {
  window.ISPUTree = window.ISPUTree || {};
  Object.assign(window.ISPUTree, eksporTraversal);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = eksporTraversal;
}
