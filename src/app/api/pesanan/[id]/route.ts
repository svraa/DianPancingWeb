import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const order = await prisma.formOrder.findUnique({
    where: { idFormOrder: id },
    include: {
      details: { include: { produk: true } },
      orderVouchers: { include: { voucher: true, redeemVoucher: true } },
      reviews: true,
    },
  });

  if (
    !order ||
    (order.idPelanggan !== user.idPelanggan && user.role !== "ADMIN")
  ) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = String(body?.action ?? "");

    const order = await prisma.formOrder.findUnique({
      where: { idFormOrder: id },
    });

    if (
      !order ||
      (order.idPelanggan !== user.idPelanggan && user.role !== "ADMIN")
    ) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (action === "terima") {
      if (
        !["Dibayar", "Diproses", "Dikirim"].includes(order.statusPesanan)
      ) {
        return NextResponse.json(
          {
            error:
              "Pesanan hanya dapat ditandai diterima setelah pembayaran berhasil.",
          },
          { status: 400 }
        );
      }

      const updated = await prisma.formOrder.update({
        where: { idFormOrder: id },
        data: { statusPesanan: "Diterima" },
      });

      return NextResponse.json({
        message: "Terima kasih! Pesanan ditandai telah diterima.",
        order: updated,
      });
    }

    if (action === "batal") {
      if (order.statusPesanan !== "Menunggu Pembayaran") {
        return NextResponse.json(
          {
            error:
              "Hanya pesanan berstatus Menunggu Pembayaran yang dapat dibatalkan.",
          },
          { status: 400 }
        );
      }

      const updated = await prisma.formOrder.update({
        where: { idFormOrder: id },
        data: { statusPesanan: "Dibatalkan" },
      });

      return NextResponse.json({
        message: "Pesanan berhasil dibatalkan.",
        order: updated,
      });
    }

    return NextResponse.json(
      { error: "Aksi pesanan tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("PATCH /api/pesanan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
