
"use client";

import Link from "next/link";
import { useState } from "react";

export default function RegisterPage() {
  const [nama, setNama] = useState("");
  const [nomorAnggota, setNomorAnggota] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");
  const [pesanError, setPesanError] = useState("");

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesanError("");

    if (password.length < 8) {
      setPesanError("Kata sandi harus terdiri dari minimal 8 karakter.");
      return;
    }

    if (password !== konfirmasiPassword) {
      setPesanError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama,
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setPesanError(result.message || "Registrasi gagal.");
        return;
      }

      window.location.href = "/login";
    } catch {
      setPesanError(
        "Tidak dapat terhubung ke server. Silakan coba kembali."
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4ede0] px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-[#f4ede0] shadow-xl md:grid-cols-2">

        {/* Panel kiri */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#14213d] p-10 text-[#f4ede0] md:flex">

          {/* Logo */}
          <Link href="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f4ede0] text-xl font-bold text-[#14213d]">
              P
            </div>
            <span className="text-xl font-bold">Perpustid</span>
          </Link>

          {/* Konten */}
          <div className="relative z-10 py-12">
            <div className="mb-6 text-5xl">📚</div>

            <h1 className="text-4xl font-extrabold leading-tight">
              Mulai perjalanan membacamu!
            </h1>

            <p className="mt-5 leading-8 text-[#f4ede0]/85">
              Buat akun anggota untuk menjelajahi koleksi buku dan menikmati
              layanan peminjaman perpustakaan secara digital.
            </p>

            <div className="mt-8 space-y-4 text-sm text-[#f4ede0]/85">
              <p>✓ Temukan koleksi buku dengan mudah</p>
              <p>✓ Ajukan peminjaman secara online</p>
              <p>✓ Pantau status dan riwayat peminjaman</p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-[#f4ede0]/65">
            Sistem Informasi Perpustakaan Digital
          </p>
        </section>

        {/* Panel kanan: formulir registrasi */}
        <section className="bg-[#f4ede0] p-7 sm:p-10 md:p-12">
          <Link
            href="/"
            className="text-sm font-medium text-[#14213d]/60 transition hover:text-[#ff6b5b]"
          >
            ← Kembali ke beranda
          </Link>

          <div className="mt-8">
            <p className="text-sm font-bold uppercase tracking-widest text-[#ff6b5b]">
              Registrasi Anggota
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14213d]">
              Buat akun baru
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#14213d]/60">
              Lengkapi data berikut untuk mendaftar sebagai anggota.
            </p>
          </div>

          <form onSubmit={handleRegister} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="nama"
                className="mb-2 block text-sm font-semibold text-[#14213d]"
              >
                Nama lengkap
              </label>
              <input
                id="nama"
                type="text"
                autoComplete="name"
                placeholder="Masukkan nama lengkap"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                required
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
              />
            </div>

            <div>
              <label
                htmlFor="nomorAnggota"
                className="mb-2 block text-sm font-semibold text-[#14213d]"
              >
                Nomor anggota
              </label>
              <input
                id="nomorAnggota"
                type="text"
                placeholder="Masukkan nomor anggota jika sudah ada"
                value={nomorAnggota}
                onChange={(event) => setNomorAnggota(event.target.value)}
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
              />
              <p className="mt-1.5 text-xs leading-5 text-[#14213d]/45">
                Jika nomor anggota diterbitkan oleh petugas, bagian ini bisa
                dikosongkan saat pendaftaran.
              </p>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#14213d]"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#14213d]"
              >
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
              />
            </div>

            <div>
              <label
                htmlFor="konfirmasiPassword"
                className="mb-2 block text-sm font-semibold text-[#14213d]"
              >
                Konfirmasi kata sandi
              </label>
              <input
                id="konfirmasiPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                value={konfirmasiPassword}
                onChange={(event) => setKonfirmasiPassword(event.target.value)}
                required
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
              />
            </div>

            {pesanError && (
              <p
                role="alert"
                className="rounded-xl bg-[#ff6b5b]/15 px-4 py-3 text-sm text-[#14213d]"
              >
                {pesanError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#14213d] px-5 py-3.5 font-semibold text-[#f4ede0] shadow-lg shadow-[#14213d]/20 transition hover:bg-[#ff6b5b] hover:text-[#14213d] focus:outline-none focus:ring-4 focus:ring-[#ff6b5b]/20"
            >
              Daftar sekarang
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#14213d]/60">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#ff6b5b] transition hover:text-[#14213d]"
            >
              Masuk di sini
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
