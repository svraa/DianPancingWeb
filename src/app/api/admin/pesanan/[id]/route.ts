import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/shop";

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
  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const statusPesanan = String(body?.statusPesanan ?? "").trim();

    if (!(ORDER_STATUSES as readonly string[]).includes(statusPesanan)) {
      return NextResponse.json(
        { error: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.formOrder.findUnique({
      where: { idFormOrder: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const updated = await prisma.formOrder.update({
      where: { idFormOrder: id },
      data: { statusPesanan },
    });

    return NextResponse.json({
      message: `Status pesanan ${id} diubah menjadi "${statusPesanan}".`,
      order: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/pesanan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah status pesanan." },
      { status: 500 }
    );
  }
}
