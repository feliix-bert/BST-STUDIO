/**
 * ============================================================================
 * FILE: js/visualizer.js
 * Visualisasi Pohon Binary Search Tree (SVG) & Animasi Proses Insertion
 * Mata Kuliah: Struktur Diskrit 2 — Universitas Sriwijaya (2026)
 * ============================================================================
 *
 * Catatan Penting:
 * - File ini memakai class `BinarySearchTree` dari `js/bst.js` untuk struktur datanya.
 * - Koordinat X dan Y setiap node dihitung secara otomatis agar pohon tetap rapi
 *   dan tidak saling bertumpuk, baik untuk 15 data maupun 100–200 data.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const RADIUS_NODE = 21;
const JARAK_VERTIKAL_LEVEL = 84;
const MARGIN_DALAM_SUBTREE = 38;
const JARAK_MINIMAL_ANAK = 46;

/* ============================================================================
   BAGIAN 1: Perhitungan Posisi (X, Y) Node pada Kanvas SVG
   ============================================================================ */

/**
 * Menghitung posisi X dan Y setiap node BST menggunakan rekursi sederhana
 * agar cabang kiri selalu di sebelah kiri induk, dan cabang kanan di sebelah kanan induk.
 */
function computeBstLayout(root) {
  if (root === null || root === undefined) {
    return {
      nodes: [],
      edges: [],
      bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 }
    };
  }

  const petaInfo = new Map();

  // Tahap 1 (Bottom-Up): Hitung lebar relatif subtree kiri dan kanan tiap node
  function ukurLebarSubtree(node) {
    const info = {
      leftShift: 0,
      rightShift: 0,
      minRelX: 0,
      maxRelX: 0
    };

    if (node.left !== null) {
      const infoKiri = ukurLebarSubtree(node.left);
      // Geser anak kiri ke negatif (kiri) agar seluruh subtree kirinya tidak menabrak induk
      const geserKiri = Math.min(-JARAK_MINIMAL_ANAK, -MARGIN_DALAM_SUBTREE - infoKiri.maxRelX);
      info.leftShift = geserKiri;
      info.minRelX = Math.min(0, infoKiri.minRelX + geserKiri);
    }

    if (node.right !== null) {
      const infoKanan = ukurLebarSubtree(node.right);
      // Geser anak kanan ke positif (kanan) agar seluruh subtree kanannya tidak menabrak induk
      const geserKanan = Math.max(JARAK_MINIMAL_ANAK, MARGIN_DALAM_SUBTREE - infoKanan.minRelX);
      info.rightShift = geserKanan;
      info.maxRelX = Math.max(0, infoKanan.maxRelX + geserKanan);
    }

    petaInfo.set(node, info);
    return info;
  }

  ukurLebarSubtree(root);

  // Tahap 2 (Top-Down): Tetapkan koordinat (x, y) absolut dan garis penghubung (edges)
  const daftarNodes = [];
  const daftarEdges = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  function tetapkanKoordinat(node, xSekarang, kedalaman, nodeInduk, peran) {
    const ySekarang = kedalaman * JARAK_VERTIKAL_LEVEL;
    const info = petaInfo.get(node);

    if (xSekarang < minX) minX = xSekarang;
    if (xSekarang > maxX) maxX = xSekarang;
    if (ySekarang < minY) minY = ySekarang;
    if (ySekarang > maxY) maxY = ySekarang;

    daftarNodes.push({
      key: node.key,
      records: node.records,
      recordCount: node.records.length,
      role: peran,
      depth: kedalaman,
      parentKey: nodeInduk !== null ? nodeInduk.key : null,
      leftKey: node.left !== null ? node.left.key : null,
      rightKey: node.right !== null ? node.right.key : null,
      x: xSekarang,
      y: ySekarang
    });

    if (node.left !== null) {
      const xAnakKiri = xSekarang + info.leftShift;
      const yAnakKiri = (kedalaman + 1) * JARAK_VERTIKAL_LEVEL;
      daftarEdges.push({
        fromKey: node.key,
        toKey: node.left.key,
        direction: 'left',
        x1: xSekarang,
        y1: ySekarang,
        x2: xAnakKiri,
        y2: yAnakKiri
      });
      tetapkanKoordinat(node.left, xAnakKiri, kedalaman + 1, node, 'left');
    }

    if (node.right !== null) {
      const xAnakKanan = xSekarang + info.rightShift;
      const yAnakKanan = (kedalaman + 1) * JARAK_VERTIKAL_LEVEL;
      daftarEdges.push({
        fromKey: node.key,
        toKey: node.right.key,
        direction: 'right',
        x1: xSekarang,
        y1: ySekarang,
        x2: xAnakKanan,
        y2: yAnakKanan
      });
      tetapkanKoordinat(node.right, xAnakKanan, kedalaman + 1, node, 'right');
    }
  }

  tetapkanKoordinat(root, 0, 0, null, 'root');

  const ruangTepi = 56;
  return {
    nodes: daftarNodes,
    edges: daftarEdges,
    bounds: {
      minX: minX - ruangTepi,
      maxX: maxX + ruangTepi,
      minY: minY - ruangTepi,
      maxY: maxY + ruangTepi,
      width: (maxX - minX) + ruangTepi * 2,
      height: (maxY - minY) + ruangTepi * 2
    }
  };
}

/**
 * Fungsi pembantu membuat elemen SVG (seperti <circle>, <line>, <text>, <g>).
 */
function buatElemenSvg(namaTag, atributObjek) {
  const elemen = document.createElementNS(SVG_NS, namaTag);
  if (atributObjek) {
    const daftarKunci = Object.keys(atributObjek);
    for (let i = 0; i < daftarKunci.length; i += 1) {
      const k = daftarKunci[i];
      elemen.setAttribute(k, String(atributObjek[k]));
    }
  }
  return elemen;
}

/* ============================================================================
   BAGIAN 2: VisualizerController — Mengatur Animasi, Kanvas SVG, & Detail Node
   ============================================================================ */

