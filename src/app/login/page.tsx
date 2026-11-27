
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [sedangLogin, setSedangLogin] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setPesanError("");
    setSedangLogin(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setPesanError(result.message || "Login gagal.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setPesanError(
        "Tidak dapat terhubung ke server. Silakan coba kembali."
      );
    } finally {
      setSedangLogin(false);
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
              Selamat datang kembali!
            </h1>

            <p className="mt-5 leading-8 text-[#f4ede0]/85">
              Masuk ke akunmu untuk menjelajahi koleksi buku dan mengelola
              aktivitas peminjaman melalui Perpustid.
            </p>

            <div className="mt-8 space-y-4 text-sm text-[#f4ede0]/85">
              <p>✓ Jelajahi katalog buku</p>
              <p>✓ Ajukan peminjaman secara online</p>
              <p>✓ Pantau riwayat peminjaman</p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-[#f4ede0]/65">
            Sistem Informasi Perpustakaan Digital
          </p>
        </section>

        {/* Panel kanan: formulir login */}
        <section className="bg-[#f4ede0] p-7 sm:p-10 md:p-12">
          <Link
            href="/"
            className="text-sm font-medium text-[#14213d]/60 transition hover:text-[#ff6b5b]"
          >
            ← Kembali ke beranda
          </Link>

          <div className="mt-10">
            <p className="text-sm font-bold uppercase tracking-widest text-[#ff6b5b]">
              Login Anggota
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#14213d]">
              Masuk ke akunmu
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#14213d]/60">
              Masukkan email dan kata sandi yang sudah terdaftar.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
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
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3.5 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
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
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full rounded-xl border border-[#14213d]/15 bg-[#f4ede0] px-4 py-3.5 text-sm text-[#14213d] outline-none transition placeholder:text-[#14213d]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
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
              disabled={sedangLogin}
              className="w-full rounded-xl bg-[#14213d] px-5 py-3.5 font-semibold text-[#f4ede0] shadow-lg shadow-[#14213d]/20 transition hover:bg-[#ff6b5b] hover:text-[#14213d] focus:outline-none focus:ring-4 focus:ring-[#ff6b5b]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sedangLogin ? "Memeriksa akun..." : "Masuk"}
            </button>
          </form>

          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#14213d]/15" />
            </div>

            <div className="relative flex justify-center">
              <span className="bg-[#f4ede0] px-4 text-xs text-[#14213d]/40">
                BELUM PUNYA AKUN?
              </span>
            </div>
          </div>

          <Link
            href="/register"
            className="flex w-full items-center justify-center rounded-xl border border-[#14213d]/20 px-5 py-3.5 font-semibold text-[#14213d] transition hover:border-[#ff6b5b] hover:bg-[#ff6b5b]/10"
          >
            Buat akun baru
          </Link>

          <p className="mt-8 text-center text-xs leading-5 text-[#14213d]/45">
            Layanan perpustakaan digital untuk memudahkan pengelolaan
            peminjaman buku.
          </p>
        </section>
      </div>
    </main>
  );
}
