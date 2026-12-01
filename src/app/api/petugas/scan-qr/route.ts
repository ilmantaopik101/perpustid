
import { NextRequest, NextResponse } from "next/server";

import {prisma} from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";
import { StatusPeminjaman } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Akses hanya untuk petugas." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const token = body?.token;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        { message: "Token QR tidak valid." },
        { status: 400 }
      );
    }

    const anggota = await prisma.anggota.findUnique({
      where: {
        qrToken: token,
      },
      select: {
        id: true,
        nama: true,
        nomorAnggota: true,
        email: true,
        peminjaman: {
          where: {
  status: {
    in: [
      StatusPeminjaman.MENUNGGU_VERIFIKASI,
      StatusPeminjaman.DISETUJUI,
      StatusPeminjaman.DIPINJAM,
    ],
  },
},
          select: {
            id: true,
            status: true,
            tanggalPinjam: true,
            tanggalJatuhTempo: true,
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
        },
      },
    });

    if (!anggota) {
      return NextResponse.json(
        { message: "QR anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      anggota,
    });
  } catch (error) {
    console.error("Scan QR petugas error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses QR." },
      { status: 500 }
    );
  }
}
