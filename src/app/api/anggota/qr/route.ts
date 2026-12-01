
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    // Pastikan anggota sudah login
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Silakan login sebagai anggota." },
        { status: 401 }
      );
    }

    // Ambil data anggota dan token QR
    const anggota = await prisma.anggota.findUnique({
      where: {
        id: session.anggotaId,
      },
      select: {
        id: true,
        qrToken: true,
      },
    });

    if (!anggota) {
      return NextResponse.json(
        { message: "Data anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    // Buat token QR jika belum tersedia
    let token = anggota.qrToken;

    if (!token) {
      token = randomBytes(32).toString("hex");

      await prisma.anggota.update({
        where: {
          id: anggota.id,
        },
        data: {
          qrToken: token,
        },
      });
    }

    // Minta Python QR Service menghasilkan gambar
    const qrResponse = await fetch(
      "http://127.0.0.1:8765/generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          payload: token,
        }),
        cache: "no-store",
      }
    );

    if (!qrResponse.ok) {
      return NextResponse.json(
        {
          message:
            "Python QR Service gagal menghasilkan QR Code.",
        },
        { status: 502 }
      );
    }

    // Ambil hasil gambar PNG dari Python
    const imageBuffer = await qrResponse.arrayBuffer();

    return new Response(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("QR anggota error:", error);

    return NextResponse.json(
      {
        message:
          "Gagal menghasilkan QR Code anggota. Periksa koneksi QR Service dan database.",
      },
      { status: 500 }
    );
  }
}
