import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { recordAffiliateConversion } from "@/lib/affiliate-server";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const idFormOrder = String(body?.idFormOrder ?? "").trim();
    const virtualAccount = body?.virtualAccount
      ? String(body.virtualAccount).trim()
      : null;

    if (!idFormOrder) {
      return NextResponse.json(
        { error: "ID pesanan wajib disertakan." },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.formOrder.findUnique({
        where: { idFormOrder },
        include: {
          details: { include: { produk: true } },
          orderVouchers: true,
        },
      });

      if (
        !order ||
        (order.idPelanggan !== user.idPelanggan && user.role !== "ADMIN")
      ) {
        throw new Error("NOT_FOUND");
      }

      if (order.statusPesanan !== "Menunggu Pembayaran") {
        throw new Error("INVALID_STATUS");
      }

      if (virtualAccount && virtualAccount !== order.virtualAccount) {
        throw new Error("VA_MISMATCH");
      }

      // Kurangi stok secara atomik untuk setiap produk di pesanan
      for (const item of order.details) {
        const res = await tx.produkAlatPancing.updateMany({
          where: {
            idProduk: item.idProduk,
            stok: { gte: item.qty },
          },
          data: {
            stok: { decrement: item.qty },
          },
        });

        if (res.count === 0) {
          throw new Error(`STOCK_OUT:${item.produk.namaProduk}`);
        }
      }

      // Tandai voucher hasil redeem yang dipakai sebagai Terpakai + isi tanggalPakai
      // Voucher bawaan (idFormRedeem = null) tidak berubah
      for (const ov of order.orderVouchers) {
        if (ov.idFormRedeem) {
          await tx.formRedeemVoucher.update({
            where: { idFormRedeem: ov.idFormRedeem },
            data: {
              statusPemakaian: "Terpakai",
              tanggalPakai: new Date(),
            },
          });
        }
      }

      return tx.formOrder.update({
        where: { idFormOrder: order.idFormOrder },
        data: { statusPesanan: "Dibayar" },
      });
    });

    // Hook pencatatan konversi afiliasi (disiapkan untuk Bagian 4)
    await recordAffiliateConversion(updatedOrder);

    return NextResponse.json({
      message: "Pembayaran Virtual Account berhasil dikonfirmasi!",
      order: updatedOrder,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "INVALID_STATUS") {
      return NextResponse.json(
        { error: "Pesanan tidak berada dalam status Menunggu Pembayaran." },
        { status: 400 }
      );
    }
    if (msg === "VA_MISMATCH") {
      return NextResponse.json(
        { error: "Nomor Virtual Account tidak sesuai dengan pesanan." },
        { status: 400 }
      );
    }
    if (msg.startsWith("STOCK_OUT:")) {
      const nama = msg.slice("STOCK_OUT:".length);
      return NextResponse.json(
        { error: `Stok ${nama} tidak mencukupi untuk menyelesaikan pembayaran.` },
        { status: 400 }
      );
    }

    console.error("POST /api/webhooks/virtual-account error:", error);
    return NextResponse.json(
      { error: "Gagal memproses simulasi pembayaran Virtual Account." },
      { status: 500 }
    );
  }
}
