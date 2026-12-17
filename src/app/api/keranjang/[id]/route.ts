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

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Data pembaruan keranjang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.keranjangItem.findUnique({
      where: { idKeranjangItem: id },
      include: { produk: true },
    });

    if (!existing || existing.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 }
      );
    }

    const updateData: {
      qty?: number;
      dipilih?: boolean;
      custom?: string | null;
    } = {};

    if (body.qty !== undefined) {
      const qty = Number(body.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return NextResponse.json(
          { error: "Jumlah item minimal 1." },
          { status: 400 }
        );
      }
      if (qty > existing.produk.stok) {
        return NextResponse.json(
          {
            error: `Stok ${existing.produk.namaProduk} hanya tersisa ${existing.produk.stok} unit.`,
          },
          { status: 400 }
        );
      }
      updateData.qty = qty;
    }

    if (body.dipilih !== undefined) {
      if (typeof body.dipilih !== "boolean") {
        return NextResponse.json(
          { error: "Status pilihan item tidak valid." },
          { status: 400 }
        );
      }
      updateData.dipilih = body.dipilih;
    }

    if (body.custom !== undefined) {
      updateData.custom =
        typeof body.custom === "string" ? body.custom.trim() || null : null;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada perubahan yang dikirim." },
        { status: 400 }
      );
    }

    const updated = await prisma.keranjangItem.update({
      where: { idKeranjangItem: id },
      data: updateData,
      include: { produk: true },
    });

    return NextResponse.json({
      message: "Keranjang berhasil diperbarui.",
      item: updated,
    });
  } catch (error) {
    console.error("PATCH /api/keranjang/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui item keranjang." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

  try {
    const { id } = await context.params;
    const existing = await prisma.keranjangItem.findUnique({
      where: { idKeranjangItem: id },
    });

    if (!existing || existing.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.keranjangItem.delete({
      where: { idKeranjangItem: id },
    });

    return NextResponse.json({ message: "Item dihapus dari keranjang." });
  } catch (error) {
    console.error("DELETE /api/keranjang/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item keranjang." },
      { status: 500 }
    );
  }
}
