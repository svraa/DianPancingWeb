import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk mendaftar affiliator." },
      { status: 401 }
    );
  }

  try {
    if (user.isAffiliator) {
      return NextResponse.json(
        { error: "Akun Anda sudah terdaftar sebagai affiliator aktif." },
        { status: 409 }
      );
    }

    const body = await request.json();
    const nomorKtp = String(body?.nomorKtp ?? "").replace(/\s+/g, "").trim();
    const namaBank = String(body?.namaBank ?? "").trim();
    const nomorRekening = String(body?.nomorRekening ?? "")
      .replace(/\s+/g, "")
      .trim();

    if (!/^[0-9]{16}$/.test(nomorKtp)) {
      return NextResponse.json(
        { error: "Nomor KTP harus terdiri dari tepat 16 digit angka." },
        { status: 400 }
      );
    }

    if (namaBank.length < 2) {
      return NextResponse.json(
        { error: "Nama bank wajib diisi (contoh: BCA, BRI, Mandiri, BNI)." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{6,20}$/.test(nomorRekening)) {
      return NextResponse.json(
        { error: "Nomor rekening harus berupa 6–20 digit angka." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.formPendaftaranAffiliator.findFirst({
        where: { idPelanggan: user.idPelanggan },
        include: { affiliator: true },
      });

      if (existing?.affiliator) {
        throw new Error("ALREADY_AFFILIATOR");
      }

      const idFormPendaftaranAffiliator = await generateId(
        ID_PREFIX.PENDAFTARAN_AFFILIATOR,
        tx
      );
      const idAffiliator = await generateId(ID_PREFIX.AFFILIATOR, tx);

      await tx.formPendaftaranAffiliator.create({
        data: {
          idFormPendaftaranAffiliator,
          idPelanggan: user.idPelanggan,
          nomorKtp,
          namaBank,
          nomorRekening,
        },
      });

      const affiliator = await tx.affiliator.create({
        data: {
          idAffiliator,
          idFormPendaftaranAffiliator,
          totalKomisi: 0,
          statusAffiliator: "Aktif",
        },
      });

      return affiliator;
    });

    return NextResponse.json(
      {
        message:
          "Selamat! Pendaftaran Affiliator berhasil dan status Anda langsung Aktif.",
        affiliator: result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_AFFILIATOR") {
      return NextResponse.json(
        { error: "Akun Anda sudah terdaftar sebagai affiliator." },
        { status: 409 }
      );
    }
    console.error("POST /api/affiliator/register error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pendaftaran affiliator." },
      { status: 500 }
    );
  }
}
