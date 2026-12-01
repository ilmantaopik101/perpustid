
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getPetugasSession();

    if (!session) {
      return NextResponse.json(
        { message: "Akses ditolak. Silakan login sebagai petugas." },
        { status: 401 }
      );
    }

    const buku = await prisma.buku.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(buku);
  } catch (error) {
    console.error("Gagal mengambil data buku:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data buku." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getPetugasSession();

    if (!session) {
      return NextResponse.json(
        { message: "Akses ditolak. Silakan login sebagai petugas." },
        { status: 401 }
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

    const jumlahStok = Number(stok ?? 0);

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

    const buku = await prisma.buku.create({
      data: {
        isbn: isbn?.trim() || null,
        judul: judul.trim(),
        penulis: penulis.trim(),
        penerbit: penerbit?.trim() || null,
        tahunTerbit: tahun,
        stok: jumlahStok,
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
