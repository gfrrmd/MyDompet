# MyDompet

Dompet digital untuk transfer ke nomor HP dan rekening bank, bayar QRIS dengan kamera, serta bayar pulsa, data, dan tagihan. Aplikasi demo: tidak terhubung ke bank dan tidak memproses uang sungguhan. Semua data tersimpan di perangkat (localStorage, key `arta:v1`).

Stack: Vite, React, TypeScript, Tailwind CSS, Framer Motion, Zustand, jsQR, Phosphor Icons.

## Fitur

- Daftar akun dengan nama, nomor HP, dan PIN 6 digit. Peringatan demo muncul sekali di layar pertama.
- Transfer ke nomor HP atau rekening bank (33 bank). Daftar penerima terakhir hanya muncul dari riwayat transfer.
- Scan QRIS dengan kamera (atau dari galeri). Nama merchant, kota, dan NMID dibaca dari kode QR; CRC divalidasi.
- Layanan: pulsa, paket data, token PLN, listrik pascabayar, BPJS, PDAM, internet, e-money, voucher game. Setiap layanan punya kolom input sendiri.
- Transportasi: tiket Transjakarta (Rp3.500) dan KRL (pilih stasiun asal dan tujuan, tarif dihitung dari jarak estimasi). Setelah bayar muncul QR acak tap in dan tap out untuk mesin gate; QR juga bisa dibuka lagi dari detail riwayat.
- Sebelum transfer atau bayar, aplikasi memperingatkan jika saldo tidak cukup. Sumber dana memakai nama profil.
- Riwayat, ringkasan pengeluaran, tema sistem/terang/gelap, ekspor dan impor data.
- Input memakai font 16px dan viewport dikunci, jadi iPhone tidak memperbesar halaman saat mengetik.

## Menambah saldo

Ketuk nama **MyDompet** di bagian atas Beranda 5 kali berturut-turut (jeda maksimal 2 detik).

## Ganti nama aplikasi

Ubah `BRAND` di `src/config.ts`, lalu ubah teks di `index.html` dan `public/manifest.webmanifest`.

## Deploy tanpa terminal (GitHub + Vercel)

1. Di github.com buat repository baru (kosong).
2. Klik **Add file > Upload files**, lalu seret seluruh isi folder proyek ini (termasuk folder `src` dan `public`). Commit.
3. Di vercel.com pilih **Add New > Project**, impor repository tadi, preset Vite terdeteksi otomatis, klik **Deploy**.

Kamera hanya bisa dipakai lewat https (Vercel sudah https). Setiap perubahan di GitHub otomatis dideploy ulang.

## Menjalankan lokal

```bash
npm install
npm run dev
```
