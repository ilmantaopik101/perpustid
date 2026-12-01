import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPetugasSession } from "@/lib/session";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: Context
) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const anggotaId = Number(id);

  if (!Number.isInteger(anggotaId) || anggotaId <= 0) {
    return NextResponse.json(
      { message: "ID anggota tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();

    const nama = String(body.nama ?? "").trim();
    const nomorAnggota =
      body.nomorAnggota === null ||
      body.nomorAnggota === undefined ||
      String(body.nomorAnggota).trim() === ""
        ? null
        : String(body.nomorAnggota).trim();

    const email = String(body.email ?? "").trim().toLowerCase();

    if (!nama || !email) {
      return NextResponse.json(
        { message: "Nama dan email wajib diisi." },
        { status: 400 }
      );
    }

    if (nama.length > 100) {
      return NextResponse.json(
        { message: "Nama maksimal 100 karakter." },
        { status: 400 }
      );
    }

    if (email.length > 191) {
      return NextResponse.json(
        { message: "Email terlalu panjang." },
        { status: 400 }
      );
    }

    if (nomorAnggota && nomorAnggota.length > 30) {
      return NextResponse.json(
        { message: "Nomor anggota maksimal 30 karakter." },
        { status: 400 }
      );
    }

    const anggota = await prisma.anggota.update({
      where: {
        id: anggotaId,
      },
      data: {
        nama,
        nomorAnggota,
        email,
      },
      select: {
        id: true,
        nama: true,
        nomorAnggota: true,
        email: true,
      },
    });

    return NextResponse.json({
      message: "Data anggota berhasil diperbarui.",
      anggota,
    });
  } catch (error: unknown) {
    const prismaError = error as { code?: string };

    if (prismaError.code === "P2002") {
      return NextResponse.json(
        {
          message:
            "Email atau nomor anggota sudah digunakan anggota lain.",
        },
        { status: 409 }
      );
    }

    if (prismaError.code === "P2025") {
      return NextResponse.json(
        { message: "Anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Gagal memperbarui data anggota." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: Context
) {
  const session = await getPetugasSession();

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const anggotaId = Number(id);

  if (!Number.isInteger(anggotaId) || anggotaId <= 0) {
    return NextResponse.json(
      { message: "ID anggota tidak valid." },
      { status: 400 }
    );
  }

  try {
    const anggota = await prisma.anggota.findUnique({
      where: {
        id: anggotaId,
      },
      select: {
        id: true,
        peminjaman: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!anggota) {
      return NextResponse.json(
        { message: "Anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    if (anggota.peminjaman.length > 0) {
      return NextResponse.json(
        {
          message:
            "Anggota tidak dapat dihapus karena memiliki riwayat peminjaman.",
        },
        { status: 409 }
      );
    }

    await prisma.anggota.delete({
      where: {
        id: anggotaId,
      },
    });

    return NextResponse.json({
      message: "Anggota berhasil dihapus.",
    });
  } catch {
    return NextResponse.json(
      { message: "Gagal menghapus anggota." },
      { status: 500 }
    );
  }
}