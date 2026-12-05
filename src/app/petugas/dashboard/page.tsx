
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPetugasSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { logoutPetugas } from "./actions";

export default async function PetugasDashboardPage() {
  const session = await getPetugasSession();

  if (!session) {
    redirect("/petugas/login");
  }

  const petugas = await prisma.petugas.findUnique({
    where: {
      id: session.petugasId,
    },
    select: {
      id: true,
      nama: true,
      email: true,
    },
  });

  if (!petugas) {
    redirect("/petugas/login");
  }

  const [
    jumlahBuku,
    jumlahAnggota,
    jumlahPeminjaman,
    peminjamanMenunggu,
    peminjamanTerbaru,
  ] = await Promise.all([
    prisma.buku.count(),
    prisma.anggota.count(),
    prisma.peminjaman.count(),
    prisma.peminjaman.count({
      where: {
        status: "MENUNGGU_VERIFIKASI",
      },
    }),
    prisma.peminjaman.findMany({
      where: {
        status: "MENUNGGU_VERIFIKASI",
      },
      include: {
        anggota: {
          select: {
            nama: true,
            nomorAnggota: true,
          },
        },
        buku: {
          select: {
            judul: true,
            penulis: true,
          },
        },
      },
      orderBy: {
        tanggalAjukan: "desc",
      },
      take: 5,
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#f4ede0] text-[#14213d]">
      {/* Navbar */}
      <nav className="border-b border-[#14213d]/10 bg-[#f4ede0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/petugas/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#14213d] text-xl font-bold text-[#f4ede0]">
              P
            </div>

            <div>
              <p className="text-lg font-extrabold">
                Perpustid
              </p>
              <p className="text-xs text-[#14213d]/55">
                Panel Petugas
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
  <div className="text-right">
    <p className="text-sm font-bold">
      {petugas.nama}
    </p>
    <p className="text-xs text-[#14213d]/55">
      Petugas Perpustakaan
    </p>
  </div>

  <form action={logoutPetugas}>
    <button
      type="submit"
      className="rounded-xl bg-[#14213d] px-4 py-2.5 text-sm font-semibold text-[#f4ede0] transition hover:bg-[#ff6b5b] hover:text-white"
    >
      Logout
    </button>
  </form>
</div>
        </div>
      </nav>

      {/* Konten */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Sambutan */}
        <section className="rounded-3xl bg-[#14213d] p-7 text-[#f4ede0] shadow-lg sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#ff6b5b]">
            Dashboard Petugas
          </p>

          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
            Selamat datang, {petugas.nama}!
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#f4ede0]/75">
            Kelola aktivitas perpustakaan dan pantau
            pengajuan peminjaman buku melalui panel
            Petugas Perpustid.
          </p>
        </section>

        {/* Statistik */}
        <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Buku"
            value={jumlahBuku}
            description="Buku terdaftar"
          />

          <StatCard
            title="Total Anggota"
            value={jumlahAnggota}
            description="Anggota terdaftar"
          />

          <StatCard
            title="Total Peminjaman"
            value={jumlahPeminjaman}
            description="Seluruh transaksi"
          />

          <StatCard
            title="Menunggu Verifikasi"
            value={peminjamanMenunggu}
            description="Pengajuan perlu diperiksa"
            accent
          />
        </section>

        {/* Menu Pengelolaan */}
        <section className="mt-10">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#ff6b5b]">
              Menu Utama
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              Pengelolaan Perpustakaan
            </h2>

            <p className="mt-2 text-sm text-[#14213d]/60">
              Pilih menu untuk mengelola data dan transaksi
              perpustakaan.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <MenuCard
              href="/petugas/buku"
              icon="📚"
              title="Pengelolaan Buku"
              description="Tambah, edit, hapus, dan lihat koleksi buku."
            />

            <MenuCard
              href="/petugas/anggota"
              icon="👥"
              title="Data Anggota"
              description="Lihat dan kelola data anggota perpustakaan."
            />

            <MenuCard
              href="/petugas/verifikasi"
              icon="✓"
              title="Verifikasi Peminjaman"
              description="Periksa dan proses pengajuan peminjaman."
              count={peminjamanMenunggu}
            />

            <MenuCard
              href="/petugas/pengembalian"
              icon="↩"
              title="Pengembalian Buku"
              description="Kelola transaksi buku yang dikembalikan."
            />

            {/* Menu Laporan Transaksi */}
            <MenuCard
              href="/petugas/laporan"
              icon="📊"
              title="Laporan Transaksi"
              description="Lihat rekap peminjaman dan pengembalian berdasarkan periode."
            />
          </div>
        </section>

        {/* Pengajuan peminjaman */}
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#14213d]/10 bg-white/50">
          <div className="flex flex-col gap-3 border-b border-[#14213d]/10 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold">
                Pengajuan Peminjaman
              </h2>

              <p className="mt-1 text-sm text-[#14213d]/60">
                Pengajuan yang menunggu verifikasi Petugas
              </p>
            </div>

            <Link
              href="/petugas/verifikasi"
              className="w-fit rounded-full bg-[#ff6b5b]/15 px-4 py-2 text-sm font-bold text-[#14213d] transition hover:bg-[#ff6b5b]/25"
            >
              {peminjamanMenunggu} menunggu
            </Link>
          </div>

          {peminjamanTerbaru.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="text-4xl">📚</div>

              <p className="mt-4 font-bold">
                Tidak ada pengajuan baru
              </p>

              <p className="mt-2 text-sm text-[#14213d]/55">
                Pengajuan peminjaman yang masuk akan
                ditampilkan di sini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#14213d]/10">
              {peminjamanTerbaru.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-bold">
                      {item.buku.judul}
                    </p>

                    <p className="mt-1 text-sm text-[#14213d]/60">
                      {item.buku.penulis}
                    </p>

                    <p className="mt-2 text-sm">
                      Anggota: {item.anggota.nama}
                    </p>

                    {item.anggota.nomorAnggota && (
                      <p className="mt-1 text-xs text-[#14213d]/55">
                        No. Anggota: {item.anggota.nomorAnggota}
                      </p>
                    )}
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-[#14213d]/55">
                      Tanggal pengajuan
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {new Date(
                        item.tanggalAjukan
                      ).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-[#ff6b5b]/15 px-3 py-1 text-xs font-semibold">
                      Menunggu Verifikasi
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Informasi akun */}
        <section className="mt-8 rounded-3xl border border-[#14213d]/10 bg-white/50 p-6">
          <h2 className="text-lg font-extrabold">
            Informasi Akun Petugas
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#14213d]/55">
                Nama Petugas
              </p>
              <p className="mt-1 font-semibold">
                {petugas.nama}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#14213d]/55">
                Email
              </p>
              <p className="mt-1 font-semibold">
                {petugas.email}
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-10 text-center text-xs text-[#14213d]/45">
          © {new Date().getFullYear()} Perpustid
        </footer>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  description,
  accent = false,
}: {
  title: string;
  value: number;
  description: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        accent
          ? "border-[#ff6b5b]/30 bg-[#ff6b5b]/10"
          : "border-[#14213d]/10 bg-white/50"
      }`}
    >
      <p className="text-sm font-medium text-[#14213d]/60">
        {title}
      </p>

      <p className="mt-3 text-3xl font-extrabold">
        {value.toLocaleString("id-ID")}
      </p>

      <p className="mt-2 text-xs text-[#14213d]/55">
        {description}
      </p>
    </div>
  );
}

function MenuCard({
  href,
  icon,
  title,
  description,
  count,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  count?: number;
}) {
  return (
    <Link
      href={href}
      className="group relative rounded-2xl border border-[#14213d]/10 bg-white/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#ff6b5b]/40 hover:bg-white hover:shadow-lg"
    >
      {count !== undefined && count > 0 && (
        <span className="absolute right-4 top-4 flex h-7 min-w-7 items-center justify-center rounded-full bg-[#ff6b5b] px-2 text-xs font-bold text-white">
          {count}
        </span>
      )}

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#14213d] text-xl text-[#f4ede0] transition group-hover:bg-[#ff6b5b]">
        {icon}
      </div>

      <h3 className="mt-5 font-extrabold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-[#14213d]/60">
        {description}
      </p>

      <p className="mt-5 text-sm font-bold text-[#ff6b5b]">
        Buka menu →
      </p>
    </Link>
  );
}
