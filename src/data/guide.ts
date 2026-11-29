export interface GuideStep {
  icon: string;
  title: string;
  body: string;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    icon: "Wallet",
    title: "Top up saldo",
    body: "Di Beranda, ketuk nama MyDompet di bagian atas 5 kali berturut-turut (jeda maksimal 2 detik) sampai halaman Tambah saldo terbuka. Isi nominal atau pilih nominal cepat, lalu ketuk Tambah saldo. Saldo langsung bertambah dan tercatat di Riwayat. Minimal Rp1.000, maksimal Rp100 miliar. Tombol Top up di Beranda belum tersedia.",
  },
  {
    icon: "PaperPlaneTilt",
    title: "Transfer",
    body: "Buka Transfer dari Beranda, pilih Nomor HP atau Rekening bank, isi nama dan nomor tujuan, lalu nominal. Periksa ringkasan, kemudian konfirmasi dengan PIN. Penerima yang pernah kamu kirimi akan muncul sebagai pintasan.",
  },
  {
    icon: "QrCode",
    title: "Bayar dengan QRIS",
    body: "Ketuk tombol Bayar di bawah, izinkan akses kamera, lalu arahkan ke kode QRIS merchant. Nama merchant dibaca langsung dari kode QR. Kamu juga bisa memilih gambar QRIS dari galeri.",
  },
  {
    icon: "Lightning",
    title: "Pulsa, data, dan tagihan",
    body: "Pilih layanan di Beranda atau Semua layanan. Setiap layanan meminta data yang sesuai, misalnya nomor HP, nomor meter, atau nomor Virtual Account. Untuk tagihan, isi nominal sesuai tagihan kamu.",
  },
  {
    icon: "ClockCounterClockwise",
    title: "Riwayat transaksi",
    body: "Semua transaksi tersimpan di tab Riwayat. Gunakan filter dan pencarian, lalu ketuk transaksi untuk melihat detail dan nomor referensi.",
  },
  {
    icon: "Lock",
    title: "Keamanan PIN",
    body: "PIN 6 digit dibuat saat mendaftar dan diminta untuk setiap transaksi. Kamu bisa menggantinya di Profil. Setelah 5 kali salah, PIN dikunci selama 30 detik.",
  },
];
