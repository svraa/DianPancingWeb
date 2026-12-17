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
    const body = await request.json();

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

    const qty =
      body?.qty !== undefined ? Number(body.qty) : existing.qty;
    const dipilih =
      typeof body?.dipilih === "boolean" ? body.dipilih : existing.dipilih;
    const custom =
      typeof body?.custom === "string"
        ? body.custom.trim() || null
        : existing.custom;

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

    const updated = await prisma.keranjangItem.update({
      where: { idKeranjangItem: id },
      data: { qty, dipilih, custom },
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
