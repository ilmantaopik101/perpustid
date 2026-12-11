
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Buku = {
  id: number;
  isbn: string | null;
  judul: string;
  penulis: string;
  penerbit: string | null;
  tahunTerbit: number | null;
  stok: number;
  coverUrl?: string | null;
};

type GoogleBooksResponse = {
  items?: {
    volumeInfo?: {
      imageLinks?: {
        extraLarge?: string;
        large?: string;
        medium?: string;
        thumbnail?: string;
        smallThumbnail?: string;
      };
    };
  }[];
};

// Mengambil sampul buku asli berdasarkan ISBN.
// Jika tidak ditemukan, pencarian dilanjutkan berdasarkan judul dan penulis.
async function cariSampulBuku(buku: Buku): Promise<string | null> {
  const queries = buku.isbn
    ? [
        `isbn:${buku.isbn}`,
        `intitle:${buku.judul} inauthor:${buku.penulis}`,
      ]
    : [`intitle:${buku.judul} inauthor:${buku.penulis}`];

  for (const query of queries) {
    try {
      const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
          query
        )}&maxResults=5`
      );

      if (!response.ok) continue;

      const data: GoogleBooksResponse = await response.json();

      const imageLinks = data.items?.find(
        (item) => item.volumeInfo?.imageLinks
      )?.volumeInfo?.imageLinks;

      const cover =
        imageLinks?.extraLarge ||
        imageLinks?.large ||
        imageLinks?.medium ||
        imageLinks?.thumbnail ||
        imageLinks?.smallThumbnail;

      if (cover) {
        return cover.replace(/^http:\/\//i, "https://");
      }
    } catch {
      // Katalog tetap ditampilkan jika layanan sampul gagal.
    }
  }

  return null;
}

export default function KatalogBukuPage() {
  const [bukuDiproses, setBukuDiproses] = useState<number | null>(null);
  const [pesanAksi, setPesanAksi] = useState("");
  const [jenisPesan, setJenisPesan] = useState<"sukses" | "error" | "">("");
  const [buku, setBuku] = useState<Buku[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [kataKunci, setKataKunci] = useState("");

  async function ajukanPeminjaman(bukuId: number) {
    setBukuDiproses(bukuId);
    setPesanAksi("");
    setJenisPesan("");

    try {
      const response = await fetch("/api/buku", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bukuId }),
      });

      const result = await response.json();

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        setJenisPesan("error");
        setPesanAksi(result.message || "Pengajuan gagal.");
        return;
      }

      setJenisPesan("sukses");
      setPesanAksi(
        `Pengajuan buku "${result.data.buku.judul}" berhasil dikirim. Menunggu verifikasi petugas.`
      );
    } catch {
      setJenisPesan("error");
      setPesanAksi("Tidak dapat terhubung ke server.");
    } finally {
      setBukuDiproses(null);
    }
  }

  useEffect(() => {
    async function ambilBuku() {
      try {
        const response = await fetch("/api/buku");
        const result = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            window.location.href = "/login";
            return;
          }

          throw new Error(result.message || "Gagal mengambil data buku.");
        }

        const bukuDenganSampul = await Promise.all(
          (result.data as Buku[]).map(async (item) => ({
            ...item,
            coverUrl: await cariSampulBuku(item),
          }))
        );

        setBuku(bukuDenganSampul);
      } catch (error) {
        setPesanError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengambil data buku."
        );
      } finally {
        setSedangMemuat(false);
      }
    }

    ambilBuku();
  }, []);

  const bukuTerfilter = buku.filter((item) => {
    const pencarian = kataKunci.toLowerCase();

    return (
      item.judul.toLowerCase().includes(pencarian) ||
      item.penulis.toLowerCase().includes(pencarian) ||
      (item.penerbit ?? "").toLowerCase().includes(pencarian)
    );
  });

  return (
    <main className="min-h-screen bg-[#0b1326] text-[#f4ede0]">
      {/* Navbar */}
      <header className="border-b border-white/10 bg-[#101c35]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/dashboard"
            className="text-2xl font-extrabold tracking-wide text-[#f4ede0]"
          >
            Perpustid<span className="text-[#ff6b5b]">.</span>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-[#f4ede0]/80 transition hover:border-[#ff6b5b] hover:text-[#ff6b5b]"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      {/* Konten */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#ff6b5b]">
            Koleksi Perpustakaan
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#f4ede0] sm:text-4xl">
            Katalog Buku
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-[#f4ede0]/60">
            Temukan buku yang kamu butuhkan dan periksa ketersediaan stoknya
            sebelum mengajukan peminjaman.
          </p>
        </div>

        {/* Pencarian */}
        <div className="mt-8">
          <input
            type="search"
            placeholder="Cari judul, penulis, atau penerbit..."
            value={kataKunci}
            onChange={(event) => setKataKunci(event.target.value)}
            className="w-full max-w-xl rounded-xl border border-white/10 bg-[#14213d] px-5 py-3.5 text-sm text-[#f4ede0] outline-none transition placeholder:text-[#f4ede0]/35 focus:border-[#ff6b5b] focus:ring-4 focus:ring-[#ff6b5b]/10"
          />
        </div>

        {/* Notifikasi pengajuan */}
        {pesanAksi && (
          <div
            role="alert"
            className={`mt-5 rounded-xl border p-4 text-sm font-medium ${
              jenisPesan === "sukses"
                ? "border-[#ff6b5b]/30 bg-[#ff6b5b]/10 text-[#f4ede0]"
                : "border-red-400/30 bg-red-400/10 text-red-300"
            }`}
          >
            {pesanAksi}
          </div>
        )}

        {/* Ringkasan */}
        {!sedangMemuat && !pesanError && (
          <p className="mt-6 text-sm text-[#f4ede0]/50">
            Menampilkan{" "}
            <span className="font-bold text-[#ff6b5b]">
              {bukuTerfilter.length}
            </span>{" "}
            dari {buku.length} buku.
          </p>
        )}

        {/* Status memuat */}
        {sedangMemuat && (
          <div className="py-20 text-center">
            <p className="text-[#f4ede0]/60">
              Memuat katalog dan sampul buku...
            </p>
          </div>
        )}

        {/* Pesan error */}
        {!sedangMemuat && pesanError && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-red-300"
          >
            <p className="font-semibold">Katalog gagal dimuat.</p>
            <p className="mt-2 text-sm">{pesanError}</p>
          </div>
        )}

        {/* Daftar buku */}
        {!sedangMemuat && !pesanError && bukuTerfilter.length > 0 && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {bukuTerfilter.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#14213d] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-[#ff6b5b]/40 hover:shadow-xl"
              >
                {/* Sampul buku */}
                <div className="flex h-64 items-center justify-center overflow-hidden border-b border-white/5 bg-[#101c35] p-4">
                  {item.coverUrl ? (
                    <img
                      src={item.coverUrl}
                      alt={`Sampul buku ${item.judul}`}
                      loading="lazy"
                      className="h-full max-w-full object-contain shadow-xl"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-[#1b2c4d] to-[#101c35]">
                      <span
                        className="text-5xl text-[#ff6b5b]"
                        aria-hidden="true"
                      >
                        📚
                      </span>
                      <span className="mt-3 text-xs text-[#f4ede0]/45">
                        Sampul belum tersedia
                      </span>
                    </div>
                  )}
                </div>

                {/* Informasi buku */}
                <div className="p-5">
                  <h2 className="line-clamp-2 min-h-14 text-lg font-bold text-[#f4ede0]">
                    {item.judul}
                  </h2>

                  <p className="mt-2 text-sm text-[#f4ede0]/55">
                    {item.penulis}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-[#f4ede0]/65">
                    <p>
                      <span className="font-semibold text-[#f4ede0]/85">
                        Penerbit:
                      </span>{" "}
                      {item.penerbit || "Belum tersedia"}
                    </p>

                    <p>
                      <span className="font-semibold text-[#f4ede0]/85">
                        Tahun:
                      </span>{" "}
                      {item.tahunTerbit ?? "Belum tersedia"}
                    </p>
                  </div>

                  {/* Stok */}
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-sm text-[#f4ede0]/55">
                      Stok buku
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.stok > 0
                          ? "bg-[#ff6b5b]/15 text-[#ff9b8f]"
                          : "bg-red-400/10 text-red-300"
                      }`}
                    >
                      {item.stok > 0
                        ? `${item.stok} tersedia`
                        : "Stok habis"}
                    </span>
                  </div>

                  {/* Tombol pengajuan */}
                  <button
                    type="button"
                    onClick={() => ajukanPeminjaman(item.id)}
                    disabled={item.stok <= 0 || bukuDiproses !== null}
                    className="mt-5 w-full rounded-xl bg-[#ff6b5b] px-4 py-3 text-sm font-semibold text-[#0b1326] transition hover:bg-[#ff8578] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
                  >
                    {bukuDiproses === item.id
                      ? "Mengirim pengajuan..."
                      : item.stok <= 0
                        ? "Stok Habis"
                        : "Ajukan Peminjaman"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Data kosong */}
        {!sedangMemuat &&
          !pesanError &&
          bukuTerfilter.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-[#14213d] px-6 py-16 text-center">
              <p className="text-4xl">📖</p>

              <h2 className="mt-4 text-lg font-bold text-[#f4ede0]">
                {buku.length === 0
                  ? "Belum ada buku"
                  : "Buku tidak ditemukan"}
              </h2>

              <p className="mt-2 text-sm text-[#f4ede0]/55">
                {buku.length === 0
                  ? "Koleksi buku belum ditambahkan ke database."
                  : "Coba gunakan kata kunci pencarian yang berbeda."}
              </p>
            </div>
          )}
      </section>
    </main>
  );
}
