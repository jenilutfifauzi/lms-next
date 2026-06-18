# Quickstart: Forum / Diskusi

**Feature**: 002-forum

---

## Prerequisites

- Dev server berjalan di `localhost:3002`
- PostgreSQL container `lms-postgres` aktif (port 5433)
- Login sebagai `admin@lms.com` / `admin123` untuk test admin features
- Login sebagai `budi@example.com` / `student123` untuk test student features

---

## Validation Scenarios

### Scenario 1 — Forum List Publik
1. Buka `http://localhost:3002/forum` (tanpa login)
2. ✅ Halaman tampil dengan daftar thread
3. ✅ Tidak ada tombol "Buat Thread" (belum login)
4. ✅ Filter kategori tersedia

### Scenario 2 — Buat Thread (Student)
1. Login sebagai `budi@example.com` / `student123`
2. Buka `/forum` → klik "Buat Thread"
3. Isi judul: "Test thread dari spec-kit"
4. Isi konten: "Ini adalah konten test minimal dua puluh karakter."
5. Pilih kategori: QUESTION
6. Submit
7. ✅ Redirect ke `/forum/test-thread-dari-spec-kit`
8. ✅ Thread tampil dengan konten lengkap

### Scenario 3 — Reply Thread
1. Di halaman detail thread, scroll ke bawah
2. Isi form reply: "Ini reply pertama saya"
3. Submit
4. ✅ Reply muncul di list tanpa full reload

### Scenario 4 — Like Thread & Reply
1. Klik tombol ❤️ di thread
2. ✅ Counter bertambah, tombol berubah warna (liked)
3. Klik lagi
4. ✅ Counter berkurang (unlike)
5. Klik ❤️ di salah satu reply
6. ✅ Sama — toggle berfungsi

### Scenario 5 — Hapus Reply (Author)
1. Reply thread sebagai `budi@example.com`
2. Klik tombol hapus di reply milik sendiri
3. ✅ Dialog konfirmasi muncul
4. Klik "Hapus"
5. ✅ Reply hilang dari list

### Scenario 6 — Admin Pin & Hapus Thread
1. Login sebagai `admin@lms.com` / `admin123`
2. Buka detail thread
3. Klik "Pin Thread"
4. ✅ Thread tampil di atas list di `/forum`
5. Klik "Hapus Thread"
6. ✅ Dialog konfirmasi → thread terhapus, redirect ke `/forum`

### Scenario 7 — Validasi Form (Negative)
1. Coba buat thread dengan judul "Hi" (< 5 chars)
2. ✅ Error: "Judul minimal 5 karakter"
3. Coba reply dengan konten "" (kosong)
4. ✅ Error: "Konten minimal 5 karakter"

### Scenario 8 — Filter Kategori
1. Di `/forum`, klik filter "QUESTION"
2. ✅ Hanya thread berkategori QUESTION tampil
3. Klik "Semua"
4. ✅ Semua thread tampil kembali
