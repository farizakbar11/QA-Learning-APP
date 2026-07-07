/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module, Quiz, QAProgressLevel } from "../types";

export const CURRICULUM_MODULES: Module[] = [
  // --- PEMULA (BEGINNER) ---
  {
    id: "pemula-1",
    level: QAProgressLevel.PEMULA,
    title: "Pengantar Software Quality Assurance (QA)",
    description: "Pahami peran krusial QA dalam pengembangan software, siklus STLC, perbedaan Manual & Automation, serta siklus hidup bug (bug lifecycle).",
    duration: "30 Menit",
    points: 100,
    isUnlocked: true,
    isCompleted: false,
    quizId: "quiz-pemula",
    contentMarkdown: `### 🌟 Apa itu Software Quality Assurance (QA)?

**Software Quality Assurance (QA)** adalah proses sistematis untuk memastikan bahwa aplikasi software yang dikembangkan memenuhi standar kualitas yang ditentukan. Peran seorang QA bukan hanya "menemukan bug" setelah aplikasi selesai dibuat, melainkan ikut menjaga kualitas dari awal siklus perencanaan hingga perilisan aplikasi.

---

### 🔄 Perbedaan SDLC vs STLC

Dalam rekayasa perangkat lunak, ada dua siklus penting yang saling melengkapi:

1. **SDLC (Software Development Life Cycle)**
   Siklus hidup pengembangan software secara keseluruhan dari analisis kebutuhan, desain, koding, pengujian, hingga perilisan dan pemeliharaan.
   
2. **STLC (Software Testing Life Cycle)**
   Siklus khusus yang dijalankan oleh tim QA untuk menguji aplikasi:
   * **Analisis Kebutuhan (Requirement Analysis)**: QA mempelajari spesifikasi fitur yang diinginkan pengguna.
   * **Perencanaan Pengujian (Test Planning)**: Menentukan strategi pengujian, alat, dan alokasi tim.
   * **Desain Pengujian (Test Case Development)**: Membuat lembar panduan pengujian (test case).
   * **Setup Lingkungan Pengujian (Test Environment Setup)**: Menyiapkan device, database, atau server pengujian.
   * **Eksekusi Pengujian (Test Execution)**: QA menguji aplikasi berdasarkan test case dan melaporkan bug jika ditemukan.
   * **Penutupan Pengujian (Test Cycle Closure)**: Membuat laporan akhir pengujian dan analisis metrik bug.

---

### 🐛 Siklus Hidup Bug (Bug Lifecycle)

Ketika Anda menemukan cacat (bug) pada software, status bug tersebut akan mengalami transisi status berikut:

\`\`\`
[NEW] ➔ [ASSIGNED] ➔ [OPEN] ➔ [TEST/FIXED] ➔ [RETEST] ➔ [CLOSED]
                                            └➔ [REOPEN] (jika masih rusak)
\`\`\`

1. **NEW**: Bug baru saja dilaporkan oleh QA.
2. **ASSIGNED**: Project Manager/Lead menugaskan developer untuk memperbaiki bug tersebut.
3. **OPEN**: Developer sedang menganalisis dan memperbaiki bug.
4. **TEST/FIXED**: Developer mengklaim bug sudah diperbaiki dan siap diuji ulang.
5. **RETEST**: QA menguji kembali fitur tersebut di lingkungan uji (testing environment).
6. **CLOSED**: Bug resmi ditutup karena sudah benar-benar selesai diperbaiki.
7. **REOPEN**: Jika saat retest bug masih terjadi, QA membuka kembali bug ini untuk diperbaiki ulang.

---

### 🛠️ Manual Testing vs Automation Testing

* **Manual Testing**: Pengujian dilakukan secara manual oleh manusia yang mengklik, mengetik, dan mengeksplorasi aplikasi secara langsung. Sangat cocok untuk pengujian *Usability* (kemudahan penggunaan), *Ad-hoc*, dan pengujian eksploratif awal.
* **Automation Testing**: Menggunakan skrip program untuk menguji aplikasi secara otomatis. Sangat efisien untuk pengujian berulang (Regression Testing), pengujian beban (Performance Testing), dan skenario fungsional skala besar.`
  },
  {
    id: "pemula-2",
    level: QAProgressLevel.PEMULA,
    title: "Merancang Skenario & Test Case Efektif",
    description: "Belajar menulis Test Scenario dan Test Case secara struktural menggunakan teknik Boundary Value Analysis (BVA) dan Equivalence Partitioning.",
    duration: "40 Menit",
    points: 150,
    isUnlocked: true,
    isCompleted: false,
    quizId: "quiz-pemula",
    contentMarkdown: `### 📝 Apa itu Test Scenario dan Test Case?

* **Test Scenario**: Deskripsi tingkat tinggi tentang apa yang akan diuji. Biasanya ditulis dalam satu baris kalimat.
  * *Contoh*: "Memastikan fungsi login dengan akun pengguna valid."
* **Test Case**: Serangkaian instruksi terperinci, termasuk data masukan (test data), langkah-langkah, dan hasil yang diharapkan (expected result) untuk menguji skenario tertentu.

---

### 📊 Teknik Desain Pengujian (Black-Box Testing Techniques)

Sebagai QA, kita tidak bisa menguji jutaan kemungkinan angka satu per satu secara manual. Kita menggunakan teknik ilmiah untuk membatasi jumlah pengujian namun tetap mencakup risiko kerusakan:

#### 1. Equivalence Partitioning (EP)
Teknik membagi rentang masukan menjadi kelompok-kelompok yang dianggap setara dalam perilakunya. Kita cukup menguji **satu nilai representatif** dari masing-masing kelompok.

* *Contoh*: Sebuah form input umur hanya menerima usia **18 sampai 60 tahun**.
  * Kelompok 1: Di bawah umur (< 18) ➔ Invalid (Misal uji: 10)
  * Kelompok 2: Umur Kerja (18 - 60) ➔ Valid (Misal uji: 25)
  * Kelompok 3: Lansia (> 60) ➔ Invalid (Misal uji: 70)

#### 2. Boundary Value Analysis (BVA)
Sebagian besar bug program terjadi di daerah batas (boundary). BVA fokus menguji nilai batas minimum dan maksimum, serta nilai persis di luar batas tersebut.

* Menggunakan contoh umur **18 sampai 60 tahun**, batas pengujiannya adalah:
  * Batas Bawah: **17** (Invalid), **18** (Valid), **19** (Valid)
  * Batas Atas: **59** (Valid), **60** (Valid), **61** (Invalid)

---

### ✍️ Struktur Penulisan Test Case Standar

Sebuah Test Case yang baik harus bisa dipahami oleh QA lain maupun Developer tanpa kebingungan. Komponen pentingnya meliputi:

| ID | Deskripsi Langkah | Data Uji | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC001 | 1. Buka halaman login<br>2. Masukkan email & password salah<br>3. Klik tombol Login | Email: user@test.com<br>Pass: salah123 | Muncul pesan error 'Email atau password salah' | Sesuai | **PASS** |
| TC002 | 1. Buka halaman login<br>2. Kosongkan email & klik Login | Email: [Kosong] | Muncul validasi merah 'Email tidak boleh kosong' | Tombol login tidak merespon & tidak ada teks | **FAIL** |`
  },
  {
    id: "pemula-3",
    level: QAProgressLevel.PEMULA,
    title: "Melaporkan Bug dengan Baik (Bug Reporting)",
    description: "Pelajari cara menulis laporan bug profesional yang jelas bagi developer, lengkap dengan tingkat keparahan (severity) dan prioritas (priority).",
    duration: "30 Menit",
    points: 100,
    isUnlocked: true,
    isCompleted: false,
    quizId: "quiz-pemula",
    contentMarkdown: `### 📢 Seni Melaporkan Bug

Laporan bug yang buruk: *"Aplikasi error pas checkout, tolong dibetulin!"*
Developer akan bingung dan mengabaikannya karena tidak tahu produk apa, langkah apa yang dilakukan, dan error seperti apa yang muncul.

Laporan bug yang baik harus **jelas, dapat direproduksi, objektif, dan terperinci**.

---

### 📋 Struktur Laporan Bug yang Sempurna

Setiap tiket bug di Jira, Trello, atau sistem pelacakan bug lainnya harus memiliki elemen berikut:

1. **Title (Judul Bug)**: Ringkas yang merangkum APA, DIMANA, dan KONDISInya.
   * *Contoh*: "[Checkout] Aplikasi crash ketika pengguna mengklik 'Selesaikan Pembayaran' dengan metode Transfer Bank."
2. **Environment**: Sistem Operasi, Browser, Tipe Handphone, dan Versi Aplikasi.
   * *Contoh*: Android 13, Aplikasi Versi 2.4.1.
3. **Pre-conditions**: Keadaan sebelum melangkah.
   * *Contoh*: Pengguna harus masuk ke akun dan memiliki saldo belanja minimum Rp 10.000 di keranjang.
4. **Steps to Reproduce (Langkah Reproduksi)**: Urutan langkah yang presisi agar developer bisa memunculkan bug yang sama di komputer mereka.
   * *Contoh*:
     1. Masuk ke Keranjang Belanja.
     2. Klik tombol "Checkout".
     3. Pilih metode pembayaran "Transfer Bank Mandiri".
     4. Klik "Selesaikan Pembayaran".
5. **Expected Result (Hasil yang Diharapkan)**: Perilaku aplikasi yang benar sesuai spesifikasi.
   * *Contoh*: Halaman beralih ke instruksi transfer bank dengan nomor rekening pembayaran.
6. **Actual Result (Hasil Aktual)**: Apa yang sebenarnya terjadi saat pengujian.
   * *Contoh*: Aplikasi tiba-tiba tertutup (Force Close) dan muncul notifikasi "Aplikasi Berhenti".
7. **Lampiran (Evidence)**: Screenshots, rekaman video, atau log error (console logs) untuk membuktikan keberadaan bug.

---

### 🚨 Severity vs Priority

Dua istilah ini sering membingungkan pemula:

* **Severity (Tingkat Keparahan)**: Seberapa parah dampak teknis bug terhadap fungsionalitas sistem. Ditentukan oleh QA.
  * **Critical**: Aplikasi crash, kehilangan data, celah keamanan vital.
  * **Major**: Fitur utama tidak berjalan (misal tombol beli mati) dan tidak ada solusi alternatif (workaround).
  * **Minor**: Gangguan fungsional minor namun ada jalan pintas (workaround).
  * **Trivial**: Kesalahan ejaan (typo), warna tombol kurang pas, aspek estetika.
* **Priority (Skala Prioritas)**: Seberapa cepat bug ini harus diperbaiki. Ditentukan bersama oleh Product Owner dan Manajer Proyek.
  * **High**: Bug harus segera diselesaikan sekarang juga (misal merusak reputasi bisnis).
  * **Medium**: Diselesaikan pada siklus rilis berikutnya.
  * **Low**: Diselesaikan jika ada waktu luang setelah semua tugas penting selesai.`
  },

  // --- MENENGAH (INTERMEDIATE) ---
  {
    id: "menengah-1",
    level: QAProgressLevel.MENENGAH,
    title: "Pengujian API (API Testing) - Konsep Dasar",
    description: "Pelajari cara kerja web service, protokol HTTP, jenis-jenis request (GET, POST, PUT, DELETE), dan struktur API.",
    duration: "45 Menit",
    points: 200,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-menengah",
    contentMarkdown: `### 🌐 Apa itu API (Application Programming Interface)?

**API** adalah jembatan komunikasi antara aplikasi frontend (tampilan web/mobile) dengan database atau backend server. Sebagai QA, menguji backend lewat API sangat penting karena **bug di tingkat API dapat merusak semua platform klien** yang menggunakannya.

---

### 📡 Protokol HTTP & Metodenya

Hampir semua API modern menggunakan protokol HTTP. Ada 4 metode utama (sering disebut operasi CRUD):

1. **GET**: Mengambil data dari server. (Tanpa body request).
   * *Contoh*: \`GET /api/v1/products\` (Melihat daftar produk).
2. **POST**: Membuat data baru di server. (Memerlukan data JSON di body request).
   * *Contoh*: \`POST /api/v1/products\` (Menambah produk baru).
3. **PUT**: Memperbarui data yang sudah ada secara keseluruhan.
   * *Contoh*: \`PUT /api/v1/products/45\` (Mengubah nama dan harga produk ID 45).
4. **DELETE**: Menghapus data dari server.
   * *Contoh*: \`DELETE /api/v1/products/45\` (Menghapus produk ID 45).

---

### 📋 Struktur Request & Response API

Sebuah pertukaran API terdiri dari dua bagian:

#### 1. HTTP Request (Permintaan dari QA)
* **URL/Endpoint**: Alamat server tujuan. (Contoh: \`https://api.toko.com/users\`)
* **Headers**: Informasi tambahan, seperti tipe konten atau token keamanan.
  * *Contoh*: \`Content-Type: application/json\` dan \`Authorization: Bearer <token>\`.
* **Body**: Payload data yang dikirim (format JSON).
  * *Contoh*: \`{ "name": "Akbar", "email": "akbar@gmail.com" }\`

#### 2. HTTP Response (Jawaban dari Server)
* **Status Code**: Angka 3 digit penanda keberhasilan/kegagalan.
* **Headers**: Informasi respons dari server.
* **Body**: Isi data yang dikembalikan oleh server (biasanya berupa JSON).

---

### 🔢 Memahami HTTP Status Codes

QA wajib menghafal kelompok kode status berikut untuk memvalidasi performa API:

* **2xx (Success)**
  * \`200 OK\`: Permintaan berhasil diproses.
  * \`201 Created\`: Data baru berhasil dibuat (biasanya setelah POST).
* **3xx (Redirection)**: Alamat dialihkan ke URL lain.
* **4xx (Client Error - Kesalahan Pengguna)**
  * \`400 Bad Request\`: Format request salah atau parameter wajib tidak ada di body.
  * \`401 Unauthorized\`: Tidak ada token atau token login tidak valid.
  * \`403 Forbidden\`: Berhasil login, tapi akun Anda tidak memiliki hak akses untuk fitur ini.
  * \`404 Not Found\`: Alamat endpoint atau data yang dicari tidak ditemukan.
* **5xx (Server Error - Kegagalan Sistem)**
  * \`500 Internal Server Error\`: Kode backend error atau database down.
  * \`503 Service Unavailable\`: Server penuh atau sedang pemeliharaan.`
  },
  {
    id: "menengah-2",
    level: QAProgressLevel.MENENGAH,
    title: "Melakukan Pengujian API Lanjutan",
    description: "Kuasai teknik assert, validasi struktur skema JSON, serta pengujian fungsional dan keamanan API.",
    duration: "45 Menit",
    points: 200,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-menengah",
    contentMarkdown: `### 🧪 Mengapa Melakukan Assertions pada API?

Saat menguji API, mengamati respons secara visual saja tidaklah cukup. Kita harus membuat **Assertions** (pernyataan pengujian otomatis) untuk memastikan respons API benar-benar akurat.

Tiga aspek penting dalam Assertion API:
1. **Status Code Assertion**: Memastikan status respons sesuai ekspektasi (misal: harus \`200\`).
2. **Response Body Assertion**: Memeriksa nilai properti tertentu di dalam JSON respons.
3. **Response Time Assertion**: Memastikan waktu respons server di bawah batas toleransi (misal: kurang dari \`500ms\`).

---

### 🛡️ Teknik Validasi JSON Schema

**JSON Schema Validation** adalah pengujian untuk memastikan format struktur data yang dikirimkan oleh server selalu konsisten, meskipun isinya berubah-ubah.

Misalnya, API profil harus selalu mengembalikan:
* Properti \`id\` bertipe **Integer** (Angka).
* Properti \`username\` bertipe **String** (Teks) dan tidak boleh kosong.
* Properti \`email\` bertipe **String** berformat email resmi.

Jika server tiba-tiba mengirimkan data \`id\` sebagai String (\`"123"\`), schema validation akan gagal. Ini mengindikasikan adanya inkonsistensi backend yang bisa merusak aplikasi mobile!

---

### 🔐 Pengujian Keamanan API Sederhana

Sebagai QA, Anda harus mencoba meretas API melalui skenario negatif berikut:

1. **Broken Object Level Authorization (BOLA)**:
   Mencoba membaca data orang lain dengan mengganti ID di URL.
   * Jika Anda login sebagai User A (ID: 10), coba kirim request \`GET /api/users/11\`.
   * **Hasil yang diharapkan**: Server harus mengembalikan status \`403 Forbidden\` (Tidak boleh melihat data User B). Jika server mengembalikan \`200 OK\` dan menampilkan data user lain, ini adalah **celah keamanan kritis**!
2. **Missing Token Validation**:
   Kirim permintaan fungsional utama (seperti memesan produk atau mengubah profil) tanpa menyertakan header \`Authorization\`.
   * **Hasil yang diharapkan**: Server mengembalikan \`401 Unauthorized\`.`
  },
  {
    id: "menengah-3",
    level: QAProgressLevel.MENENGAH,
    title: "Database & SQL untuk Pengujian QA",
    description: "Pelajari cara menulis perintah SQL untuk memvalidasi integritas data di database setelah aksi pengujian dijalankan.",
    duration: "40 Menit",
    points: 150,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-menengah",
    contentMarkdown: `### 💾 Mengapa QA Harus Paham Database/SQL?

Banyak pengujian fungsional tidak cukup hanya dinilai dari tampilan website (UI).
*Contoh*: Setelah mendaftar akun baru, web menampilkan pesan "Registrasi Sukses". Namun, apakah data Anda benar-benar tersimpan dengan aman di server? Atau ada kolom krusial (seperti \`tanggal_gabung\`) yang bernilai kosong (NULL)?

Dengan menguasai perintah SQL, QA dapat memeriksa langsung isi tabel database untuk mencocokkan data UI dengan data penyimpanan asli (Back-to-back testing).

---

### 🔍 Perintah SQL Dasar untuk QA

Berikut adalah perintah SQL utama yang paling sering digunakan oleh tim QA untuk analisis data:

#### 1. Membaca Data (SELECT)
Mengambil baris data untuk verifikasi.
\`\`\`sql
SELECT name, email, role FROM users WHERE email = 'tester@gmail.com';
\`\`\`

#### 2. Memeriksa Hubungan Tabel (JOIN)
Menghubungkan tabel pengguna dengan pesanan mereka untuk melihat status transaksi.
\`\`\`sql
SELECT orders.order_id, users.name, orders.total_price, orders.status
FROM orders
INNER JOIN users ON orders.user_id = users.id
WHERE users.email = 'akbar@gmail.com';
\`\`\`

#### 3. Agregasi Data (COUNT, SUM)
Memverifikasi jumlah record atau total nominal.
\`\`\`sql
SELECT COUNT(*) FROM logs WHERE severity = 'ERROR' AND date = '2026-07-05';
\`\`\`

---

### 🛡️ Praktik Terbaik Pengujian Database

1. **Jangan Pernah Menguji di Production Database**: Gunakan Database Staging/Development khusus.
2. **Buat Data Uji Mandiri**: Belajarlah melakukan \`INSERT\` data dummy sendiri agar pengujian Anda tidak mengganggu data tester lain.
3. **Validasi Data Integrity**: Pastikan relasi database terjaga (Foreign Key). Menghapus akun pengguna harus secara otomatis menghapus atau menganulir sesi pesanan mereka agar tidak menyisakan data sampah (orphan data).`
  },

  // --- MAHIR (ADVANCED) ---
  {
    id: "mahir-1",
    level: QAProgressLevel.MAHIR,
    title: "Otomasi Pengujian (Test Automation) - Pengantar",
    description: "Pahami esensi otomasi pengujian, kriteria fitur yang wajib diotomasi, dan pengenalan framework terpopuler.",
    duration: "45 Menit",
    points: 250,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-mahir",
    contentMarkdown: `### 🤖 Mengapa Kita Butuh Otomasi Pengujian?

Menguji aplikasi web secara manual berulang-ulang setiap kali ada rilis fitur baru sangatlah melelahkan dan rentan kesalahan manusia. **Test Automation** hadir untuk mempercepat proses uji dengan menjalankan program khusus yang mensimulasikan interaksi browser secara presisi.

---

### 📐 Kriteria Fitur untuk Diotomasi (Automation Criteria)

Tidak semua hal harus diotomasi! Membuat skrip otomasi membutuhkan waktu yang cukup lama. Terapkan aturan seleksi ini:

| Harus Diotomasi ✅ | Lebih Baik Manual ❌ |
|---|---|
| **Regression Testing**: Fitur vital yang sering diuji setiap rilis (misalnya alur Login dan Checkout). | **Ad-hoc / Exploratory Testing**: Eksplorasi acak mencari celah logika baru. |
| **Data-Driven Testing**: Mengetes fitur yang sama dengan ratusan baris data input yang berbeda. | Fitur yang **sering berubah tampilan (UI)** setiap minggunya (menyebabkan skrip sering patah/broken). |
| **Load / Performance Testing**: Mensimulasikan ribuan pengguna mengakses web secara bersamaan. | Pengujian aspek kecantikan visual, estetika warna, dan kenyamanan user experience. |

---

### 📦 Pengenalan Framework Otomasi Modern

Berikut adalah tiga alat otomasi web terpopuler saat ini:

1. **Playwright** (Terpopuler saat ini): Dikembangkan oleh Microsoft. Sangat cepat, mendukung multi-bahasa, auto-wait bawaan, dan instalasi yang super mudah.
2. **Selenium**: Kakek dari segala alat otomasi. Komunitas sangat besar dan stabil, namun setup-nya relatif lebih berat dibandingkan framework modern.
3. **Cypress**: Sangat cocok untuk developer dan QA yang ingin fokus pada pengujian aplikasi modern berbasis JavaScript (React, Vue, dll.) dengan visual debugger yang sangat interaktif.

---

### 🎯 Memahami Strategi Pencarian Elemen (Locators)

Agar skrip otomasi bisa mengklik tombol di layar, ia membutuhkan alamat/koordinat elemen tersebut di dokumen HTML (DOM). Kita menggunakan **Locators**:

* **ID**: Cara paling stabil dan disukai.
  * *Contoh*: \`page.locator('#btn-checkout')\`
* **CSS Selector**: Bagus untuk menargetkan class visual.
  * *Contoh*: \`page.locator('button.bg-green-500')\`
* **XPath**: Sangat fleksibel, bisa mencari elemen berdasarkan teks atau navigasi naik-turun pohon HTML.
  * *Contoh*: \`page.locator('//div[@class="cart"]/button[text()="Beli"]')\``
  },
  {
    id: "mahir-2",
    level: QAProgressLevel.MAHIR,
    title: "Membuat Skrip Otomasi Pengujian UI",
    description: "Pelajari arsitektur Page Object Model (POM), strategi sinkronisasi waktu (wait), dan membuat asersi otomatis.",
    duration: "50 Menit",
    points: 300,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-mahir",
    contentMarkdown: `### 🏢 Arsitektur Page Object Model (POM)

Menulis semua skrip otomasi dalam satu file panjang adalah kesalahan fatal. Ketika layout tombol login berubah, Anda harus mengedit ratusan baris kode satu per satu!

**Page Object Model (POM)** adalah pola desain (design pattern) yang memisahkan **lokasi elemen UI** dengan **skrip pengujian utama**.

* **Login Page Object Class**: Menyimpan locator tombol, input email, dan fungsi pengisian formulir.
* **Test Case Script**: Hanya bertugas memanggil fungsi di atas dan mengevaluasi hasil akhir (Assert).

\`\`\`
[Test Case Script] ➔ memanggil ➔ [LoginPage Object Class] ➔ berinteraksi dengan ➔ [Aplikasi Asli]
\`\`\`

---

### ⏱️ Strategi Sinkronisasi Waktu (Wait Strategies)

Seringkali skrip otomasi gagal karena ia mencoba mengklik tombol sebelum server selesai memuat halaman. Ada tiga jenis waktu tunggu di otomasi:

1. **Hard Sleep (Thread.sleep)**: Menghentikan paksa skrip selama X detik. **Sangat dilarang!** Ini membuat pengujian menjadi sangat lambat tanpa alasan logis.
2. **Implicit Wait**: Menginstruksikan driver untuk menunggu elemen muncul maksimal selama X detik sebelum melempar error.
3. **Explicit Wait (Terbaik)**: Menunggu kondisi spesifik terpenuhi sebelum melangkah.
   * *Contoh*: Tunggu sampai tombol "Checkout" berstatus *Enabled* (bisa diklik) atau tunggu animasi loading hilang dari layar.

---

### 💻 Contoh Skrip Otomasi Sederhana (Playwright/Node.js)

Berikut adalah struktur kode bersih untuk menguji proses login:

\`\`\`typescript
import { test, expect } from '@playwright/test';

test('Pengguna sukses login dengan akun valid', async ({ page }) => {
  // 1. Buka URL aplikasi
  await page.goto('https://toko-kita.com/login');

  // 2. Isi formulir login
  await page.fill('#input-email', 'tester@gmail.com');
  await page.fill('#input-password', 'SecretPass123');

  // 3. Klik tombol submit
  await page.click('#btn-submit');

  // 4. Asersi: Pastikan url berubah ke halaman dashboard & ada pesan sukses
  await expect(page).toHaveURL('https://toko-kita.com/dashboard');
  
  const welcomeText = page.locator('#welcome-message');
  await expect(welcomeText).toBeVisible();
  await expect(welcomeText).toHaveText('Selamat Datang, Tester!');
});
\`\`\``
  },
  {
    id: "mahir-3",
    level: QAProgressLevel.MAHIR,
    title: "Integrasi CI/CD & Performance Testing Dasar",
    description: "Pelajari cara menyisipkan pengujian otomatis ke dalam pipeline GitHub Actions, serta pengujian beban (load testing) menggunakan k6.",
    duration: "45 Menit",
    points: 200,
    isUnlocked: false,
    isCompleted: false,
    quizId: "quiz-mahir",
    contentMarkdown: `### 🚀 Otomasi dalam Pipeline CI/CD

Apa gunanya skrip otomasi jika hanya dijalankan secara manual di laptop QA? Kekuatan sesungguhnya terjadi saat skrip ini digabungkan ke pipeline **CI/CD (Continuous Integration / Continuous Delivery)**.

Ketika developer melakukan *push code* baru ke GitHub:
1. Server CI (misalnya **GitHub Actions** atau **Jenkins**) akan mendeteksi perubahan.
2. Server secara otomatis mem-build aplikasi dan menjalankan seluruh skrip otomasi pengujian kita.
3. Jika ada satu saja test case yang gagal (**FAIL**), pipeline akan dihentikan dan build dibatalkan. Developer tidak bisa men-deploy aplikasi yang rusak ke server production!

---

### ⏱️ Dasar-Dasar Performance & Load Testing

Aplikasi mungkin berjalan mulus saat diuji oleh 1 orang QA. Namun bagaimana jika diakses oleh **10.000 pembeli secara bersamaan** saat flash sale?

**Performance Testing** mengukur kecepatan, stabilitas, dan skalabilitas sistem di bawah beban kerja tertentu.

Alat populer untuk Load Testing: **k6** (dikembangkan oleh Grafana) menggunakan bahasa JavaScript.

#### Metrik Kunci Performance Testing:
* **Response Time (Latency)**: Rata-rata waktu yang dibutuhkan server untuk menjawab permintaan (target standar: < 200ms).
* **Throughput (RPS)**: Jumlah request yang sanggup dilayani server per detik.
* **Error Rate**: Persentase kegagalan respons (misal memunculkan status 500) di bawah beban kerja berat.`
  }
];

