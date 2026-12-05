
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// Mengambil notifikasi milik anggota yang sedang login.
export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const anggotaId = session.anggotaId;

    const [notifikasi, belumDibaca] = await Promise.all([
      prisma.notifikasi.findMany({
        where: {
          anggotaId,
        },
        select: {
          id: true,
          judul: true,
          pesan: true,
          dibaca: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 10,
      }),

      prisma.notifikasi.count({
        where: {
          anggotaId,
          dibaca: false,
        },
      }),
    ]);

    return NextResponse.json({
      notifikasi,
      belumDibaca,
    });
  } catch (error) {
    console.error("GET notifikasi error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil notifikasi." },
      { status: 500 }
    );
  }
}

// Menandai notifikasi sebagai sudah dibaca.
export async function PATCH(request: NextRequest) {
  const session = await getSession();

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
        { message: "ID notifikasi tidak valid." },
        { status: 400 }
      );
    }

    const anggotaId = session.anggotaId;

    const notifikasi = await prisma.notifikasi.findFirst({
      where: {
        id,
        anggotaId,
      },
      select: {
        id: true,
        dibaca: true,
      },
    });

    if (!notifikasi) {
      return NextResponse.json(
        { message: "Notifikasi tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!notifikasi.dibaca) {
      await prisma.notifikasi.updateMany({
        where: {
          id,
          anggotaId,
          dibaca: false,
        },
        data: {
          dibaca: true,
        },
      });
    }

    return NextResponse.json({
      message: "Notifikasi berhasil ditandai sudah dibaca.",
    });
  } catch (error) {
    console.error("PATCH notifikasi error:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui notifikasi." },
      { status: 500 }
    );
  }
}
