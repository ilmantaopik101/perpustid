
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Buku = {
  id: number;
  isbn: string | null;
  judul: string;
  penulis: string;
  penerbit: string | null;
  tahunTerbit: number | null;
  stok: number;
};

type FormBuku = {
  isbn: string;
  judul: string;
  penulis: string;
  penerbit: string;
  tahunTerbit: string;
  stok: string;
};

const formAwal: FormBuku = {
  isbn: "",
  judul: "",
  penulis: "",
  penerbit: "",
  tahunTerbit: "",
  stok: "0",
};

export default function PengelolaanBukuPage() {
  const [buku, setBuku] = useState<Buku[]>([]);
  const [form, setForm] = useState<FormBuku>(formAwal);
  const [editId, setEditId] = useState<number | null>(null);
  const [pencarian, setPencarian] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");

  async function ambilBuku() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/petugas/buku");

      if (response.status === 401) {
        window.location.href = "/petugas/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Gagal mengambil data buku.");
      }

      const data = await response.json();
      setBuku(data);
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
    void ambilBuku();
  }, []);

  function ubahForm(
    field: keyof FormBuku,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function mulaiEdit(item: Buku) {
    setEditId(item.id);

    setForm({
      isbn: item.isbn ?? "",
      judul: item.judul,
      penulis: item.penulis,
      penerbit: item.penerbit ?? "",
      tahunTerbit: item.tahunTerbit?.toString() ?? "",
      stok: item.stok.toString(),
    });

    setPesan("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function batalEdit() {
    setEditId(null);
    setForm(formAwal);
    setPesan("");
    setError("");
  }

  async function simpanBuku(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setPesan("");
    setError("");

    try {
      const response = await fetch(
        editId
          ? `/api/petugas/buku/${editId}`
          : "/api/petugas/buku",
        {
          method: editId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isbn: form.isbn,
            judul: form.judul,
            penulis: form.penulis,
            penerbit: form.penerbit,
            tahunTerbit: form.tahunTerbit || null,
            stok: form.stok,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menyimpan data buku."
        );
      }

      setPesan(result.message);
      setEditId(null);
      setForm(formAwal);

      await ambilBuku();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  }

  async function hapusBuku(item: Buku) {
    const yakin = window.confirm(
      `Apakah kamu yakin ingin menghapus buku "${item.judul}"?`
    );

    if (!yakin) return;

    setPesan("");
    setError("");

    try {
      const response = await fetch(
        `/api/petugas/buku/${item.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menghapus buku."
        );
      }

      setPesan(result.message);
      await ambilBuku();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    }
  }

  const bukuTerfilter = buku.filter((item) => {
    const kata = pencarian.toLowerCase();

    return (
      item.judul.toLowerCase().includes(kata) ||
      item.penulis.toLowerCase().includes(kata) ||
      (item.isbn ?? "").toLowerCase().includes(kata)
    );
  });

  return (
    <main className="min-h-screen bg-[#0b1220] px-4 py-8 text-[#f4ede0] md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/petugas/dashboard"
              className="mb-3 inline-block text-sm text-[#ff8a7e] transition hover:text-[#ff6b5b]"
            >
              ← Kembali ke Dashboard
            </Link>

            <h1 className="text-3xl font-bold">
              Pengelolaan Buku
            </h1>

            <p className="mt-2 text-sm text-[#aab4c5]">
              Kelola koleksi buku perpustakaan.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3">
            <p className="text-sm text-[#aab4c5]">
              Total koleksi
            </p>
            <p className="text-2xl font-bold">
              {buku.length}{" "}
              <span className="text-sm font-normal text-[#aab4c5]">
                buku
              </span>
            </p>
          </div>
        </div>

        {pesan && (
          <div className="mb-5 rounded-xl border border-[#ff6b5b]/30 bg-[#ff6b5b]/10 p-4 text-sm text-[#ffb0a7]">
            {pesan}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-white/10 bg-[#14213d]/70 p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              {editId ? "Edit Data Buku" : "Tambah Buku"}
            </h2>
            <p className="mt-1 text-sm text-[#aab4c5]">
              {editId
                ? "Perbarui informasi buku yang dipilih."
                : "Masukkan informasi buku baru ke katalog."}
            </p>
          </div>

          <form
            onSubmit={simpanBuku}
            className="grid gap-5 md:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                Judul Buku *
              </label>
              <input
                required
                value={form.judul}
                onChange={(e) =>
                  ubahForm("judul", e.target.value)
                }
                placeholder="Masukkan judul buku"
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                Penulis *
              </label>
              <input
                required
                value={form.penulis}
                onChange={(e) =>
                  ubahForm("penulis", e.target.value)
                }
                placeholder="Nama penulis"
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                ISBN
              </label>
              <input
                value={form.isbn}
                onChange={(e) =>
                  ubahForm("isbn", e.target.value)
                }
                placeholder="Nomor ISBN"
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                Penerbit
              </label>
              <input
                value={form.penerbit}
                onChange={(e) =>
                  ubahForm("penerbit", e.target.value)
                }
                placeholder="Nama penerbit"
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                Tahun Terbit
              </label>
              <input
                type="number"
                min="0"
                value={form.tahunTerbit}
                onChange={(e) =>
                  ubahForm("tahunTerbit", e.target.value)
                }
                placeholder="Contoh: 2024"
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#cbd3df]">
                Stok *
              </label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stok}
                onChange={(e) =>
                  ubahForm("stok", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
              />
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#ff6b5b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#f45b4c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Menyimpan..."
                  : editId
                    ? "Simpan Perubahan"
                    : "Tambah Buku"}
              </button>

              {editId !== null && (
                <button
                  type="button"
                  onClick={batalEdit}
                  className="rounded-xl border border-white/10 px-6 py-3 text-sm transition hover:bg-white/5"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#14213d]/70 p-5 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Daftar Buku
              </h2>
              <p className="mt-1 text-sm text-[#aab4c5]">
                Data koleksi yang tersimpan di database.
              </p>
            </div>

            <input
              value={pencarian}
              onChange={(e) =>
                setPencarian(e.target.value)
              }
              placeholder="Cari judul, penulis, ISBN..."
              className="w-full max-w-sm rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b]"
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-[#aab4c5]">
              Memuat data buku...
            </p>
          ) : bukuTerfilter.length === 0 ? (
            <p className="py-10 text-center text-[#aab4c5]">
              Data buku tidak ditemukan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[#aab4c5]">
                    <th className="px-4 py-4">Buku</th>
                    <th className="px-4 py-4">ISBN</th>
                    <th className="px-4 py-4">Penerbit</th>
                    <th className="px-4 py-4">Tahun</th>
                    <th className="px-4 py-4">Stok</th>
                    <th className="px-4 py-4">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {bukuTerfilter.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-white/5 transition hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {item.judul}
                        </p>
                        <p className="mt-1 text-xs text-[#aab4c5]">
                          {item.penulis}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-[#aab4c5]">
                        {item.isbn || "-"}
                      </td>

                      <td className="px-4 py-4 text-[#aab4c5]">
                        {item.penerbit || "-"}
                      </td>

                      <td className="px-4 py-4 text-[#aab4c5]">
                        {item.tahunTerbit || "-"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={
                            item.stok > 0
                              ? "rounded-full bg-[#ff6b5b]/10 px-3 py-1 text-[#ff8a7e]"
                              : "rounded-full bg-white/5 px-3 py-1 text-[#aab4c5]"
                          }
                        >
                          {item.stok}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => mulaiEdit(item)}
                            className="rounded-lg border border-white/10 px-3 py-2 text-xs transition hover:border-[#ff6b5b] hover:text-[#ff8a7e]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => hapusBuku(item)}
                            className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
