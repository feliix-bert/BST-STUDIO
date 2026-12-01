/**
 * ============================================================================
 * FILE: js/bst.js
 *Implementasi Struktur Data Binary Search Tree (BST) untuk Pengurutan Data ISPU
 * Mata Kuliah: Struktur Diskrit 2 — Universitas Sriwijaya (2026)
 * ============================================================================
 *
 * Catatan Penting:
 * 1. File ini murni berisi logika algoritma BST (terpisah dari kode tampilan/DOM).
 * 2. Tidak menggunakan Array.sort() sama sekali.
 * 3. Jika ada nilai ISPU yang sama (duplikat), seluruh datanya disimpan di dalam
 *    array `node.records` agar tidak ada lokasi yang hilang.
 */

/**
 * Class BSTNode merepresentasikan satu simpul (node) di dalam pohon.
 */
class BSTNode {
  constructor(key, recordPertama) {
    this.key = Number(key); // Nilai numerik ISPU
    this.records = [];      // Menyimpan semua lokasi yang memiliki nilai ISPU sama
    this.left = null;       // Anak kiri (nilai ISPU lebih kecil)
    this.right = null;      // Anak kanan (nilai ISPU lebih besar)

    if (recordPertama !== undefined) {
      this.records.push(recordPertama);
    }
  }
}

/**
 * Class BinarySearchTree berisi operasi-operasi utama pohon biner pencarian.
 */
