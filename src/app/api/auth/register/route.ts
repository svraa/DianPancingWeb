import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

function normalizePhone(input: string): string {
  const trimmed = input.trim().replace(/[\s-]/g, "");
  if (trimmed.startsWith("+62")) {
    return "0" + trimmed.slice(3);
  }
  return trimmed;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const namaLengkap = String(body?.namaLengkap ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const nomorTelepon = normalizePhone(String(body?.nomorTelepon ?? ""));
    const password = String(body?.password ?? "");

    if (namaLengkap.length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap minimal 2 karakter." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const phoneRegex = /^0[0-9]{8,14}$/;
    if (!phoneRegex.test(nomorTelepon)) {
      return NextResponse.json(
        {
          error:
            "Nomor telepon tidak valid. Gunakan format angka Indonesia (contoh: 081234567890).",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi minimal 8 karakter." },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.pelanggan.findUnique({
      where: { email },
      select: { idPelanggan: true },
    });
    if (existingEmail) {
      return NextResponse.json(
        {
          error:
            "Email sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.",
        },
        { status: 409 }
      );
    }

    const existingPhone = await prisma.pelanggan.findUnique({
      where: { nomorTelepon },
      select: { idPelanggan: true },
    });
    if (existingPhone) {
      return NextResponse.json(
        {
          error:
            "Nomor telepon sudah terdaftar. Silakan gunakan nomor telepon lain.",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const idPelanggan = await generateId(ID_PREFIX.PELANGGAN, tx);
      return tx.pelanggan.create({
        data: {
          idPelanggan,
          namaLengkap,
          email,
          nomorTelepon,
          password: hashedPassword,
          role: "PELANGGAN",
        },
        select: {
          idPelanggan: true,
          namaLengkap: true,
          email: true,
          nomorTelepon: true,
          role: true,
        },
      });
    });

    const token = await createSessionToken({
      idPelanggan: created.idPelanggan,
      email: created.email,
      namaLengkap: created.namaLengkap,
      role: created.role,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        message: "Pendaftaran berhasil! Selamat datang di Dian Pancing Solo.",
        user: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pendaftaran." },
      { status: 500 }
    );
  }
}
