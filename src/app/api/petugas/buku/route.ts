
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";

export async function GET() {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const buku = await prisma.buku.findMany({
      orderBy: {
        judul: "asc",
      },
    });

    return NextResponse.json(buku);
  } catch (error) {
    console.error("Gagal mengambil buku:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data buku." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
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

    if (isbn) {
      const isbnAda = await prisma.buku.findFirst({
        where: { isbn },
      });

      if (isbnAda) {
        return NextResponse.json(
          { message: "ISBN sudah digunakan oleh buku lain." },
          { status: 409 }
        );
      }
    }

    const buku = await prisma.buku.create({
      data: {
        judul,
        penulis,
        isbn: isbn || null,
        penerbit: penerbit || null,
        tahunTerbit,
        stok,
      },
    });

    return NextResponse.json(
      {
        message: "Buku berhasil ditambahkan.",
        buku,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Gagal menambahkan buku:", error);

    return NextResponse.json(
      { message: "Gagal menambahkan buku." },
      { status: 500 }
    );
  }
}
