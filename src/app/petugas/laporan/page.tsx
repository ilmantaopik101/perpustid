
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPetugasSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

type SearchParams = {
  mode?: string;
  tanggal?: string;
  bulan?: string;
};

function getTanggalJakarta() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getBulanJakarta() {
  return getTanggalJakarta().slice(0, 7);
}


function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}


function isValidMonth(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

function getDateRange(
  mode: string,
  tanggal: string,
  bulan: string
) {
  let start: Date;
  let end: Date;
  let label: string;

  if (mode === "bulanan") {
    const [year, month] = bulan.split("-").map(Number);

    start = new Date(
      `${bulan}-01T00:00:00+07:00`
    );

    const nextMonth =
      month === 12
        ? `${year + 1}-01`
        : `${year}-${String(month + 1).padStart(2, "0")}`;

    end = new Date(
      `${nextMonth}-01T00:00:00+07:00`
    );

    label = new Date(
      `${bulan}-01T00:00:00+07:00`
    ).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  } else {
    start = new Date(
      `${tanggal}T00:00:00+07:00`
    );

    const nextDay = new Date(
      start.getTime() + 24 * 60 * 60 * 1000
    );

    end = nextDay;

    label = start.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  }

  return {
    start,
    end,
    label,
  };
}

function formatTanggal(date: Date | null) {
  if (!date) {
    return "-";
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function getStatusLabel(status: string) {
  switch (status) {
    case "MENUNGGU_VERIFIKASI":
      return "Menunggu Verifikasi";

    case "DISETUJUI":
      return "Disetujui";

    case "DITOLAK":
      return "Ditolak";

    case "DIPINJAM":
      return "Dipinjam";

    case "DIKEMBALIKAN":
      return "Dikembalikan";

    default:
      return status;
  }
}

function getStatusStyle(status: string) {
  switch (status) {
    case "MENUNGGU_VERIFIKASI":
      return "bg-amber-100 text-amber-800";

    case "DISETUJUI":
      return "bg-blue-100 text-blue-800";

    case "DITOLAK":
      return "bg-red-100 text-red-800";

    case "DIPINJAM":
      return "bg-[#14213d]/10 text-[#14213d]";

    case "DIKEMBALIKAN":
      return "bg-green-100 text-green-800";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default async function LaporanPetugasPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getPetugasSession();

  if (!session) {
    redirect("/petugas/login");
  }

  const mode =
    searchParams.mode === "bulanan"
      ? "bulanan"
      : "harian";

  const tanggalInput =
    searchParams.tanggal || getTanggalJakarta();

  const bulanInput =
    searchParams.bulan || getBulanJakarta();

  const tanggal = isValidDate(tanggalInput)
    ? tanggalInput
    : getTanggalJakarta();

  const bulan = isValidMonth(bulanInput)
    ? bulanInput
    : getBulanJakarta();

  const { start, end, label } = getDateRange(
    mode,
    tanggal,
    bulan
  );

  const [
    pengajuan,
    jumlahPeminjamanPeriode,
    jumlahPengembalianPeriode,
  ] = await Promise.all([
    prisma.peminjaman.findMany({
      where: {
        tanggalAjukan: {
          gte: start,
          lt: end,
        },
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
    }),

    prisma.peminjaman.count({
      where: {
        tanggalPinjam: {
          gte: start,
          lt: end,
        },
      },
    }),

    prisma.peminjaman.count({
      where: {
        tanggalKembali: {
          gte: start,
          lt: end,
        },
      },
    }),
  ]);

  const jumlahPengajuan = pengajuan.length;

  const menunggu = pengajuan.filter(
    (item) => item.status === "MENUNGGU_VERIFIKASI"
  ).length;

  const disetujui = pengajuan.filter(
    (item) => item.status === "DISETUJUI"
  ).length;

  const ditolak = pengajuan.filter(
    (item) => item.status === "DITOLAK"
  ).length;

  const dipinjam = pengajuan.filter(
    (item) => item.status === "DIPINJAM"
  ).length;

  const dikembalikan = pengajuan.filter(
    (item) => item.status === "DIKEMBALIKAN"
  ).length;

  return (
    <main className="min-h-screen bg-[#f4ede0] text-[#14213d]">
      {/* Navbar */}
      <nav className="border-b border-[#14213d]/10">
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

          <Link
            href="/petugas/dashboard"
            className="rounded-full border border-[#14213d]/15 px-4 py-2 text-sm font-bold transition hover:bg-[#14213d]/5"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <section>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#ff6b5b]">
            Laporan Perpustakaan
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Laporan Transaksi
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#14213d]/65">
            Rekap aktivitas pengajuan, peminjaman, dan
            pengembalian buku berdasarkan periode.
            Data ditampilkan langsung dari database.
          </p>
        </section>

        {/* Filter periode */}
        <section className="mt-8 rounded-3xl border border-[#14213d]/10 bg-white/60 p-6">
          <h2 className="text-lg font-extrabold">
            Filter Periode Laporan
          </h2>

          <form
            action="/petugas/laporan"
            method="GET"
            className="mt-5"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="mode"
                  className="mb-2 block text-sm font-semibold"
                >
                  Jenis Laporan
                </label>

                <select
                  id="mode"
                  name="mode"
                  defaultValue={mode}
                  className="w-full rounded-xl border border-[#14213d]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                >
                  <option value="harian">Harian</option>
                  <option value="bulanan">Bulanan</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="tanggal"
                  className="mb-2 block text-sm font-semibold"
                >
                  Tanggal
                </label>

                <input
                  id="tanggal"
                  name="tanggal"
                  type="date"
                  defaultValue={tanggal}
                  className="w-full rounded-xl border border-[#14213d]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                />
              </div>

              <div>
                <label
                  htmlFor="bulan"
                  className="mb-2 block text-sm font-semibold"
                >
                  Bulan
                </label>

                <input
                  id="bulan"
                  name="bulan"
                  type="month"
                  defaultValue={bulan}
                  className="w-full rounded-xl border border-[#14213d]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 rounded-full bg-[#14213d] px-6 py-3 text-sm font-bold text-[#f4ede0] transition hover:bg-[#20345b]"
            >
              Tampilkan Laporan
            </button>
          </form>
        </section>

        {/* Periode aktif */}
        <section className="mt-8 rounded-2xl bg-[#14213d] p-6 text-[#f4ede0]">
          <p className="text-sm font-medium text-[#f4ede0]/60">
            Periode laporan
          </p>

          <h2 className="mt-2 text-2xl font-extrabold">
            {mode === "harian" ? "Harian" : "Bulanan"}: {label}
          </h2>
        </section>

        {/* Ringkasan */}
        <section className="mt-8">
          <h2 className="text-xl font-extrabold">
            Ringkasan Transaksi
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <ReportCard
              title="Total Pengajuan"
              value={jumlahPengajuan}
              description="Pengajuan pada periode ini"
            />

            <ReportCard
              title="Peminjaman"
              value={jumlahPeminjamanPeriode}
              description="Transaksi mulai dipinjam pada periode ini"
            />

            <ReportCard
              title="Pengembalian"
              value={jumlahPengembalianPeriode}
              description="Buku dikembalikan pada periode ini"
            />
          </div>
        </section>

        {/* Status pengajuan */}
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">
            Status Pengajuan
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatusCard
              title="Menunggu"
              value={menunggu}
            />

            <StatusCard
              title="Disetujui"
              value={disetujui}
            />

            <StatusCard
              title="Ditolak"
              value={ditolak}
            />

            <StatusCard
              title="Dipinjam"
              value={dipinjam}
            />

            <StatusCard
              title="Dikembalikan"
              value={dikembalikan}
            />
          </div>

          <p className="mt-3 text-xs leading-5 text-[#14213d]/55">
            Status di atas dihitung dari pengajuan yang
            tanggal pengajuannya berada dalam periode
            laporan. Jumlah peminjaman dan pengembalian
            pada ringkasan dihitung berdasarkan tanggal
            kejadian masing-masing.
          </p>
        </section>

        {/* Tabel laporan */}
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#14213d]/10 bg-white/60">
          <div className="border-b border-[#14213d]/10 px-6 py-6">
            <h2 className="text-xl font-extrabold">
              Daftar Pengajuan
            </h2>

            <p className="mt-1 text-sm text-[#14213d]/60">
              {jumlahPengajuan.toLocaleString("id-ID")} transaksi
              ditemukan
            </p>
          </div>

          {pengajuan.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-lg font-extrabold">
                Tidak ada transaksi
              </p>

              <p className="mt-2 text-sm text-[#14213d]/55">
                Belum ada pengajuan pada periode yang dipilih.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#14213d]/5">
                  <tr>
                    <th className="px-6 py-4 font-bold">
                      Anggota
                    </th>
                    <th className="px-6 py-4 font-bold">
                      Buku
                    </th>
                    <th className="px-6 py-4 font-bold">
                      Tanggal Pengajuan
                    </th>
                    <th className="px-6 py-4 font-bold">
                      Tanggal Pinjam
                    </th>
                    <th className="px-6 py-4 font-bold">
                      Tanggal Kembali
                    </th>
                    <th className="px-6 py-4 font-bold">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#14213d]/10">
                  {pengajuan.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#14213d]/[0.03]"
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold">
                          {item.anggota.nama}
                        </p>

                        <p className="mt-1 text-xs text-[#14213d]/55">
                          {item.anggota.nomorAnggota || "-"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold">
                          {item.buku.judul}
                        </p>

                        <p className="mt-1 text-xs text-[#14213d]/55">
                          {item.buku.penulis}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        {formatTanggal(item.tanggalAjukan)}
                      </td>

                      <td className="px-6 py-4">
                        {formatTanggal(item.tanggalPinjam)}
                      </td>

                      <td className="px-6 py-4">
                        {formatTanggal(item.tanggalKembali)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            item.status
                          )}`}
                        >
                          {getStatusLabel(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="mt-10 text-center text-xs text-[#14213d]/45">
          © {new Date().getFullYear()} Perpustid
        </footer>
      </div>
    </main>
  );
}

function ReportCard({
  title,
  value,
  description,
}: {
  title: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#14213d]/10 bg-white/60 p-6">
      <p className="text-sm font-medium text-[#14213d]/60">
        {title}
      </p>

      <p className="mt-3 text-3xl font-extrabold">
        {value.toLocaleString("id-ID")}
      </p>

      <p className="mt-2 text-xs leading-5 text-[#14213d]/55">
        {description}
      </p>
    </div>
  );
}

function StatusCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#14213d]/10 bg-white/60 p-5">
      <p className="text-sm font-semibold text-[#14213d]/60">
        {title}
      </p>

      <p className="mt-3 text-2xl font-extrabold">
        {value.toLocaleString("id-ID")}
      </p>
    </div>
  );
}