class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  /**
   * Mengosongkan seluruh isi pohon.
   */
  clear() {
    this.root = null;
  }

  /**
   * 1. INSERT — Memasukkan nilai ISPU dan data lokasi ke dalam BST.
   * Aturan:
   * - Lebih kecil dari node saat ini -> masuk ke kiri (left)
   * - Lebih besar dari node saat ini -> masuk ke kanan (right)
   * - Sama dengan node saat ini -> tambahkan ke array `records`
   */
  insert(key, record) {
    const nilaiIspu = Number(key);
    if (!Number.isFinite(nilaiIspu)) {
      throw new Error('Nilai ISPU harus berupa angka yang valid.');
    }

    const langkah = []; // Menyimpan jejak perbandingan untuk animasi visualisasi

    // Jika pohon masih kosong, data pertama langsung menjadi Root
    if (this.root === null) {
      const nodeBaru = new BSTNode(nilaiIspu, record);
      this.root = nodeBaru;

      langkah.push({
        type: 'insert-root',
        nodeKey: nilaiIspu,
        parentKey: null,
        direction: 'root',
        recordCount: 1
      });

      return {
        insertedKey: nilaiIspu,
        isDuplicate: false,
        node: nodeBaru,
        parentKey: null,
        direction: 'root',
        steps: langkah
      };
    }

    // Jika pohon sudah ada isinya, telusuri mulai dari Root
    let sekarang = this.root;

    while (sekarang !== null) {
      // Kondisi A: Nilai ISPU sama (Duplikat)
      if (nilaiIspu === sekarang.key) {
        langkah.push({
          type: 'compare',
          nodeKey: sekarang.key,
          comparison: '===',
          nextDirection: 'here'
        });

        sekarang.records.push(record);

        langkah.push({
          type: 'append-duplicate',
          nodeKey: sekarang.key,
          parentKey: null,
          direction: 'duplicate',
          recordCount: sekarang.records.length
        });

        return {
          insertedKey: nilaiIspu,
          isDuplicate: true,
          node: sekarang,
          parentKey: null,
          direction: 'duplicate',
          steps: langkah
        };
      }

      // Kondisi B: Nilai ISPU lebih kecil -> bergerak ke KIRI
      if (nilaiIspu < sekarang.key) {
        langkah.push({
          type: 'compare',
          nodeKey: sekarang.key,
          comparison: '<',
          nextDirection: 'left'
        });

        if (sekarang.left === null) {
          const nodeBaru = new BSTNode(nilaiIspu, record);
          sekarang.left = nodeBaru;

          langkah.push({
            type: 'insert-child',
            nodeKey: nilaiIspu,
            parentKey: sekarang.key,
            direction: 'left',
            recordCount: 1
          });

          return {
            insertedKey: nilaiIspu,
            isDuplicate: false,
            node: nodeBaru,
            parentKey: sekarang.key,
            direction: 'left',
            steps: langkah
          };
        }

        sekarang = sekarang.left;
      } else {
        // Kondisi C: Nilai ISPU lebih besar -> bergerak ke KANAN
        langkah.push({
          type: 'compare',
          nodeKey: sekarang.key,
          comparison: '>',
          nextDirection: 'right'
        });

        if (sekarang.right === null) {
          const nodeBaru = new BSTNode(nilaiIspu, record);
          sekarang.right = nodeBaru;

          langkah.push({
            type: 'insert-child',
            nodeKey: nilaiIspu,
            parentKey: sekarang.key,
            direction: 'right',
            recordCount: 1
          });

          return {
            insertedKey: nilaiIspu,
            isDuplicate: false,
            node: nodeBaru,
            parentKey: sekarang.key,
            direction: 'right',
            steps: langkah
          };
        }

        sekarang = sekarang.right;
      }
    }

    return null;
  }

  /**
   * 2. SEARCH — Mencari node berdasarkan nilai ISPU.
   * Mengembalikan objek BSTNode jika ditemukan, atau null jika tidak ada.
   */
  search(key) {
    const hasil = this.searchWithTrace(key);
    return hasil.node;
  }

  /**
   * Mencari node sekaligus mencatat jalur perbandingan dari Root (untuk visualisasi).
   */
  searchWithTrace(key) {
    const target = Number(key);
    const langkah = [];

    if (!Number.isFinite(target) || this.root === null) {
      return {
        found: false,
        node: null,
        parentKey: null,
        role: 'none',
        depth: 0,
        steps: langkah
      };
    }

    let sekarang = this.root;
    let induk = null;
    let posisi = 'root';
    let kedalaman = 0;

    while (sekarang !== null) {
      if (target === sekarang.key) {
        langkah.push({
          type: 'found',
          nodeKey: sekarang.key,
          comparison: '==='
        });

        return {
          found: true,
          node: sekarang,
          parentKey: induk !== null ? induk.key : null,
          role: posisi,
          depth: kedalaman,
          steps: langkah
        };
      }

      if (target < sekarang.key) {
        langkah.push({
          type: 'compare',
          nodeKey: sekarang.key,
          comparison: '<',
          nextDirection: 'left'
        });
        induk = sekarang;
        sekarang = sekarang.left;
        posisi = 'left';
        kedalaman += 1;
      } else {
        langkah.push({
          type: 'compare',
          nodeKey: sekarang.key,
          comparison: '>',
          nextDirection: 'right'
        });
        induk = sekarang;
        sekarang = sekarang.right;
        posisi = 'right';
        kedalaman += 1;
      }
    }

    return {
      found: false,
      node: null,
      parentKey: induk !== null ? induk.key : null,
      role: 'none',
      depth: kedalaman,
      steps: langkah
    };
  }

  /**
   * 3. DELETE — Menghapus node berdasarkan key ISPU dengan menjaga struktur BST.
   * Menangani 3 kasus penghapusan:
   * - Kasus 1: Node daun (tidak punya anak)
   * - Kasus 2: Node dengan 1 anak (kiri saja atau kanan saja)
   * - Kasus 3: Node dengan 2 anak (digantikan nilai terkecil dari subtree kanan / Inorder Successor)
   */
  delete(key) {
    const target = Number(key);
    const infoHapus = {
      deleted: false,
      deletedRecordsCount: 0,
      caseType: null,
      successorKey: null
    };

    if (!Number.isFinite(target) || this.root === null) {
      return infoHapus;
    }

    this.root = this._hapusNodeRekursif(this.root, target, infoHapus);
    return infoHapus;
  }

  _hapusNodeRekursif(node, targetKey, infoHapus) {
    if (node === null) {
      return null;
    }

    if (targetKey < node.key) {
      node.left = this._hapusNodeRekursif(node.left, targetKey, infoHapus);
      return node;
    }

    if (targetKey > node.key) {
      node.right = this._hapusNodeRekursif(node.right, targetKey, infoHapus);
      return node;
    }

    // Node yang dicari ditemukan (targetKey === node.key)
    infoHapus.deleted = true;
    infoHapus.deletedRecordsCount = node.records.length;

    // Kasus 1: Tidak memiliki anak (Leaf Node)
    if (node.left === null && node.right === null) {
      if (infoHapus.caseType === null) {
        infoHapus.caseType = 'leaf';
      }
      return null;
    }

    // Kasus 2a: Hanya memiliki anak kanan
    if (node.left === null) {
      if (infoHapus.caseType === null) {
        infoHapus.caseType = 'single-child';
      }
      return node.right;
    }

    // Kasus 2b: Hanya memiliki anak kiri
    if (node.right === null) {
      if (infoHapus.caseType === null) {
        infoHapus.caseType = 'single-child';
      }
      return node.left;
    }

    // Kasus 3: Memiliki dua anak -> cari Inorder Successor (node paling kiri di subtree kanan)
    infoHapus.caseType = 'two-children';
    let successor = node.right;
    while (successor.left !== null) {
      successor = successor.left;
    }

    infoHapus.successorKey = successor.key;

    // Salin key dan daftar records milik successor ke node ini
    node.key = successor.key;
    node.records = successor.records.slice();

    // Hapus node successor lama dari subtree kanan (pakai objek info dummy agar infoHapus utama tidak tertimpa)
    const infoDummy = { deleted: false, deletedRecordsCount: 0, caseType: null, successorKey: null };
    node.right = this._hapusNodeRekursif(node.right, successor.key, infoDummy);

    return node;
  }

  /**
   * 4. INORDER TRAVERSAL (Left -> Root -> Right)
   * Menghasilkan seluruh record data terurut dari nilai ISPU terkecil ke terbesar.
   */
  inorderTraversal() {
    const detail = this.inorderTraversalDetailed();
    return detail.records;
  }

  /**
   * Inorder Traversal lengkap beserta urutan kunjungan node.
   */
  inorderTraversalDetailed() {
    const hasilRecordTerurut = [];
    const urutanKunjunganNode = [];

    this._inorderRekursif(this.root, hasilRecordTerurut, urutanKunjunganNode);

    return {
      records: hasilRecordTerurut,
      nodeSequence: urutanKunjunganNode
    };
  }

  _inorderRekursif(node, hasilRecordTerurut, urutanKunjunganNode) {
    if (node === null) {
      return;
    }

    // Langkah 1: Kunjungi seluruh Subtree KIRI (nilai lebih kecil)
    this._inorderRekursif(node.left, hasilRecordTerurut, urutanKunjunganNode);

    // Langkah 2: Kunjungi NODE SAAT INI (Root) dan ambil semua record di dalamnya
    const nomorUrutNode = urutanKunjunganNode.length + 1;
    urutanKunjunganNode.push({
      order: nomorUrutNode,
      key: node.key,
      recordCount: node.records.length,
      records: node.records.slice()
    });

    for (let i = 0; i < node.records.length; i += 1) {
      hasilRecordTerurut.push(node.records[i]);
    }

    // Langkah 3: Kunjungi seluruh Subtree KANAN (nilai lebih besar)
    this._inorderRekursif(node.right, hasilRecordTerurut, urutanKunjunganNode);
  }

  /**
   * 5. GET MIN — Mengambil nilai ISPU terkecil (berada di ujung paling kiri).
   */
  getMinNode() {
    if (this.root === null) {
      return null;
    }

    let sekarang = this.root;
    while (sekarang.left !== null) {
      sekarang = sekarang.left;
    }
    return sekarang;
  }

  getMin() {
    const nodeTerkecil = this.getMinNode();
    if (nodeTerkecil === null) {
      return null;
    }
    return nodeTerkecil.key;
  }

  /**
   * 6. GET MAX — Mengambil nilai ISPU terbesar (berada di ujung paling kanan).
   */
  getMaxNode() {
    if (this.root === null) {
      return null;
    }

    let sekarang = this.root;
    while (sekarang.right !== null) {
      sekarang = sekarang.right;
    }
    return sekarang;
  }

  getMax() {
    const nodeTerbesar = this.getMaxNode();
    if (nodeTerbesar === null) {
      return null;
    }
    return nodeTerbesar.key;
  }

  /**
   * 7. GET HEIGHT — Menghitung tinggi pohon (jumlah level dari Root ke daun terdalam).
   */
  getHeight() {
    return this._hitungTinggiRekursif(this.root);
  }

  _hitungTinggiRekursif(node) {
    if (node === null) {
      return 0;
    }

    const tinggiKiri = this._hitungTinggiRekursif(node.left);
    const tinggiKanan = this._hitungTinggiRekursif(node.right);

    if (tinggiKiri > tinggiKanan) {
      return 1 + tinggiKiri;
    }
    return 1 + tinggiKanan;
  }

  /**
   * 8. COUNT NODES — Menghitung jumlah simpul (node unik) di dalam BST.
   */
  countNodes() {
    return this._hitungNodeRekursif(this.root);
  }

  _hitungNodeRekursif(node) {
    if (node === null) {
      return 0;
    }
    return 1 + this._hitungNodeRekursif(node.left) + this._hitungNodeRekursif(node.right);
  }

  /**
   * Menghitung total seluruh record lokasi yang tersimpan (termasuk duplikat).
   */
  countRecords() {
    return this._hitungRecordRekursif(this.root);
  }

  _hitungRecordRekursif(node) {
    if (node === null) {
      return 0;
    }
    return node.records.length + this._hitungRecordRekursif(node.left) + this._hitungRecordRekursif(node.right);
  }

  /**
   * Memastikan struktur pohon selalu mematuhi aturan BST (kiri < node < kanan).
   */
  validateInvariant() {
    return this._cekValidRekursif(this.root, -Infinity, Infinity);
  }

  _cekValidRekursif(node, batasBawah, batasAtas) {
    if (node === null) {
      return true;
    }

    if (node.key <= batasBawah || node.key >= batasAtas) {
      return false;
    }

    if (!Array.isArray(node.records) || node.records.length === 0) {
      return false;
    }

    const kiriValid = this._cekValidRekursif(node.left, batasBawah, node.key);
    const kananValid = this._cekValidRekursif(node.right, node.key, batasAtas);
    return kiriValid && kananValid;
  }
}

// Ekspos ke global browser & Node.js (untuk pengujian)
if (typeof window !== 'undefined') {
  window.ISPUTree = window.ISPUTree || {};
  window.ISPUTree.BSTNode = BSTNode;
  window.ISPUTree.BinarySearchTree = BinarySearchTree;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BSTNode, BinarySearchTree };
}
