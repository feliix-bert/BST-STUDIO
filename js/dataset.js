/**
 * ============================================================================
 * FILE: js/dataset.js
 * Pembaca File CSV & Excel (.xlsx), Validasi Data, Mapping Kolom, & Preview
 * Mata Kuliah: Struktur Diskrit 2 — Universitas Sriwijaya (2026)
 * ============================================================================
 *
 * Prinsip Penting:
 * - Dataset berasal murni dari file yang diunggah pengguna (.csv / .xlsx).
 * - Urutan baris asli dipertahankan apa adanya (tidak diurutkan sebelum masuk BST).
 */

const MIN_REQUIRED_RECORDS = 15;

/* ============================================================================
   BAGIAN 1: Fungsi Pembantu Umum (Escape HTML/XML & Pewarnaan Badge ISPU)
   ============================================================================ */

/**
 * Mengamankan teks sebelum ditampilkan ke dalam HTML atau XML.
 */
function escapeXml(nilai) {
  if (nilai === null || nilai === undefined) {
    return '';
  }
  return String(nilai)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Menentukan warna badge nilai ISPU berdasarkan rentang standar Indonesia.
 */
function getIspuBadgeClass(nilaiIspu) {
  if (!Number.isFinite(nilaiIspu)) {
    return '';
  }
  if (nilaiIspu <= 50) return 'ispu-good';
  if (nilaiIspu <= 100) return 'ispu-moderate';
  if (nilaiIspu <= 200) return 'ispu-unhealthy';
  if (nilaiIspu <= 300) return 'ispu-very-unhealthy';
  return 'ispu-hazardous';
}

/* ============================================================================
   BAGIAN 2: Pembaca File CSV (.csv)
   ============================================================================ */

/**
 * Mendeteksi pemisah kolom CSV secara otomatis (koma ',', titik koma ';', atau tab).
 */
function deteksiPemisahCsv(barisPertama) {
  const daftarPemisah = [',', ';', '\t'];
  let pemisahTerbaik = ',';
  let jumlahTerbanyak = -1;

  for (let p = 0; p < daftarPemisah.length; p += 1) {
    const kandidat = daftarPemisah[p];
    let hitungan = 0;
    let diDalamKutip = false;

    for (let i = 0; i < barisPertama.length; i += 1) {
      const huruf = barisPertama[i];
      if (huruf === '"') {
        diDalamKutip = !diDalamKutip;
      } else if (!diDalamKutip && huruf === kandidat) {
        hitungan += 1;
      }
    }

    if (hitungan > jumlahTerbanyak) {
      jumlahTerbanyak = hitungan;
      pemisahTerbaik = kandidat;
    }
  }

  return pemisahTerbaik;
}

/**
 * Mengubah isi teks CSV menjadi daftar header dan daftar baris data.
 */
function parseCsvText(teksMentah) {
  const teksBersih = String(teksMentah || '').replace(/^\uFEFF/, '');
  const potonganBarisAwal = teksBersih.split(/\r?\n/);

  let barisHeaderContoh = '';
  for (let i = 0; i < potonganBarisAwal.length; i += 1) {
    if (potonganBarisAwal[i].trim().length > 0) {
      barisHeaderContoh = potonganBarisAwal[i];
      break;
    }
  }

  if (barisHeaderContoh === '') {
    throw new Error('File CSV kosong atau tidak memiliki baris header.');
  }

  const pemisah = deteksiPemisahCsv(barisHeaderContoh);
  const matriks = [];
  let barisSaatIni = [];
  let isiSel = '';
  let diDalamKutip = false;

  for (let i = 0; i < teksBersih.length; i += 1) {
    const huruf = teksBersih[i];
    const hurufBerikutnya = teksBersih[i + 1];

    if (diDalamKutip) {
      if (huruf === '"' && hurufBerikutnya === '"') {
        isiSel += '"';
        i += 1;
      } else if (huruf === '"') {
        diDalamKutip = false;
      } else {
        isiSel += huruf;
      }
    } else if (huruf === '"') {
      diDalamKutip = true;
    } else if (huruf === pemisah) {
      barisSaatIni.push(isiSel);
      isiSel = '';
    } else if (huruf === '\r' || huruf === '\n') {
      if (huruf === '\r' && hurufBerikutnya === '\n') {
        i += 1;
      }
      barisSaatIni.push(isiSel);
      isiSel = '';

      if (apakahBarisBerisiData(barisSaatIni)) {
        matriks.push(barisSaatIni);
      }
      barisSaatIni = [];
    } else {
      isiSel += huruf;
    }
  }

  // Simpan sisa baris terakhir jika tidak diakhiri enter
  if (isiSel.length > 0 || barisSaatIni.length > 0) {
    barisSaatIni.push(isiSel);
    if (apakahBarisBerisiData(barisSaatIni)) {
      matriks.push(barisSaatIni);
    }
  }

  if (matriks.length < 2) {
    throw new Error('File CSV hanya memiliki header tanpa baris data.');
  }

  return ubahMatriksKeBarisObjek(matriks);
}

function apakahBarisBerisiData(arraySel) {
  for (let i = 0; i < arraySel.length; i += 1) {
    const teks = arraySel[i] === null || arraySel[i] === undefined ? '' : String(arraySel[i]);
    if (teks.trim() !== '') {
      return true;
    }
  }
  return false;
}

/**
 * Mengubah matriks 2 dimensi (baris x kolom) menjadi struktur { headers, rows }
 * sambil mempertahankan nomor urutan asli baris pada file.
 */
function ubahMatriksKeBarisObjek(matriks) {
  const headerMentah = matriks[0] || [];
  const penghitungNama = {};
  const headers = [];

  for (let i = 0; i < headerMentah.length; i += 1) {
    let nama = String(headerMentah[i] === undefined ? '' : headerMentah[i]).trim();
    if (nama === '') {
      nama = 'Kolom_' + (i + 1);
    }

    if (penghitungNama[nama] === undefined) {
      penghitungNama[nama] = 1;
      headers.push(nama);
    } else {
      penghitungNama[nama] += 1;
      headers.push(nama + '_' + penghitungNama[nama]);
    }
  }

  const rows = [];

  for (let r = 1; r < matriks.length; r += 1) {
    const barisArray = matriks[r];
    if (!apakahBarisBerisiData(barisArray)) {
      continue;
    }

    // Jika ada kolom tambahan di baris bawah yang belum punya nama header
    while (headers.length < barisArray.length) {
      headers.push('Kolom_' + (headers.length + 1));
    }

    const atributAsli = {};
    for (let c = 0; c < headers.length; c += 1) {
      if (barisArray[c] !== undefined) {
        atributAsli[headers[c]] = barisArray[c];
      } else {
        atributAsli[headers[c]] = '';
      }
    }

    rows.push({
      originalOrder: rows.length + 1,
      rawAttributes: atributAsli
    });
  }

  return { headers: headers, rows: rows };
}

/* ============================================================================
   BAGIAN 3: Pembaca & Pembuat File Excel (.xlsx) Murni Vanilla JS
   (File .xlsx pada dasarnya adalah arsip ZIP yang berisi file-file XML)
   ============================================================================ */

/**
 * Membuat tabel CRC-32 standar yang dibutuhkan oleh format file ZIP (.xlsx).
 */
const TABEL_CRC32 = (function buatTabelCrc() {
  const tabel = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      if ((c & 1) !== 0) {
        c = 0xEDB88320 ^ (c >>> 1);
      } else {
        c = c >>> 1;
      }
    }
    tabel[i] = c >>> 0;
  }
  return tabel;
})();

