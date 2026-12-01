
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";

type Context = {
  params: {
    id: string;
  };
};

export async function PATCH(
  request: NextRequest,
  context: Context
) {
  try {
    const session = await getPetugasSession();

    if (!session) {
      return NextResponse.json(
        { message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const id = Number(context.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID buku tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const {
      isbn,
      judul,
      penulis,
      penerbit,
      tahunTerbit,
      stok,
    } = body;

    if (!judul || !penulis) {
      return NextResponse.json(
        { message: "Judul dan penulis wajib diisi." },
        { status: 400 }
      );
    }

    const jumlahStok = Number(stok);

    if (
      !Number.isInteger(jumlahStok) ||
      jumlahStok < 0
    ) {
      return NextResponse.json(
        { message: "Stok harus berupa angka bulat minimal 0." },
        { status: 400 }
      );
    }

    const tahun = tahunTerbit
      ? Number(tahunTerbit)
      : null;

    if (
      tahun !== null &&
      (!Number.isInteger(tahun) || tahun < 0)
    ) {
      return NextResponse.json(
        { message: "Tahun terbit tidak valid." },
        { status: 400 }
      );
    }

    const buku = await prisma.buku.update({
      where: { id },
      data: {
        isbn: isbn?.trim() || null,
        judul: judul.trim(),
        penulis: penulis.trim(),
        penerbit: penerbit?.trim() || null,
        tahunTerbit: tahun,
        stok: jumlahStok,
      },
    });

    return NextResponse.json({
      message: "Data buku berhasil diperbarui.",
      buku,
    });
  } catch (error) {
    console.error("Gagal memperbarui buku:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui data buku." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: Context
) {
  try {
    const session = await getPetugasSession();

    if (!session) {
      return NextResponse.json(
        { message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const id = Number(context.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID buku tidak valid." },
        { status: 400 }
      );
    }

    await prisma.buku.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Buku berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus buku:", error);

    return NextResponse.json(
      {
        message:
          "Buku tidak dapat dihapus. Periksa apakah buku masih memiliki riwayat peminjaman.",
      },
      { status: 500 }
    );
  }
}
