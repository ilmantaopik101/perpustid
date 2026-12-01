import { NextResponse } from "next/server";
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
    const anggota = await prisma.anggota.findMany({
      select: {
        id: true,
        nama: true,
        nomorAnggota: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            peminjaman: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    return NextResponse.json(anggota);
  } catch {
    return NextResponse.json(
      { message: "Gagal mengambil data anggota." },
      { status: 500 }
    );
  }
}