class VisualizerController {
  constructor(callbacks) {
    this.bst = new BinarySearchTree();

    this.onTreeChanged = callbacks.onTreeChanged || function () {};
    this.onNavigateDataset = callbacks.onNavigateDataset || function () {};
    this.onNavigateInorder = callbacks.onNavigateInorder || function () {};
    this.notify = callbacks.notify || function () {};

    this.datasetSummary = {
      hasDataset: false,
      validRecords: [],
      meetsMinimum: false
    };

    // Variabel pelacak proses penyisipan (insertion) bertahap
    this.nextRecordIndex = 0;
    this.pendingMicroSteps = [];
    this.isPlaying = false;
    this.playTimer = null;

    // Warna penanda node yang sedang dibandingkan / baru saja dimasukkan
    this.visualHighlight = {
      comparingKey: null,
      finalKey: null,
      visitedKeys: new Set(),
      activeEdgeToKey: null
    };

    this.selectedNodeKey = null;
    this.nodeCoordsMap = new Map();
    this.lastLayout = null;

    // Posisi geser (pan) dan perbesaran (zoom) kanvas
    this.transform = { x: 0, y: 0, scale: 1 };
    this.isPanning = false;
    this.panStart = { x: 0, y: 0, origX: 0, origY: 0 };

    this.hubungkanElemenDom();
  }

  hubungkanElemenDom() {
    this.guardBox = document.getElementById('visualizer-guard-state');
    this.guardTitle = document.getElementById('visualizer-guard-title');
    this.guardDesc = document.getElementById('visualizer-guard-desc');
    this.btnGuardDataset = document.getElementById('btn-guard-to-dataset');
    this.workspace = document.getElementById('visualizer-workspace');
    this.headerActions = document.getElementById('visualizer-header-actions');
    this.btnGotoInorder = document.getElementById('btn-goto-inorder');

    this.btnBuild = document.getElementById('btn-build-bst');
    this.btnStep = document.getElementById('btn-step-bst');
    this.btnPlay = document.getElementById('btn-play-bst');
    this.playBtnLabel = document.getElementById('play-btn-label');
    this.playBtnIcon = document.getElementById('play-btn-icon');
    this.btnReset = document.getElementById('btn-reset-bst');
    this.speedSelect = document.getElementById('bst-speed-select');
    this.chkAutoFollow = document.getElementById('chk-autofollow');

    this.traceCurrentRecord = document.getElementById('trace-current-record');
    this.traceInsertingVal = document.getElementById('trace-inserting-val');
    this.traceComparison = document.getElementById('trace-comparison');
    this.traceFinalPos = document.getElementById('trace-final-pos');

    this.metricNodeCount = document.getElementById('metric-node-count');
    this.metricRecordCount = document.getElementById('metric-record-count');
    this.metricTreeHeight = document.getElementById('metric-tree-height');
    this.metricMinKey = document.getElementById('metric-min-key');
    this.metricMaxKey = document.getElementById('metric-max-key');
    this.metricRootKey = document.getElementById('metric-root-key');

    this.formSearch = document.getElementById('form-bst-search');
    this.inputSearch = document.getElementById('op-search-input');
    this.formDelete = document.getElementById('form-bst-delete');
    this.inputDelete = document.getElementById('op-delete-input');

    this.btnToggleManualInsert = document.getElementById('btn-toggle-manual-insert');
    this.manualInsertDrawer = document.getElementById('manual-insert-drawer');
    this.formManualInsert = document.getElementById('form-manual-insert');
    this.inputManualLoc = document.getElementById('manual-loc');
    this.inputManualProv = document.getElementById('manual-prov');
    this.inputManualIspu = document.getElementById('manual-ispu');
    this.inputManualCat = document.getElementById('manual-cat');
    this.btnCloseManualInsert = document.getElementById('btn-close-manual-insert');

    this.viewport = document.getElementById('bst-viewport');
    this.transformGroup = document.getElementById('bst-transform-group');
    this.edgesLayer = document.getElementById('bst-edges-layer');
    this.nodesLayer = document.getElementById('bst-nodes-layer');
    this.emptyPrompt = document.getElementById('canvas-empty-prompt');

    this.btnZoomIn = document.getElementById('btn-zoom-in');
    this.btnZoomOut = document.getElementById('btn-zoom-out');
    this.btnZoomFit = document.getElementById('btn-zoom-fit');
    this.btnZoomReset = document.getElementById('btn-zoom-reset');
    this.zoomLabel = document.getElementById('zoom-level-label');

    this.inspRoleBadge = document.getElementById('inspector-role-badge');
    this.inspEmpty = document.getElementById('inspector-empty');
    this.inspContent = document.getElementById('inspector-content');
    this.inspKey = document.getElementById('insp-key');
    this.inspRecordCount = document.getElementById('insp-record-count');
    this.inspParent = document.getElementById('insp-parent');
    this.inspLeft = document.getElementById('insp-left');
    this.inspRight = document.getElementById('insp-right');
    this.inspDepth = document.getElementById('insp-depth');
    this.inspRecordsList = document.getElementById('insp-records-list');
    this.btnInspDeleteNode = document.getElementById('btn-insp-delete-node');

    if (!this.viewport) return;

    this.btnGuardDataset.addEventListener('click', () => this.onNavigateDataset());
    this.btnGotoInorder.addEventListener('click', () => this.onNavigateInorder());

    this.btnBuild.addEventListener('click', () => this.buildFullTree());
    this.btnStep.addEventListener('click', () => {
      this.hentikanAnimasi();
      this.jalankanSatuLangkah(false);
    });
    this.btnPlay.addEventListener('click', () => this.togglePlayPause());
    this.btnReset.addEventListener('click', () => this.resetTree(true));

    this.speedSelect.addEventListener('change', () => {
      if (this.isPlaying) {
        this.hentikanAnimasi();
        this.mulaiAnimasi();
      }
    });

    this.formSearch.addEventListener('submit', (e) => {
      e.preventDefault();
      this.cariNodePadaBst();
    });

    this.formDelete.addEventListener('submit', (e) => {
      e.preventDefault();
      const nilai = parseFloat(this.inputDelete.value);
      if (Number.isNaN(nilai)) {
        this.notify('Masukkan nilai key ISPU yang ingin dihapus.', 'error');
        return;
      }
      this.hapusNodePadaBst(nilai);
      this.inputDelete.value = '';
    });

    this.btnToggleManualInsert.addEventListener('click', () => {
      this.manualInsertDrawer.hidden = !this.manualInsertDrawer.hidden;
    });
    this.btnCloseManualInsert.addEventListener('click', () => {
      this.manualInsertDrawer.hidden = true;
    });
    this.formManualInsert.addEventListener('submit', (e) => {
      e.preventDefault();
      this.tambahNodeUjiManual();
    });

    this.btnInspDeleteNode.addEventListener('click', () => {
      if (this.selectedNodeKey !== null) {
        this.hapusNodePadaBst(this.selectedNodeKey);
      }
    });

    this.btnZoomIn.addEventListener('click', () => this.ubahSkalaZoom(1.22));
    this.btnZoomOut.addEventListener('click', () => this.ubahSkalaZoom(1 / 1.22));
    this.btnZoomFit.addEventListener('click', () => this.fitToView());
    this.btnZoomReset.addEventListener('click', () => this.resetZoom100());

    this.pasangInteraksiGeserDanZoom();
  }

