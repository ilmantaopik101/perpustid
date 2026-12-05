
"use client";

import { useCallback, useEffect, useState } from "react";

type Notifikasi = {
  id: number;
  judul: string;
  pesan: string;
  dibaca: boolean;
  createdAt: string;
};

type NotificationResponse = {
  notifikasi: Notifikasi[];
  belumDibaca: number;
};

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifikasi, setNotifikasi] = useState<Notifikasi[]>([]);
  const [belumDibaca, setBelumDibaca] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ambilNotifikasi = useCallback(async () => {
    try {
      const response = await fetch("/api/notifikasi", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil notifikasi.");
      }

      const data: NotificationResponse = await response.json();

      setNotifikasi(data.notifikasi);
      setBelumDibaca(data.belumDibaca);
      setError("");
    } catch {
      setError("Notifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ambilNotifikasi();

    const interval = setInterval(ambilNotifikasi, 15000);

    return () => clearInterval(interval);
  }, [ambilNotifikasi]);

  const tandaiDibaca = async (id: number) => {
    try {
      const response = await fetch("/api/notifikasi", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        throw new Error("Gagal memperbarui notifikasi.");
      }

      await ambilNotifikasi();
    } catch {
      setError("Notifikasi gagal diperbarui.");
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);

          if (nextOpen) {
            ambilNotifikasi();
          }
        }}
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#f4ede0]/75 transition hover:bg-white/5 hover:text-[#ff8a7d]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path
            d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M10 21h4" strokeLinecap="round" />
        </svg>

        {belumDibaca > 0 && (
          <>
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff6b5b] px-1 text-[9px] font-bold text-white ring-2 ring-[#101b32]">
              {belumDibaca > 99 ? "99+" : belumDibaca}
            </span>
          </>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-[#14213d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h3 className="font-bold text-[#f4ede0]">
                  Notifications
                </h3>
                <p className="mt-1 text-xs text-[#f4ede0]/45">
                  Pembaruan aktivitas peminjaman
                </p>
              </div>

              {belumDibaca > 0 && (
                <span className="rounded-full bg-[#ff6b5b]/15 px-2.5 py-1 text-[10px] font-semibold text-[#ff8a7d]">
                  {belumDibaca} belum dibaca
                </span>
              )}
            </div>

            <div className="max-h-[360px] overflow-y-auto p-3">
              {loading ? (
                <p className="px-3 py-8 text-center text-sm text-[#f4ede0]/50">
                  Memuat notifikasi...
                </p>
              ) : error ? (
                <div className="px-3 py-8 text-center">
                  <p className="text-sm text-[#ff8a7d]">{error}</p>
                  <button
                    type="button"
                    onClick={ambilNotifikasi}
                    className="mt-3 text-xs font-semibold text-[#f4ede0] hover:text-[#ff8a7d]"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : notifikasi.length === 0 ? (
                <div className="rounded-xl bg-[#0b1326] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[#f4ede0]">
                    No notifications yet
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#f4ede0]/45">
                    Pembaruan dari petugas akan muncul di sini.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifikasi.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (!item.dibaca) {
                          tandaiDibaca(item.id);
                        }
                      }}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        item.dibaca
                          ? "border-white/5 bg-[#0b1326]/50 hover:bg-[#0b1326]"
                          : "border-[#ff6b5b]/20 bg-[#ff6b5b]/[0.07] hover:bg-[#ff6b5b]/10"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            item.dibaca
                              ? "bg-white/20"
                              : "bg-[#ff6b5b]"
                          }`}
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#f4ede0]">
                            {item.judul}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-[#f4ede0]/60">
                            {item.pesan}
                          </p>

                          <p className="mt-2 text-[10px] text-[#f4ede0]/35">
                            {new Intl.DateTimeFormat("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }).format(new Date(item.createdAt))}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 px-5 py-3">
              <p className="text-center text-[10px] text-[#f4ede0]/35">
                Menampilkan 10 notifikasi terbaru
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
