import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import { KATEGORI_LIST } from "@/lib/shop";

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

    const existing = await prisma.produkAlatPancing.findUnique({
      where: { idProduk: id },
      include: { detailKategori: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    // Mode 1: Tambah stok cepat
    if (body?.tambahStok !== undefined) {
      const tambahStok = Number(body.tambahStok);
      if (!Number.isInteger(tambahStok) || tambahStok < 1) {
        return NextResponse.json(
          { error: "Jumlah penambahan stok minimal 1 unit." },
          { status: 400 }
        );
      }

      const updated = await prisma.produkAlatPancing.update({
        where: { idProduk: id },
        data: { stok: { increment: tambahStok } },
        include: { detailKategori: true },
      });

      return NextResponse.json({
        message: `Stok ${updated.namaProduk} bertambah +${tambahStok} menjadi ${updated.stok} unit.`,
        product: updated,
      });
    }

    // Mode 2: Edit produk & detail kategori
    const namaProduk = String(
      body?.namaProduk ?? existing.namaProduk
    ).trim();
    const kategori = String(body?.kategori ?? existing.kategori).trim();
    const harga =
      body?.harga !== undefined ? Number(body.harga) : existing.harga;
    const stok = body?.stok !== undefined ? Number(body.stok) : existing.stok;
    const deskripsiProduk = String(
      body?.deskripsiProduk ?? existing.deskripsiProduk
    ).trim();
    const gambar =
      String(body?.gambar ?? existing.gambar).trim() || existing.gambar;
    const jenisAlat =
      body?.jenisAlat !== undefined
        ? String(body.jenisAlat).trim() || null
        : existing.detailKategori?.jenisAlat ?? null;
    const jenisUmpan =
      body?.jenisUmpan !== undefined
        ? String(body.jenisUmpan).trim() || null
        : existing.detailKategori?.jenisUmpan ?? null;
    const statusKategori = String(
      body?.statusKategori ??
        existing.detailKategori?.statusKategori ??
        "Aktif"
    ).trim();
    const deskripsiKategori = String(
      body?.deskripsiKategori ??
        existing.detailKategori?.deskripsiKategori ??
        `Kategori ${kategori}`
    ).trim();

    if (namaProduk.length < 3) {
      return NextResponse.json(
        { error: "Nama produk minimal 3 karakter." },
        { status: 400 }
      );
    }
    if (!(KATEGORI_LIST as readonly string[]).includes(kategori)) {
      return NextResponse.json(
        { error: "Kategori produk tidak valid." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(harga) || harga < 1000) {
      return NextResponse.json(
        { error: "Harga produk minimal Rp1.000." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(stok) || stok < 0) {
      return NextResponse.json(
        { error: "Stok tidak boleh negatif." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.produkAlatPancing.update({
        where: { idProduk: id },
        data: {
          namaProduk,
          kategori,
          harga,
          stok,
          deskripsiProduk,
          gambar,
        },
      });

      if (existing.detailKategori) {
        await tx.detailKategoriProduk.update({
          where: { idProduk: id },
          data: {
            namaKategori: kategori,
            deskripsiKategori,
            jenisAlat,
            jenisUmpan,
            statusKategori,
          },
        });
      } else {
        const idKategori = await generateId(ID_PREFIX.KATEGORI, tx);
        await tx.detailKategoriProduk.create({
          data: {
            idKategori,
            namaKategori: kategori,
            deskripsiKategori,
            jenisAlat,
            jenisUmpan,
            statusKategori,
            idProduk: id,
          },
        });
      }

      return tx.produkAlatPancing.findUnique({
        where: { idProduk: id },
        include: { detailKategori: true },
      });
    });

    return NextResponse.json({
      message: `Produk "${namaProduk}" berhasil diperbarui.`,
      product: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/produk/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}
