
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRScanner from "@/components/petugas/QRScanner";

type Peminjaman = {
  id: number;
  tanggalPinjam: string | null;
  tanggalJatuhTempo: string | null;
  status: string;
  anggota: {
    nama: string;
    nomorAnggota: string | null;
    email: string;
  };
  buku: {
    judul: string;
    penulis: string;
  };
};

export default function PengembalianPage() {
  const [data, setData] = useState<Peminjaman[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(
    null
  );
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/petugas/pengembalian"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal mengambil data."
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
    loadData();
  }, []);

  const filteredData = data.filter((item) => {
    const keyword = search.toLowerCase().trim();

    return [
      item.anggota.nama,
      item.anggota.nomorAnggota ?? "",
      item.buku.judul,
      item.buku.penulis,
    ].some((value) =>
      value.toLowerCase().includes(keyword)
    );
  });

  async function handleReturn(item: Peminjaman) {
    const confirmed = window.confirm(
      `Konfirmasi pengembalian buku "${item.buku.judul}" dari anggota ${item.anggota.nama}?`
    );

    if (!confirmed) return;

    setProcessingId(item.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/petugas/pengembalian",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: item.id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal memproses pengembalian."
        );
      }

      setSuccess(result.message);
      await loadData();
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

  function formatDate(value: string | null) {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
                Pengembalian Buku
              </h1>

              <p className="mt-2 text-sm text-[#14213d]/60">
                Proses pengembalian buku dari anggota.
              </p>
            </div>

            <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
              <p className="text-sm text-[#14213d]/60">
                Buku Belum Dikembalikan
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
              Pindai QR Code anggota untuk melihat informasi
              anggota dan transaksi peminjaman.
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

        {/* Search */}
        <div className="mb-5">
          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Cari nama anggota atau judul buku..."
            className="w-full rounded-xl border border-[#14213d]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b] sm:max-w-md"
          />
        </div>

        {/* Borrowing data */}
        {loading ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center text-sm text-[#14213d]/50 shadow-sm">
            Memuat data peminjaman...
          </div>
        ) : filteredData.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
            <div className="mb-3 text-4xl">✓</div>

            <h2 className="text-lg font-bold">
              Tidak Ada Pengembalian
            </h2>

            <p className="mt-2 text-sm text-[#14213d]/60">
              Tidak ada peminjaman aktif yang ditemukan.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#14213d]/10 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#14213d] text-white">
                  <tr>
                    <th className="px-5 py-4">No.</th>
                    <th className="px-5 py-4">Anggota</th>
                    <th className="px-5 py-4">Buku</th>
                    <th className="px-5 py-4">Tanggal Pinjam</th>
                    <th className="px-5 py-4">Jatuh Tempo</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-t border-[#14213d]/5 transition hover:bg-[#f4ede0]/50"
                    >
                      <td className="px-5 py-4">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {item.anggota.nama}
                        </p>
                        <p className="mt-1 text-xs text-[#14213d]/50">
                          {item.anggota.nomorAnggota ?? "-"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {item.buku.judul}
                        </p>
                        <p className="mt-1 text-xs text-[#14213d]/50">
                          {item.buku.penulis}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {formatDate(item.tanggalPinjam)}
                      </td>

                      <td className="px-5 py-4">
                        {formatDate(
                          item.tanggalJatuhTempo
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#ff6b5b]/10 px-3 py-1.5 text-xs font-semibold text-[#d94e40]">
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          disabled={processingId === item.id}
                          onClick={() =>
                            handleReturn(item)
                          }
                          className="whitespace-nowrap rounded-lg bg-[#14213d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#24395f] disabled:opacity-50"
                        >
                          {processingId === item.id
                            ? "Memproses..."
                            : "Proses Pengembalian"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