function hitungCrc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i += 1) {
    const index = (crc ^ bytes[i]) & 0xFF;
    crc = TABEL_CRC32[index] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

/**
 * Mengubah indeks kolom angka (0, 1, 2, ...) menjadi huruf kolom Excel (A, B, C, ...).
 */
function indeksKeHurufKolom(indeksKolom) {
  let angka = indeksKolom + 1;
  let huruf = '';
  while (angka > 0) {
    const sisa = (angka - 1) % 26;
    huruf = String.fromCharCode(65 + sisa) + huruf;
    angka = Math.floor((angka - 1) / 26);
  }
  return huruf;
}

/**
 * Mengubah referensi sel Excel (misal "C5") menjadi indeks kolom angka (misal 2).
 */
function referensiSelKeIndeksKolom(refSel) {
  if (!refSel) return -1;
  const cocok = /^([A-Za-z]+)/.exec(refSel);
  if (!cocok) return -1;

  const teksHuruf = cocok[1].toUpperCase();
  let kolom = 0;
  for (let i = 0; i < teksHuruf.length; i += 1) {
    kolom = kolom * 26 + (teksHuruf.charCodeAt(i) - 64);
  }
  return kolom - 1;
}

/**
 * Mengubah angka serial tanggal Excel (misal 46082) menjadi teks YYYY-MM-DD.
 */
function serialExcelKeTanggal(angkaSerial) {
  const jumlahHari = Math.floor(angkaSerial);
  const milidetikUtc = Date.UTC(1899, 11, 30) + jumlahHari * 86400000;
  const tgl = new Date(milidetikUtc);

  if (Number.isNaN(tgl.getTime())) {
    return String(angkaSerial);
  }

  const tahun = tgl.getUTCFullYear();
  const bulan = String(tgl.getUTCMonth() + 1).padStart(2, '0');
  const hari = String(tgl.getUTCDate()).padStart(2, '0');
  return tahun + '-' + bulan + '-' + hari;
}

/**
 * Dekompresi isi file XML di dalam .xlsx menggunakan Web API DecompressionStream.
 */
async function dekompresiDeflate(bytesTerkompresi) {
  const stream = new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  writer.write(bytesTerkompresi);
  writer.close();

  const reader = stream.readable.getReader();
  const potongan = [];
  let totalPanjang = 0;

  while (true) {
    const baca = await reader.read();
    if (baca.done) break;
    potongan.push(baca.value);
    totalPanjang += baca.value.length;
  }

  const hasil = new Uint8Array(totalPanjang);
  let posisi = 0;
  for (let i = 0; i < potongan.length; i += 1) {
    hasil.set(potongan[i], posisi);
    posisi += potongan[i].length;
  }
  return hasil;
}

/**
 * Membuka arsip ZIP dari file .xlsx dan mengambil seluruh file XML di dalamnya.
 */
async function ekstrakXmlDariXlsx(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (bytes.length < 22 || view.getUint32(0, true) !== 0x04034B50) {
    throw new Error('File bukan merupakan dokumen Excel (.xlsx) yang valid.');
  }

  // Cari penanda akhir direktori ZIP (End of Central Directory: 0x06054B50)
  let posisiEocd = -1;
  const batasCari = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= batasCari; i -= 1) {
    if (view.getUint32(i, true) === 0x06054B50) {
      posisiEocd = i;
      break;
    }
  }

  if (posisiEocd === -1) {
    throw new Error('Struktur arsip Excel (.xlsx) tidak terbaca.');
  }

  const jumlahEntri = view.getUint16(posisiEocd + 10, true);
  let ptr = view.getUint32(posisiEocd + 16, true);
  const decoder = new TextDecoder('utf-8');
  const kumpulanFileXml = {};

  for (let idx = 0; idx < jumlahEntri; idx += 1) {
    if (ptr + 46 > bytes.length || view.getUint32(ptr, true) !== 0x02014B50) {
      break;
    }

    const metodeKompresi = view.getUint16(ptr + 10, true);
    const ukuranTerkompresi = view.getUint32(ptr + 20, true);
    const panjangNama = view.getUint16(ptr + 28, true);
    const panjangExtra = view.getUint16(ptr + 30, true);
    const panjangKomentar = view.getUint16(ptr + 32, true);
    const offsetHeaderLokal = view.getUint32(ptr + 42, true);

    const namaFile = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + panjangNama));
    ptr += 46 + panjangNama + panjangExtra + panjangKomentar;

    if (!namaFile.endsWith('.xml') && !namaFile.endsWith('.rels')) {
      continue;
    }

    const panjangNamaLokal = view.getUint16(offsetHeaderLokal + 26, true);
    const panjangExtraLokal = view.getUint16(offsetHeaderLokal + 28, true);
    const awalData = offsetHeaderLokal + 30 + panjangNamaLokal + panjangExtraLokal;
    const dataMentah = bytes.subarray(awalData, awalData + ukuranTerkompresi);

    let bytesAsli;
    if (metodeKompresi === 0) {
      bytesAsli = dataMentah;
    } else if (metodeKompresi === 8) {
      bytesAsli = await dekompresiDeflate(dataMentah);
    } else {
      throw new Error('Metode kompresi .xlsx tidak didukung.');
    }

    const namaBersih = namaFile.replace(/^\/+/, '');
    kumpulanFileXml[namaBersih] = decoder.decode(bytesAsli);
  }

  return kumpulanFileXml;
}

/**
 * Mengurai teks XML menggunakan DOMParser bawaan browser (atau fallback ringan di Node.js).
 */
function parseTeksXml(teksXml) {
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    return parser.parseFromString(teksXml, 'application/xml');
  }
  return null;
}

/**
 * Membaca daftar teks bersama dari xl/sharedStrings.xml.
 */
function bacaSharedStrings(teksXml) {
  if (!teksXml) return [];

  const doc = parseTeksXml(teksXml);
  if (doc) {
    const hasil = [];
    const daftarSi = doc.getElementsByTagNameNS('*', 'si');
    for (let i = 0; i < daftarSi.length; i += 1) {
      const daftarT = daftarSi[i].getElementsByTagNameNS('*', 't');
      let gabungan = '';
      for (let j = 0; j < daftarT.length; j += 1) {
        gabungan += daftarT[j].textContent || '';
      }
      hasil.push(gabungan);
    }
    return hasil;
  }

  // Fallback sederhana bila dijalankan di lingkungan pengujian non-browser (Node.js)
  const hasilFallback = [];
  const polaSi = /<(?:\w+:)?si\b[^>]*>([\s\S]*?)<\/(?:\w+:)?si>/g;
  let cocokSi;
  while ((cocokSi = polaSi.exec(teksXml)) !== null) {
    const polaT = /<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g;
    let teks = '';
    let cocokT;
    while ((cocokT = polaT.exec(cocokSi[1])) !== null) {
      teks += cocokT[1];
    }
    hasilFallback.push(teks);
  }
  return hasilFallback;
}

/**
 * Mengenali indeks style sel yang merupakan format tanggal pada xl/styles.xml.
 */
