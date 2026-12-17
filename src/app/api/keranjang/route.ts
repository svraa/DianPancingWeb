import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk melihat keranjang." },
      { status: 401 }
    );
  }

  const items = await prisma.keranjangItem.findMany({
    where: { idPelanggan: user.idPelanggan },
    include: {
      produk: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const subtotal = items
    .filter((item) => item.dipilih)
    .reduce((sum, item) => sum + item.produk.harga * item.qty, 0);

  return NextResponse.json({ items, subtotal });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menambahkan ke keranjang." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const idProduk = String(body?.idProduk ?? "").trim();
    const qty = Number(body?.qty ?? 1);
    const customInput =
      typeof body?.custom === "string" ? body.custom.trim() : undefined;

    if (!idProduk) {
      return NextResponse.json(
        { error: "Produk tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(qty) || qty < 1) {
      return NextResponse.json(
        { error: "Jumlah pembelian minimal 1." },
        { status: 400 }
      );
    }

    const produk = await prisma.produkAlatPancing.findUnique({
      where: { idProduk },
    });

    if (!produk) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    if (produk.stok <= 0) {
      return NextResponse.json(
        { error: "Stok produk sedang habis." },
        { status: 400 }
      );
    }

    const existing = await prisma.keranjangItem.findUnique({
      where: {
        idPelanggan_idProduk: {
          idPelanggan: user.idPelanggan,
          idProduk,
        },
      },
    });

    const nextQty = (existing?.qty ?? 0) + qty;
    if (nextQty > produk.stok) {
      return NextResponse.json(
        {
          error: `Stok ${produk.namaProduk} hanya tersisa ${produk.stok} unit.`,
        },
        { status: 400 }
      );
    }

    const saved = await prisma.$transaction(async (tx) => {
      if (existing) {
        return tx.keranjangItem.update({
          where: { idKeranjangItem: existing.idKeranjangItem },
          data: {
            qty: nextQty,
            dipilih: true,
            ...(customInput !== undefined
              ? { custom: customInput || null }
              : {}),
          },
          include: { produk: true },
        });
      }

      const idKeranjangItem = await generateId(ID_PREFIX.KERANJANG, tx);
      return tx.keranjangItem.create({
        data: {
          idKeranjangItem,
          idPelanggan: user.idPelanggan,
          idProduk,
          qty: nextQty,
          dipilih: true,
          custom: customInput ? customInput : null,
        },
        include: { produk: true },
      });
    });

    return NextResponse.json(
      {
        message: `${produk.namaProduk} ditambahkan ke keranjang.`,
        item: saved,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan produk ke keranjang." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (typeof body?.selectAll === "boolean") {
      await prisma.keranjangItem.updateMany({
        where: { idPelanggan: user.idPelanggan },
        data: { dipilih: body.selectAll },
      });
    } else if (Array.isArray(body?.selectedIds)) {
      const selectedIds = body.selectedIds
        .map((id: unknown) => String(id ?? "").trim())
        .filter(Boolean);

      await prisma.$transaction(async (tx) => {
        await tx.keranjangItem.updateMany({
          where: { idPelanggan: user.idPelanggan },
          data: { dipilih: false },
        });
        if (selectedIds.length > 0) {
          await tx.keranjangItem.updateMany({
            where: {
              idPelanggan: user.idPelanggan,
              idKeranjangItem: { in: selectedIds },
            },
            data: { dipilih: true },
          });
        }
      });
    } else {
      return NextResponse.json(
        { error: "Permintaan pembaruan pilihan keranjang tidak valid." },
        { status: 400 }
      );
    }

    const items = await prisma.keranjangItem.findMany({
      where: { idPelanggan: user.idPelanggan },
      include: { produk: true },
      orderBy: { updatedAt: "desc" },
    });

    const subtotal = items
      .filter((item) => item.dipilih)
      .reduce((sum, item) => sum + item.produk.harga * item.qty, 0);

    return NextResponse.json({
      message: "Pilihan produk di keranjang diperbarui.",
      items,
      subtotal,
    });
  } catch (error) {
    console.error("PATCH /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pilihan keranjang." },
      { status: 500 }
    );
  }
}
