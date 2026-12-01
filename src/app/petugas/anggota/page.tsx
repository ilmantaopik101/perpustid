
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Anggota = {
  id: number;
  nama: string;
  nomorAnggota: string | null;
  email: string;
  createdAt: string;
  _count: {
    peminjaman: number;
  };
};

export default function AnggotaPage() {
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editing, setEditing] = useState<Anggota | null>(null);
  const [nama, setNama] = useState("");
  const [nomorAnggota, setNomorAnggota] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadAnggota() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/petugas/anggota");

      if (!response.ok) {
        throw new Error("Gagal mengambil data anggota.");
      }

      const data = await response.json();
      setAnggota(data);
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
    loadAnggota();
  }, []);

  const filteredAnggota = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return anggota.filter((item) =>
      [
        item.nama,
        item.nomorAnggota ?? "",
        item.email,
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      )
    );
  }, [anggota, search]);

  function openEdit(item: Anggota) {
    setEditing(item);
    setNama(item.nama);
    setNomorAnggota(item.nomorAnggota ?? "");
    setEmail(item.email);
    setError("");
    setSuccess("");
  }

  function closeEdit() {
    setEditing(null);
    setNama("");
    setNomorAnggota("");
    setEmail("");
  }

  async function handleUpdate(event: React.FormEvent) {
    event.preventDefault();

    if (!editing) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/petugas/anggota/${editing.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nama,
            nomorAnggota: nomorAnggota.trim() || null,
            email,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal memperbarui anggota."
        );
      }

      setSuccess(result.message);
      closeEdit();
      await loadAnggota();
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

  async function handleDelete(item: Anggota) {
    const confirmed = window.confirm(
      `Hapus anggota "${item.nama}"?\n\nAnggota yang memiliki riwayat peminjaman tidak dapat dihapus.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/petugas/anggota/${item.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Gagal menghapus anggota."
        );
      }

      setSuccess(result.message);
      await loadAnggota();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#f4ede0] px-4 py-8 text-[#14213d] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/petugas/dashboard"
              className="mb-3 inline-block text-sm font-medium text-[#14213d]/60 transition hover:text-[#ff6b5b]"
            >
              ← Kembali ke Dashboard
            </Link>

            <h1 className="text-3xl font-bold">
              Data Anggota
            </h1>

            <p className="mt-2 text-sm text-[#14213d]/60">
              Kelola informasi anggota perpustakaan.
            </p>
          </div>

          <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
            <p className="text-sm text-[#14213d]/60">
              Total Anggota
            </p>
            <p className="text-2xl font-bold">
              {anggota.length}
            </p>
          </div>
        </div>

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

        <div className="mb-5">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama, nomor anggota, atau email..."
            className="w-full rounded-xl border border-[#14213d]/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#ff6b5b] sm:max-w-md"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#14213d]/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#14213d] text-white">
                <tr>
                  <th className="px-5 py-4">No.</th>
                  <th className="px-5 py-4">Nomor Anggota</th>
                  <th className="px-5 py-4">Nama</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Riwayat</th>
                  <th className="px-5 py-4">Terdaftar</th>
                  <th className="px-5 py-4">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-[#14213d]/50"
                    >
                      Memuat data anggota...
                    </td>
                  </tr>
                ) : filteredAnggota.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-[#14213d]/50"
                    >
                      Data anggota tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredAnggota.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-t border-[#14213d]/5 transition hover:bg-[#f4ede0]/50"
                    >
                      <td className="px-5 py-4">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4 font-medium">
                        {item.nomorAnggota ?? "-"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {item.nama}
                      </td>

                      <td className="px-5 py-4">
                        {item.email}
                      </td>

                      <td className="px-5 py-4">
                        {item._count.peminjaman} transaksi
                      </td>

                      <td className="px-5 py-4">
                        {new Date(
                          item.createdAt
                        ).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(item)}
                            className="rounded-lg bg-[#14213d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#24395f]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item)}
                            className="rounded-lg bg-[#ff6b5b]/10 px-3 py-2 text-xs font-semibold text-[#d94e40] transition hover:bg-[#ff6b5b]/20"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213d]/60 px-4 py-6">
            <form
              onSubmit={handleUpdate}
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            >
              <h2 className="mb-1 text-xl font-bold">
                Edit Anggota
              </h2>

              <p className="mb-6 text-sm text-[#14213d]/60">
                Perbarui informasi anggota.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Nama
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={nama}
                    onChange={(event) =>
                      setNama(event.target.value)
                    }
                    className="w-full rounded-xl border border-[#14213d]/15 px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Nomor Anggota
                  </label>
                  <input
                    maxLength={30}
                    value={nomorAnggota}
                    onChange={(event) =>
                      setNomorAnggota(event.target.value)
                    }
                    className="w-full rounded-xl border border-[#14213d]/15 px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={191}
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    className="w-full rounded-xl border border-[#14213d]/15 px-4 py-3 text-sm outline-none focus:border-[#ff6b5b]"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEdit}
                  disabled={saving}
                  className="rounded-xl border border-[#14213d]/15 px-4 py-3 text-sm font-semibold transition hover:bg-[#f4ede0]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#ff6b5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e85b4d] disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
