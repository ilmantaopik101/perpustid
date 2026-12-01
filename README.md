# Perpustid

**Perpustid** adalah sistem informasi perpustakaan berbasis web yang dirancang untuk membantu pengelolaan katalog buku dan proses peminjaman buku dengan dukungan QR Code.

## Deskripsi Proyek

Perpustid dikembangkan untuk mempermudah anggota perpustakaan dalam mengakses informasi buku dan mengajukan peminjaman. Sistem juga menyediakan fitur bagi petugas perpustakaan untuk memverifikasi permintaan peminjaman dan mengelola proses pengembalian buku.

Penggunaan QR Code pada kartu anggota membantu proses identifikasi anggota saat mengakses layanan perpustakaan.

## Tujuan

- Mempermudah anggota mencari informasi buku.
- Menyediakan proses pengajuan peminjaman buku secara online.
- Membantu petugas memverifikasi permintaan peminjaman.
- Mempermudah pencatatan peminjaman dan pengembalian buku.
- Mengurangi ketergantungan pada pencatatan manual.

## Teknologi yang Digunakan

| **Teknologi** | **Kegunaan** |
|---|---|
| Next.js 14 | Framework aplikasi web |
| React | Membangun antarmuka pengguna |
| TypeScript | Menambahkan pemeriksaan tipe pada JavaScript |
| Tailwind CSS | Mengatur tampilan dan desain |
| MySQL | Menyimpan data aplikasi |
| Prisma ORM | Menghubungkan aplikasi dengan database |
| Python | Mendukung layanan QR Code dan pemindaian |
| Git | Mengelola versi kode |
| GitHub | Menyimpan repositori dan dokumentasi proyek |

## Fitur

1. Registrasi dan login anggota.
2. Login petugas.
3. Dashboard anggota.
4. Dashboard petugas.
5. Katalog dan pencarian buku.
6. Pengajuan peminjaman buku.
7. Verifikasi peminjaman oleh petugas.
8. Pencatatan pengembalian buku.
9. Pengelolaan data buku dan anggota.
10. QR Code anggota dan pemindaian QR Code.
11. Riwayat transaksi peminjaman anggota.
12. Laporan transaksi harian dan bulanan.

## Persyaratan Pengembangan

Pastikan perangkat telah memiliki:

- Node.js dan npm.
- Git.
- MySQL melalui Laragon atau instalasi MySQL lainnya.
- Python untuk layanan QR Code.
- Visual Studio Code atau editor kode sejenis.

## Menjalankan Proyek

Instal dependensi:

```bash
npm install
```

Jalankan server pengembangan:

```bash
npm run dev
```

Buka alamat berikut di browser:

```text
http://localhost:3000
```

## Struktur Proyek

Struktur utama proyek saat ini:

```text
perpustid/
├── public/
├── prisma/
├── python-qr/
├── src/
│   ├── app/
│   ├── components/
│   ├── generated/
│   └── lib/
├── package.json
├── tsconfig.json
├── README.md
└── ...
```

Struktur dapat berkembang seiring penambahan fitur.

## Status Pengembangan

**Tahap saat ini:** Pengembangan fitur utama aplikasi.

Fitur utama anggota dan petugas telah dikembangkan, termasuk pengelolaan buku, proses peminjaman dan pengembalian, integrasi QR Code, serta laporan transaksi.

## Lisensi

Lisensi proyek belum ditentukan.
