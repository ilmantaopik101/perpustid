
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const statusPeminjaman: Record<
  string,
  { label: string; color: string; description: string }
> = {
  MENUNGGU_VERIFIKASI: {
    label: "Menunggu Verifikasi",
    color: "text-[#ffb18a] bg-[#ff6b5b]/10",
    description: "Pengajuan sedang menunggu pemeriksaan petugas.",
  },
  DISETUJUI: {
    label: "Disetujui",
    color: "text-[#a9c7ce] bg-[#537b85]/15",
    description: "Pengajuan disetujui. Menunggu penyerahan buku oleh petugas.",
  },
  DITOLAK: {
    label: "Ditolak",
    color: "text-[#f4ede0]/70 bg-white/10",
    description: "Pengajuan peminjaman tidak disetujui.",
  },
  DIPINJAM: {
    label: "Dipinjam",
    color: "text-[#ffb18a] bg-[#ff6b5b]/10",
    description: "Buku sudah diserahkan dan sedang dalam masa peminjaman.",
  },
  DIKEMBALIKAN: {
    label: "Dikembalikan",
    color: "text-[#e7c98e] bg-[#b18b4d]/15",
    description: "Buku sudah dikembalikan ke perpustakaan.",
  },
};

export default async function RiwayatPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const anggota = await prisma.anggota.findUnique({
    where: {
      id: session.anggotaId,
    },
    select: {
      nama: true,
    },
  });

  if (!anggota) {
    redirect("/login");
  }

  const borrowingHistory = await prisma.peminjaman.findMany({
    where: {
      anggotaId: session.anggotaId,
    },
    include: {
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
  });

  return (
    <main className="min-h-screen bg-[#0b1326] text-[#f4ede0]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#101b32]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/dashboard"
            className="text-lg font-bold text-[#f4ede0] transition hover:text-[#ff8a7d]"
          >
            Perpustid.
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-[#f4ede0]/70 transition hover:border-[#ff6b5b]/50 hover:text-[#ff8a7d]"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-[#ff8a7d]">
            YOUR READING ACTIVITY
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Borrowing History
          </h1>

          <p className="mt-3 text-sm text-[#f4ede0]/50">
            Seluruh riwayat pengajuan dan peminjaman buku {anggota.nama}.
          </p>

          <p className="mt-2 text-xs text-[#f4ede0]/35">
            Total {borrowingHistory.length} transaksi
          </p>
        </div>

        {/* Transaction List */}
        <div className="space-y-4">
          {borrowingHistory.length > 0 ? (
            borrowingHistory.map((item) => {
              const status = statusPeminjaman[item.status] ?? {
                label: item.status,
                color: "text-[#f4ede0]/70 bg-white/10",
                description: "Status transaksi.",
              };

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#14213d]/80 p-5 transition hover:border-[#ff6b5b]/30 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ff6b5b]/10 text-xl">
                        📖
                      </div>

                      <div className="min-w-0">
                        <h2 className="font-bold text-[#f4ede0]">
                          {item.buku.judul}
                        </h2>

                        <p className="mt-1 text-sm text-[#f4ede0]/45">
                          {item.buku.penulis}
                        </p>

                        <p className="mt-2 text-xs text-[#f4ede0]/35">
                          Diajukan:{" "}
                          {new Intl.DateTimeFormat("id-ID", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          }).format(item.tanggalAjukan)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="text-sm leading-6 text-[#f4ede0]/55">
                      {status.description}
                    </p>

                    {item.catatanPetugas && (
                      <div className="mt-3 rounded-lg border border-white/10 bg-[#0b1326]/60 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#ff8a7d]">
                          Catatan Petugas
                        </p>

                        <p className="mt-1 text-sm leading-5 text-[#f4ede0]/75">
                          {item.catatanPetugas}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#14213d]/50 px-5 py-12 text-center">
              <div className="text-3xl">📚</div>

              <h2 className="mt-3 font-semibold">
                Belum Ada Riwayat Peminjaman
              </h2>

              <p className="mt-2 text-sm text-[#f4ede0]/45">
                Pengajuan peminjaman buku kamu akan muncul di sini.
              </p>

              <Link
                href="/buku"
                className="mt-5 inline-flex rounded-xl bg-[#ff6b5b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff8173]"
              >
                Jelajahi Katalog Buku
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