function bacaStyleTanggal(stylesXml) {
  const indeksStyleTanggal = new Set();
  if (!stylesXml) return indeksStyleTanggal;

  const doc = parseTeksXml(stylesXml);
  if (doc) {
    const formatTanggalKustom = new Set();
    const daftarNumFmt = doc.getElementsByTagNameNS('*', 'numFmt');
    for (let i = 0; i < daftarNumFmt.length; i += 1) {
      const id = parseInt(daftarNumFmt[i].getAttribute('numFmtId'), 10);
      const kode = (daftarNumFmt[i].getAttribute('formatCode') || '').toLowerCase();
      if (!Number.isNaN(id) && /[dmy]/.test(kode) && !/[#0]/.test(kode)) {
        formatTanggalKustom.add(id);
      }
    }

    const blokCellXfs = doc.getElementsByTagNameNS('*', 'cellXfs')[0];
    if (!blokCellXfs) return indeksStyleTanggal;

    const daftarXf = blokCellXfs.getElementsByTagNameNS('*', 'xf');
    for (let i = 0; i < daftarXf.length; i += 1) {
      const fmtId = parseInt(daftarXf[i].getAttribute('numFmtId'), 10);
      const adalahTanggalBawaan = (fmtId >= 14 && fmtId <= 22) || (fmtId >= 45 && fmtId <= 47);
      if (adalahTanggalBawaan || formatTanggalKustom.has(fmtId)) {
        indeksStyleTanggal.add(i);
      }
    }
    return indeksStyleTanggal;
  }

  // Fallback untuk pengujian Node.js
  const blokMatch = /<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/.exec(stylesXml);
  if (blokMatch) {
    const xfRegex = /<xf\b([^>]*)\/?>/g;
    let idx = 0;
    let m;
    while ((m = xfRegex.exec(blokMatch[1])) !== null) {
      const idMatch = /numFmtId="(\d+)"/.exec(m[1]);
      const fmtId = idMatch ? parseInt(idMatch[1], 10) : 0;
      if ((fmtId >= 14 && fmtId <= 22) || (fmtId >= 45 && fmtId <= 47)) {
        indeksStyleTanggal.add(idx);
      }
      idx += 1;
    }
  }
  return indeksStyleTanggal;
}

/**
 * Membaca baris dan sel dari sebuah lembar kerja worksheet XML.
 */
function bacaMatriksWorksheet(sheetXml, sharedStrings, indeksStyleTanggal) {
  if (!sheetXml) return [];

  const doc = parseTeksXml(sheetXml);
  if (doc) {
    const matriks = [];
    const daftarBaris = doc.getElementsByTagNameNS('*', 'row');

    for (let r = 0; r < daftarBaris.length; r += 1) {
      const elemenBaris = daftarBaris[r];
      const daftarSel = elemenBaris.getElementsByTagNameNS('*', 'c');
      const nilaiBaris = [];
      let kolomUrutBerikutnya = 0;

      for (let c = 0; c < daftarSel.length; c += 1) {
        const sel = daftarSel[c];
        const ref = sel.getAttribute('r');
        const tipe = sel.getAttribute('t') || 'n';
        const styleAttr = sel.getAttribute('s');
        const styleIdx = styleAttr !== null ? parseInt(styleAttr, 10) : -1;

        const kolomEksplisit = referensiSelKeIndeksKolom(ref);
        const indeksKolom = kolomEksplisit >= 0 ? kolomEksplisit : kolomUrutBerikutnya;
        kolomUrutBerikutnya = indeksKolom + 1;

        let isi = '';

        if (tipe === 'inlineStr') {
          const daftarT = sel.getElementsByTagNameNS('*', 't');
          for (let t = 0; t < daftarT.length; t += 1) {
            isi += daftarT[t].textContent || '';
          }
        } else {
          const elemenV = sel.getElementsByTagNameNS('*', 'v')[0];
          const teksV = elemenV ? elemenV.textContent || '' : '';

          if (tipe === 's') {
            const idxString = parseInt(teksV, 10);
            isi = sharedStrings[idxString] !== undefined ? sharedStrings[idxString] : teksV;
          } else if (tipe === 'b') {
            isi = teksV === '1' ? 'TRUE' : 'FALSE';
          } else if (tipe === 'str' || tipe === 'e') {
            isi = teksV;
          } else {
            const angka = Number(teksV);
            if (teksV !== '' && Number.isFinite(angka)) {
              if (indeksStyleTanggal.has(styleIdx) && angka > 1000 && angka < 100000) {
                isi = serialExcelKeTanggal(angka);
              } else {
                isi = angka;
              }
            } else {
              isi = teksV;
            }
          }
        }

        while (nilaiBaris.length < indeksKolom) {
          nilaiBaris.push('');
        }
        nilaiBaris[indeksKolom] = isi;
      }

      if (apakahBarisBerisiData(nilaiBaris)) {
        matriks.push(nilaiBaris);
      }
    }

    return matriks;
  }

  // Fallback ringan untuk pengujian Node.js tanpa DOMParser
  const matriksFallback = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rm;
  while ((rm = rowRegex.exec(sheetXml)) !== null) {
    const baris = [];
    const cellRegex = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm;
    let nextCol = 0;
    while ((cm = cellRegex.exec(rm[1])) !== null) {
      const attrText = cm[1];
      const inner = cm[2] || '';
      const rMatch = /\br="([A-Z]+\d+)"/i.exec(attrText);
      const tMatch = /\bt="([^"]+)"/.exec(attrText);
      const sMatch = /\bs="(\d+)"/.exec(attrText);
      const col = rMatch ? referensiSelKeIndeksKolom(rMatch[1]) : nextCol;
      nextCol = col + 1;
      const tipe = tMatch ? tMatch[1] : 'n';
      const styleIdx = sMatch ? parseInt(sMatch[1], 10) : -1;

      let val = '';
      if (tipe === 'inlineStr') {
        const tm = /<t[^>]*>([\s\S]*?)<\/t>/.exec(inner);
        val = tm ? tm[1] : '';
      } else {
        const vm = /<v[^>]*>([\s\S]*?)<\/v>/.exec(inner);
        const rawV = vm ? vm[1] : '';
        if (tipe === 's') {
          val = sharedStrings[parseInt(rawV, 10)] || rawV;
        } else {
          const num = Number(rawV);
          if (rawV !== '' && Number.isFinite(num)) {
            val = indeksStyleTanggal.has(styleIdx) ? serialExcelKeTanggal(num) : num;
          } else {
            val = rawV;
          }
        }
      }
      while (baris.length < col) baris.push('');
      baris[col] = val;
    }
    if (apakahBarisBerisiData(baris)) matriksFallback.push(baris);
  }
  return matriksFallback;
}

/**
 * Fungsi utama pembaca seluruh sheet dari file .xlsx.
 */
async function parseXlsxWorkbook(arrayBuffer) {
  const fileXml = await ekstrakXmlDariXlsx(arrayBuffer);
  const sharedStrings = bacaSharedStrings(fileXml['xl/sharedStrings.xml']);
  const indeksStyleTanggal = bacaStyleTanggal(fileXml['xl/styles.xml']);

  // Baca daftar sheet pada workbook
  const daftarSheet = [];
  const docWb = parseTeksXml(fileXml['xl/workbook.xml'] || '');

  if (docWb) {
    const elemenSheets = docWb.getElementsByTagNameNS('*', 'sheet');
    for (let i = 0; i < elemenSheets.length; i += 1) {
      const namaSheet = elemenSheets[i].getAttribute('name') || ('Sheet ' + (i + 1));
      daftarSheet.push({
        name: namaSheet,
        path: 'xl/worksheets/sheet' + (i + 1) + '.xml'
      });
    }
  }

  if (daftarSheet.length === 0) {
    daftarSheet.push({ name: 'Sheet 1', path: 'xl/worksheets/sheet1.xml' });
  }

  const hasilSheets = [];
  for (let i = 0; i < daftarSheet.length; i += 1) {
    const info = daftarSheet[i];
    const xmlLembar = fileXml[info.path] || fileXml['xl/worksheets/sheet' + (i + 1) + '.xml'];
    if (!xmlLembar) continue;

    const matriks = bacaMatriksWorksheet(xmlLembar, sharedStrings, indeksStyleTanggal);
    if (matriks.length > 0) {
      const terstruktur = ubahMatriksKeBarisObjek(matriks);
      hasilSheets.push({
        name: info.name,
        headers: terstruktur.headers,
        rows: terstruktur.rows
      });
    }
  }

  if (hasilSheets.length === 0) {
    throw new Error('Tidak ditemukan data baris pada file Excel (.xlsx).');
  }

  return hasilSheets;
}

/**
 * Membuat file biner Excel (.xlsx) asli untuk fitur Export Excel hasil pengurutan.
 */
