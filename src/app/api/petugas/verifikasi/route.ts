
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";
import { StatusPeminjaman } from "@/generated/prisma/client";

export async function GET() {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const data = await prisma.peminjaman.findMany({
      where: {
        status: {
          in: [
            StatusPeminjaman.MENUNGGU_VERIFIKASI,
            StatusPeminjaman.DISETUJUI,
          ],
        },
      },
      include: {
        anggota: {
          select: {
            id: true,
            nama: true,
            nomorAnggota: true,
            email: true,
          },
        },
        buku: {
          select: {
            judul: true,
            penulis: true,
            stok: true,
          },
        },
      },
      orderBy: {
        tanggalAjukan: "asc",
      },
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET verifikasi error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil pengajuan peminjaman." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const id = Number(body.id);
    const action = body.action;
    const token = body.qrToken;

    const catatanPetugas = String(
      body.catatanPetugas ?? ""
    ).trim();

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID peminjaman tidak valid." },
        { status: 400 }
      );
    }

    if (
      !["setujui", "tolak", "serahkan"].includes(action)
    ) {
      return NextResponse.json(
        { message: "Aksi peminjaman tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        { message: "QR anggota harus dipindai terlebih dahulu." },
        { status: 400 }
      );
    }

    if (catatanPetugas.length > 500) {
      return NextResponse.json(
        { message: "Catatan maksimal 500 karakter." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      // Cocokkan token QR dengan anggota di database.
      const anggota = await tx.anggota.findUnique({
        where: {
          qrToken: token,
        },
        select: {
          id: true,
        },
      });

      if (!anggota) {
        throw new Error("QR_NOT_FOUND");
      }

      const peminjaman = await tx.peminjaman.findUnique({
        where: { id },
        include: {
          buku: {
            select: {
              id: true,
              judul: true,
              stok: true,
            },
          },
        },
      });

      if (!peminjaman) {
        throw new Error("PEMINJAMAN_NOT_FOUND");
      }

      // Pastikan QR milik anggota yang mengajukan.
      if (peminjaman.anggotaId !== anggota.id) {
        throw new Error("ANGGOTA_TIDAK_COCOK");
      }

      if (action === "setujui") {
        if (
          peminjaman.status !==
          StatusPeminjaman.MENUNGGU_VERIFIKASI
        ) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }

        if (peminjaman.buku.stok <= 0) {
          throw new Error("STOK_HABIS");
        }

        const updated = await tx.peminjaman.updateMany({
          where: {
            id,
            anggotaId: anggota.id,
            status: StatusPeminjaman.MENUNGGU_VERIFIKASI,
          },
          data: {
            status: StatusPeminjaman.DISETUJUI,
            catatanPetugas: catatanPetugas || null,
          },
        });

        if (updated.count === 0) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }

        // Buat notifikasi setelah pengajuan berhasil disetujui.
        await tx.notifikasi.create({
          data: {
            anggotaId: anggota.id,
            judul: "Pengajuan Peminjaman Disetujui",
            pesan: `Pengajuan peminjaman buku "${peminjaman.buku.judul}" telah disetujui. Silakan datang ke perpustakaan untuk mengambil buku.`,
          },
        });
      } else if (action === "tolak") {
        if (
          peminjaman.status !==
          StatusPeminjaman.MENUNGGU_VERIFIKASI
        ) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }

        const updated = await tx.peminjaman.updateMany({
          where: {
            id,
            anggotaId: anggota.id,
            status: StatusPeminjaman.MENUNGGU_VERIFIKASI,
          },
          data: {
            status: StatusPeminjaman.DITOLAK,
            catatanPetugas: catatanPetugas || null,
          },
        });

        if (updated.count === 0) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }

        // Buat notifikasi setelah pengajuan berhasil ditolak.
        await tx.notifikasi.create({
          data: {
            anggotaId: anggota.id,
            judul: "Pengajuan Peminjaman Ditolak",
            pesan: `Pengajuan peminjaman buku "${peminjaman.buku.judul}" tidak disetujui.${catatanPetugas ? ` Catatan petugas: ${catatanPetugas}` : ""}`,
          },
        });
      } else if (action === "serahkan") {
        if (
          peminjaman.status !== StatusPeminjaman.DISETUJUI
        ) {
          throw new Error("BELUM_DISETUJUI");
        }

        // Kurangi stok hanya ketika buku benar-benar diserahkan.
        const stokUpdated = await tx.buku.updateMany({
          where: {
            id: peminjaman.buku.id,
            stok: {
              gt: 0,
            },
          },
          data: {
            stok: {
              decrement: 1,
            },
          },
        });

        if (stokUpdated.count === 0) {
          throw new Error("STOK_HABIS");
        }

        const updated = await tx.peminjaman.updateMany({
          where: {
            id,
            anggotaId: anggota.id,
            status: StatusPeminjaman.DISETUJUI,
          },
          data: {
            status: StatusPeminjaman.DIPINJAM,
            tanggalPinjam: new Date(),
          },
        });

        if (updated.count === 0) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }

        // Buat notifikasi setelah buku berhasil diserahkan.
        await tx.notifikasi.create({
          data: {
            anggotaId: anggota.id,
            judul: "Buku Berhasil Diserahkan",
            pesan: `Buku "${peminjaman.buku.judul}" telah diserahkan kepada Anda. Selamat membaca!`,
          },
        });
      }
    });

    const messages = {
      setujui: "Pengajuan berhasil disetujui. Menunggu penyerahan buku.",
      tolak: "Pengajuan berhasil ditolak.",
      serahkan:
        "Buku berhasil diserahkan kepada anggota. Stok telah diperbarui.",
    };

    return NextResponse.json({
      message: messages[action as keyof typeof messages],
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    const errors: Record<
      string,
      { message: string; status: number }
    > = {
      QR_NOT_FOUND: {
        message: "QR anggota tidak ditemukan.",
        status: 404,
      },
      PEMINJAMAN_NOT_FOUND: {
        message: "Pengajuan peminjaman tidak ditemukan.",
        status: 404,
      },
      ANGGOTA_TIDAK_COCOK: {
        message:
          "Identitas QR tidak cocok dengan anggota yang mengajukan peminjaman.",
        status: 403,
      },
      PEMINJAMAN_ALREADY_PROCESSED: {
        message: "Pengajuan ini sudah diproses sebelumnya.",
        status: 409,
      },
      STOK_HABIS: {
        message: "Stok buku sudah habis.",
        status: 409,
      },
      BELUM_DISETUJUI: {
        message:
          "Pengajuan harus disetujui sebelum buku diserahkan.",
        status: 409,
      },
    };

    const result = errors[message];

    if (result) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status }
      );
    }

    console.error("PATCH verifikasi error:", error);

    return NextResponse.json(
      {
        message:
          "Terjadi kesalahan saat memproses peminjaman.",
      },
      { status: 500 }
    );
  }
}
