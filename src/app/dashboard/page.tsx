import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/LogoutButton";
import Reveal from "@/components/Reveal";

const mostReadBooks = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Self Improvement",
    color: "from-[#d97757] to-[#743d38]",
    initials: "AH",
    reads: "1.2k reads",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    genre: "Psychology",
    color: "from-[#537b85] to-[#263e52]",
    initials: "PM",
    reads: "980 reads",
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    genre: "Finance",
    color: "from-[#b18b4d] to-[#57412b]",
    initials: "RD",
    reads: "850 reads",
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Fiction",
    color: "from-[#7b719d] to-[#38324f]",
    initials: "TA",
    reads: "720 reads",
  },
];

const genres = [
  { name: "Fiction", icon: "📖", count: "Novel & cerita" },
  { name: "Education", icon: "🎓", count: "Ilmu & pembelajaran" },
  { name: "Technology", icon: "💻", count: "Teknologi & komputer" },
  { name: "History", icon: "🏛️", count: "Sejarah & budaya" },
  { name: "Psychology", icon: "🧠", count: "Psikologi & manusia" },
  { name: "Science", icon: "🔬", count: "Sains & pengetahuan" },
  { name: "Business", icon: "📈", count: "Bisnis & keuangan" },
  { name: "Self Improvement", icon: "✨", count: "Pengembangan diri" },
];

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const anggota = await prisma.anggota.findUnique({
    where: {
      id: session.anggotaId,
    },
    select: {
      nama: true,
      email: true,
      nomorAnggota: true,
    },
  });

  if (!anggota) {
    redirect("/login");
  }

  // Mengambil tiga transaksi peminjaman terbaru milik anggota.
  const borrowingHistory = await prisma.peminjaman.findMany({
    where: {
      anggotaId: session.anggotaId,
    },
    include: {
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
    take: 3,
  });

  // Konfigurasi tampilan status peminjaman.
  const statusPeminjaman: Record<
    string,
    { label: string; color: string }
  > = {
    MENUNGGU_VERIFIKASI: {
      label: "Menunggu Verifikasi",
      color: "text-[#ffb18a] bg-[#ff6b5b]/10",
    },
    DISETUJUI: {
      label: "Disetujui",
      color: "text-[#a9c7ce] bg-[#537b85]/15",
    },
    DITOLAK: {
      label: "Ditolak",
      color: "text-[#f4ede0]/70 bg-white/10",
    },
    DIPINJAM: {
      label: "Dipinjam",
      color: "text-[#ffb18a] bg-[#ff6b5b]/10",
    },
    DIKEMBALIKAN: {
      label: "Dikembalikan",
      color: "text-[#e7c98e] bg-[#b18b4d]/15",
    },
  };

  return (
    <main className="min-h-screen scroll-smooth bg-[#0b1326] text-[#f4ede0]">

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101b32]/95 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 sm:px-6 md:grid-cols-[1fr_minmax(260px,520px)_1fr]">

          {/* Profile - Left */}
          <div className="flex min-w-0 items-center">
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-2 transition hover:bg-white/5">

                {/* Default Avatar */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#ff6b5b]/50 bg-gradient-to-br from-[#ff8a7d] to-[#743d38] shadow-lg">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-7 w-7 text-[#f4ede0]"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path
                      d="M4.5 21c.5-4.2 3.3-6.5 7.5-6.5s7 2.3 7.5 6.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="hidden min-w-0 sm:block">
                  <p className="text-[10px] font-semibold tracking-widest text-[#ff8a7d]">
                    YOUR PROFILE
                  </p>
                  <p className="max-w-[150px] truncate text-sm font-bold text-[#f4ede0]">
                    {anggota.nama}
                  </p>
                </div>

                <span className="hidden text-xs text-[#f4ede0]/50 sm:block">
                  ▾
                </span>
              </summary>

              {/* Profile Dropdown */}
              <div className="invisible absolute left-0 top-full mt-3 w-64 translate-y-2 rounded-2xl border border-white/10 bg-[#14213d] p-5 opacity-0 shadow-2xl transition-all duration-200 group-open:visible group-open:translate-y-0 group-open:opacity-100">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff6b5b]/15 text-[#ff8a7d]">
                    <span className="text-lg">👤</span>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {anggota.nama}
                    </p>
                    <p className="text-xs text-[#f4ede0]/45">
                      Anggota Perpustid
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs text-[#f4ede0]/40">
                      Email
                    </p>
                    <p className="mt-1 break-all text-sm">
                      {anggota.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#f4ede0]/40">
                      Nomor Anggota
                    </p>
                    <p className="mt-1 text-sm">
                      {anggota.nomorAnggota ?? "Belum tersedia"}
                    </p>
                  </div>
                </div>
              </div>
            </details>
          </div>

          {/* Search - Center */}
          <form
            action="/buku"
            method="GET"
            className="col-span-2 row-start-2 flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#14213d]/80 px-4 transition focus-within:border-[#ff6b5b]/60 md:col-span-1 md:col-start-2 md:row-start-1"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 shrink-0 text-[#ff8a7d]"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path
                d="m16 16 4 4"
                strokeLinecap="round"
              />
            </svg>

            <input
              type="search"
              name="q"
              placeholder="Search books, authors, or genres..."
              aria-label="Search books"
              className="w-full min-w-0 bg-transparent py-3 text-sm text-[#f4ede0] outline-none placeholder:text-[#f4ede0]/35"
            />

            <span className="hidden rounded-md border border-white/10 px-2 py-1 text-[10px] text-[#f4ede0]/30 lg:block">
              SEARCH
            </span>
          </form>

          {/* Actions - Right */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">

            {/* Notifications */}
            <details className="group relative">
              <summary
                aria-label="Notifications"
                className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl text-[#f4ede0]/75 transition hover:bg-white/5 hover:text-[#ff8a7d]"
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
                  <path
                    d="M10 21h4"
                    strokeLinecap="round"
                  />
                </svg>

                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ff6b5b] ring-2 ring-[#101b32]" />
              </summary>

              <div className="invisible absolute right-0 top-full mt-3 w-64 translate-y-2 rounded-2xl border border-white/10 bg-[#14213d] p-5 opacity-0 shadow-2xl transition-all duration-200 group-open:visible group-open:translate-y-0 group-open:opacity-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">
                    Notifications
                  </h3>

                  <span className="rounded-full bg-[#ff6b5b]/15 px-2 py-1 text-[10px] text-[#ff8a7d]">
                    New
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-[#0b1326] p-4">
                  <p className="text-sm font-semibold">
                    No notifications yet
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#f4ede0]/45">
                    Your library updates will appear here.
                  </p>
                </div>
              </div>
            </details>

            {/* Page Menu */}
            <details className="group relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[#f4ede0]/75 transition hover:bg-white/5 hover:text-[#ff8a7d]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    d="M4 6h16M4 12h16M4 18h16"
                    strokeLinecap="round"
                  />
                </svg>

                <span className="hidden sm:inline">
                  Menu
                </span>

                <span className="text-[10px]">
                  ▾
                </span>
              </summary>

              <div className="invisible absolute right-0 top-full mt-3 w-52 translate-y-2 rounded-2xl border border-white/10 bg-[#14213d] p-2 opacity-0 shadow-2xl transition-all duration-200 group-open:visible group-open:translate-y-0 group-open:opacity-100">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition hover:bg-white/5 hover:text-[#ff8a7d]"
                >
                  <span>⌂</span>
                  Dashboard
                </Link>

                <Link
                  href="/buku"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition hover:bg-white/5 hover:text-[#ff8a7d]"
                >
                  <span>📚</span>
                  Book Catalog
                </Link>
              </div>
            </details>

            {/* Logout */}
            <div className="ml-1 border-l border-white/10 pl-2">
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl space-y-12 px-6 py-10">

        {/* Welcome */}
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#14213d] p-8 shadow-2xl shadow-black/20 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#ff6b5b]/15 blur-3xl" />

            <div className="relative z-10">
              <p className="text-sm font-semibold tracking-[0.2em] text-[#ff8a7d]">
                YOUR DIGITAL LIBRARY
              </p>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#f4ede0] sm:text-4xl">
                Welcome to Your Reading Space,
                <br />
                <span className="text-[#ff8a7d]">
                  {anggota.nama}!
                </span>
              </h1>

              <p className="mt-5 text-lg italic text-[#f4ede0]/80">
                Every great journey begins with a single page.
              </p>

              <p className="mt-4 max-w-2xl leading-7 text-[#f4ede0]/55">
                Discover new knowledge, explore your favorite books,
                and enjoy a better reading experience with Perpustid.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Most Read Books */}
        <Reveal>
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold tracking-widest text-[#ff8a7d]">
                  READER FAVORITES
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Most Read Books
                </h2>

                <p className="mt-2 text-sm text-[#f4ede0]/50">
                  Buku-buku yang populer di kalangan pembaca.
                </p>
              </div>

              <Link
                href="/buku"
                className="text-sm font-semibold text-[#ff8a7d] transition hover:text-[#f4ede0]"
              >
                View all books →
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {mostReadBooks.map((book, index) => (
                <Reveal key={book.title} delay={index * 0.08}>
                  <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#14213d]/80 transition duration-300 hover:-translate-y-2 hover:border-[#ff6b5b]/40">
                    <div
                      className={`relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br ${book.color}`}
                    >
                      <div className="absolute inset-0 bg-black/10" />

                      <div className="relative flex h-36 w-28 items-center justify-center border border-white/30 bg-white/10 shadow-2xl backdrop-blur-sm transition duration-500 group-hover:scale-105">
                        <span className="text-4xl font-black tracking-widest text-white/90">
                          {book.initials}
                        </span>
                      </div>

                      <span className="absolute right-3 top-3 rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                        #{index + 1} Popular
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-semibold text-[#ff8a7d]">
                        {book.genre}
                      </p>

                      <h3 className="mt-2 text-lg font-bold text-[#f4ede0]">
                        {book.title}
                      </h3>

                      <p className="mt-1 text-sm text-[#f4ede0]/45">
                        {book.author}
                      </p>

                      <div className="mt-5 border-t border-white/10 pt-4">
                        <p className="text-xs text-[#f4ede0]/40">
                          <span className="mr-2">◉</span>
                          {book.reads}
                        </p>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Explore by Genre */}
        <Reveal>
          <div>
            <div className="mb-6">
              <p className="text-sm font-semibold tracking-widest text-[#ff8a7d]">
                EXPLORE YOUR INTERESTS
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Explore by Genre
              </h2>

              <p className="mt-2 text-sm text-[#f4ede0]/50">
                Temukan bacaan berdasarkan genre favoritmu.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {genres.map((genre, index) => (
                <Reveal key={genre.name} delay={index * 0.05}>
                  <div className="group rounded-2xl border border-white/10 bg-[#14213d]/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#ff6b5b]/50 hover:bg-[#182a49]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff6b5b]/10 text-2xl transition group-hover:bg-[#ff6b5b]/20">
                      {genre.icon}
                    </div>

                    <h3 className="mt-4 font-bold text-[#f4ede0]">
                      {genre.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#f4ede0]/40">
                      {genre.count}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Borrowing History */}
        <Reveal>
          <div className="rounded-2xl border border-white/10 bg-[#14213d]/80 p-6 sm:p-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold tracking-widest text-[#ff8a7d]">
                  YOUR READING ACTIVITY
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Borrowing History
                </h2>

                <p className="mt-2 text-sm text-[#f4ede0]/50">
                  Riwayat peminjaman buku kamu.
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-[#0b1326] px-4 py-2 text-xs text-[#f4ede0]/50">
                Recent activity
              </span>
            </div>

            <div className="space-y-3">
              {borrowingHistory.length > 0 ? (
                borrowingHistory.map((item) => {
                  const status = statusPeminjaman[item.status] ?? {
                    label: item.status,
                    color: "text-[#f4ede0]/70 bg-white/10",
                  };

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0b1326]/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ff6b5b]/10 text-xl">
                          📖
                        </div>

                        <div>
                          <h3 className="font-semibold text-[#f4ede0]">
                            {item.buku.judul}
                          </h3>

                          <p className="mt-1 text-xs text-[#f4ede0]/40">
                            {item.buku.penulis}
                          </p>

                          <p className="mt-1 text-xs text-[#f4ede0]/35">
                            Diajukan:{" "}
                            {new Intl.DateTimeFormat("id-ID", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            }).format(item.tanggalAjukan)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-dashed border-white/10 bg-[#0b1326]/40 px-5 py-10 text-center">
                  <div className="text-3xl">📚</div>

                  <p className="mt-3 font-semibold text-[#f4ede0]">
                    Belum ada riwayat peminjaman
                  </p>

                  <p className="mt-1 text-sm text-[#f4ede0]/45">
                    Pengajuan peminjaman buku kamu akan muncul di sini.
                  </p>

                  <Link
                    href="/buku"
                    className="mt-5 inline-flex rounded-xl bg-[#ff6b5b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff8173]"
                  >
                    Jelajahi Katalog Buku
                  </Link>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Member Information */}
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-white/10 bg-[#14213d]/80 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6b5b]/10 text-xl">
                  👤
                </div>

                <div>
                  <h2 className="font-bold">
                    Member Information
                  </h2>

                  <p className="text-xs text-[#f4ede0]/40">
                    Your account details
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-sm text-[#f4ede0]/40">
                    Full Name
                  </p>

                  <p className="mt-1 font-semibold">
                    {anggota.nama}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-sm text-[#f4ede0]/40">
                    Email Address
                  </p>

                  <p className="mt-1 break-all font-semibold">
                    {anggota.email}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <p className="text-sm text-[#f4ede0]/40">
                    Membership Number
                  </p>

                  <p className="mt-1 font-semibold">
                    {anggota.nomorAnggota ?? "Not available yet"}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="h-full rounded-2xl border border-white/10 bg-[#14213d]/80 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6b5b]/10 text-xl">
                  📚
                </div>

                <div>
                  <h2 className="font-bold">
                    Library Services
                  </h2>

                  <p className="text-xs text-[#f4ede0]/40">
                    Explore the library
                  </p>
                </div>
              </div>

              <Link
                href="/buku"
                className="group mt-6 block rounded-xl border border-white/10 bg-[#0b1326]/60 p-5 transition hover:border-[#ff6b5b]/50 hover:bg-[#ff6b5b]/5"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#f4ede0] group-hover:text-[#ff8a7d]">
                    Browse Book Catalog
                  </p>

                  <span className="text-[#ff6b5b]">
                    →
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#f4ede0]/45">
                  Discover available books in the library collection.
                </p>
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Footer */}
        <Reveal>
          <footer className="border-t border-white/10 py-8 text-center text-xs text-[#f4ede0]/35">
            © {new Date().getFullYear()} Perpustid. Digital Library System.
          </footer>
        </Reveal>

      </section>
    </main>
  );
}