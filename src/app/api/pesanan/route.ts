import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import {
  AFFILIATE_COOKIE_NAME,
  parseAffiliateCookie,
} from "@/lib/affiliate-config";
import {
  ONGKIR_FLAT,
  calculateAffiliateBuyerDiscount,
  calculateVoucherDiscount,
  generateVirtualAccountNumber,
} from "@/lib/shop";

interface RequestedVoucherInput {
  idVoucher: string;
  idFormRedeem: string | null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk melihat daftar pesanan." },
      { status: 401 }
    );
  }

  const orders = await prisma.formOrder.findMany({
    where: { idPelanggan: user.idPelanggan },
    include: {
      details: {
        include: { produk: true },
      },
      orderVouchers: {
        include: { voucher: true, redeemVoucher: true },
      },
      reviews: true,
    },
    orderBy: { tanggalPemesanan: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk membuat pesanan." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const alamatPengiriman = String(body?.alamatPengiriman ?? "").trim();
    const hasExplicitSelection = Array.isArray(body?.selectedCartItemIds);
    const selectedCartItemIds: string[] = hasExplicitSelection
      ? Array.from(
          new Set(
            body.selectedCartItemIds
              .map((id: unknown) => String(id ?? "").trim())
              .filter((id: string) => id.length > 0)
          )
        )
      : [];

    if (hasExplicitSelection && selectedCartItemIds.length === 0) {
      return NextResponse.json(
        {
          error:
            "Pilih minimal 1 produk di keranjang untuk melanjutkan checkout.",
        },
        { status: 400 }
      );
    }

    const requestedVouchers: RequestedVoucherInput[] = [];
    if (Array.isArray(body?.selectedVouchers)) {
      for (const raw of body.selectedVouchers) {
        const idVoucher = String(raw?.idVoucher ?? "").trim();
        const idFormRedeem = raw?.idFormRedeem
          ? String(raw.idFormRedeem).trim()
          : null;
        if (idVoucher) {
          requestedVouchers.push({ idVoucher, idFormRedeem });
        }
      }
    }

    if (requestedVouchers.length > 2) {
      return NextResponse.json(
        { error: "Maksimal hanya dapat menggunakan 2 voucher dalam satu pesanan." },
        { status: 400 }
      );
    }

    const uniqueIds = new Set(requestedVouchers.map((v) => v.idVoucher));
    if (uniqueIds.size !== requestedVouchers.length) {
      return NextResponse.json(
        { error: "Tidak boleh memilih voucher yang sama dua kali." },
        { status: 400 }
      );
    }

    if (alamatPengiriman.length < 10) {
      return NextResponse.json(
        { error: "Alamat pengiriman wajib diisi lengkap (minimal 10 karakter)." },
        { status: 400 }
      );
    }

    const createdOrder = await prisma.$transaction(async (tx) => {
      const totalCartCount = await tx.keranjangItem.count({
        where: { idPelanggan: user.idPelanggan },
      });

      if (totalCartCount === 0) {
        throw new Error("EMPTY_CART");
      }

      const cartItems = await tx.keranjangItem.findMany({
        where: hasExplicitSelection
          ? {
              idPelanggan: user.idPelanggan,
              idKeranjangItem: { in: selectedCartItemIds },
            }
          : {
              idPelanggan: user.idPelanggan,
              dipilih: true,
            },
        include: { produk: true },
      });

      if (cartItems.length === 0) {
        throw new Error("NO_SELECTED_ITEMS");
      }

      for (const item of cartItems) {
        if (item.produk.stok < item.qty) {
          throw new Error(
            `STOCK:${item.produk.namaProduk}:${item.produk.stok}`
          );
        }
      }

      const cookieStore = await cookies();
      const rawAff = cookieStore.get(AFFILIATE_COOKIE_NAME)?.value;
      const rawAffMap = parseAffiliateCookie(rawAff);
      const validAffMap: Record<string, string> = {};

      for (const item of cartItems) {
        const kode = rawAffMap[item.idProduk];
        if (!kode) continue;
        const tautan = await tx.tautanAfiliasi.findUnique({
          where: { urlTautan: kode },
          include: {
            affiliator: {
              include: { pendaftaran: { select: { idPelanggan: true } } },
            },
          },
        });
        if (
          tautan &&
          tautan.idProduk === item.idProduk &&
          tautan.affiliator.statusAffiliator === "Aktif" &&
          tautan.affiliator.pendaftaran.idPelanggan !== user.idPelanggan
        ) {
          validAffMap[item.idProduk] = kode;
        }
      }

      const affDiscount = calculateAffiliateBuyerDiscount(
        cartItems.map((i) => ({
          idProduk: i.idProduk,
          harga: i.produk.harga,
          qty: i.qty,
        })),
        validAffMap
      );

      const subtotalProduk = cartItems.reduce(
        (sum, item) => sum + item.produk.harga * item.qty,
        0
      );
      const ongkir = ONGKIR_FLAT;

      const validatedVouchers: Array<{
        idVoucher: string;
        idFormRedeem: string | null;
        tipeVoucher: string;
        nilaiPotongan: number;
      }> = [];

      const usedTypes = new Set<string>();
      const now = new Date();

      for (const reqV of requestedVouchers) {
        const voucher = await tx.voucher.findUnique({
          where: { idVoucher: reqV.idVoucher },
        });
        if (!voucher) {
          throw new Error("VOUCHER_NOT_FOUND");
        }

        const tipe =
          voucher.tipeVoucher === "ONGKIR" ||
          voucher.jenisDiskon === "GRATIS_ONGKIR" ||
          voucher.jenisDiskon === "ONGKIR"
            ? "ONGKIR"
            : "DISKON";

        if (usedTypes.has(tipe)) {
          throw new Error("DUPLICATE_VOUCHER_TYPE");
        }
        usedTypes.add(tipe);

        let verifiedRedeemId: string | null = null;
        if (voucher.perluRedeem) {
          const redeem = reqV.idFormRedeem
            ? await tx.formRedeemVoucher.findUnique({
                where: { idFormRedeem: reqV.idFormRedeem },
              })
            : await tx.formRedeemVoucher.findFirst({
                where: {
                  idPelanggan: user.idPelanggan,
                  idVoucher: voucher.idVoucher,
                },
              });

          if (
            !redeem ||
            redeem.idPelanggan !== user.idPelanggan ||
            redeem.idVoucher !== voucher.idVoucher
          ) {
            throw new Error("VOUCHER_NOT_OWNED");
          }

          if (redeem.statusPemakaian !== "Belum Dipakai") {
            throw new Error("VOUCHER_USED");
          }

          verifiedRedeemId = redeem.idFormRedeem;
        }

        const calc = calculateVoucherDiscount({
          subtotalProduk,
          ongkir,
          tipeVoucher: tipe,
          jenisDiskon: voucher.jenisDiskon,
          nilaiDiskon: voucher.nilaiDiskon,
          maksPotongan: voucher.maksPotongan,
          minimalBelanja: voucher.minimalBelanja,
          statusVoucher: voucher.statusVoucher,
          tanggalMulai: voucher.tanggalMulai,
          tanggalBerakhir: voucher.tanggalBerakhir,
          nowMs: now.getTime(),
        });

        if (!calc.eligible) {
          throw new Error(`VOUCHER_MIN:${voucher.kodeVoucher}: ${calc.reason}`);
        }

        validatedVouchers.push({
          idVoucher: voucher.idVoucher,
          idFormRedeem: verifiedRedeemId,
          tipeVoucher: tipe,
          nilaiPotongan: calc.discountAmount,
        });
      }

      const diskonVoucher = validatedVouchers
        .filter((v) => v.tipeVoucher === "DISKON")
        .reduce((sum, v) => sum + v.nilaiPotongan, 0);
      const potonganOngkir = validatedVouchers
        .filter((v) => v.tipeVoucher === "ONGKIR")
        .reduce((sum, v) => sum + v.nilaiPotongan, 0);

      const effectiveOngkirAfterVoucher = Math.max(0, ongkir - potonganOngkir);
      const effectiveSubtotalAfterVoucher = Math.max(
        0,
        subtotalProduk - diskonVoucher - affDiscount.discountAmount
      );
      const totalBayar = Math.max(
        0,
        effectiveSubtotalAfterVoucher + effectiveOngkirAfterVoucher
      );

      const idFormOrder = await generateId(ID_PREFIX.ORDER, tx);
      const virtualAccount = generateVirtualAccountNumber();

      const order = await tx.formOrder.create({
        data: {
          idFormOrder,
          idPelanggan: user.idPelanggan,
          totalBayar,
          statusPesanan: "Menunggu Pembayaran",
          virtualAccount,
          alamatPengiriman,
          ongkir,
        },
      });

      for (const vv of validatedVouchers) {
        const idOrderVoucher = await generateId(ID_PREFIX.ORDER_VOUCHER, tx);
        await tx.orderVoucher.create({
          data: {
            idOrderVoucher,
            idFormOrder: order.idFormOrder,
            idVoucher: vv.idVoucher,
            idFormRedeem: vv.idFormRedeem,
            nilaiPotongan: vv.nilaiPotongan,
          },
        });
      }

      for (const item of cartItems) {
        await tx.detailFormOrder.create({
          data: {
            idFormOrder: order.idFormOrder,
            idProduk: item.idProduk,
            qty: item.qty,
            subtotal: item.produk.harga * item.qty,
            custom: item.custom,
          },
        });
      }

      await tx.keranjangItem.deleteMany({
        where: {
          idPelanggan: user.idPelanggan,
          idKeranjangItem: {
            in: cartItems.map((item) => item.idKeranjangItem),
          },
        },
      });

      return order;
    });

    return NextResponse.json(
      {
        message:
          "Pesanan berhasil dibuat. Silakan selesaikan pembayaran Virtual Account.",
        order: createdOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "EMPTY_CART") {
      return NextResponse.json(
        { error: "Keranjang belanja Anda masih kosong." },
        { status: 400 }
      );
    }
    if (msg === "NO_SELECTED_ITEMS") {
      return NextResponse.json(
        {
          error:
            "Pilih minimal 1 produk di keranjang untuk melanjutkan checkout.",
        },
        { status: 400 }
      );
    }
    if (msg.startsWith("STOCK:")) {
      const [, nama, sisa] = msg.split(":");
      return NextResponse.json(
        { error: `Stok ${nama} tidak mencukupi (tersisa ${sisa} unit).` },
        { status: 400 }
      );
    }
    if (msg === "VOUCHER_NOT_FOUND") {
      return NextResponse.json(
        { error: "Voucher yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }
    if (msg === "DUPLICATE_VOUCHER_TYPE") {
      return NextResponse.json(
        {
          error:
            "Maksimal 1 voucher ongkir dan 1 voucher diskon dalam satu pesanan.",
        },
        { status: 400 }
      );
    }
    if (msg === "VOUCHER_NOT_OWNED") {
      return NextResponse.json(
        {
          error:
            "Voucher redeem tidak ditemukan di akun Anda. Silakan redeem di Beranda terlebih dahulu.",
        },
        { status: 400 }
      );
    }
    if (msg === "VOUCHER_USED") {
      return NextResponse.json(
        { error: "Voucher hasil redeem tersebut sudah pernah dipakai." },
        { status: 400 }
      );
    }
    if (msg.startsWith("VOUCHER_MIN:")) {
      return NextResponse.json(
        { error: msg.slice("VOUCHER_MIN:".length) },
        { status: 400 }
      );
    }

    console.error("POST /api/pesanan error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan. Silakan periksa data checkout Anda." },
      { status: 500 }
    );
  }
}
