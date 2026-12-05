
"use client";

import { useState } from "react";

type TransaksiAktif = {
  id: number;
  status: string;
  tanggalPinjam: string | null;
  tanggalJatuhTempo: string | null;
  buku: {
    judul: string;
    penulis: string;
  };
};

export type HasilScanAnggota = {
  id: number;
  nama: string;
  nomorAnggota: string | null;
  email: string;
  peminjaman: TransaksiAktif[];
};

type QRScannerProps = {
  onScanStart?: () => void;
  onMemberFound?: (
    anggota: HasilScanAnggota,
    qrToken: string
  ) => void;
};

export default function QRScanner({
  onScanStart,
  onMemberFound,
}: QRScannerProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [anggota, setAnggota] =
    useState<HasilScanAnggota | null>(null);

async function handleScan() {
  onScanStart?.();
  setLoading(true);
  setMessage("");
  setAnggota(null);

    try {
      const scanResponse = await fetch(
        "http://127.0.0.1:8765/scan",
        {
          method: "POST",
        }
      );

      const scanResult = await scanResponse.json();

      if (!scanResponse.ok) {
        throw new Error(
          scanResult.detail || "Scanner Python gagal."
        );
      }

      if (!scanResult.success || !scanResult.payload) {
        setMessage(
          scanResult.message || "Scan QR dibatalkan."
        );
        return;
      }

      const qrToken = scanResult.payload;

      const memberResponse = await fetch(
        "/api/petugas/scan-qr",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: qrToken,
          }),
        }
      );

      const memberResult = await memberResponse.json();

      if (!memberResponse.ok) {
        throw new Error(
          memberResult.message ||
            "Gagal mencari anggota."
        );
      }

      setAnggota(memberResult.anggota);
      setMessage("QR anggota berhasil dikenali.");

      onMemberFound?.(
        memberResult.anggota,
        qrToken
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat scan QR."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#14213d] p-5 text-[#f4ede0]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Scan QR Anggota
          </h2>

          <p className="mt-1 text-sm text-[#f4ede0]/65">
            Gunakan kamera scanner Python untuk mengenali
            anggota perpustakaan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleScan}
          disabled={loading}
          className="rounded-xl bg-[#ff6b5b] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Menunggu hasil scan..." : "Scan QR Anggota"}
        </button>
      </div>

      {message && (
        <p className="mt-4 rounded-lg bg-black/20 px-4 py-3 text-sm">
          {message}
        </p>
      )}

      {anggota && (
        <div className="mt-5 rounded-xl border border-white/10 bg-black/15 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#ff6b5b]">
            Identitas Anggota
          </p>

          <h3 className="mt-2 text-xl font-semibold">
            {anggota.nama}
          </h3>

          <p className="mt-1 text-sm text-[#f4ede0]/70">
            Nomor Anggota: {anggota.nomorAnggota || "-"}
          </p>

          <p className="mt-1 text-sm text-[#f4ede0]/70">
            Email: {anggota.email}
          </p>

          <p className="mt-4 text-sm">
            Transaksi peminjaman aktif:{" "}
            <span className="font-semibold">
              {anggota.peminjaman.length}
            </span>
          </p>

          {anggota.peminjaman.length > 0 && (
            <ul className="mt-3 space-y-2">
              {anggota.peminjaman.map((transaksi) => (
                <li
                  key={transaksi.id}
                  className="rounded-lg bg-white/5 p-3 text-sm"
                >
                  <p className="font-medium">
                    {transaksi.buku.judul}
                  </p>

                  <p className="mt-1 text-[#f4ede0]/60">
                    Status: {transaksi.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