  pasangInteraksiGeserDanZoom() {
    this.viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.bst-node-group')) return;

      this.isPanning = true;
      this.viewport.classList.add('panning');
      this.panStart = {
        x: e.clientX,
        y: e.clientY,
        origX: this.transform.x,
        origY: this.transform.y
      };
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isPanning) return;
      this.transform.x = this.panStart.origX + (e.clientX - this.panStart.x);
      this.transform.y = this.panStart.origY + (e.clientY - this.panStart.y);
      this.terapkanTransformasiKanvas();
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        this.viewport.classList.remove('panning');
      }
    });

    this.viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const kotak = this.viewport.getBoundingClientRect();
        const kursorX = e.clientX - kotak.left;
        const kursorY = e.clientY - kotak.top;

        const faktor = e.deltaY < 0 ? 1.12 : (1 / 1.12);
        const skalaBaru = Math.min(2.4, Math.max(0.12, this.transform.scale * faktor));
        const rasio = skalaBaru / this.transform.scale;

        this.transform.x = kursorX - (kursorX - this.transform.x) * rasio;
        this.transform.y = kursorY - (kursorY - this.transform.y) * rasio;
        this.transform.scale = skalaBaru;
        this.terapkanTransformasiKanvas();
      },
      { passive: false }
    );
  }

  setDataset(ringkasan) {
    this.hentikanAnimasi();
    this.datasetSummary = ringkasan;
    this.resetTree(false);

    if (!ringkasan.hasDataset) {
      this.guardBox.hidden = false;
      this.workspace.hidden = true;
      this.headerActions.hidden = true;
      this.guardTitle.textContent = 'Dataset Belum Tersedia';
      this.guardDesc.textContent =
        'Unggah dataset minimal 15 record valid pada halaman Dataset terlebih dahulu sebelum membentuk Binary Search Tree.';
      return;
    }

    if (!ringkasan.meetsMinimum) {
      this.guardBox.hidden = false;
      this.workspace.hidden = true;
      this.headerActions.hidden = true;
      this.guardTitle.textContent = 'Jumlah Data Valid Belum Mencukupi';
      this.guardDesc.textContent =
        'Dataset "' + ringkasan.fileName + '" baru memiliki ' + ringkasan.validCount + ' record valid. Dibutuhkan minimal 15 record valid.';
      return;
    }

    this.guardBox.hidden = true;
    this.workspace.hidden = false;
    this.headerActions.hidden = false;
    this.resetTeksStatusAwal();
  }

  onPageShown() {
    if (this.bst.root !== null && this.transform.x === 0 && this.transform.y === 0) {
      this.fitToView();
    }
  }

  resetTeksStatusAwal() {
    const total = this.datasetSummary.validRecords.length;
    this.traceCurrentRecord.textContent = 'Siap memproses (0 / ' + total + ' record)';
    this.traceInsertingVal.textContent = '—';
    this.traceComparison.textContent = 'Tekan Build BST, Step by Step, atau Play';
    this.traceFinalPos.textContent = 'Urutan asli dataset dipertahankan';
  }

  /**
   * Membangun seluruh BST sekaligus sesuai urutan asli dataset.
   */
  buildFullTree() {
    if (!this.datasetSummary.meetsMinimum) return;
    this.hentikanAnimasi();

    this.bst.clear();
    const daftarData = this.datasetSummary.validRecords;
    let hasilInsertTerakhir = null;

    for (let i = 0; i < daftarData.length; i += 1) {
      const rec = daftarData[i];
      hasilInsertTerakhir = this.bst.insert(rec.ispu, rec);
    }

    this.nextRecordIndex = daftarData.length;
    this.pendingMicroSteps = [];

    const recordTerakhir = daftarData[daftarData.length - 1];
    this.visualHighlight = {
      comparingKey: null,
      finalKey: recordTerakhir ? recordTerakhir.ispu : null,
      visitedKeys: new Set(),
      activeEdgeToKey: null
    };

    this.selectedNodeKey = this.bst.root ? this.bst.root.key : null;

    this.traceCurrentRecord.textContent = 'Selesai (' + daftarData.length + ' / ' + daftarData.length + ' record diproses)';
    this.traceInsertingVal.textContent = recordTerakhir ? ('ISPU = ' + recordTerakhir.ispu) : '—';
    this.traceComparison.textContent = 'Seluruh record dimasukkan sesuai urutan asli file';
    this.traceFinalPos.textContent = hasilInsertTerakhir
      ? this.jelaskanPosisiAkhir(hasilInsertTerakhir)
      : 'Konstruksi BST selesai';

    this.gambarPohonSvg();
    this.fitToView();
    this.kirimPerubahanKeAplikasi();
    this.notify(
      'BST berhasil dibentuk: ' + this.bst.countNodes() + ' node dari ' + daftarData.length + ' record.',
      'success'
    );
  }

  /**
   * Menyiapkan daftar langkah perbandingan dari Root untuk 1 record
   * agar tombol "Step by Step" dapat memperlihatkan jalannya nilai ke kiri/kanan.
   */
  siapkanLangkahMikro(record, nomorUrut, totalData) {
    const nilaiKey = record.ispu;
    const daftarLangkah = [];

    if (this.bst.root === null) {
      daftarLangkah.push({
        kind: 'commit-insert',
        record: record,
        recordNumber: nomorUrut,
        totalRecords: totalData,
        visitedBefore: []
      });
      return daftarLangkah;
    }

    let sekarang = this.bst.root;
    const jalurKunjungan = [];

    while (sekarang !== null) {
      jalurKunjungan.push(sekarang.key);
      const salinanJalur = jalurKunjungan.slice();

      if (nilaiKey === sekarang.key) {
        daftarLangkah.push({
          kind: 'compare',
          record: record,
          recordNumber: nomorUrut,
          totalRecords: totalData,
          comparingKey: sekarang.key,
          visitedKeys: salinanJalur,
          nextEdgeKey: null,
          message: nilaiKey + ' === Node ' + sekarang.key + ' → Nilai sama (Duplikat)'
        });
        break;
      }

      if (nilaiKey < sekarang.key) {
        const anakKiri = sekarang.left;
        const ketKosong = anakKiri === null ? ' [posisi kosong]' : '';
        daftarLangkah.push({
          kind: 'compare',
          record: record,
          recordNumber: nomorUrut,
          totalRecords: totalData,
          comparingKey: sekarang.key,
          visitedKeys: salinanJalur,
          nextEdgeKey: anakKiri ? anakKiri.key : null,
          message: nilaiKey + ' < Node ' + sekarang.key + ' → Bergerak ke Kiri (Left)' + ketKosong
        });
        sekarang = anakKiri;
      } else {
        const anakKanan = sekarang.right;
        const ketKosong = anakKanan === null ? ' [posisi kosong]' : '';
        daftarLangkah.push({
          kind: 'compare',
          record: record,
          recordNumber: nomorUrut,
          totalRecords: totalData,
          comparingKey: sekarang.key,
          visitedKeys: salinanJalur,
          nextEdgeKey: anakKanan ? anakKanan.key : null,
          message: nilaiKey + ' > Node ' + sekarang.key + ' → Bergerak ke Kanan (Right)' + ketKosong
        });
        sekarang = anakKanan;
      }
    }

    daftarLangkah.push({
      kind: 'commit-insert',
      record: record,
      recordNumber: nomorUrut,
      totalRecords: totalData,
      visitedBefore: jalurKunjungan.slice()
    });

    return daftarLangkah;
  }

  /**
   * Menjalankan satu langkah animasi insertion.
   */
  jalankanSatuLangkah(modeCepatTurbo) {
    const daftarData = this.datasetSummary.validRecords;
    if (!daftarData || daftarData.length === 0) return false;

    if (this.nextRecordIndex >= daftarData.length && this.pendingMicroSteps.length === 0) {
      this.hentikanAnimasi();
      this.notify('Seluruh record dataset telah dimasukkan ke dalam BST.', 'info');
      return false;
    }

    // Jika kecepatan Turbo dipilih (untuk 100-200 data), langsung masukkan 1 record per langkah
    if (modeCepatTurbo) {
      let rec = daftarData[this.nextRecordIndex];
      if (this.pendingMicroSteps.length > 0) {
        rec = this.pendingMicroSteps[0].record;
      }

      const nomorData = this.nextRecordIndex + 1;
      this.pendingMicroSteps = [];
      const hasilInsert = this.bst.insert(rec.ispu, rec);
      this.nextRecordIndex += 1;

      const setJalur = new Set();
      for (let i = 0; i < hasilInsert.steps.length; i += 1) {
        setJalur.add(hasilInsert.steps[i].nodeKey);
      }

      this.visualHighlight = {
        comparingKey: null,
        finalKey: rec.ispu,
        visitedKeys: setJalur,
        activeEdgeToKey: rec.ispu
      };
      this.selectedNodeKey = rec.ispu;

      this.traceCurrentRecord.textContent = 'Record ' + nomorData + ' / ' + daftarData.length + ' — ' + rec.location + ' (' + rec.province + ')';
      this.traceInsertingVal.textContent = 'ISPU = ' + rec.ispu;
      this.traceComparison.textContent = this.ringkasLangkahPerbandingan(rec.ispu, hasilInsert.steps);
      this.traceFinalPos.textContent = this.jelaskanPosisiAkhir(hasilInsert);

      this.gambarPohonSvg();
      if (this.bst.countNodes() === 1) {
        this.resetZoom100();
      } else if (this.chkAutoFollow.checked) {
        this.pastikanNodeTerlihat(rec.ispu);
      }
      this.kirimPerubahanKeAplikasi();
      return this.nextRecordIndex < daftarData.length;
    }

    // Mode langkah detail (perbandingan satu per satu)
    if (this.pendingMicroSteps.length === 0) {
      const recBerikutnya = daftarData[this.nextRecordIndex];
      this.pendingMicroSteps = this.siapkanLangkahMikro(
        recBerikutnya,
        this.nextRecordIndex + 1,
        daftarData.length
      );
    }

    const langkahAktif = this.pendingMicroSteps.shift();
    const rec = langkahAktif.record;

    this.traceCurrentRecord.textContent =
      'Record ' + langkahAktif.recordNumber + ' / ' + langkahAktif.totalRecords + ' — ' + rec.location + ' (' + rec.province + ')';
    this.traceInsertingVal.textContent = 'ISPU = ' + rec.ispu;

    if (langkahAktif.kind === 'compare') {
      this.visualHighlight = {
        comparingKey: langkahAktif.comparingKey,
        finalKey: null,
        visitedKeys: new Set(langkahAktif.visitedKeys),
        activeEdgeToKey: langkahAktif.nextEdgeKey
      };
      this.selectedNodeKey = langkahAktif.comparingKey;
      this.traceComparison.textContent = langkahAktif.message;
      this.traceFinalPos.textContent = 'Menelusuri cabang pohon...';

      this.gambarPohonSvg();
      if (this.chkAutoFollow.checked) {
        this.pastikanNodeTerlihat(langkahAktif.comparingKey);
      }
    } else if (langkahAktif.kind === 'commit-insert') {
      const hasilInsert = this.bst.insert(rec.ispu, rec);
      this.nextRecordIndex += 1;

      this.visualHighlight = {
        comparingKey: null,
        finalKey: rec.ispu,
        visitedKeys: new Set(langkahAktif.visitedBefore),
        activeEdgeToKey: rec.ispu
      };
      this.selectedNodeKey = rec.ispu;

      this.traceComparison.textContent = this.ringkasLangkahPerbandingan(rec.ispu, hasilInsert.steps);
      this.traceFinalPos.textContent = this.jelaskanPosisiAkhir(hasilInsert);

      this.gambarPohonSvg();
      if (this.bst.countNodes() === 1) {
        this.resetZoom100();
      } else if (this.chkAutoFollow.checked) {
        this.pastikanNodeTerlihat(rec.ispu);
      }
      this.kirimPerubahanKeAplikasi();
    }

    return this.nextRecordIndex < daftarData.length || this.pendingMicroSteps.length > 0;
  }

  ringkasLangkahPerbandingan(nilaiKey, daftarSteps) {
    if (!daftarSteps || daftarSteps.length === 0) return '—';

    let langkahBandingTerakhir = null;
    for (let i = 0; i < daftarSteps.length; i += 1) {
      if (daftarSteps[i].type === 'compare') {
        langkahBandingTerakhir = daftarSteps[i];
      }
    }

    if (langkahBandingTerakhir === null) {
      return 'Pohon kosong → ' + nilaiKey + ' ditetapkan sebagai Root';
    }
    if (langkahBandingTerakhir.comparison === '===') {
      return nilaiKey + ' === Node ' + langkahBandingTerakhir.nodeKey + ' → Digabung ke array records';
    }
    const arah = langkahBandingTerakhir.nextDirection === 'left' ? 'Kiri (Left)' : 'Kanan (Right)';
    return nilaiKey + ' ' + langkahBandingTerakhir.comparison + ' Node ' + langkahBandingTerakhir.nodeKey + ' → Masuk ke ' + arah;
  }

  jelaskanPosisiAkhir(hasilInsert) {
    if (hasilInsert.direction === 'root') {
      return 'Ditempatkan sebagai Root (Key ' + hasilInsert.insertedKey + ')';
    }
    if (hasilInsert.isDuplicate) {
      return 'Duplikat pada Node ' + hasilInsert.insertedKey + ' (' + hasilInsert.node.records.length + ' record lokasi)';
    }
    const posisiAnak = hasilInsert.direction === 'left' ? 'Left Child' : 'Right Child';
    return 'Disisipkan sebagai ' + posisiAnak + ' dari Node ' + hasilInsert.parentKey;
  }

  togglePlayPause() {
    if (this.isPlaying) {
      this.hentikanAnimasi();
      return;
    }

    const daftarData = this.datasetSummary.validRecords;
    if (!daftarData || daftarData.length === 0) return;

    if (this.nextRecordIndex >= daftarData.length && this.pendingMicroSteps.length === 0) {
      this.resetTree(false);
    }

    this.mulaiAnimasi();
  }

  mulaiAnimasi() {
    this.isPlaying = true;
    this.perbaruiTombolPlay();

    const jalankanDetak = () => {
      if (!this.isPlaying) return;
      const jedaMs = parseInt(this.speedSelect.value, 10) || 420;
      const adalahTurbo = jedaMs <= 50;
      const masihAda = this.jalankanSatuLangkah(adalahTurbo);

      if (masihAda && this.isPlaying) {
        this.playTimer = window.setTimeout(jalankanDetak, jedaMs);
      } else {
        this.hentikanAnimasi();
        if (this.nextRecordIndex >= this.datasetSummary.validRecords.length) {
          this.notify('Animasi pembentukan BST selesai.', 'success');
        }
      }
    };

    jalankanDetak();
  }

  hentikanAnimasi() {
    this.isPlaying = false;
    if (this.playTimer !== null) {
      window.clearTimeout(this.playTimer);
      this.playTimer = null;
    }
    this.perbaruiTombolPlay();
  }

  perbaruiTombolPlay() {
    if (this.isPlaying) {
      this.playBtnLabel.textContent = 'Pause';
      this.playBtnIcon.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    } else {
      this.playBtnLabel.textContent = 'Play';
      this.playBtnIcon.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    }
  }

  resetTree(tampilkanPesan) {
    this.hentikanAnimasi();
    this.bst.clear();
    this.nextRecordIndex = 0;
    this.pendingMicroSteps = [];
    this.selectedNodeKey = null;
    this.visualHighlight = {
      comparingKey: null,
      finalKey: null,
      visitedKeys: new Set(),
      activeEdgeToKey: null
    };

    if (this.datasetSummary.hasDataset) {
      this.resetTeksStatusAwal();
    }

    this.gambarPohonSvg();
    this.kirimPerubahanKeAplikasi();

    if (tampilkanPesan) {
      this.notify('Struktur BST telah di-reset.', 'info');
    }
  }

  /* ==========================================================================
     Operasi Interaktif pada Pohon: Cari (search), Hapus (delete), & Insert Uji
     ========================================================================== */

  cariNodePadaBst() {
    const nilaiCari = parseFloat(this.inputSearch.value);
    if (Number.isNaN(nilaiCari)) {
      this.notify('Masukkan angka nilai ISPU untuk dicari.', 'error');
      return;
    }
    if (this.bst.root === null) {
      this.notify('Pohon BST masih kosong. Bangun BST terlebih dahulu.', 'error');
      return;
    }

    this.hentikanAnimasi();
    const jejak = this.bst.searchWithTrace(nilaiCari);
    const daftarNodeDikunjungi = [];
    for (let i = 0; i < jejak.steps.length; i += 1) {
      daftarNodeDikunjungi.push(jejak.steps[i].nodeKey);
    }

    if (jejak.found) {
      this.visualHighlight = {
        comparingKey: null,
        finalKey: nilaiCari,
        visitedKeys: new Set(daftarNodeDikunjungi),
        activeEdgeToKey: nilaiCari
      };
      this.selectedNodeKey = nilaiCari;
      this.traceCurrentRecord.textContent = 'Operasi search(key)';
      this.traceInsertingVal.textContent = 'Cari ISPU = ' + nilaiCari;
      this.traceComparison.textContent = 'Jalur kunjungan: ' + daftarNodeDikunjungi.join(' → ');
      this.traceFinalPos.textContent = 'Ditemukan Node ' + nilaiCari + ' (' + jejak.node.records.length + ' record)';

      this.gambarPohonSvg();
      this.pastikanNodeTerlihat(nilaiCari);
    } else {
      this.visualHighlight = {
        comparingKey: jejak.parentKey,
        finalKey: null,
        visitedKeys: new Set(daftarNodeDikunjungi),
        activeEdgeToKey: null
      };
      this.traceCurrentRecord.textContent = 'Operasi search(key)';
      this.traceInsertingVal.textContent = 'Cari ISPU = ' + nilaiCari;
      this.traceComparison.textContent = 'Jalur kunjungan: ' + daftarNodeDikunjungi.join(' → ') + ' → null';
      this.traceFinalPos.textContent = 'Nilai ISPU ' + nilaiCari + ' tidak ditemukan pada BST';

      this.gambarPohonSvg();
      if (jejak.parentKey !== null) {
        this.pastikanNodeTerlihat(jejak.parentKey);
      }
      this.notify('Nilai ISPU ' + nilaiCari + ' tidak ditemukan di dalam BST.', 'info');
    }
  }

  hapusNodePadaBst(keyYangDihapus) {
    if (this.bst.root === null) {
      this.notify('Pohon BST masih kosong.', 'error');
      return;
    }

    this.hentikanAnimasi();
    const hasil = this.bst.delete(keyYangDihapus);
    if (!hasil.deleted) {
      this.notify('Node dengan key ISPU ' + keyYangDihapus + ' tidak ditemukan.', 'error');
      return;
    }

    let keteranganKasus = 'Simpul daun (leaf)';
    if (hasil.caseType === 'single-child') {
      keteranganKasus = 'Simpul 1 anak (dihubungkan langsung ke induk)';
    } else if (hasil.caseType === 'two-children') {
      keteranganKasus = 'Simpul 2 anak (digantikan Inorder Successor: Node ' + hasil.successorKey + ')';
    }

    if (this.selectedNodeKey === keyYangDihapus) {
      if (hasil.successorKey !== null) {
        this.selectedNodeKey = hasil.successorKey;
      } else if (this.bst.root !== null) {
        this.selectedNodeKey = this.bst.root.key;
      } else {
        this.selectedNodeKey = null;
      }
    }

    this.visualHighlight = {
      comparingKey: null,
      finalKey: hasil.successorKey,
      visitedKeys: new Set(),
      activeEdgeToKey: null
    };

    this.traceCurrentRecord.textContent = 'Operasi delete(' + keyYangDihapus + ')';
    this.traceInsertingVal.textContent = 'Hapus Key = ' + keyYangDihapus;
    this.traceComparison.textContent = keteranganKasus;
    this.traceFinalPos.textContent = hasil.deletedRecordsCount + ' record dihapus · Struktur BST tetap valid';

    this.gambarPohonSvg();
    this.kirimPerubahanKeAplikasi();
    this.notify('Node ISPU ' + keyYangDihapus + ' berhasil dihapus dari BST.', 'success');
  }

  tambahNodeUjiManual() {
    const lokasi = this.inputManualLoc.value.trim();
    const provinsi = this.inputManualProv.value.trim();
    const nilaiIspu = parseFloat(this.inputManualIspu.value);
    const kategori = this.inputManualCat.value.trim();

    if (!lokasi || !provinsi || Number.isNaN(nilaiIspu) || nilaiIspu < 0) {
      this.notify('Lengkapi Nama Lokasi, Provinsi, dan Nilai ISPU (>= 0).', 'error');
      return;
    }

    this.hentikanAnimasi();

    const dataUji = {
      originalOrder: 'Uji',
      location: lokasi,
      province: provinsi,
      ispu: nilaiIspu,
      category: kategori,
      date: '',
      rawAttributes: {
        'Nama Lokasi': lokasi,
        Provinsi: provinsi,
        'Nilai ISPU': nilaiIspu,
        Kategori: kategori
      },
      isValid: true
    };

    const hasilInsert = this.bst.insert(nilaiIspu, dataUji);
    const setJalur = new Set();
    for (let i = 0; i < hasilInsert.steps.length; i += 1) {
      setJalur.add(hasilInsert.steps[i].nodeKey);
    }

    this.visualHighlight = {
      comparingKey: null,
      finalKey: nilaiIspu,
      visitedKeys: setJalur,
      activeEdgeToKey: nilaiIspu
    };
    this.selectedNodeKey = nilaiIspu;

    this.traceCurrentRecord.textContent = 'Uji insert() Manual — ' + lokasi + ' (' + provinsi + ')';
    this.traceInsertingVal.textContent = 'ISPU = ' + nilaiIspu;
    this.traceComparison.textContent = this.ringkasLangkahPerbandingan(nilaiIspu, hasilInsert.steps);
    this.traceFinalPos.textContent = this.jelaskanPosisiAkhir(hasilInsert);

    this.inputManualLoc.value = '';
    this.inputManualProv.value = '';
    this.inputManualIspu.value = '';
    this.inputManualCat.value = '';

    this.gambarPohonSvg();
    if (this.bst.countNodes() === 1) {
      this.resetZoom100();
    } else {
      this.pastikanNodeTerlihat(nilaiIspu);
    }
    this.kirimPerubahanKeAplikasi();
    this.notify('Data uji "' + lokasi + '" (ISPU ' + nilaiIspu + ') dimasukkan ke BST.', 'success');
  }

  /* ==========================================================================
     Menggambar Struktur Pohon ke Elemen SVG & Panel Detail Node
     ========================================================================== */

  gambarPohonSvg() {
    const layout = computeBstLayout(this.bst.root);
    this.lastLayout = layout;
    this.nodeCoordsMap.clear();

    this.edgesLayer.innerHTML = '';
    this.nodesLayer.innerHTML = '';

    const pohonKosong = layout.nodes.length === 0;
    this.emptyPrompt.hidden = !pohonKosong;

    // Tampilkan angka statistik pohon langsung dari metode BST
    const jumlahNode = this.bst.countNodes();
    const jumlahRecord = this.bst.countRecords();
    const tinggiPohon = this.bst.getHeight();
    const nilaiMin = this.bst.getMin();
    const nilaiMax = this.bst.getMax();

    this.metricNodeCount.textContent = String(jumlahNode);
    this.metricRecordCount.textContent = String(jumlahRecord);
    this.metricTreeHeight.textContent = String(tinggiPohon);
    this.metricMinKey.textContent = nilaiMin !== null ? String(nilaiMin) : '—';
    this.metricMaxKey.textContent = nilaiMax !== null ? String(nilaiMax) : '—';
    this.metricRootKey.textContent = this.bst.root !== null ? String(this.bst.root.key) : '—';
    this.btnGotoInorder.disabled = jumlahNode === 0;

    if (pohonKosong) {
      this.tampilkanDetailNode(null);
      return;
    }

    // 1. Gambar garis cabang (edges) beserta huruf penunjuk L / R
    const fragGaris = document.createDocumentFragment();
    for (let i = 0; i < layout.edges.length; i += 1) {
      const garis = layout.edges[i];

      const dilewati =
        this.visualHighlight.visitedKeys.has(garis.fromKey) &&
        (this.visualHighlight.visitedKeys.has(garis.toKey) ||
          this.visualHighlight.finalKey === garis.toKey ||
          this.visualHighlight.comparingKey === garis.toKey);

      let kelasGaris = 'bst-edge';
      if (this.visualHighlight.activeEdgeToKey === garis.toKey) {
        kelasGaris += ' edge-active';
      } else if (dilewati) {
        kelasGaris += ' edge-traversed';
      }

      fragGaris.appendChild(
        buatElemenSvg('line', {
          x1: garis.x1,
          y1: garis.y1,
          x2: garis.x2,
          y2: garis.y2,
          class: kelasGaris
        })
      );

      const tengahX = (garis.x1 + garis.x2) / 2 + (garis.direction === 'left' ? -8 : 8);
      const tengahY = (garis.y1 + garis.y2) / 2 - 4;
      const teksArah = buatElemenSvg('text', {
        x: tengahX,
        y: tengahY,
        'text-anchor': 'middle',
        class: 'bst-edge-dir'
      });
      teksArah.textContent = garis.direction === 'left' ? 'L' : 'R';
      fragGaris.appendChild(teksArah);
    }
    this.edgesLayer.appendChild(fragGaris);

    // 2. Gambar lingkaran tiap node beserta angka ISPU & badge duplikat (×n)
    const fragNode = document.createDocumentFragment();
    let nodeTerpilih = null;

    for (let i = 0; i < layout.nodes.length; i += 1) {
      const n = layout.nodes[i];
      this.nodeCoordsMap.set(n.key, n);

      const daftarKelas = ['bst-node-group'];
      if (n.role === 'root') daftarKelas.push('is-root');
      if (this.selectedNodeKey === n.key) {
        daftarKelas.push('is-selected');
        nodeTerpilih = n;
      }

      if (this.visualHighlight.comparingKey === n.key) {
        daftarKelas.push('is-comparing');
      } else if (this.visualHighlight.finalKey === n.key) {
        daftarKelas.push('is-final');
      } else if (this.visualHighlight.visitedKeys.has(n.key)) {
        daftarKelas.push('is-visited-path');
      }

      const grup = buatElemenSvg('g', {
        transform: 'translate(' + n.x + ', ' + n.y + ')',
        class: daftarKelas.join(' '),
        'data-key': n.key
      });

      if (this.selectedNodeKey === n.key) {
        grup.appendChild(
          buatElemenSvg('circle', {
            cx: 0,
            cy: 0,
            r: RADIUS_NODE + 5,
            fill: 'none',
            'stroke-width': 4,
            class: 'bst-node-ring'
          })
        );
      }

      grup.appendChild(
        buatElemenSvg('circle', {
          cx: 0,
          cy: 0,
          r: RADIUS_NODE,
          class: 'bst-node-circle'
        })
      );

      const teksKey = String(n.key);
      const ukuranHuruf = teksKey.length >= 4 ? '10.5px' : '12px';
      const labelAngka = buatElemenSvg('text', {
        x: 0,
        y: 4,
        'text-anchor': 'middle',
        class: 'bst-node-label',
        style: 'font-size:' + ukuranHuruf
      });
      labelAngka.textContent = teksKey;
      grup.appendChild(labelAngka);

      if (n.role === 'root') {
        const labelRoot = buatElemenSvg('text', {
          x: 0,
          y: -(RADIUS_NODE + 8),
          'text-anchor': 'middle',
          class: 'bst-root-tag'
        });
        labelRoot.textContent = 'ROOT';
        grup.appendChild(labelRoot);
      }

      // Tampilkan lencana jumlah data jika terdapat nilai ISPU duplikat
      if (n.recordCount > 1) {
        const teksDup = '×' + n.recordCount;
        const lebarPill = Math.max(22, teksDup.length * 6.5 + 8);
        grup.appendChild(
          buatElemenSvg('rect', {
            x: RADIUS_NODE - 8,
            y: -(RADIUS_NODE + 6),
            width: lebarPill,
            height: 15,
            rx: 7.5,
            class: 'bst-dup-pill'
          })
        );
        const elemenTeksDup = buatElemenSvg('text', {
          x: RADIUS_NODE - 8 + lebarPill / 2,
          y: -(RADIUS_NODE - 5),
          'text-anchor': 'middle',
          class: 'bst-dup-text'
        });
        elemenTeksDup.textContent = teksDup;
        grup.appendChild(elemenTeksDup);
      }

      grup.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectedNodeKey = n.key;
        this.gambarPohonSvg();
      });

      fragNode.appendChild(grup);
    }

    this.nodesLayer.appendChild(fragNode);
    this.tampilkanDetailNode(nodeTerpilih);
  }

  tampilkanDetailNode(infoNode) {
    if (!infoNode) {
      this.inspRoleBadge.textContent = 'Pilih Node';
      this.inspEmpty.hidden = false;
      this.inspContent.hidden = true;
      return;
    }

    this.inspEmpty.hidden = true;
    this.inspContent.hidden = false;

    let teksPeran = 'Root Node';
    if (infoNode.role === 'left') teksPeran = 'Left Child';
    else if (infoNode.role === 'right') teksPeran = 'Right Child';

    this.inspRoleBadge.textContent = teksPeran;
    this.inspKey.textContent = String(infoNode.key);
    this.inspRecordCount.textContent = infoNode.recordCount + ' lokasi';
    this.inspParent.textContent = infoNode.parentKey !== null ? ('Node ' + infoNode.parentKey) : '— (Root)';
    this.inspLeft.textContent = infoNode.leftKey !== null ? ('Node ' + infoNode.leftKey) : 'null';
    this.inspRight.textContent = infoNode.rightKey !== null ? ('Node ' + infoNode.rightKey) : 'null';
    this.inspDepth.textContent = 'Level ' + (infoNode.depth + 1);

    const daftarHtml = [];
    for (let i = 0; i < infoNode.records.length; i += 1) {
      const rec = infoNode.records[i];
      const infoTambahan = ['Baris #' + rec.originalOrder];
      if (rec.category) infoTambahan.push(rec.category);
      if (rec.date) infoTambahan.push(rec.date);

      daftarHtml.push(
        '<li class="insp-rec-item">' +
        '<div class="insp-rec-loc">' + (i + 1) + '. ' + escapeXml(rec.location) + '</div>' +
        '<div class="insp-rec-prov">' + escapeXml(rec.province) + '</div>' +
        '<div class="insp-rec-meta">' + escapeXml(infoTambahan.join(' · ')) + '</div>' +
        '</li>'
      );
    }

    this.inspRecordsList.innerHTML = daftarHtml.join('');
  }

  /* ==========================================================================
     Pengaturan Zoom & Posisi Tampilan Kanvas
     ========================================================================== */

  terapkanTransformasiKanvas() {
    this.transformGroup.setAttribute(
      'transform',
      'translate(' + this.transform.x + ', ' + this.transform.y + ') scale(' + this.transform.scale + ')'
    );
    this.zoomLabel.textContent = Math.round(this.transform.scale * 100) + '%';
  }

  ubahSkalaZoom(faktor) {
    const kotak = this.viewport.getBoundingClientRect();
    const tengahX = kotak.width / 2;
    const tengahY = kotak.height / 2;

    const skalaBaru = Math.min(2.4, Math.max(0.12, this.transform.scale * faktor));
    const rasio = skalaBaru / this.transform.scale;

    this.transform.x = tengahX - (tengahX - this.transform.x) * rasio;
    this.transform.y = tengahY - (tengahY - this.transform.y) * rasio;
    this.transform.scale = skalaBaru;
    this.terapkanTransformasiKanvas();
  }

  resetZoom100() {
    const kotak = this.viewport.getBoundingClientRect();
    const lebarKanvas = kotak.width || 760;
    this.transform = {
      x: lebarKanvas / 2,
      y: 66,
      scale: 1
    };
    this.terapkanTransformasiKanvas();
  }

  fitToView() {
    if (!this.lastLayout || this.lastLayout.nodes.length === 0) {
      this.resetZoom100();
      return;
    }

    const kotak = this.viewport.getBoundingClientRect();
    const lebarKanvas = Math.max(320, kotak.width || 780);
    const tinggiKanvas = Math.max(280, kotak.height || 460);
    const batas = this.lastLayout.bounds;

    const skalaX = lebarKanvas / Math.max(120, batas.width);
    const skalaY = tinggiKanvas / Math.max(120, batas.height);
    const skalaPas = Math.min(1.08, Math.max(0.14, Math.min(skalaX, skalaY) * 0.92));

    const titikTengahX = (batas.minX + batas.maxX) / 2;
    const titikTengahY = (batas.minY + batas.maxY) / 2;

    this.transform = {
      scale: skalaPas,
      x: lebarKanvas / 2 - titikTengahX * skalaPas,
      y: tinggiKanvas / 2 - titikTengahY * skalaPas
    };
    this.terapkanTransformasiKanvas();
  }

  pastikanNodeTerlihat(keyNode) {
    const koor = this.nodeCoordsMap.get(keyNode);
    if (!koor) return;

    const kotak = this.viewport.getBoundingClientRect();
    const lebar = kotak.width || 760;
    const tinggi = kotak.height || 460;

    const posisiLayarX = koor.x * this.transform.scale + this.transform.x;
    const posisiLayarY = koor.y * this.transform.scale + this.transform.y;
    const batasTepi = 72;

    if (
      posisiLayarX < batasTepi ||
      posisiLayarX > lebar - batasTepi ||
      posisiLayarY < batasTepi ||
      posisiLayarY > tinggi - batasTepi
    ) {
      this.transform.x = lebar / 2 - koor.x * this.transform.scale;
      this.transform.y = Math.min(tinggi * 0.55, Math.max(80, tinggi / 2 - koor.y * this.transform.scale));
      this.terapkanTransformasiKanvas();
    }
  }

  kirimPerubahanKeAplikasi() {
    this.onTreeChanged({
      bst: this.bst,
      nodeCount: this.bst.countNodes(),
      recordCount: this.bst.countRecords(),
      isComplete:
        this.datasetSummary.meetsMinimum &&
        this.nextRecordIndex >= this.datasetSummary.validRecords.length &&
        this.bst.countNodes() > 0
    });
  }

  getBstInstance() {
    return this.bst;
  }
}

// Ekspos ke global browser & Node.js
const eksporVisualizer = {
  computeBstLayout: computeBstLayout,
  VisualizerController: VisualizerController
};

if (typeof window !== 'undefined') {
  window.ISPUTree = window.ISPUTree || {};
  Object.assign(window.ISPUTree, eksporVisualizer);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = eksporVisualizer;
}
