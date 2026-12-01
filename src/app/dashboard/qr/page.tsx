import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QRAnggotaPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#0b1326] px-5 py-12 text-[#f4ede0]">
      <div className="mx-auto max-w-xl">
        <Link
          href="/dashboard"
          className="text-sm text-[#ff6b5b] transition hover:opacity-80"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-8 rounded-3xl border border-white/10 bg-[#14213d] p-6 text-center shadow-xl sm:p-10">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#ff6b5b]">
            PERPUSTID MEMBER
          </p>

          <h1 className="mt-3 text-3xl font-semibold">
            QR Code Anggota
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#f4ede0]/70">
            Tunjukkan QR Code ini kepada petugas perpustakaan
            ketika melakukan proses peminjaman atau pengembalian.
          </p>

          <div className="mx-auto mt-8 flex min-h-[280px] max-w-[280px] items-center justify-center rounded-2xl bg-white p-5">
            <Image
  src="/api/anggota/qr"
  alt="QR Code anggota Perpustid"
  width={280}
  height={280}
  unoptimized
  className="h-auto w-full"
/>
          </div>

          <p className="mt-6 text-sm text-[#f4ede0]/60">
            QR Code ini bersifat pribadi. Jangan membagikannya
            kepada orang lain.
          </p>
        </div>
      </div>
    </main>
  );
}
