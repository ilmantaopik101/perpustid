
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";
import { StatusPeminjaman } from "@/generated/prisma/client";

const statusAktif = [
  StatusPeminjaman.DISETUJUI,
  StatusPeminjaman.DIPINJAM,
];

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
          in: statusAktif,
        },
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
          },
        },
      },
      orderBy: {
        tanggalPinjam: "asc",
      },
    });

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: "Gagal mengambil data pengembalian." },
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

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID peminjaman tidak valid." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      // Ubah status hanya jika transaksi masih aktif.
      const updated = await tx.peminjaman.updateMany({
        where: {
          id,
          status: {
            in: statusAktif,
          },
        },
        data: {
          status: StatusPeminjaman.DIKEMBALIKAN,
          tanggalKembali: new Date(),
        },
      });

      if (updated.count === 0) {
        throw new Error("PEMINJAMAN_NOT_ACTIVE");
      }

      // Tambahkan stok buku satu kali.
      const peminjaman = await tx.peminjaman.findUnique({
        where: { id },
        select: {
          bukuId: true,
        },
      });

      if (!peminjaman) {
        throw new Error("PEMINJAMAN_NOT_FOUND");
      }

      await tx.buku.update({
        where: {
          id: peminjaman.bukuId,
        },
        data: {
          stok: {
            increment: 1,
          },
        },
      });
    });

    return NextResponse.json({
      message:
        "Buku berhasil dikembalikan. Stok buku telah diperbarui.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "PEMINJAMAN_NOT_ACTIVE") {
      return NextResponse.json(
        {
          message:
            "Peminjaman ini sudah dikembalikan atau tidak sedang aktif.",
        },
        { status: 409 }
      );
    }

    if (message === "PEMINJAMAN_NOT_FOUND") {
      return NextResponse.json(
        { message: "Peminjaman tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Gagal memproses pengembalian buku." },
      { status: 500 }
    );
  }
}
