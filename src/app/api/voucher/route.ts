import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getSelectableVouchersForUser } from "@/lib/voucher-server";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "1";
    const selectable = searchParams.get("selectable") === "1";

    if (selectable) {
      if (!user) {
        return NextResponse.json(
          { error: "Silakan masuk untuk melihat voucher yang dapat dipakai." },
          { status: 401 }
        );
      }
      const items = await getSelectableVouchersForUser(user.idPelanggan);
      return NextResponse.json({ selectableVouchers: items });
    }

    if (mine) {
      if (!user) {
        return NextResponse.json(
          { error: "Silakan masuk untuk melihat voucher Anda." },
          { status: 401 }
        );
      }

      const myVouchers = await prisma.formRedeemVoucher.findMany({
        where: { idPelanggan: user.idPelanggan },
        include: { voucher: true },
        orderBy: { tanggalRedeem: "desc" },
      });

      return NextResponse.json({ redeems: myVouchers });
    }

    // Modal Redeem hanya menampilkan voucher yang perluRedeem = true
    const now = new Date();
    const [vouchers, userRedeems] = await Promise.all([
      prisma.voucher.findMany({
        where: { perluRedeem: true },
        orderBy: [{ statusVoucher: "asc" }, { tanggalBerakhir: "asc" }],
      }),
      user
        ? prisma.formRedeemVoucher.findMany({
            where: { idPelanggan: user.idPelanggan },
            select: {
              idFormRedeem: true,
              idVoucher: true,
              statusPemakaian: true,
              tanggalRedeem: true,
              tanggalPakai: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const redeemMap = new Map(userRedeems.map((r) => [r.idVoucher, r]));

    const mapped = vouchers.map((v) => {
      const redeem = redeemMap.get(v.idVoucher) ?? null;
      const isExpired =
        v.statusVoucher !== "Aktif" ||
        v.tanggalBerakhir.getTime() < now.getTime() ||
        v.tanggalMulai.getTime() > now.getTime();
      return {
        ...v,
        isExpired,
        alreadyRedeemed: Boolean(redeem),
        redeemStatus: redeem?.statusPemakaian ?? null,
        idFormRedeem: redeem?.idFormRedeem ?? null,
      };
    });

    return NextResponse.json({ vouchers: mapped });
  } catch (error) {
    console.error("GET /api/voucher error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar voucher." },
      { status: 500 }
    );
  }
}
