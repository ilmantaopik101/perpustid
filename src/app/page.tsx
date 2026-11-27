
"use client";

import GradientASCII from "@/components/GradientASCII";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f4ede0] text-[#14213d]">
      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <a href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#14213d] text-xl font-bold text-[#f4ede0]">
            P
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Perpustid</h1>
            <p className="text-xs text-[#14213d]/60">
              Perpustakaan Digital
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium text-[#14213d]/75 md:flex">
          <a href="#beranda" className="transition hover:text-[#ff6b5b]">
            Beranda
          </a>
          <a href="#fitur" className="transition hover:text-[#ff6b5b]">
            Fitur
          </a>
          <a href="#tentang" className="transition hover:text-[#ff6b5b]">
            Tentang
          </a>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[#14213d] transition hover:bg-[#14213d]/10 sm:inline-flex"
          >
            Masuk
          </a>
          <a
            href="/register"
            className="rounded-xl bg-[#14213d] px-5 py-2.5 text-sm font-semibold text-[#f4ede0] shadow-lg shadow-[#14213d]/20 transition hover:bg-[#ff6b5b] hover:text-[#14213d]"
          >
            Daftar
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section
        id="beranda"
        className="relative isolate overflow-hidden bg-[#14213d] text-[#f4ede0]"
      >
        {/* GradientASCII Background */}
        <div className="pointer-events-none absolute inset-0 z-0 opacity-80">
          <GradientASCII
            colors={["#14213d", "#ff6b5b", "#f4ede0", "#f4ede0"]}
            characters=" perpustid"
            cellSize={17}
            density={0.85}
            glyphOpacity={0.8}
            glow={0.35}
            depthOfField={0.15}
            flicker={0.12}
            softness={0.65}
            scale={1}
            flow={0.3}
            speed={0.35}
            gradientOpacity={0.9}
            grain={0.06}
            mouseInteraction={true}
            clickEffect="wave"
            intro={true}
          />
        </div>

        {/* Overlay */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#14213d]/70 via-[#14213d]/35 to-[#14213d]/90" />

        {/* Hero Content */}
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-20 md:pt-28 lg:grid-cols-2 lg:px-10 lg:pb-32">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f4ede0]/30 bg-[#f4ede0]/10 px-4 py-2 text-sm font-medium text-[#f4ede0] shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#ff6b5b]" />
              Layanan perpustakaan dalam satu platform
            </div>

            <h2 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Temukan Buku.
              <br />
              <span className="text-[#ff6b5b]">
                Bangun Pengetahuan.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#f4ede0]/85 sm:text-lg">
              Perpustid membantu anggota menemukan buku dan mengajukan
              peminjaman secara online. Proses peminjaman juga dilengkapi
              identifikasi QR Code dan verifikasi oleh petugas perpustakaan.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ff6b5b] px-6 py-4 font-semibold text-[#14213d] shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#f4ede0]"
              >
                Mulai Sekarang
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#fitur"
                className="inline-flex items-center justify-center rounded-2xl border border-[#f4ede0]/25 bg-[#f4ede0]/10 px-6 py-4 font-semibold text-[#f4ede0] backdrop-blur-sm transition hover:border-[#ff6b5b] hover:bg-[#f4ede0]/15"
              >
                Pelajari Fitur
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-[#f4ede0]/20 pt-7">
              <div>
                <p className="text-2xl font-bold text-[#ff6b5b]">
                  Praktis
                </p>
                <p className="mt-1 text-sm text-[#f4ede0]/65">
                  Pengajuan online
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#ff6b5b]">
                  Terstruktur
                </p>
                <p className="mt-1 text-sm text-[#f4ede0]/65">
                  Data peminjaman
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#ff6b5b]">
                  QR Code
                </p>
                <p className="mt-1 text-sm text-[#f4ede0]/65">
                  Identifikasi anggota
                </p>
              </div>
            </div>
          </div>

          {/* Ilustrasi Dashboard */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-8 top-12 h-36 w-36 rounded-full bg-[#ff6b5b]/20 blur-3xl" />
            <div className="absolute -right-6 bottom-8 h-40 w-40 rounded-full bg-[#f4ede0]/20 blur-3xl" />

            <div className="relative rounded-[2rem] border border-[#14213d]/10 bg-[#f4ede0] p-4 text-[#14213d] shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-[#14213d]/15 pb-5">
                <div>
                  <p className="text-sm text-[#14213d]/60">
                    Dashboard Anggota
                  </p>
                  <h3 className="mt-1 text-lg font-bold">
                    Selamat datang!
                  </h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#14213d] text-xl text-[#f4ede0]">
                  📚
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#14213d] p-4 text-[#f4ede0]">
                  <p className="text-sm text-[#f4ede0]/75">
                    Buku tersedia
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#ff6b5b]">
                    120+
                  </p>
                  <p className="mt-1 text-xs text-[#f4ede0]/60">
                    Koleksi perpustakaan
                  </p>
                </div>

                <div className="rounded-2xl bg-[#ff6b5b] p-4 text-[#14213d]">
                  <p className="text-sm text-[#14213d]/75">
                    Peminjaman
                  </p>
                  <p className="mt-2 text-3xl font-extrabold">
                    Online
                  </p>
                  <p className="mt-1 text-xs text-[#14213d]/65">
                    Ajukan dari website
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[#14213d]/15 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold">Alur Peminjaman</h4>
                  <span className="rounded-full bg-[#ff6b5b] px-3 py-1 text-xs font-semibold text-[#14213d]">
                    3 langkah
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <LoanStep
                    number="1"
                    title="Pilih buku"
                    description="Cari buku dari katalog"
                  />
                  <LoanStep
                    number="2"
                    title="Ajukan peminjaman"
                    description="Kirim permintaan melalui website"
                  />
                  <LoanStep
                    number="3"
                    title="Verifikasi petugas"
                    description="Petugas memeriksa permintaan"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#14213d] p-4 text-[#f4ede0]">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6b5b] text-xl text-[#14213d] shadow-sm">
                  ✓
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    Proses lebih teratur
                  </p>
                  <p className="text-xs text-[#f4ede0]/65">
                    Informasi peminjaman terpusat dalam satu sistem
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fitur */}
      <section id="fitur" className="bg-[#f4ede0] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#ff6b5b]">
              Fitur Utama
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#14213d] sm:text-4xl">
              Semua kebutuhan perpustakaan lebih teratur
            </h2>
            <p className="mt-4 leading-7 text-[#14213d]/70">
              Dirancang untuk membantu anggota dan petugas menjalankan
              proses perpustakaan melalui satu sistem.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon="🔎"
              title="Katalog Buku"
              description="Cari dan lihat informasi buku sebelum mengajukan peminjaman."
            />
            <FeatureCard
              icon="▦"
              title="QR Code Anggota"
              description="Gunakan QR Code pada kartu anggota untuk membantu identifikasi anggota."
            />
            <FeatureCard
              icon="📋"
              title="Pengajuan Online"
              description="Ajukan peminjaman buku melalui website tanpa pencatatan manual di awal proses."
            />
            <FeatureCard
              icon="✓"
              title="Verifikasi Petugas"
              description="Permintaan peminjaman diperiksa petugas sebelum disetujui."
            />
            <FeatureCard
              icon="📚"
              title="Riwayat Peminjaman"
              description="Rencanakan pencatatan riwayat pinjam dan pengembalian buku."
            />
            <FeatureCard
              icon="🔐"
              title="Akses Terstruktur"
              description="Pengembangan akses anggota dan petugas sesuai peran masing-masing."
            />
          </div>
        </div>
      </section>

      {/* Tentang */}
      <section id="tentang" className="bg-[#14213d] py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="rounded-[2rem] border border-[#f4ede0]/15 bg-[#14213d] px-7 py-12 text-center text-[#f4ede0] sm:px-12 sm:py-16">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#ff6b5b]">
              Tentang Perpustid
            </p>
            <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold sm:text-4xl">
              Membawa layanan perpustakaan menuju pengalaman digital
            </h2>
            <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#f4ede0]/80">
              Perpustid dikembangkan sebagai proyek sistem informasi
              perpustakaan dengan fokus pada kemudahan akses katalog,
              pengajuan peminjaman, dan verifikasi oleh petugas.
            </p>
            <a
              href="/register"
              className="mt-8 inline-flex rounded-xl bg-[#ff6b5b] px-6 py-3.5 font-bold text-[#14213d] transition hover:bg-[#f4ede0]"
            >
              Mulai Sekarang
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#14213d]/15 bg-[#f4ede0]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-[#14213d]/60 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>
            © {new Date().getFullYear()} Perpustid. Sistem Informasi
            Perpustakaan.
          </p>
          <p>
            Dikembangkan untuk mendukung layanan perpustakaan digital.
          </p>
        </div>
      </footer>
    </main>
  );
}

function LoanStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff6b5b] font-bold text-[#14213d]">
        {number}
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-[#14213d]/60">{description}</p>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-3xl border border-[#14213d]/15 bg-[#f4ede0] p-6 transition hover:-translate-y-1 hover:border-[#ff6b5b] hover:shadow-xl hover:shadow-[#14213d]/10">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14213d] text-xl text-[#f4ede0]">
        {icon}
      </div>
      <h3 className="mt-5 text-lg font-bold text-[#14213d]">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-7 text-[#14213d]/70">
        {description}
      </p>
    </article>
  );
}
