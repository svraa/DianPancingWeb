import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.pelanggan.findUnique({
      where: { email },
      select: {
        idPelanggan: true,
        namaLengkap: true,
        email: true,
        nomorTelepon: true,
        password: true,
        role: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const token = await createSessionToken({
      idPelanggan: user.idPelanggan,
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      message: "Berhasil masuk.",
      redirectTo: user.role === "ADMIN" ? "/admin" : "/",
      user: {
        idPelanggan: user.idPelanggan,
        namaLengkap: user.namaLengkap,
        email: user.email,
        nomorTelepon: user.nomorTelepon,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat masuk ke akun." },
      { status: 500 }
    );
  }
}
