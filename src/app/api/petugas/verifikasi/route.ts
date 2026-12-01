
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
        status: StatusPeminjaman.MENUNGGU_VERIFIKASI,
      },
      include: {
        anggota: {
          select: {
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
  } catch {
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
    const catatanPetugas = String(
      body.catatanPetugas ?? ""
    ).trim();

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID peminjaman tidak valid." },
        { status: 400 }
      );
    }

    if (!["setujui", "tolak"].includes(action)) {
      return NextResponse.json(
        { message: "Aksi verifikasi tidak valid." },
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
      const peminjaman = await tx.peminjaman.findUnique({
        where: { id },
        include: {
          buku: {
            select: {
              id: true,
              stok: true,
            },
          },
        },
      });

      if (!peminjaman) {
        throw new Error("PEMINJAMAN_NOT_FOUND");
      }

      if (
        peminjaman.status !==
        StatusPeminjaman.MENUNGGU_VERIFIKASI
      ) {
        throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
      }

      if (action === "setujui") {
        // Kurangi stok hanya jika stok masih tersedia.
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

        const peminjamanUpdated =
          await tx.peminjaman.updateMany({
            where: {
              id,
              status:
                StatusPeminjaman.MENUNGGU_VERIFIKASI,
            },
            data: {
              status: StatusPeminjaman.DISETUJUI,
              tanggalPinjam: new Date(),
              catatanPetugas:
                catatanPetugas || null,
            },
          });

        if (peminjamanUpdated.count === 0) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }
      } else {
        const peminjamanUpdated =
          await tx.peminjaman.updateMany({
            where: {
              id,
              status:
                StatusPeminjaman.MENUNGGU_VERIFIKASI,
            },
            data: {
              status: StatusPeminjaman.DITOLAK,
              catatanPetugas:
                catatanPetugas || null,
            },
          });

        if (peminjamanUpdated.count === 0) {
          throw new Error("PEMINJAMAN_ALREADY_PROCESSED");
        }
      }
    });

    return NextResponse.json({
      message:
        action === "setujui"
          ? "Pengajuan berhasil disetujui. Stok buku telah diperbarui."
          : "Pengajuan berhasil ditolak.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PEMINJAMAN_NOT_FOUND") {
      return NextResponse.json(
        { message: "Pengajuan peminjaman tidak ditemukan." },
        { status: 404 }
      );
    }

    if (message === "PEMINJAMAN_ALREADY_PROCESSED") {
      return NextResponse.json(
        {
          message:
            "Pengajuan ini sudah diproses sebelumnya.",
        },
        { status: 409 }
      );
    }

    if (message === "STOK_HABIS") {
      return NextResponse.json(
        {
          message:
            "Stok buku sudah habis. Pengajuan tidak dapat disetujui.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses pengajuan." },
      { status: 500 }
    );
  }
}
