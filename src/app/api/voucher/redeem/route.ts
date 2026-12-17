import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk me-redeem voucher." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const idVoucher = String(body?.idVoucher ?? "").trim();
    const kodeVoucher = String(body?.kodeVoucher ?? "").trim().toUpperCase();

    if (!idVoucher && !kodeVoucher) {
      return NextResponse.json(
        { error: "Pilih voucher yang ingin di-redeem." },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.findFirst({
      where: idVoucher ? { idVoucher } : { kodeVoucher },
    });

    if (!voucher) {
      return NextResponse.json(
        { error: "Voucher tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!voucher.perluRedeem) {
      return NextResponse.json(
        {
          error:
            "Voucher bawaan web ini tidak perlu di-redeem dan bisa langsung dipilih di Keranjang atau Checkout.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    if (
      voucher.statusVoucher !== "Aktif" ||
      voucher.tanggalBerakhir.getTime() < now.getTime()
    ) {
      return NextResponse.json(
        { error: "Voucher sudah kedaluwarsa atau tidak aktif." },
        { status: 400 }
      );
    }

    if (voucher.tanggalMulai.getTime() > now.getTime()) {
      return NextResponse.json(
        { error: "Periode promo voucher belum dimulai." },
        { status: 400 }
      );
    }

    const existing = await prisma.formRedeemVoucher.findFirst({
      where: {
        idPelanggan: user.idPelanggan,
        idVoucher: voucher.idVoucher,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Anda sudah pernah me-redeem voucher ini." },
        { status: 409 }
      );
    }

    const redeem = await prisma.$transaction(async (tx) => {
      const idFormRedeem = await generateId(ID_PREFIX.REDEEM, tx);
      return tx.formRedeemVoucher.create({
        data: {
          idFormRedeem,
          idPelanggan: user.idPelanggan,
          idVoucher: voucher.idVoucher,
          statusPemakaian: "Belum Dipakai",
          tanggalPakai: null,
        },
        include: {
          voucher: true,
        },
      });
    });

    return NextResponse.json(
      {
        message: `Voucher ${voucher.kodeVoucher} berhasil di-redeem dan masuk ke Voucher Saya!`,
        redeem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/voucher/redeem error:", error);
    return NextResponse.json(
      { error: "Gagal memproses redeem voucher." },
      { status: 500 }
    );
  }
}
