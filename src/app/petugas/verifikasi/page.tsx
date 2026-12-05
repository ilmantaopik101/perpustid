
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRScanner, {
  HasilScanAnggota,
} from "@/components/petugas/QRScanner";

type Pengajuan = {
  id: number;
  tanggalAjukan: string;
  status: string;
  anggota: {
    id: number;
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

type Action = "setujui" | "tolak" | "serahkan";

export default function VerifikasiPage() {
  const [data, setData] = useState<Pengajuan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(
    null
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [anggotaTerpilih, setAnggotaTerpilih] =
    useState<HasilScanAnggota | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);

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

  function handleScanStart() {
    setAnggotaTerpilih(null);
    setQrToken(null);
    setError("");
    setSuccess("");
  }

  function handleMemberFound(
    anggota: HasilScanAnggota,
    token: string
  ) {
    setAnggotaTerpilih(anggota);
    setQrToken(token);
    setError("");
    setSuccess(
      `Identitas ${anggota.nama} berhasil dicocokkan.`
    );
  }

  async function handleVerifikasi(
    item: Pengajuan,
    action: Action
  ) {
    if (!anggotaTerpilih || !qrToken) {
      setError("Silakan scan QR anggota terlebih dahulu.");
      return;
    }

    if (item.anggota.id !== anggotaTerpilih.id) {
      setError(
        "QR anggota tidak cocok dengan pemilik pengajuan ini."
      );
      return;
    }

    if (
      (action === "setujui" || action === "serahkan") &&
      item.buku.stok <= 0
    ) {
      setError(
        "Stok buku habis. Proses tidak dapat dilanjutkan."
      );
      return;
    }

    let confirmationMessage = "";

    if (action === "setujui") {
      confirmationMessage =
        `Setujui pengajuan buku "${item.buku.judul}" ` +
        `untuk ${item.anggota.nama}?`;
    } else if (action === "tolak") {
      confirmationMessage =
        `Tolak pengajuan buku "${item.buku.judul}" ` +
        `dari ${item.anggota.nama}?`;
    } else {
      confirmationMessage =
        `Konfirmasi bahwa buku "${item.buku.judul}" ` +
        `sudah diserahkan kepada ${item.anggota.nama}?`;
    }

    if (!window.confirm(confirmationMessage)) {
      return;
    }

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
            qrToken,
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

  const jumlahMenunggu = data.filter(
    (item) => item.status === "MENUNGGU_VERIFIKASI"
  ).length;

  const jumlahDisetujui = data.filter(
    (item) => item.status === "DISETUJUI"
  ).length;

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
                Cocokkan identitas anggota sebelum memproses
                pengajuan dan menyerahkan buku.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
                <p className="text-sm text-[#14213d]/60">
                  Menunggu Verifikasi
                </p>
                <p className="text-2xl font-bold">
                  {jumlahMenunggu}
                </p>
              </div>

              <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
                <p className="text-sm text-[#14213d]/60">
                  Menunggu Penyerahan
                </p>
                <p className="text-2xl font-bold">
                  {jumlahDisetujui}
                </p>
              </div>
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
              Pindai QR Code pada kartu anggota. Pengajuan
              hanya dapat diproses jika identitasnya cocok.
            </p>
          </div>

          <QRScanner
            onScanStart={handleScanStart}
            onMemberFound={handleMemberFound}
          />

          {anggotaTerpilih && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Identitas berhasil dicocokkan
              </p>
              <p className="mt-1 font-bold text-blue-900">
                {anggotaTerpilih.nama}
              </p>
              <p className="mt-1 text-sm text-blue-800">
                Nomor Anggota:{" "}
                {anggotaTerpilih.nomorAnggota ?? "-"}
              </p>
              <p className="text-sm text-blue-800">
                Email: {anggotaTerpilih.email}
              </p>
            </div>
          )}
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
            Pengajuan menunggu verifikasi dan buku yang
            menunggu penyerahan kepada anggota.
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
              Tidak ada pengajuan yang menunggu verifikasi
              atau penyerahan buku.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {data.map((item) => {
              const isMatched =
                anggotaTerpilih?.id === item.anggota.id &&
                Boolean(qrToken);

              const isPending =
                item.status === "MENUNGGU_VERIFIKASI";

              const isApproved =
                item.status === "DISETUJUI";

              return (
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

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        isPending
                          ? "bg-[#ff6b5b]/10 text-[#d94e40]"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {isPending
                        ? "Menunggu Verifikasi"
                        : "Disetujui - Menunggu Penyerahan"}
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

                  <div className="mt-5">
                    {!isMatched && (
                      <p className="mb-3 rounded-lg bg-[#f4ede0] px-4 py-3 text-sm text-[#14213d]/70">
                        Scan QR anggota{" "}
                        <strong>{item.anggota.nama}</strong>{" "}
                        untuk mengaktifkan tindakan pada pengajuan ini.
                      </p>
                    )}

                    {isMatched && (
                      <p className="mb-3 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">
                        QR cocok dengan pemilik pengajuan ini.
                      </p>
                    )}

                    <div className="flex flex-wrap justify-end gap-3">
                      {isPending && (
                        <>
                          <button
                            type="button"
                            disabled={
                              !isMatched ||
                              processingId === item.id
                            }
                            onClick={() =>
                              handleVerifikasi(item, "tolak")
                            }
                            className="rounded-xl border border-[#ff6b5b]/30 px-5 py-3 text-sm font-semibold text-[#d94e40] transition hover:bg-[#ff6b5b]/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Tolak
                          </button>

                          <button
                            type="button"
                            disabled={
                              !isMatched ||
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
                        </>
                      )}

                      {isApproved && (
                        <button
                          type="button"
                          disabled={
                            !isMatched ||
                            processingId === item.id ||
                            item.buku.stok <= 0
                          }
                          onClick={() =>
                            handleVerifikasi(item, "serahkan")
                          }
                          className="rounded-xl bg-[#ff6b5b] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {processingId === item.id
                            ? "Memproses..."
                            : "Serahkan Buku"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
