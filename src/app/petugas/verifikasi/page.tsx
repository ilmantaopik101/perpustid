
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRScanner from "@/components/petugas/QRScanner";

type Pengajuan = {
  id: number;
  tanggalAjukan: string;
  status: string;
  anggota: {
    nama: string;
    nomorAnggota: string | null;
    email: string;
  };
  buku: {
    judul: string;
    penulis: string;
    stok: number;
  };
};

export default function VerifikasiPage() {
  const [data, setData] = useState<Pengajuan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(
    null
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadPengajuan() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/petugas/verifikasi");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal mengambil pengajuan."
        );
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPengajuan();
  }, []);

  async function handleVerifikasi(
    item: Pengajuan,
    action: "setujui" | "tolak"
  ) {
    if (action === "setujui" && item.buku.stok <= 0) {
      setError(
        "Stok buku habis. Pengajuan tidak dapat disetujui."
      );
      return;
    }

    const confirmed = window.confirm(
      action === "setujui"
        ? `Setujui peminjaman buku "${item.buku.judul}" untuk ${item.anggota.nama}?`
        : `Tolak pengajuan peminjaman buku "${item.buku.judul}" dari ${item.anggota.nama}?`
    );

    if (!confirmed) return;

    let catatanPetugas = "";

    if (action === "tolak") {
      catatanPetugas =
        window.prompt(
          "Masukkan alasan penolakan (opsional):"
        )?.trim() ?? "";

      if (catatanPetugas.length > 500) {
        setError("Catatan maksimal 500 karakter.");
        return;
      }
    }

    setProcessingId(item.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/petugas/verifikasi",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: item.id,
            action,
            catatanPetugas,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal memproses pengajuan."
        );
      }

      setSuccess(result.message);
      await loadPengajuan();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4ede0] px-4 py-8 text-[#14213d] sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/petugas/dashboard"
            className="mb-3 inline-block text-sm font-medium text-[#14213d]/60 transition hover:text-[#ff6b5b]"
          >
            ← Kembali ke Dashboard
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">
                Verifikasi Peminjaman
              </h1>

              <p className="mt-2 text-sm text-[#14213d]/60">
                Periksa dan proses pengajuan peminjaman anggota.
              </p>
            </div>

            <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
              <p className="text-sm text-[#14213d]/60">
                Menunggu Verifikasi
              </p>
              <p className="text-2xl font-bold">
                {data.length}
              </p>
            </div>
          </div>
        </div>

        {/* QR Scanner */}
        <section className="mb-8 rounded-2xl border border-[#14213d]/10 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold">
              Scan QR Anggota
            </h2>
            <p className="mt-1 text-sm text-[#14213d]/60">
              Pindai QR Code pada kartu anggota untuk melihat
              informasi anggota dan transaksi peminjaman.
            </p>
          </div>

          <QRScanner />
        </section>

        {/* Notification */}
        {success && (
          <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Borrowing requests */}
        <div className="mb-5">
          <h2 className="text-xl font-bold">
            Daftar Pengajuan
          </h2>
          <p className="mt-1 text-sm text-[#14213d]/60">
            Pengajuan yang membutuhkan verifikasi petugas.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center text-sm text-[#14213d]/50 shadow-sm">
            Memuat pengajuan peminjaman...
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
            <div className="mb-3 text-4xl">✓</div>
            <h2 className="text-lg font-bold">
              Tidak Ada Pengajuan
            </h2>
            <p className="mt-2 text-sm text-[#14213d]/60">
              Semua pengajuan peminjaman sudah diproses.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {data.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#14213d]/10 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#14213d]/40">
                      Pengajuan #{item.id}
                    </p>

                    <h3 className="mt-1 text-xl font-bold">
                      {item.buku.judul}
                    </h3>

                    <p className="mt-1 text-sm text-[#14213d]/60">
                      {item.buku.penulis}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#ff6b5b]/10 px-3 py-1.5 text-xs font-semibold text-[#d94e40]">
                    Menunggu Verifikasi
                  </span>
                </div>

                <div className="grid gap-4 rounded-xl bg-[#f4ede0]/60 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#14213d]/50">
                      Nama Anggota
                    </p>
                    <p className="mt-1 font-semibold">
                      {item.anggota.nama}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#14213d]/50">
                      Nomor Anggota
                    </p>
                    <p className="mt-1 font-semibold">
                      {item.anggota.nomorAnggota ?? "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#14213d]/50">
                      Email
                    </p>
                    <p className="mt-1 break-all font-medium">
                      {item.anggota.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#14213d]/50">
                      Tanggal Pengajuan
                    </p>
                    <p className="mt-1 font-medium">
                      {new Date(
                        item.tanggalAjukan
                      ).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#14213d]/50">
                      Stok Tersedia
                    </p>
                    <p
                      className={`mt-1 font-semibold ${
                        item.buku.stok > 0
                          ? "text-[#14213d]"
                          : "text-[#d94e40]"
                      }`}
                    >
                      {item.buku.stok} buku
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    disabled={processingId === item.id}
                    onClick={() =>
                      handleVerifikasi(item, "tolak")
                    }
                    className="rounded-xl border border-[#ff6b5b]/30 px-5 py-3 text-sm font-semibold text-[#d94e40] transition hover:bg-[#ff6b5b]/10 disabled:opacity-50"
                  >
                    Tolak
                  </button>

                  <button
                    type="button"
                    disabled={
                      processingId === item.id ||
                      item.buku.stok <= 0
                    }
                    onClick={() =>
                      handleVerifikasi(item, "setujui")
                    }
                    className="rounded-xl bg-[#14213d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24395f] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {processingId === item.id
                      ? "Memproses..."
                      : "Setujui"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