export const QUIZZES: Quiz[] = [
  {
    id: "quiz-pemula",
    title: "Kuis Dasar Quality Assurance (Level Pemula)",
    level: QAProgressLevel.PEMULA,
    minScoreToPass: 70,
    questions: [
      {
        id: "q-p1",
        question: "Manakah urutan siklus hidup bug (Bug Lifecycle) yang paling tepat setelah bug dilaporkan pertama kali oleh QA?",
        options: [
          "ASSIGNED ➔ OPEN ➔ CLOSED ➔ FIXED",
          "NEW ➔ ASSIGNED ➔ OPEN ➔ FIXED ➔ RETEST ➔ CLOSED",
          "OPEN ➔ CLOSED ➔ NEW ➔ ASSIGNED",
          "NEW ➔ CLOSED ➔ RETEST ➔ ASSIGNED"
        ],
        correctAnswerIndex: 1,
        explanation: "Siklus hidup bug standar dimulai dari status NEW (dilaporkan), ditugaskan ke developer (ASSIGNED), dikerjakan (OPEN), diperbaiki (FIXED), diuji ulang oleh QA (RETEST), dan akhirnya ditutup jika sudah normal (CLOSED)."
      },
      {
        id: "q-p2",
        question: "Jika sebuah form input hanya menerima nominal transfer minimal Rp 10.000 dan maksimal Rp 5.000.000, manakah angka batas yang harus diuji menurut teknik Boundary Value Analysis (BVA)?",
        options: [
          "Rp 10.000 dan Rp 5.000.000 saja",
          "Rp 0 dan Rp 10.000.000",
          "Rp 9.999, Rp 10.000, Rp 4.999.999, Rp 5.000.000, dan Rp 5.000.001",
          "Rp 50.000 dan Rp 1.000.000"
        ],
        correctAnswerIndex: 2,
        explanation: "Boundary Value Analysis menguji nilai tepat pada batas minimum dan maksimum serta nilai satu langkah tepat di luar batas tersebut (Rp 9.999, Rp 10.000, Rp 4.999.999, Rp 5.000.000, dan Rp 5.000.001)."
      },
      {
        id: "q-p3",
        question: "Apa perbedaan utama antara Severity dan Priority dalam pelaporan bug?",
        options: [
          "Severity ditentukan oleh Project Manager, sedangkan Priority ditentukan oleh QA.",
          "Severity mengukur dampak teknis kerusakan fitur terhadap fungsionalitas sistem, sedangkan Priority mengukur tingkat urgensi perbaikan bug bagi bisnis.",
          "Severity adalah kesalahan estetika saja, sedangkan Priority adalah bug fatal.",
          "Keduanya tidak memiliki perbedaan dan bermakna sama."
        ],
        correctAnswerIndex: 1,
        explanation: "Severity mengukur seberapa rusak sistem secara teknis (ditentukan oleh QA), sedangkan Priority mengukur seberapa cepat bisnis membutuhkan perbaikan tersebut (ditentukan bersama Project Manager/Product Owner)."
      },
      {
        id: "q-p4",
        question: "Teknik membagi rentang masukan input menjadi kelompok-kelompok yang setara perilakunya disebut dengan teknik...",
        options: [
          "Boundary Value Analysis",
          "Ad-hoc Exploratory Testing",
          "Equivalence Partitioning",
          "Error Guessing"
        ],
        correctAnswerIndex: 2,
        explanation: "Equivalence Partitioning membagi data input ke dalam partisi/kelompok valid dan invalid sehingga QA cukup menguji satu nilai perwakilan dari tiap kelompok."
      }
    ]
  },
  {
    id: "quiz-menengah",
    title: "Kuis Pengujian API & Database (Level Menengah)",
    level: QAProgressLevel.MENENGAH,
    minScoreToPass: 75,
    questions: [
      {
        id: "q-m1",
        question: "Metode HTTP manakah yang paling tepat digunakan jika kita ingin mengirimkan data pendaftaran pengguna baru ke backend server?",
        options: [
          "GET",
          "POST",
          "PUT",
          "DELETE"
        ],
        correctAnswerIndex: 1,
        explanation: "Metode POST dirancang untuk mengirimkan payload/body baru ke server guna membuat data baru (seperti mendaftarkan pengguna baru)."
      },
      {
        id: "q-m2",
        question: "Saat menguji API profil pengguna, server mengembalikan status code 401. Apa arti kode status tersebut?",
        options: [
          "Server mengalami error internal (crash).",
          "Halaman/endpoint tidak ditemukan.",
          "Klien tidak terautentikasi (tidak menyertakan token atau token kadaluarsa).",
          "Akses berhasil dilakukan (Success)."
        ],
        correctAnswerIndex: 2,
        explanation: "HTTP 401 Unauthorized menandakan bahwa request gagal karena tidak memiliki kredensial autentikasi yang valid (miss atau salah token/session)."
      },
      {
        id: "q-m3",
        question: "Apa tujuan utama QA melakukan JSON Schema Validation pada pengujian API?",
        options: [
          "Mempercepat waktu respon server agar di bawah 200ms.",
          "Memastikan data respons konsisten secara struktural (tipe data dan properti wajib) agar tidak merusak frontend.",
          "Menghapus database secara otomatis.",
          "Menguji performa database di bawah beban kerja berat."
        ],
        correctAnswerIndex: 1,
        explanation: "JSON Schema Validation memvalidasi struktur kontrak API (tipe variabel, keharusan field) sehingga perubahan format sekecil apapun di backend yang dapat merusak mobile/web frontend dapat terdeteksi dini."
      },
      {
        id: "q-m4",
        question: "Perintah SQL manakah yang digunakan untuk memverifikasi hubungan relasional antara dua tabel yang terpisah?",
        options: [
          "SELECT UNION",
          "SELECT DISTINCT",
          "SELECT INNER JOIN",
          "SELECT GROUP BY"
        ],
        correctAnswerIndex: 2,
        explanation: "INNER JOIN (atau JOIN secara umum) digunakan untuk menggabungkan baris data dari dua atau lebih tabel berdasarkan kolom relasional yang terhubung."
      }
    ]
  },
  {
    id: "quiz-mahir",
    title: "Kuis Otomasi & Advanced QA (Level Mahir)",
    level: QAProgressLevel.MAHIR,
    minScoreToPass: 80,
    questions: [
      {
        id: "q-a1",
        question: "Manakah fitur aplikasi berikut yang paling prioritas dan wajib dimasukkan ke dalam cakupan pengujian otomatis (Automation Scope)?",
        options: [
          "Fitur kosmetik seperti animasi transisi halaman yang sering berubah gaya.",
          "Fitur 'Login', 'Keranjang Belanja', dan 'Checkout' yang merupakan alur utama transaksi bisnis (Regression Suite).",
          "Halaman informasi Syarat & Ketentuan yang sangat jarang diakses.",
          "Fitur baru rilis kemarin yang layout-nya masih digodok dan belum final."
        ],
        correctAnswerIndex: 1,
        explanation: "Regression Suite (tombol beli, login, checkout) adalah inti bisnis aplikasi yang harus selalu diuji setiap rilis, menjadikannya prioritas utama untuk diotomasi agar menghemat waktu rilis."
      },
      {
        id: "q-a2",
        question: "Apa kegunaan utama dari arsitektur Page Object Model (POM) dalam test automation?",
        options: [
          "Untuk mempercepat loading halaman website.",
          "Memisahkan penyimpanan elemen locator UI dengan skrip pengujian agar kode mudah dipelihara (maintainable).",
          "Untuk menghapus bug secara otomatis dari server.",
          "Menghubungkan skrip otomasi langsung ke production database."
        ],
        correctAnswerIndex: 1,
        explanation: "POM memisahkan definisi elemen (UI Locator) dengan logika asersi test case. Jika layout tombol berubah, QA hanya perlu mengganti locator di satu berkas Page Object saja, bukan di ratusan file pengujian."
      },
      {
        id: "q-a3",
        question: "Mengapa penggunaan Hard Sleep (seperti Thread.sleep(5000) atau page.waitForTimeout(5000)) sangat tidak disarankan dalam pengujian otomatis?",
        options: [
          "Karena merusak struktur database server.",
          "Karena memaksa skrip menunggu durasi penuh secara kaku, membuat waktu eksekusi uji lambat dan tidak efisien.",
          "Karena browser akan otomatis force-close.",
          "Karena tidak mendukung enkripsi HTTPS."
        ],
        correctAnswerIndex: 1,
        explanation: "Hard sleep memaksa program diam kaku walaupun halaman sebenarnya sudah selesai dimuat dalam 1 detik. Strategi terbaik adalah menggunakan Explicit Wait (menunggu kondisi elemen terlihat/clickable)."
      },
      {
        id: "q-a4",
        question: "Di dalam siklus CI/CD, apa yang terjadi jika ada skrip uji otomatis yang berstatus gagal (FAIL) ketika developer melakukan push code?",
        options: [
          "Aplikasi tetap akan di-deploy ke production secara otomatis.",
          "Pipeline build akan dibatalkan/ditolak (broken pipeline), mencegah rilis aplikasi yang rusak ke tangan pengguna.",
          "Sistem akan langsung menghapus repository GitHub.",
          "QA yang membuat skrip akan otomatis mendapat surat peringatan."
        ],
        correctAnswerIndex: 1,
        explanation: "CI/CD bertindak sebagai penjaga gerbang kualitas (quality gate). Jika ada test case gagal, deployment otomatis dibatalkan sehingga bug tidak sampai bocor ke production."
      }
    ]
  }
];