function createXlsxBinary(headers, barisData, namaSheet) {
  const judulSheet = String(namaSheet || 'Hasil Inorder').replace(/[\\/*?:[\]]/g, ' ').slice(0, 31) || 'Hasil Inorder';

  // Hitung lebar tiap kolom agar rapi saat dibuka di Microsoft Excel
  const tagCols = [];
  for (let c = 0; c < headers.length; c += 1) {
    let panjangMaks = String(headers[c] || '').length;
    for (let r = 0; r < barisData.length; r += 1) {
      const teksSel = barisData[r][c] === undefined || barisData[r][c] === null ? '' : String(barisData[r][c]);
      if (teksSel.length > panjangMaks) {
        panjangMaks = teksSel.length;
      }
    }
    const lebar = Math.min(44, Math.max(10, panjangMaks + 4));
    tagCols.push('<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + lebar + '" customWidth="1"/>');
  }

  const kumpulanBarisXml = [];

  // Baris 1: Header tabel
  const selHeaderXml = [];
  for (let c = 0; c < headers.length; c += 1) {
    const alamat = indeksKeHurufKolom(c) + '1';
    selHeaderXml.push(
      '<c r="' + alamat + '" s="1" t="inlineStr"><is><t xml:space="preserve">' +
      escapeXml(headers[c]) +
      '</t></is></c>'
    );
  }
  kumpulanBarisXml.push('<row r="1" ht="22" customHeight="1">' + selHeaderXml.join('') + '</row>');

  // Baris 2 dst: Data terurut Inorder Traversal
  for (let r = 0; r < barisData.length; r += 1) {
    const nomorBarisExcel = r + 2;
    const isiBaris = barisData[r];
    const selDataXml = [];

    for (let c = 0; c < headers.length; c += 1) {
      const alamat = indeksKeHurufKolom(c) + nomorBarisExcel;
      const nilai = isiBaris[c];

      if (typeof nilai === 'number' && Number.isFinite(nilai)) {
        selDataXml.push('<c r="' + alamat + '" s="2" t="n"><v>' + nilai + '</v></c>');
      } else {
        const teks = nilai === null || nilai === undefined ? '' : String(nilai);
        selDataXml.push(
          '<c r="' + alamat + '" s="0" t="inlineStr"><is><t xml:space="preserve">' +
          escapeXml(teks) +
          '</t></is></c>'
        );
      }
    }

    kumpulanBarisXml.push('<row r="' + nomorBarisExcel + '">' + selDataXml.join('') + '</row>');
  }

  const kolomTerakhir = indeksKeHurufKolom(Math.max(0, headers.length - 1));
  const barisTerakhir = barisData.length + 1;

  const worksheetXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<dimension ref="A1:' + kolomTerakhir + barisTerakhir + '"/>' +
    '<cols>' + tagCols.join('') + '</cols>' +
    '<sheetData>' + kumpulanBarisXml.join('') + '</sheetData>' +
    '</worksheet>';

  const contentTypesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '</Types>';

  const rootRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';

  const workbookXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets><sheet name="' + escapeXml(judulSheet) + '" sheetId="1" r:id="rId1"/></sheets>' +
    '</workbook>';

  const workbookRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  const stylesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="2">' +
    '<font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FF1E3A8A"/><name val="Calibri"/></font>' +
    '</fonts>' +
    '<fills count="3">' +
    '<fill><patternFill patternType="none"/></fill>' +
    '<fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2">' +
    '<border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left/><right/><top/><bottom style="thin"><color rgb="FFBFDBFE"/></bottom><diagonal/></border>' +
    '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="3">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="right"/></xf>' +
    '</cellXfs>' +
    '</styleSheet>';

  // Kemas 6 dokumen XML di atas ke dalam paket ZIP (.xlsx)
  const encoder = new TextEncoder();
  const daftarEntriZip = [
    { name: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: encoder.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: encoder.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: encoder.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: encoder.encode(stylesXml) },
    { name: 'xl/worksheets/sheet1.xml', data: encoder.encode(worksheetXml) }
  ];

  const bagianLokal = [];
  const bagianSentral = [];
  let offsetSekarang = 0;

  for (let i = 0; i < daftarEntriZip.length; i += 1) {
    const entri = daftarEntriZip[i];
    const bytesNama = encoder.encode(entri.name);
    const bytesIsi = entri.data;
    const nilaiCrc = hitungCrc32(bytesIsi);

    const headerLokal = new Uint8Array(30 + bytesNama.length);
    const lView = new DataView(headerLokal.buffer);
    lView.setUint32(0, 0x04034B50, true);
    lView.setUint16(4, 20, true);
    lView.setUint16(6, 0x0800, true);
    lView.setUint16(8, 0, true);
    lView.setUint16(10, 0x4000, true);
    lView.setUint16(12, 0x5881, true);
    lView.setUint32(14, nilaiCrc, true);
    lView.setUint32(18, bytesIsi.length, true);
    lView.setUint32(22, bytesIsi.length, true);
    lView.setUint16(26, bytesNama.length, true);
    lView.setUint16(28, 0, true);
    headerLokal.set(bytesNama, 30);

    const headerSentral = new Uint8Array(46 + bytesNama.length);
    const cView = new DataView(headerSentral.buffer);
    cView.setUint32(0, 0x02014B50, true);
    cView.setUint16(4, 20, true);
    cView.setUint16(6, 20, true);
    cView.setUint16(8, 0x0800, true);
    cView.setUint16(10, 0, true);
    cView.setUint16(12, 0x4000, true);
    cView.setUint16(14, 0x5881, true);
    cView.setUint32(16, nilaiCrc, true);
    cView.setUint32(20, bytesIsi.length, true);
    cView.setUint32(24, bytesIsi.length, true);
    cView.setUint16(28, bytesNama.length, true);
    cView.setUint16(30, 0, true);
    cView.setUint16(32, 0, true);
    cView.setUint16(34, 0, true);
    cView.setUint16(36, 0, true);
    cView.setUint32(38, 0, true);
    cView.setUint32(42, offsetSekarang, true);
    headerSentral.set(bytesNama, 46);

    bagianLokal.push(headerLokal, bytesIsi);
    bagianSentral.push(headerSentral);
    offsetSekarang += headerLokal.length + bytesIsi.length;
  }

  let ukuranDirektoriSentral = 0;
  for (let i = 0; i < bagianSentral.length; i += 1) {
    ukuranDirektoriSentral += bagianSentral[i].length;
  }

  const eocd = new Uint8Array(22);
  const eView = new DataView(eocd.buffer);
  eView.setUint32(0, 0x06054B50, true);
  eView.setUint16(8, daftarEntriZip.length, true);
  eView.setUint16(10, daftarEntriZip.length, true);
  eView.setUint32(12, ukuranDirektoriSentral, true);
  eView.setUint32(16, offsetSekarang, true);

  const hasilAkhir = new Uint8Array(offsetSekarang + ukuranDirektoriSentral + 22);
  let pos = 0;

  for (let i = 0; i < bagianLokal.length; i += 1) {
    hasilAkhir.set(bagianLokal[i], pos);
    pos += bagianLokal[i].length;
  }
  for (let i = 0; i < bagianSentral.length; i += 1) {
    hasilAkhir.set(bagianSentral[i], pos);
    pos += bagianSentral[i].length;
  }
  hasilAkhir.set(eocd, pos);

  return hasilAkhir;
}

/* ============================================================================
   BAGIAN 4: Deteksi Kolom Otomatis & Validasi Baris Dataset
   ============================================================================ */

function normalisasiNamaKolom(namaHeader) {
  return String(namaHeader || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Mencocokkan nama header file dengan 3 kolom wajib (Lokasi, Provinsi, ISPU)
 * dan 2 kolom opsional (Kategori, Tanggal).
 */
function autoDetectMapping(headers) {
  const mapping = {
    location: '',
    province: '',
    ispu: '',
    category: '',
    date: ''
  };

  const aturanPencocokan = [
    {
      field: 'location',
      exact: ['nama_lokasi', 'lokasi', 'kota', 'kabupaten_kota', 'kota_kabupaten', 'stasiun', 'nama_stasiun', 'nama_kota', 'wilayah', 'daerah', 'location', 'city', 'station'],
      partial: ['lokasi', 'stasiun', 'kota', 'kabupaten', 'wilayah', 'station', 'city', 'location']
    },
    {
      field: 'province',
      exact: ['provinsi', 'propinsi', 'nama_provinsi', 'prov', 'province'],
      partial: ['provinsi', 'propinsi', 'province']
    },
    {
      field: 'ispu',
      exact: ['nilai_ispu', 'ispu', 'indeks_ispu', 'angka_ispu', 'skor_ispu', 'nilai', 'indeks', 'aqi', 'ispu_value'],
      partial: ['ispu', 'aqi', 'indeks']
    },
    {
      field: 'category',
      exact: ['kategori', 'kategori_ispu', 'status_ispu', 'status_udara', 'kategori_udara', 'status', 'category'],
      partial: ['kategori', 'category', 'status']
    },
    {
      field: 'date',
      exact: ['tanggal', 'tanggal_pengukuran', 'tgl_pengukuran', 'tgl', 'date', 'periode'],
      partial: ['tanggal', 'tgl', 'date']
    }
  ];

  const sudahTerpakai = new Set();

  for (let r = 0; r < aturanPencocokan.length; r += 1) {
    const aturan = aturanPencocokan[r];
    let kolomCocok = '';

    // 1. Cek kecocokan nama persis terlebih dahulu
    for (let i = 0; i < headers.length; i += 1) {
      const h = headers[i];
      if (!sudahTerpakai.has(h) && aturan.exact.includes(normalisasiNamaKolom(h))) {
        kolomCocok = h;
        break;
      }
    }

    // 2. Jika belum ketemu, cek kecocokan sebagian kata
    if (kolomCocok === '') {
      for (let i = 0; i < headers.length; i += 1) {
        const h = headers[i];
        if (sudahTerpakai.has(h)) continue;
        const norm = normalisasiNamaKolom(h);

        for (let k = 0; k < aturan.partial.length; k += 1) {
          if (norm.includes(aturan.partial[k])) {
            kolomCocok = h;
            break;
          }
        }
        if (kolomCocok !== '') break;
      }
    }

    if (kolomCocok !== '') {
      mapping[aturan.field] = kolomCocok;
      sudahTerpakai.add(kolomCocok);
    }
  }

  return mapping;
}

/**
 * Memeriksa apakah nilai ISPU merupakan angka valid >= 0.
 */
function cekNilaiAngkaIspu(nilaiMentah) {
  if (typeof nilaiMentah === 'number') {
    if (Number.isFinite(nilaiMentah) && nilaiMentah >= 0) {
      return { valid: true, value: Number(nilaiMentah) };
    }
    return { valid: false, value: null };
  }

  const teks = String(nilaiMentah === null || nilaiMentah === undefined ? '' : nilaiMentah).trim();
  if (teks === '') {
    return { valid: false, value: null };
  }

  // Izinkan desimal memakai koma (contoh "78,5" -> "78.5")
  let teksAngka = teks;
  if (/^-?\d+,\d+$/.test(teks)) {
    teksAngka = teks.replace(',', '.');
  }

  if (!/^-?\d+(\.\d+)?$/.test(teksAngka)) {
    return { valid: false, value: null };
  }

  const hasilAngka = Number(teksAngka);
  if (!Number.isFinite(hasilAngka) || hasilAngka < 0) {
    return { valid: false, value: null };
  }

  return { valid: true, value: hasilAngka };
}

/**
 * Memvalidasi semua baris dataset tanpa pernah mengubah urutan aslinya.
 */
function validateDatasetRows(headers, barisMentah, mapping) {
  const validRecords = [];
  const invalidRows = [];
  const evaluatedRows = [];

  const mappingBelumLengkap = !mapping.location || !mapping.province || !mapping.ispu;

  // Catat kolom tambahan di luar 5 kolom utama agar tetap ikut ditampilkan & diekspor
  const extraColumns = [];
  for (let i = 0; i < headers.length; i += 1) {
    const h = headers[i];
    if (
      h !== mapping.location &&
      h !== mapping.province &&
      h !== mapping.ispu &&
      h !== mapping.category &&
      h !== mapping.date
    ) {
      extraColumns.push(h);
    }
  }

  for (let i = 0; i < barisMentah.length; i += 1) {
    const item = barisMentah[i];
    const atribut = item.rawAttributes;
    const daftarError = [];

    if (mappingBelumLengkap) {
      daftarError.push('Mapping kolom wajib belum lengkap');
      const barisGagal = {
        originalOrder: item.originalOrder,
        location: '',
        province: '',
        ispu: null,
        rawIspu: '',
        category: '',
        date: '',
        rawAttributes: Object.assign({}, atribut),
        isValid: false,
        errors: daftarError
      };
      evaluatedRows.push(barisGagal);
      invalidRows.push(barisGagal);
      continue;
    }

    const namaLokasi = String(atribut[mapping.location] === undefined ? '' : atribut[mapping.location]).trim();
    const namaProvinsi = String(atribut[mapping.province] === undefined ? '' : atribut[mapping.province]).trim();
    const hasilIspu = cekNilaiAngkaIspu(atribut[mapping.ispu]);

    if (namaLokasi === '') {
      daftarError.push('Nama lokasi kosong');
    }
    if (namaProvinsi === '') {
      daftarError.push('Provinsi kosong');
    }
    if (!hasilIspu.valid) {
      daftarError.push('Nilai ISPU tidak valid / bukan angka >= 0');
    }

    let nilaiKategori = '';
    if (mapping.category && atribut[mapping.category] !== undefined) {
      nilaiKategori = String(atribut[mapping.category]).trim();
    }

    let nilaiTanggal = '';
    if (mapping.date && atribut[mapping.date] !== undefined) {
      nilaiTanggal = String(atribut[mapping.date]).trim();
    }

    const barisHasil = {
      originalOrder: item.originalOrder,
      location: namaLokasi,
      province: namaProvinsi,
      ispu: hasilIspu.value,
      rawIspu: atribut[mapping.ispu],
      category: nilaiKategori,
      date: nilaiTanggal,
      rawAttributes: Object.assign({}, atribut),
      isValid: daftarError.length === 0,
      errors: daftarError
    };

    evaluatedRows.push(barisHasil);

    if (barisHasil.isValid) {
      validRecords.push(barisHasil);
    } else {
      invalidRows.push(barisHasil);
    }
  }

  // Cek apakah data pada file secara kebetulan sudah menaik dari awal
  let sudahTerurutDariAwal = validRecords.length > 1;
  for (let i = 1; i < validRecords.length; i += 1) {
    if (validRecords[i].ispu < validRecords[i - 1].ispu) {
      sudahTerurutDariAwal = false;
      break;
    }
  }

  return {
    headers: headers,
    extraColumns: extraColumns,
    mapping: Object.assign({}, mapping),
    missingRequiredMapping: mappingBelumLengkap,
    evaluatedRows: evaluatedRows,
    validRecords: validRecords,
    invalidRows: invalidRows,
    totalCount: barisMentah.length,
    validCount: validRecords.length,
    invalidCount: invalidRows.length,
    meetsMinimum: validRecords.length >= MIN_REQUIRED_RECORDS,
    isAlreadyAscending: sudahTerurutDariAwal
  };
}

/* ============================================================================
   BAGIAN 5: Komponen Paginasi Tabel & Controller Halaman Dataset
   ============================================================================ */

/**
 * Menampilkan tombol navigasi halaman (paginasi) di bawah tabel.
 */
function renderPaginationControls(elemenWadah, opsi) {
  if (!elemenWadah) return;

  const totalData = opsi.totalItems;
  const halamanAktif = opsi.currentPage;
  const totalHalaman = opsi.totalPages;
  const indeksAwal = opsi.startIdx;
  const jumlahTampil = opsi.shownCount;
  const saatGantiHalaman = opsi.onPageChange;

  if (totalData === 0) {
    elemenWadah.innerHTML = '<span>Menampilkan 0 baris</span><div></div>';
    return;
  }

  const nomorMulai = indeksAwal + 1;
  const nomorSampai = indeksAwal + jumlahTampil;

  if (totalHalaman <= 1) {
    elemenWadah.innerHTML =
      '<span>Menampilkan <strong class="mono">' + nomorMulai + '–' + nomorSampai +
      '</strong> dari <strong class="mono">' + totalData + '</strong> baris</span><div></div>';
    return;
  }

  // Pilih nomor halaman yang relevan untuk ditampilkan
  const kandidatHalaman = [1, halamanAktif - 1, halamanAktif, halamanAktif + 1, totalHalaman];
  const daftarHalaman = [];

  for (let h = 1; h <= totalHalaman; h += 1) {
    if (kandidatHalaman.includes(h)) {
      daftarHalaman.push(h);
    }
  }

  const daftarTombol = [];
  const atributPrevDisabled = halamanAktif <= 1 ? 'disabled' : '';
  daftarTombol.push(
    '<button type="button" class="page-btn" data-page="' + (halamanAktif - 1) + '" ' + atributPrevDisabled + '>&lsaquo;</button>'
  );

  let halamanSebelumnya = 0;
  for (let i = 0; i < daftarHalaman.length; i += 1) {
    const p = daftarHalaman[i];
    if (p - halamanSebelumnya > 1) {
      daftarTombol.push('<span class="opt-mark">&hellip;</span>');
    }

    const kelasAktif = p === halamanAktif ? 'active' : '';
    daftarTombol.push(
      '<button type="button" class="page-btn ' + kelasAktif + '" data-page="' + p + '">' + p + '</button>'
    );
    halamanSebelumnya = p;
  }

  const atributNextDisabled = halamanAktif >= totalHalaman ? 'disabled' : '';
  daftarTombol.push(
    '<button type="button" class="page-btn" data-page="' + (halamanAktif + 1) + '" ' + atributNextDisabled + '>&rsaquo;</button>'
  );

  elemenWadah.innerHTML =
    '<span>Menampilkan <strong class="mono">' + nomorMulai + '–' + nomorSampai +
    '</strong> dari <strong class="mono">' + totalData + '</strong> baris</span>' +
    '<div class="pagination-controls">' + daftarTombol.join('') + '</div>';

  const tombolHalaman = elemenWadah.querySelectorAll('button[data-page]');
  for (let i = 0; i < tombolHalaman.length; i += 1) {
    tombolHalaman[i].addEventListener('click', function () {
      const tujuan = parseInt(this.getAttribute('data-page'), 10);
      if (!Number.isNaN(tujuan) && tujuan >= 1 && tujuan <= totalHalaman && tujuan !== halamanAktif) {
        saatGantiHalaman(tujuan);
      }
    });
  }
}

/**
 * Class DatasetController mengatur unggahan file, validasi, form Asal Data, dan tabel Preview.
 */
class DatasetController {
  constructor(callbacks) {
    this.onDatasetChanged = callbacks.onDatasetChanged || function () {};
    this.onSourceChanged = callbacks.onSourceChanged || function () {};
    this.onNavigateVisualizer = callbacks.onNavigateVisualizer || function () {};
    this.notify = callbacks.notify || function () {};

    this.fileName = '';
    this.sheets = [];
    this.activeSheetIndex = 0;
    this.validationResult = null;

    this.sourceMetadata = {
      name: '',
      url: '',
      date: '',
      notes: ''
    };

    this.previewState = {
      filter: 'all',
      search: '',
      pageSize: 25,
      currentPage: 1
    };

    this.hubungkanElemenDom();
  }

  hubungkanElemenDom() {
    this.fileInput = document.getElementById('dataset-file-input');
    this.dropzone = document.getElementById('dropzone');
    this.emptyState = document.getElementById('upload-empty-state');
    this.workspace = document.getElementById('dataset-workspace');
    this.headerActions = document.getElementById('dataset-header-actions');

    this.btnReplace = document.getElementById('btn-replace-dataset');
    this.btnClear = document.getElementById('btn-clear-dataset');
    this.btnGotoVisualizer = document.getElementById('btn-goto-visualizer');

    this.statFilename = document.getElementById('stat-filename');
    this.sheetSelectorWrap = document.getElementById('sheet-selector-wrap');
    this.sheetSelector = document.getElementById('sheet-selector');
    this.statOrderStatus = document.getElementById('stat-order-status');
    this.statTotalRows = document.getElementById('stat-total-rows');
    this.statValidRows = document.getElementById('stat-valid-rows');
    this.statInvalidRows = document.getElementById('stat-invalid-rows');
    this.statRequirementBadge = document.getElementById('stat-requirement-badge');
    this.statRequirementNote = document.getElementById('stat-requirement-note');
    this.alertBanner = document.getElementById('dataset-alert-banner');

    this.btnToggleMapping = document.getElementById('btn-toggle-mapping');
    this.mappingBody = document.getElementById('column-mapping-body');
    this.mappingStatusBadge = document.getElementById('mapping-status-badge');
    this.mappingToggleText = document.getElementById('mapping-toggle-text');
    this.selectMapLocation = document.getElementById('map-location');
    this.selectMapProvince = document.getElementById('map-province');
    this.selectMapIspu = document.getElementById('map-ispu');
    this.selectMapCategory = document.getElementById('map-category');
    this.selectMapDate = document.getElementById('map-date');
    this.btnApplyMapping = document.getElementById('btn-apply-mapping');

    this.btnToggleSource = document.getElementById('btn-toggle-source');
    this.sourceFormBody = document.getElementById('source-form-body');
    this.sourceStatusBadge = document.getElementById('source-status-badge');
    this.sourceToggleText = document.getElementById('source-toggle-text');
    this.sourceForm = document.getElementById('source-metadata-form');
    this.inputSourceName = document.getElementById('source-name');
    this.inputSourceUrl = document.getElementById('source-url');
    this.inputSourceDate = document.getElementById('source-date');
    this.inputSourceNotes = document.getElementById('source-notes');
    this.sourceSaveFeedback = document.getElementById('source-save-feedback');

    this.filterGroup = document.getElementById('preview-filter-group');
    this.inputPreviewSearch = document.getElementById('preview-search');
    this.selectPreviewPageSize = document.getElementById('preview-page-size');
    this.previewThead = document.getElementById('dataset-preview-thead');
    this.previewTbody = document.getElementById('dataset-preview-tbody');
    this.previewPagination = document.getElementById('preview-pagination');

    if (!this.dropzone || !this.fileInput) return;

    // Klik & Drag-and-Drop area upload
    this.dropzone.addEventListener('click', () => this.fileInput.click());
    this.dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.fileInput.click();
      }
    });

    this.dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropzone.classList.add('drag-over');
    });
    this.dropzone.addEventListener('dragleave', () => {
      this.dropzone.classList.remove('drag-over');
    });
    this.dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropzone.classList.remove('drag-over');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        this.prosesFileUnggahan(e.dataTransfer.files[0]);
      }
    });

    this.fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        this.prosesFileUnggahan(e.target.files[0]);
      }
      this.fileInput.value = '';
    });

    this.btnReplace.addEventListener('click', () => this.fileInput.click());
    this.btnClear.addEventListener('click', () => this.clearDataset());
    this.btnGotoVisualizer.addEventListener('click', () => this.onNavigateVisualizer());

    this.sheetSelector.addEventListener('change', () => {
      const idx = parseInt(this.sheetSelector.value, 10);
      if (!Number.isNaN(idx) && this.sheets[idx]) {
        this.activeSheetIndex = idx;
        this.mulaiValidasiSheet(this.sheets[idx]);
      }
    });

    this.btnToggleMapping.addEventListener('click', () => {
      this.aturBukaPanelMapping(this.mappingBody.hidden);
    });
    this.btnApplyMapping.addEventListener('click', () => this.terapkanMappingPengguna());

    this.btnToggleSource.addEventListener('click', () => {
      const buka = this.sourceFormBody.hidden;
      this.sourceFormBody.hidden = !buka;
      this.sourceToggleText.textContent = buka ? 'Sembunyikan' : 'Tampilkan';
    });

    const simpanInputSumber = () => {
      this.sourceMetadata = {
        name: this.inputSourceName.value.trim(),
        url: this.inputSourceUrl.value.trim(),
        date: this.inputSourceDate.value.trim(),
        notes: this.inputSourceNotes.value.trim()
      };
      this.perbaruiBadgeSumber();
      this.onSourceChanged(this.getSourceMetadata());
    };

    this.inputSourceName.addEventListener('input', simpanInputSumber);
    this.inputSourceUrl.addEventListener('input', simpanInputSumber);
    this.inputSourceDate.addEventListener('change', simpanInputSumber);
    this.inputSourceNotes.addEventListener('input', simpanInputSumber);

    this.sourceForm.addEventListener('submit', (e) => {
      e.preventDefault();
      simpanInputSumber();
      this.sourceSaveFeedback.textContent = 'Informasi sumber dataset berhasil disimpan.';
      this.notify('Informasi asal dataset telah diperbarui.', 'success');
    });

    this.filterGroup.addEventListener('click', (e) => {
      const tombol = e.target.closest('[data-filter]');
      if (!tombol) return;
      this.previewState.filter = tombol.getAttribute('data-filter');
      this.previewState.currentPage = 1;

      const semuaTombol = this.filterGroup.querySelectorAll('.seg-btn');
      for (let i = 0; i < semuaTombol.length; i += 1) {
        semuaTombol[i].classList.toggle('active', semuaTombol[i] === tombol);
      }
      this.renderTabelPreview();
    });

    this.inputPreviewSearch.addEventListener('input', () => {
      this.previewState.search = this.inputPreviewSearch.value.trim().toLowerCase();
      this.previewState.currentPage = 1;
      this.renderTabelPreview();
    });

    this.selectPreviewPageSize.addEventListener('change', () => {
      const val = this.selectPreviewPageSize.value;
      this.previewState.pageSize = val === 'all' ? 'all' : parseInt(val, 10);
      this.previewState.currentPage = 1;
      this.renderTabelPreview();
    });
  }

  async prosesFileUnggahan(file) {
    const namaKecil = file.name.toLowerCase();
    if (!namaKecil.endsWith('.csv') && !namaKecil.endsWith('.xlsx')) {
      this.notify('Format file tidak didukung. Gunakan file .csv atau .xlsx.', 'error');
      return;
    }

    try {
      if (namaKecil.endsWith('.csv')) {
        const teks = await file.text();
        const hasilCsv = parseCsvText(teks);
        this.sheets = [{ name: 'CSV', headers: hasilCsv.headers, rows: hasilCsv.rows }];
      } else {
        const buffer = await file.arrayBuffer();
        this.sheets = await parseXlsxWorkbook(buffer);
      }

      this.fileName = file.name;
      this.activeSheetIndex = 0;

      if (this.sheets.length > 1) {
        const opsiSheet = [];
        for (let i = 0; i < this.sheets.length; i += 1) {
          opsiSheet.push(
            '<option value="' + i + '">' + escapeXml(this.sheets[i].name) + ' (' + this.sheets[i].rows.length + ')</option>'
          );
        }
        this.sheetSelector.innerHTML = opsiSheet.join('');
        this.sheetSelectorWrap.hidden = false;
      } else {
        this.sheetSelectorWrap.hidden = true;
      }

      this.emptyState.hidden = true;
      this.workspace.hidden = false;
      this.headerActions.hidden = false;

      this.mulaiValidasiSheet(this.sheets[0]);
    } catch (err) {
      this.notify(err.message || 'Gagal membaca file dataset.', 'error');
    }
  }

  mulaiValidasiSheet(sheet) {
    const mappingOtomatis = autoDetectMapping(sheet.headers);
    this.isiDropdownMapping(sheet.headers, mappingOtomatis);

    this.previewState.filter = 'all';
    this.previewState.search = '';
    this.previewState.currentPage = 1;
    this.inputPreviewSearch.value = '';

    const tombolFilter = this.filterGroup.querySelectorAll('.seg-btn');
    for (let i = 0; i < tombolFilter.length; i += 1) {
      tombolFilter[i].classList.toggle('active', tombolFilter[i].getAttribute('data-filter') === 'all');
    }

    this.jalankanValidasi(mappingOtomatis, true);
  }

  isiDropdownMapping(headers, mapping) {
    function buatOpsiSelect(nilaiTerpilih, bolehKosong) {
      const teksAwal = bolehKosong ? '— Tidak Digunakan —' : '— Pilih Kolom —';
      const daftarOpsi = ['<option value="">' + teksAwal + '</option>'];

      for (let i = 0; i < headers.length; i += 1) {
        const h = headers[i];
        const attrSelected = h === nilaiTerpilih ? ' selected' : '';
        daftarOpsi.push('<option value="' + escapeXml(h) + '"' + attrSelected + '>' + escapeXml(h) + '</option>');
      }
      return daftarOpsi.join('');
    }

    this.selectMapLocation.innerHTML = buatOpsiSelect(mapping.location, false);
    this.selectMapProvince.innerHTML = buatOpsiSelect(mapping.province, false);
    this.selectMapIspu.innerHTML = buatOpsiSelect(mapping.ispu, false);
    this.selectMapCategory.innerHTML = buatOpsiSelect(mapping.category, true);
    this.selectMapDate.innerHTML = buatOpsiSelect(mapping.date, true);
  }

  terapkanMappingPengguna() {
    const mappingBaru = {
      location: this.selectMapLocation.value,
      province: this.selectMapProvince.value,
      ispu: this.selectMapIspu.value,
      category: this.selectMapCategory.value,
      date: this.selectMapDate.value
    };

    this.previewState.currentPage = 1;
    this.jalankanValidasi(mappingBaru, false);
    this.notify('Mapping kolom berhasil diterapkan.', 'success');
  }

  jalankanValidasi(mapping, saatPertamaMuat) {
    const sheetAktif = this.sheets[this.activeSheetIndex];
    if (!sheetAktif) return;

    const hasil = validateDatasetRows(sheetAktif.headers, sheetAktif.rows, mapping);
    this.validationResult = hasil;

    this.statFilename.textContent = this.fileName;
    this.statFilename.title = this.fileName;
    this.statTotalRows.textContent = String(hasil.totalCount);
    this.statValidRows.textContent = String(hasil.validCount);
    this.statInvalidRows.textContent = String(hasil.invalidCount);
    this.statInvalidRows.classList.toggle('text-danger', hasil.invalidCount > 0);

    if (hasil.validCount > 1 && hasil.isAlreadyAscending) {
      this.statOrderStatus.textContent = 'Urutan asli file dipertahankan (nilai di file sudah menaik)';
    } else if (hasil.validCount > 1) {
      this.statOrderStatus.textContent = 'Urutan asli file dipertahankan (data belum terurut)';
    } else {
      this.statOrderStatus.textContent = 'Urutan asli file dipertahankan';
    }

    if (hasil.missingRequiredMapping) {
      this.mappingStatusBadge.textContent = 'Perlu Konfigurasi';
      this.mappingStatusBadge.className = 'panel-badge badge-warn';
      this.aturBukaPanelMapping(true);
    } else {
      this.mappingStatusBadge.textContent = 'Kolom Terpetakan';
      this.mappingStatusBadge.className = 'panel-badge badge-ok';
      if (saatPertamaMuat) {
        this.aturBukaPanelMapping(false);
      }
    }

    if (hasil.meetsMinimum) {
      this.statRequirementBadge.textContent = 'Memenuhi Syarat (' + hasil.validCount + ' Data Valid)';
      this.statRequirementBadge.className = 'status-pill pill-valid';
      this.statRequirementNote.textContent = 'Siap diproses ke Binary Search Tree';
      this.btnGotoVisualizer.disabled = false;
    } else {
      this.statRequirementBadge.textContent = 'Belum Memenuhi (' + hasil.validCount + '/' + MIN_REQUIRED_RECORDS + ')';
      this.statRequirementBadge.className = 'status-pill pill-invalid';
      this.statRequirementNote.textContent = 'Butuh minimal ' + MIN_REQUIRED_RECORDS + ' record valid';
      this.btnGotoVisualizer.disabled = true;
    }

    if (hasil.missingRequiredMapping) {
      this.alertBanner.hidden = false;
      this.alertBanner.className = 'alert-banner';
      this.alertBanner.textContent =
        'Nama kolom wajib belum terdeteksi otomatis. Silakan pilih kolom Lokasi, Provinsi, dan Nilai ISPU pada panel Mapping Kolom.';
    } else if (!hasil.meetsMinimum) {
      this.alertBanner.hidden = false;
      this.alertBanner.className = 'alert-banner alert-danger';
      this.alertBanner.textContent =
        'Dataset baru memiliki ' + hasil.validCount + ' record valid. Diperlukan minimal ' + MIN_REQUIRED_RECORDS + ' data valid sebelum BST dapat dibentuk.';
    } else if (hasil.isAlreadyAscending) {
      this.alertBanner.hidden = false;
      this.alertBanner.className = 'alert-banner';
      this.alertBanner.textContent =
        'Catatan akademik: Data pada file terdeteksi sudah terurut menaik dari awal. Pastikan tugas menggunakan dataset yang belum terurut.';
    } else {
      this.alertBanner.hidden = true;
    }

    this.renderTabelPreview();
    this.onDatasetChanged(this.getActiveDatasetSummary());

    if (saatPertamaMuat && !hasil.missingRequiredMapping) {
      this.notify(
        'Dataset dimuat: ' + hasil.validCount + ' data valid dari ' + hasil.totalCount + ' baris.',
        hasil.meetsMinimum ? 'success' : 'info'
      );
    }
  }

  aturBukaPanelMapping(buka) {
    this.mappingBody.hidden = !buka;
    this.btnToggleMapping.setAttribute('aria-expanded', String(buka));
    this.mappingToggleText.textContent = buka ? 'Sembunyikan' : 'Ubah Mapping';
  }

  perbaruiBadgeSumber() {
    const info = this.sourceMetadata;
    const adaIsi = Boolean(info.name || info.url || info.date || info.notes);
    const lengkap = Boolean(info.name && (info.url || info.notes));

    if (lengkap) {
      this.sourceStatusBadge.textContent = 'Terdokumentasi';
      this.sourceStatusBadge.className = 'panel-badge badge-ok';
    } else if (adaIsi) {
      this.sourceStatusBadge.textContent = 'Sebagian Terisi';
      this.sourceStatusBadge.className = 'panel-badge badge-warn';
    } else {
      this.sourceStatusBadge.textContent = 'Belum Diisi';
      this.sourceStatusBadge.className = 'panel-badge';
    }
  }

  renderTabelPreview() {
    if (!this.validationResult) return;

    const headers = this.validationResult.headers;
    const mapping = this.validationResult.mapping;
    const semuaBaris = this.validationResult.evaluatedRows;

    // 1. Susun baris judul kolom (thead)
    const daftarTh = [
      '<th class="col-num">Baris</th>',
      '<th>Validasi</th>'
    ];

    for (let i = 0; i < headers.length; i += 1) {
      const h = headers[i];
      let labelPeran = '';
      if (h === mapping.location) labelPeran = ' <span class="subtle-tag">Lokasi</span>';
      else if (h === mapping.province) labelPeran = ' <span class="subtle-tag">Provinsi</span>';
      else if (h === mapping.ispu) labelPeran = ' <span class="subtle-tag">ISPU</span>';
      daftarTh.push('<th>' + escapeXml(h) + labelPeran + '</th>');
    }

    this.previewThead.innerHTML = '<tr>' + daftarTh.join('') + '</tr>';

    // 2. Filter tampilan baris tanpa mengubah urutan asli
    const barisTersaring = [];
    for (let i = 0; i < semuaBaris.length; i += 1) {
      const baris = semuaBaris[i];
      if (this.previewState.filter === 'valid' && !baris.isValid) continue;
      if (this.previewState.filter === 'invalid' && baris.isValid) continue;

      if (this.previewState.search !== '') {
        const nilaiKolom = Object.values(baris.rawAttributes);
        let teksGabungan = '';
        for (let k = 0; k < nilaiKolom.length; k += 1) {
          teksGabungan += String(nilaiKolom[k] || '').toLowerCase() + ' ';
        }
        if (!teksGabungan.includes(this.previewState.search)) {
          continue;
        }
      }

      barisTersaring.push(baris);
    }

    // 3. Hitung halaman aktif (paginasi)
    const totalTersaring = barisTersaring.length;
    const ukuranHalaman = this.previewState.pageSize === 'all'
      ? Math.max(1, totalTersaring)
      : this.previewState.pageSize;
    const totalHalaman = Math.max(1, Math.ceil(totalTersaring / ukuranHalaman));

    if (this.previewState.currentPage > totalHalaman) {
      this.previewState.currentPage = totalHalaman;
    }

    const indeksMulai = (this.previewState.currentPage - 1) * ukuranHalaman;
    const barisHalamanIni = barisTersaring.slice(indeksMulai, indeksMulai + ukuranHalaman);

    // 4. Tampilkan isi tabel (tbody)
    if (barisHalamanIni.length === 0) {
      this.previewTbody.innerHTML =
        '<tr><td colspan="' + (headers.length + 2) + '" class="empty-table-cell">Tidak ada baris yang cocok dengan pencarian.</td></tr>';
    } else {
      const htmlBaris = [];

      for (let r = 0; r < barisHalamanIni.length; r += 1) {
        const row = barisHalamanIni[r];
        let selStatus = '<span class="row-status-ok">Valid</span>';
        if (!row.isValid) {
          const pesanErr = escapeXml(row.errors.join(', '));
          selStatus = '<span class="row-status-err" title="' + pesanErr + '">Tidak Valid (' + pesanErr + ')</span>';
        }

        const selAtribut = [];
        for (let c = 0; c < headers.length; c += 1) {
          const namaKolom = headers[c];
          const nilaiMentah = row.rawAttributes[namaKolom];

          if (namaKolom === mapping.ispu && row.isValid) {
            const kelasBadge = getIspuBadgeClass(row.ispu);
            selAtribut.push('<td><span class="ispu-badge ' + kelasBadge + '">' + escapeXml(row.ispu) + '</span></td>');
          } else {
            const teksTampil = String(nilaiMentah === undefined || nilaiMentah === null ? '' : nilaiMentah).trim();
            if (teksTampil !== '') {
              selAtribut.push('<td>' + escapeXml(teksTampil) + '</td>');
            } else {
              selAtribut.push('<td><span class="opt-mark">—</span></td>');
            }
          }
        }

        const kelasTr = row.isValid ? '' : 'row-invalid';
        htmlBaris.push(
          '<tr class="' + kelasTr + '">' +
          '<td class="col-num">' + row.originalOrder + '</td>' +
          '<td>' + selStatus + '</td>' +
          selAtribut.join('') +
          '</tr>'
        );
      }

      this.previewTbody.innerHTML = htmlBaris.join('');
    }

    renderPaginationControls(this.previewPagination, {
      totalItems: totalTersaring,
      currentPage: this.previewState.currentPage,
      totalPages: totalHalaman,
      startIdx: indeksMulai,
      shownCount: barisHalamanIni.length,
      onPageChange: (halamanBaru) => {
        this.previewState.currentPage = halamanBaru;
        this.renderTabelPreview();
      }
    });
  }

  clearDataset() {
    this.fileName = '';
    this.sheets = [];
    this.activeSheetIndex = 0;
    this.validationResult = null;

    this.emptyState.hidden = false;
    this.workspace.hidden = true;
    this.headerActions.hidden = true;
    this.previewThead.innerHTML = '';
    this.previewTbody.innerHTML = '';
    this.previewPagination.innerHTML = '';

    this.onDatasetChanged(this.getActiveDatasetSummary());
    this.notify('Dataset aktif telah dihapus.', 'info');
  }

  getActiveDatasetSummary() {
    if (!this.validationResult) {
      return {
        hasDataset: false,
        fileName: '',
        validRecords: [],
        totalCount: 0,
        validCount: 0,
        invalidCount: 0,
        meetsMinimum: false,
        headers: [],
        extraColumns: [],
        mapping: null
      };
    }

    return {
      hasDataset: true,
      fileName: this.fileName,
      validRecords: this.validationResult.validRecords.slice(),
      totalCount: this.validationResult.totalCount,
      validCount: this.validationResult.validCount,
      invalidCount: this.validationResult.invalidCount,
      meetsMinimum: this.validationResult.meetsMinimum,
      headers: this.validationResult.headers.slice(),
      extraColumns: this.validationResult.extraColumns.slice(),
      mapping: Object.assign({}, this.validationResult.mapping)
    };
  }

  getSourceMetadata() {
    return {
      name: this.sourceMetadata.name,
      url: this.sourceMetadata.url,
      date: this.sourceMetadata.date,
      notes: this.sourceMetadata.notes,
      fileName: this.fileName,
      validCount: this.validationResult ? this.validationResult.validCount : 0
    };
  }
}

// Ekspos ke global browser & Node.js
const eksporDataset = {
  MIN_REQUIRED_RECORDS: MIN_REQUIRED_RECORDS,
  parseCsvText: parseCsvText,
  parseXlsxWorkbook: parseXlsxWorkbook,
  createXlsxBinary: createXlsxBinary,
  autoDetectMapping: autoDetectMapping,
  validateDatasetRows: validateDatasetRows,
  getIspuBadgeClass: getIspuBadgeClass,
  escapeXml: escapeXml,
  renderPaginationControls: renderPaginationControls,
  DatasetController: DatasetController
};

if (typeof window !== 'undefined') {
  window.ISPUTree = window.ISPUTree || {};
  Object.assign(window.ISPUTree, eksporDataset);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = eksporDataset;
}
