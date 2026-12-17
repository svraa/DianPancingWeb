import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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
    const statusVoucher = String(body?.statusVoucher ?? "").trim();

    if (!["Aktif", "Nonaktif", "Kedaluwarsa"].includes(statusVoucher)) {
      return NextResponse.json(
        { error: "Status voucher tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.voucher.findUnique({
      where: { idVoucher: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Voucher tidak ditemukan." },
        { status: 404 }
      );
    }

    const updated = await prisma.voucher.update({
      where: { idVoucher: id },
      data: { statusVoucher },
      include: { _count: { select: { redeems: true } } },
    });

    return NextResponse.json({
      message: `Status voucher ${updated.kodeVoucher} diubah menjadi ${statusVoucher}.`,
      voucher: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/voucher/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status voucher." },
      { status: 500 }
    );
  }
}
