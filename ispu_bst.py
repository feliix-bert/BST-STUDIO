class Node:
    def __init__(self, key, record):
        self.key = key
        self.records = [record]
        self.left = None
        self.right = None


def insert(root, key, record):
    if root is None:
        return Node(key, record)
    p = root
    while True:
        if key == p.key:
            p.records.append(record)
            break
        elif key < p.key:
            if p.left is None:
                p.left = Node(key, record)
                break
            p = p.left
        else:
            if p.right is None:
                p.right = Node(key, record)
                break
            p = p.right
    return root


def inorder(p, hasil):
    if p is not None:
        inorder(p.left, hasil)
        hasil.extend(p.records)
        inorder(p.right, hasil)



# Data: ispu-kemenlh-go-id-2026-11-24 (urutan sudah diacak, 113 baris)
FIELDS = ['web_scraper_order', 'web_scraper_start_url', 'id_stasiun', 'data', 'lokasi', 'kritikal_parameter', 'alamat', 'ispu', 'kritikal_parameter2', 'tipe']

DATA = [
    ('1795545623-53', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SURABAYA', '53', 'Surabaya Tandes', 'PM2.5', 'Surabaya, Balongsari, Tandes, Kota Surabaya, Jawa Timur 60186, Kota Surabaya, Propinsi Jawa Timur', '56', '2.5', 'KLH/BPLH'),
    ('1795545623-42', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PALI', '42', 'Kabupaten Penukal Abab Lematang...', 'PM2.5', 'Jalan Merdeka KM. 10 Kel. Handayani Mulya, Kel, South Talang Ubi, Talang Ubi, Penukal Abab Lematang Ilir Regency, South Sumatra 31211', '61', '2.5', 'KLH/BPLH'),
    ('1795545623-82', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BOJONEGORO', '82', 'Kabupaten Bojonegoro', 'PM2.5', 'Jalan Dokter Wahidin No.40, Kelurahan Kepatihan, Kecamatan Bojonegoro, Kabupaten Bojonegoro Jawa Timur', '36', '2.5', 'KLH/BPLH'),
    ('1795545623-38', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_NABIRE', '38', 'Kabupaten Nabire', 'PM2.5', 'Jl. Merdeka No.53, Karang Mulia, Distrik Nabire, Kabupaten Nabire, Papua 98811', '63', '2.5', 'KLH/BPLH'),
    ('1795545623-66', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BARITO_KUALA', '66', 'Kabupaten Barito Kuala', 'PM2.5', 'Jl. Sudirman No.76, Ulu Benteng, Kec. Marabahan, Kabupaten Barito Kuala, Kalimantan Selatan 70513', '49', '2.5', 'KLH/BPLH'),
    ('1795545623-94', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MURUNG_RAYA', '94', 'Kabupaten Murung Raya', 'PM2.5', 'Jl. Bina Praja, Beriwit, Kec. Murung, Kabupaten Murung Raya, Kalimantan Tengah 73911', '30', '2.5', 'KLH/BPLH'),
    ('1795545623-99', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DUMAI', '99', 'Dumai Bukit Kapur', 'O3', 'Bagan Besar, Bukit Kapur, Dumai City, Riau 28826', '27', '3', 'KLH/BPLH'),
    ('1795545623-109', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DLH_MEDAN_02', '109', 'DLH MEDAN 02', 'CO', 'Rusun nawa, Jl. Kayu Putih, Tj. Mulia Hilir, Kec. Medan Deli, Kota Medan, Sumatera Utara 20241', '16', '', 'INTEGRASI'),
    ('1795545623-63', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TANJUNGJABUNGTIMUR', '63', 'Kabupaten Tanjabtim Muara Sabak', 'SO2', 'QQPV+Q9H, Jl. Pangeran Diponegoro, Rano, Kec. Muara Sabak Barat, Kabupaten Tanjung Jabung Timur, Jambi 36764', '51', '2', 'KLH/BPLH'),
    ('1795545623-65', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_CILACAP', '65', 'Kabupaten Cilacap Sidakaya', 'SO2', 'Jl. Pramuka No. 15,\nSidakaya Dua, Sidakaya,\nKecamatan Cilacap,\nKabupaten Cilacap, Jawa\nTengah', '50', '2', 'KLH/BPLH'),
    ('1795545623-15', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BANJAR', '15', 'Kabupaten Banjar', 'PM2.5', 'HVFJ+94V, Jl. Sekumpul Ujung, Bincau, Kec. Martapura, Kabupaten Banjar, Kalimantan Selatan 70714', '76', '2.5', 'KLH/BPLH'),
    ('1795545623-103', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BANYUWANGI', '103', 'Kabupaten Banyuwangi Mojopanggung', 'O3', 'Kompleks Olahraga GOR, Lingkungan Cuking Rw., Mojopanggung, Kec. Giri, Kabupaten Banyuwangi, Jawa Timur 68425', '22', '3', 'KLH/BPLH'),
    ('1795545623-69', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KOTAWARINGIN_BARAT', '69', 'Kabupaten Kotawaringin Barat', 'NO2', 'Jl. Pemuda, Madurejo, Kec. Arut Sel., Kabupaten Kotawaringin Barat, Kalimantan Tengah 74181', '47', '2', 'INTEGRASI'),
    ('1795545623-16', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PALEMBANG', '16', 'Palembang Bukit Kecil', 'PM2.5', 'Simpang Icon City, Kota Palembang', '76', '2.5', 'KLH/BPLH'),
    ('1795545623-68', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KENDARI', '68', 'Kendari Mandonga', 'PM10', 'Jl. Made Sabara No.3, Madonga, Kec. Mandonga', '48', '10', 'KLH/BPLH'),
    ('1795545623-59', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_OGAN_ILIR', '59', 'Kabupaten Ogan Ilir', 'NO2', 'Sakatiga Seberang, Kec. Indralaya, Kabupaten Ogan Ilir, Sumatera Selatan 30815', '52', '2', 'KLH/BPLH'),
    ('1795545623-49', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_PRABUMULIH', '49', 'Kota Prabumulih', 'NO2', 'Jl. Jenderal Sudirman, Sindur, Kec. Cambai, Kota Prabumulih, Sumatera Selatan 31144', '58', '2', 'KLH/BPLH'),
    ('1795545623-84', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BANDUNGBB', '84', 'Kabupaten Bandung Barat Saguling', 'NO2', 'Masjid As Sidiq, Kelurahan\nBojonghaleuang, Kec. Saguling,\nKabupaten Bandung Barat 40561', '35', '2', 'KLH/BPLH'),
    ('1795545623-1', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KAMPAR', '1', 'Kabupaten Kampar Bangkinang', 'PM10', 'Jl. Tuanku Tambusai No.1, Langgini, Kec. Bangkinang, Kabupaten Kampar, Riau 28463', '125', '10', 'KLH/BPLH'),
    ('1795545623-54', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PELALAWAN', '54', 'Kabupaten Pelalawan', 'PM2.5', 'Jl. Sultan Syarif Hasyim, Pangkalan Kerinci Bar., Kec. Pangkalan Kerinci, Kabupaten Pelalawan, Riau 28654', '55', '2.5', 'KLH/BPLH'),
    ('1795545623-112', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KOTAWARINGINTIMUR', '112', 'Kabupaten Kotawaringin Timur', 'O3', 'FV7P+QGG, Pasir Putih, Kec. Mentawa Baru Ketapang, Kabupaten Kotawaringin Timur, Kalimantan Tengah 74312', '6', '3', 'KLH/BPLH'),
    ('1795545623-19', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_INDRAGIRIHILIR', '19', 'Kabupaten Indragiri Hilir', 'PM2.5', 'Tembilahan Hilir, Kec. Tembilahan, Kabupaten Indragiri Hilir, Riau 29212', '75', '2.5', 'KLH/BPLH'),
    ('1795545623-26', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'WT_KPIKN_IKN', '26', 'Wonotirto KPIKN IKN', 'PM2.5', 'Wonotirto, Samboja, Kutai Kartanegara Regency, East Kalimantan, Indonesia', '69', '2.5', 'INTEGRASI'),
    ('1795545623-8', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DKI1', '8', 'DKI 1 Bundaran HI', 'PM2.5', 'Jl. M.H. Thamrin No.1, RT.1/RW.5, Menteng, Kec. Menteng, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta 10310', '87', '2.5', 'INTEGRASI'),
    ('1795545623-80', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TEBO', '80', 'Kabupaten Tebo', 'PM2.5', 'Bedaro Rampak, Kec. Tebo Tengah, Kabupaten Tebo, Jambi 37573', '37', '2.5', 'KLH/BPLH'),
    ('1795545623-87', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SIAK', '87', 'Siak', 'O3', 'Jl. Sultan Syarif Aali, Kp. Dalam, Siak, Kabupaten Siak, Riau 28773', '34', '3', 'INTEGRASI'),
    ('1795545623-92', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_NAGAN_RAYA', '92', 'Kabupaten Nagan Raya', 'NO2', 'Jl. Meulaboh-Tapaktuan, Ujong Fatihah, Kec. Kuala, Kabupaten Nagan Raya, Aceh 23671', '31', '2', 'KLH/BPLH'),
    ('1795545623-102', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_MOJOKERTO', '102', 'Kota Mojokerto Magersari', 'PM2.5', 'Jl. Gajah Mada No.149, Mergelo, Balongsari, Kec. Magersari, Kota Mojokerto, Jawa Timur 61314', '25', '2.5', 'KLH/BPLH'),
    ('1795545623-75', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'JAKARTA', '75', 'Jakarta GBK', 'O3', 'Lapangan ABC, Pintu 10 Gelora Bung Karno, Kota Jakarta Pusat', '41', '3', 'KLH/BPLH'),
    ('1795545623-51', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DLH_MEDAN_03', '51', 'DLH MEDAN 03', 'PM2.5', 'Jl. Pinang Baris No.114, Lalang, Kec. Medan Sunggal, Kota Medan, Sumatera Utara 20127', '56', '2.5', 'INTEGRASI'),
    ('1795545623-45', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'JAMBI', '45', 'Jambi Paal Lima', 'PM2.5', 'Lapangan Kantor Walikota, Kota Jambi', '60', '2.5', 'KLH/BPLH'),
    ('1795545623-48', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'MJT_KPIKN_IKN', '48', 'Muara Jawa Tengah KPIKN...', 'PM2.5', 'Jl. Muara jawa-Samboja, Muara Jawa Tengah, Kec. Muara Jawa, Kabupaten Kutai Kartanegara, Kalimantan Timur 75279, Indonesia', '59', '2.5', 'INTEGRASI'),
    ('1795545623-12', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BOGORLL', '12', 'Kabupaten Bogor Leuwiliang', 'O3', 'Kantor Kecamatan Leuwiliang,\nKec. Leuwiliang, Kabupaten\nBogor, Jawa Barat 16640', '83', '3', 'KLH/BPLH'),
    ('1795545623-52', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_INDRAMAYU', '52', 'Kabupaten Indramayu Margadadi', 'PM2.5', 'Lingkungan Masjid Agung\nIndramayu\nDekat Jl. Letjen Sutoyo,\nMargadadi, Kec. Indramayu,\nKabupaten Indramayu, Jawa\nBarat 45212', '56', '2.5', 'KLH/BPLH'),
    ('1795545623-14', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_JOMBANG', '14', 'Kabupaten Jombang Kepanjen', 'PM2.5', 'Desa Kepanjen Kecamatan Jombang Kabupaten Jombang, Jawa Timur', '78', '2.5', 'KLH/BPLH'),
    ('1795545623-110', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PANGKALPINANG', '110', 'Pangkalpinang Bukit Intan', 'PM10,PM2.5', 'Jl. Bukit Intan, Sriwijaya, Kec. Girimaya', '10', '10', 'KLH/BPLH'),
    ('1795545623-6', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SERANG', '6', 'Kabupaten Serang Binuang', 'PM2.5', 'Kantor Kecamatan Binuang, Kec. Binuang,\nKab. Serang 42196', '93', '2.5', 'KLH/BPLH'),
    ('1795545623-64', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BOGOR', '64', 'Kabupaten Bogor Tegar Beriman', 'SO2', 'Jl. Tegar Beriman, Tengah, Kec. Cibinong, Kabupaten Bogor, Jawa Barat 16914', '50', '2', 'KLH/BPLH'),
    ('1795545623-33', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MURA', '33', 'Kabupaten Musi Rawas', 'PM10', 'Q246+9V4, Jl. Trans Sumatera Lahat - Lubuk Linggau, Desa Muara Beliti Baru, Kec. Muara Beliti, Kabupaten Musi Rawas, Sumatera Selatan 31661', '65', '10', 'KLH/BPLH'),
    ('1795545623-20', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_ASAHAN', '20', 'Kabupaten Asahan Sidomukti', 'PM2.5', 'Taman Hutan Kota Taufan Gama Simatupang / Alun-Alun Kota Kisaran \nJalan Jenderal Sudirman, Kecamatan Kota Kisaran Barat, Kabupaten Asahan', '74', '2.5', 'KLH/BPLH'),
    ('1795545623-97', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SRAGEN', '97', 'Kabupaten Sragen Plumbungan', 'O3', 'Hutan Kota Plumbungan, Kelurahan Plumbungan, Kecamatan Karangmalang, Kabupaten Sragen, Jawa Tengah', '28', '3', 'KLH/BPLH'),
    ('1795545623-78', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SAMARINDA', '78', 'Samarinda Taman Segiri', 'SO2', 'Taman Segiri Jl. Harmonika, Dadi Mulya, Samarinda Ulu', '39', '2', 'KLH/BPLH'),
    ('1795545623-67', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'GORONTALO', '67', 'Gorontalo Taman Kota', 'PM10', 'Taman Kota Jl. Jl. Jaksa Agung Suprapto No. 22', '48', '10', 'KLH/BPLH'),
    ('1795545623-79', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_GUNUNG_MAS', '79', 'Kabupaten Gunung Mas', 'SO2', 'Jalan Letjen S. Parman No. 25, Tampang Tumbang Anjir, Kurun, 74511, Kuala Kurun, Kurun, Gunung MAS Regency, Central Kalimantan 74571', '38', '2', 'KLH/BPLH'),
    ('1795545623-18', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'JAKARTA_TIMUR_BONAS', '18', 'Jakarta Timur Kebon Nanas', 'CO', 'Jl. DI. Panjaitan No.Kav. 24, RT.15/RW.2, Cipinang Besar Sel., Kecamatan Jatinegara, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13410', '75', '', 'KLH/BPLH'),
    ('1795545623-57', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SNP_KPIKN_IKN', '57', 'Sanipah KPIKN IKN', 'PM2.5', 'Sanipah, Samboja, Kutai Kartanegara Regency, East Kalimantan 75277, Indonesia', '53', '2.5', 'INTEGRASI'),
    ('1795545623-23', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_PROBOLINGGO', '23', 'Kota Probolinggo Kedopok', 'PM2.5', 'Halaman belakang Kantor Badan Penanggulangan Bencana Daerah (BPBD) Kota Probolinggo, Jl. Mastrip', '71', '2.5', 'KLH/BPLH'),
    ('1795545623-81', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BENGKAYANG', '81', 'Kabupaten Bengkayang Sebalo', 'PM2.5', 'Halaman Kantor Dinas Perumahan Rakyat dan Kawasan Permukiman, Pertahanan dan Lingkungan Hidup Kab. Bengkayang. Jl. Guna Baru, Kel. Sebalo, Kec. Bengkayang, Kab. Bengkayang.', '36', '2.5', 'KLH/BPLH'),
    ('1795545623-95', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KATINGAN', '95', 'Kabupaten Katingan', 'PM2.5', 'Jl. MT. Haryono, Kasongan Lama, Kec. Katingan Hilir, Kabupaten Katingan, Kalimantan Tengah 74413', '29', '2.5', 'KLH/BPLH'),
    ('1795545623-31', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MADIUN', '31', 'Kabupaten Madiun Mejayan', 'PM2.5', 'Taman Lalu Lintas, Desa Kronggahan, Kecamatan Mejayan, Kabupaten Madiun, Jawa Timur', '66', '2.5', 'KLH/BPLH'),
    ('1795545623-108', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_SORONG', '108', 'Kota Sorong Remu Utara', 'O3', 'Kantor Wali Kota Sorong, Remu Utara, Distrik Sorong, Kota Sorong, Prov. Papua Barat Daya', '18', '3', 'KLH/BPLH'),
    ('1795545623-86', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'BALIKPAPAN', '86', 'Balikpapan Sepinggan', 'PM2.5', 'Baru, Jl. Ruhui Rahayu 1 No.No, Sepinggan, Kecamatan Balikpapan Selatan, Kota Balikpapan, Kalimantan Timur 76115', '34', '2.5', 'KLH/BPLH'),
    ('1795545623-50', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DKI3', '50', 'DKI 3 Jagakarsa', 'PM2.5', 'Jl. Purwa II No.9, RT.6/RW.6, Cipedak, Kec. Jagakarsa, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12630', '56', '2.5', 'INTEGRASI'),
    ('1795545623-39', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'BANJARMASIN', '39', 'Banjarmasin Kayu Tangi', 'PM2.5', 'Kantor Dinas PUPR Jl. KH. Hasan Basri, Kota Banjarmasin', '62', '2.5', 'KLH/BPLH'),
    ('1795545623-72', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KBN_MARUNDA', '72', 'KBN Marunda Jakarta Utara', 'SO2', 'SBU Kawasan Marunda PT Kawasan Berikat Nusantara, Jl. Lampung No.1, RT.6/RW.2, Marunda, Kec. Cilincing, Jakarta Utara', '44', '2', 'INTEGRASI'),
    ('1795545623-101', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PURWAKARTA', '101', 'Kabupaten Purwakarta Purnawarman', 'PM2.5', 'Jl. Purnawarman Timur, Sindangkasih, Kec. Purwakarta', '26', '2.5', 'KLH/BPLH'),
    ('1795545623-43', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TABALONG', '43', 'Kabupaten Tabalong', 'PM2.5', 'Jl. A. Yani, Mabuun, Kec. Murung Pudak, Kabupaten Tabalong, Kalimantan Selatan 71571', '61', '2.5', 'KLH/BPLH'),
    ('1795545623-56', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SERANG', '56', 'Serang Sumurpecung', 'PM10', 'Jl. Jenderal Sudirman  No. 19 RT 001/01, Sumurpecung, Kec. Serang', '53', '10', 'KLH/BPLH'),
    ('1795545623-3', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KENDAL', '3', 'Kabupaten Kendal Tunggulrejo', 'PM2.5', 'Jl. Tentara Pelajar No.\n77, Kecamatan Kendal,\nKabupaten Kendal Jawa\nTengah', '98', '2.5', 'KLH/BPLH'),
    ('1795545623-74', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SEKADAU', '74', 'Kabupaten Sekadau Sekadau Hilir', 'PM2.5', 'Depan Kantor Bupati Sekadau, Jalan Merdeka Timur Km.9, Kec. Sekadau Hilir, Kab. Sekadau, Kalimantan Barat', '42', '2.5', 'KLH/BPLH'),
    ('1795545623-34', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BENGKALIS', '34', 'Kabupaten Bengkalis Sanggoro', 'SO2', 'Jl. Pertanian, Senggoro, Kec. Bengkalis, Kabupaten Bengkalis, Riau 28711', '64', '2', 'KLH/BPLH'),
    ('1795545623-40', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_ROKANHILIR', '40', 'Kabupaten Rokan Hilir Bangko', 'NO2', '5R58+3FP, Jl. Lintas Bagansiapiapi - Ujung Tj., Batu.6, Kec. Bangko, Kabupaten Rokan Hilir, Riau 28912', '62', '2', 'KLH/BPLH'),
    ('1795545623-27', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_OKU_SELATAN', '27', 'Kabupaten OKU Selatan Pelangki', 'PM2.5', 'Jalan Searasan Seandanan, Desa Pelangki, Kec. Muara Dua, Kab. OKU Selatan, Sumatera Selatan', '68', '2.5', 'KLH/BPLH'),
    ('1795545623-85', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PASURUAN', '85', 'Kabupaten Pasuruan Raci', 'PM2.5', 'Jalan Raya Raci, Bendungan, Kraton, Karangpanas, Raci, Kec. Bangil, Pasuruan, Jawa Timur 67151', '35', '2.5', 'KLH/BPLH'),
    ('1795545623-32', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TANGERANGBR', '32', 'Kabupaten Tangerang Balaraja', 'SO2', 'Jl. Raya Serang, Talagasari, Kec. Balaraja, \nKabupaten Tangerang, Banten 15610', '66', '2', 'INTEGRASI'),
    ('1795545623-100', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'BALIKPAPAN_BB', '100', 'BALIKPAPAN BARU', 'PM2.5', 'Jl. Den Haag No.21, Gn. Samarinda, Kec. Balikpapan Utara, Kota Balikpapan, Kalimantan Timur 76114, Indonesia', '26', '2.5', 'INTEGRASI'),
    ('1795545623-98', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PAPUA', '98', 'Jayapura Abepura', 'PM2.5', 'Wahno, Abepura, Kota Jayapura, Papua 99225, Kota Jayapura, Propinsi Papua', '28', '2.5', 'KLH/BPLH'),
    ('1795545623-89', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'MALANG', '89', 'Malang Taman Riau', 'NO2', 'Jl. Halmahera 46-44, Ciptomulyo, Kec. Sukun, Kota Malang, Jawa Timur 65117, Kota Malang, Propinsi Jawa Timur', '33', '2', 'KLH/BPLH'),
    ('1795545623-105', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PONTIANAK', '105', 'Pontianak Tenggara', 'PM2.5', 'Kantor Kec. Pontianak Tenggara, Kota Pontiana', '21', '2.5', 'KLH/BPLH'),
    ('1795545623-47', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SINTANG', '47', 'Kabupaten Sintang Baning Kota', 'PM2.5', 'Halaman Kantor Dinas Lingkungan Hidup Kab. Sintang Jl. Dr. Wahidin Sudirohusodo Kec. Sintang', '60', '2.5', 'KLH/BPLH'),
    ('1795545623-55', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_BONTANG', '55', 'Kota Bontang Tanjung Laut', 'PM2.5', 'Taman Tanjung Laut, Jl. Jenderal Sudirman, Kelurahan Tanjung Laut, Kecamatan Bontang Selatan, Kota Bontang, Kalimantan\xa0Timur', '55', '2.5', 'KLH/BPLH'),
    ('1795545623-2', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_TOMOHON', '2', 'Kota Tomohon', 'PM10', 'Lansot, Kec. Tomohon Sel., Kota Tomohon, Sulawesi Utara', '103', '10', 'KLH/BPLH'),
    ('1795545623-24', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DKI2', '24', 'DKI 2 Kelapa Gading', 'PM2.5', 'Jl. Boulevard Raya, RT.11/RW.18, Klp. Gading Tim., Kec. Klp. Gading, Kota Jkt Utara, Daerah Khusus Ibukota Jakarta 14240', '70', '2.5', 'INTEGRASI'),
    ('1795545623-96', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KUTAIBARAT', '96', 'Kabupaten Kutai Barat Sendawar', 'PM2.5', 'Komplek Perkantoran Kabupaten Kutai Barat, Sendawar,\nKabupaten Kutai Barat, Kalimantan Timur 75776', '28', '2.5', 'INTEGRASI'),
    ('1795545623-111', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_ACEH_SELATAN', '111', 'Kabupaten Aceh Selatan', 'O3', '753F+VMF, Hilir, Kec. Tapak Tuan, Kabupaten Aceh Selatan, Aceh 23715', '6', '3', 'KLH/BPLH'),
    ('1795545623-58', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SOLO', '58', 'Solo Manahan', 'SO2', 'Jl. Menteri Supeno No.10, Manahan, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57139', '53', '2', 'KLH/BPLH'),
    ('1795545623-22', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'IC08P0001', '22', 'Kabupaten Tanjung Jabung Barat', 'PM2.5', 'Kantor Bupaten Tanjung Jabung Barat, B, Jl. Jend. Sudirman No.182, Tungkal IV Desa, Tungkal Ilir, West Tanjung Jabung Regency, Jambi 36514', '73', '2.5', 'INTEGRASI'),
    ('1795545623-61', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_LAMPUNG_SELATAN', '61', 'Kabupaten Lampung Selatan Way...', 'PM2.5', 'Kantor Dinas Lingkungan Hidup Kabupaten Lampung Selatan, Jl Mustafa Kemal No. I I Kel. Way Urang Kec. Kalianda Kabupaten Lampung Selatan', '51', '2.5', 'KLH/BPLH'),
    ('1795545623-30', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KAPUAS', '30', 'Kabupaten Kapuas', 'PM2.5', '2CM8+V5R, Selat Hulu, Kec. Selat, Kabupaten Kapuas, Kalimantan Tengah 73581', '66', '2.5', 'KLH/BPLH'),
    ('1795545623-106', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'TERNATE', '106', 'Ternate Marikurubu', 'PM2.5', 'Jl. Cengkeh Afo, Marikurubu, Ternate Tengah', '21', '2.5', 'KLH/BPLH'),
    ('1795545623-21', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_KUBU_RAYA', '21', 'Kabupaten Kubu Raya Kapuas', 'PM2.5', 'Jl. Gg. Abadi, Tlk. Kapuas, Kec. Sungai Raya, Kabupaten Kubu Raya, Kalimantan Barat 78391', '74', '2.5', 'KLH/BPLH'),
    ('1795545623-107', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_TARAKAN', '107', 'Kota Tarakan Pamusian', 'PM2.5', 'Halaman Belakang Kantor Dinas Lingkungan Hidup, Jl. Halmahera No.171, Kel. Pamusian, Kec. Tarakan Tengah, Kota Tarakan', '20', '2.5', 'KLH/BPLH'),
    ('1795545623-25', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TANGERANG', '25', 'Kabupaten Tangerang Tigaraksa', 'SO2', 'Jl. H. Somawinata No.1, Kadu Agung, Kec. Tigaraksa, Kabupaten Tangerang, Banten 15119', '69', '2', 'INTEGRASI'),
    ('1795545623-93', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SAMBAS', '93', 'Kabupaten Sambas Dalam Kaum', 'O3', 'Halaman Belakang Kantor Bupati Sambas. Jl. Sukaramai, Dalam Kaum, Kec. Sambas, Kab. Sambas', '31', '3', 'KLH/BPLH'),
    ('1795545623-88', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PS_KIPP_IKN', '88', 'Plaza Seremoni KIPP IKN', 'NO2', 'Pemaluan, Sepaku, Penajam Paser Utara, East Kalimantan 76381, Indonesia', '34', '2', 'INTEGRASI'),
    ('1795545623-70', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PENAJAM_PASER_UTARA', '70', 'Kabutapen Penajam Paser Utara...', 'PM2.5', 'Jl. Provinsi KM.9, Hutan Kota Nipah-nipah, Kecamatan Penajam, Kabupaten Penajam Paser Utara, Kalimantan Timur', '45', '2.5', 'KLH/BPLH'),
    ('1795545623-83', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'SEMARANG', '83', 'Semarang Mijen', 'SO2', 'Jl. Raya Semarang-Boja, Tambangan, Kec. Mijen, Kota Semarang, Jawa Tengah, Kota Semarang, Propinsi Jawa Tengah', '36', '2', 'KLH/BPLH'),
    ('1795545623-71', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KIK2_PT_KSP', '71', 'PT Krakatau Sarana Properti', 'O3', 'Kawasan Industri Krakatau 2, Tegal Ratu, Ciwandan, Cilegon,\nBanten', '45', '3', 'INTEGRASI'),
    ('1795545623-46', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_PADANG_PARIAMAN', '46', 'Kabupaten Padang Pariaman', 'NO2', '98H4+RG7, Parit Malintang, Kec. Enam Lingkung, Kabupaten Padang Pariaman, Sumatera Barat 25584', '60', '2', 'KLH/BPLH'),
    ('1795545623-9', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SEMARANG', '9', 'Kabupaten Semarang Candirejo', 'SO2', 'Jl. Candirejo Komplek\nPerkantoran Candiasri,\nKelurahan Candirejo,\nKecamatan Ungaran\nBarat, Kabupaten\nSemarang, Jawa Tengah', '87', '2', 'KLH/BPLH'),
    ('1795545623-62', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MUARA_ENIM', '62', 'Kabupaten Muara Enim', 'SO2', 'Muara Enim Kecamatan Muara Enim, Muara Enim, Kabupaten Muara Enim, Sumatera Selatan 31313', '51', '2', 'KLH/BPLH'),
    ('1795545623-76', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_JEPARA', '76', 'Kabupaten Jepara Panggang', 'SO2', 'Area OPD Bersama (area santel), Jl. Kartini No.1, Kelurahan Panggang, Kecamatan Jepara, Provinsi Jawa Tengah', '41', '2', 'KLH/BPLH'),
    ('1795545623-11', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_HSS', '11', 'Kabupaten Hulu Sungai Selatan', 'PM2.5', 'Jl. Pemuda No.9, Kandangan Kota, Kec. Kandangan, Kabupaten Hulu Sungai Selatan, Kalimantan Selatan 71217', '85', '2.5', 'KLH/BPLH'),
    ('1795545623-13', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MUARO_JAMBI', '13', 'Kabupaten Muaro Jambi', 'PM2.5', 'GGW9+P3F, Bukit Baling, Kec. Sekernan, Kabupaten Muaro Jambi, Jambi 36381', '83', '2.5', 'KLH/BPLH'),
    ('1795545623-90', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'PB_KIPP_IKN', '90', 'Plaza Bhinneka KIPP IKN', 'PM2.5', 'Pemaluan, Sepaku, Penajam Paser Utara, East Kalimantan 76381, Indonesia', '33', '2.5', 'INTEGRASI'),
    ('1795545623-60', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'BEKASI', '60', 'Bekasi Kayuringin', 'PM2.5', 'Stadium Patriot Candrabaga, Kayuringin Jaya, Bekasi Selatan, Kota Bekasi, Jawa Barat 17144, Kota Bekasi, Propinsi Jawa Barat', '51', '2.5', 'KLH/BPLH'),
    ('1795545623-44', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DLH_MEDAN_01', '44', 'DLH MEDAN 01', 'PM2.5', 'l. Jendral Besar A.H. Nasution No. 32 , Pangkalan Masyhur, Kec. Medan Johor, Kota Medan, Sumatera Utara 20233', '60', '2.5', 'INTEGRASI'),
    ('1795545623-5', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_PASURUAN', '5', 'Kota Pasuruan Petamanan', 'PM2.5', 'Jl. Sunan Ampel No.12, Petamanan, Kec. Panggungrejo, Kota Pasuruan, Jawa Timur 67126', '94', '2.5', 'KLH/BPLH'),
    ('1795545623-37', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'LAMPUNG', '37', 'Bandar Lampung Talang', 'PM2.5', 'Jl. Basuki Rahmat No.10, Talang, Kec. Tlk. Betung Utara, Kota Bandar Lampung, Lampung 35211, Kota Bandar Lampung, Propinsi Lampung', '64', '2.5', 'KLH/BPLH'),
    ('1795545623-28', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DKI4', '28', 'DKI 4 Lubang Buaya', 'PM2.5', '4, Jl. Monumen Pancasila Sakti No.1, RT.4/RW.9, Lubang Buaya, Kec. Cipayung, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13810', '67', '2.5', 'INTEGRASI'),
    ('1795545623-77', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MANGGARAI_BARAT', '77', 'Kabupaten Manggarai Barat Wae...', 'PM2.5', 'Taman kota labuan Bajo Jl.Frans S,Lega, Kelurahan Wae Kalamb, Kecamatan Komodo, Kabupaten Manggarai Barat, Provinsi Nusa Tenggara Timur', '39', '2.5', 'KLH/BPLH'),
    ('1795545623-10', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SUKABUMI', '10', 'Kabupaten Sukabumi Pelabuhanratu', 'PM2.5', 'Taman Kota Cangehgar Palabuhanratu, Jl. Jend. Ahmad Yani, Kelurahan Palabuhanratu, Kecamatan Palabuh, Kabupaten Sukabumi, Jawa\xa0Barat', '86', '2.5', 'KLH/BPLH'),
    ('1795545623-7', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_ACEH_TENGAH', '7', 'Kabupaten Aceh Tengah', 'PM2.5', 'JRFV+P7P, Kuteni Reje, Kec. Lut Tawar, Kabupaten Aceh Tengah, Aceh 24519', '91', '2.5', 'KLH/BPLH'),
    ('1795545623-17', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'DKI5', '17', 'DKI 5 Kebon Jeruk', 'PM2.5', 'No.5-, Jl. Jeruk Kuning Blok J-7 No.6, RT.2/RW.12, Srengseng, Kec. Kembangan, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11630', '75', '2.5', 'INTEGRASI'),
    ('1795545623-91', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_MUSI_BANYUASIN', '91', 'Kabupaten Musi Banyuasin Serasan...', 'PM2.5', 'Jl. Kapt A Rivai (Taman Talang Jawe) Serasan Jaya, Kecamatan Sekayu, Kab. Musi Banyuasin', '32', '2.5', 'KLH/BPLH'),
    ('1795545623-113', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_SIAK_BUNGARAYA', '113', 'Kabupaten Siak Bunga Raya', 'SO2', 'X36F+8P7, Bunga Raya, Kec. Bunga Raya, Kabupaten Siak, Riau 28662', '5', '2', 'KLH/BPLH'),
    ('1795545623-4', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_BARITOSELATAN', '4', 'Kabupaten Barito Selatan Sanggu', 'SO2', 'Jl. R. Soeprapto Rt:001 Rw:001 Desa Sababila Kec. Dusun Selatan, Kab. Barito Selatan, Kalimantan Tengah', '94', '2', 'KLH/BPLH'),
    ('1795545623-41', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'TANGERANG', '41', 'Tangerang Pasir Jaya', 'NO2', 'Jl. Gajah Tunggal, RT.001/RW.004, Jatake, Kec. Jatiuwung, Kota Tangerang, Indonesia 15135', '62', '2', 'KLH/BPLH'),
    ('1795545623-29', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_ACEH_BESAR', '29', 'Kabupaten Aceh Besar', 'NO2', '8J24+28Q, Barueh, Kec. Kota Jantho, Kabupaten Aceh Besar, Aceh 23951', '66', '2', 'KLH/BPLH'),
    ('1795545623-104', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TANGERANGCG', '104', 'Kabupaten Tangerang Curug', 'SO2', 'Kantor Kecamatan Curug, Jl.Raya\ncurug km.3.No 110 CukanggalihCurug-Tangerang 15810', '21', '2', 'KLH/BPLH'),
    ('1795545623-35', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_TUBAN', '35', 'Kabupaten Tuban', 'PM2.5', 'Jalan Dr. Wahidin Sudirohusodo No.55, Kelurahan Latsari, Kecamatan Tuban, Kabupaten Tuban, Jawa Timur', '64', '2.5', 'KLH/BPLH'),
    ('1795545623-36', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KOTA_MADIUN', '36', 'Kota Madiun Taman', 'PM2.5', 'Demangan, Kec. Taman, Kota Madiun, Jawa Timur 63136', '64', '2.5', 'KLH/BPLH'),
    ('1795545623-73', 'https://ispu.kemenlh.go.id/app/#/stasiun', 'KABUPATEN_REMBANG', '73', 'Kabupaten Rembang Leteh', 'PM2.5', 'Kantor Dinas Pertanian Kabupaten Rembang Jalan Pemuda Nomor 77, Kedungdoro, Leteh, Kecamatan Rembang Provinsi Jawa Tengah', '43', '2.5', 'KLH/BPLH'),
]

RECORDS = [dict(zip(FIELDS, row)) for row in DATA]


if __name__ == "__main__":
    root = None
    for rec in RECORDS:
        root = insert(root, int(rec["ispu"]), rec)  # key = nilai ISPU

    hasil = []
    inorder(root, hasil)  # urut naik berdasarkan ISPU

    print(f"Total record: {len(hasil)}")
    for rec in hasil:
        print(rec["ispu"], rec["lokasi"], rec["kritikal_parameter"])
