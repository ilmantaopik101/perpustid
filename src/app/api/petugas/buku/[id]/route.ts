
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
  { params }: Context
) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = Number(params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID buku tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const judul = String(body.judul ?? "").trim();
    const penulis = String(body.penulis ?? "").trim();
    const isbn = String(body.isbn ?? "").trim();
    const penerbit = String(body.penerbit ?? "").trim();

    const tahunTerbit =
      body.tahunTerbit === null || body.tahunTerbit === ""
        ? null
        : Number(body.tahunTerbit);

    const stok = Number(body.stok);

    if (!judul || !penulis) {
      return NextResponse.json(
        { message: "Judul dan penulis wajib diisi." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(stok) ||
      stok < 0 ||
      (tahunTerbit !== null &&
        (!Number.isInteger(tahunTerbit) || tahunTerbit < 0))
    ) {
      return NextResponse.json(
        { message: "Tahun terbit atau stok tidak valid." },
        { status: 400 }
      );
    }

    const bukuAda = await prisma.buku.findUnique({
      where: { id },
    });

    if (!bukuAda) {
      return NextResponse.json(
        { message: "Buku tidak ditemukan." },
        { status: 404 }
      );
    }

    if (isbn) {
      const isbnDipakai = await prisma.buku.findFirst({
        where: {
          isbn,
          NOT: { id },
        },
      });

      if (isbnDipakai) {
        return NextResponse.json(
          { message: "ISBN sudah digunakan oleh buku lain." },
          { status: 409 }
        );
      }
    }

    const buku = await prisma.buku.update({
      where: { id },
      data: {
        judul,
        penulis,
        isbn: isbn || null,
        penerbit: penerbit || null,
        tahunTerbit,
        stok,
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
  { params }: Context
) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = Number(params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID buku tidak valid." },
        { status: 400 }
      );
    }

    const buku = await prisma.buku.findUnique({
      where: { id },
    });

    if (!buku) {
      return NextResponse.json(
        { message: "Buku tidak ditemukan." },
        { status: 404 }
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
          "Buku tidak dapat dihapus. Mungkin buku masih memiliki riwayat peminjaman.",
      },
      { status: 500 }
    );
  }
}
