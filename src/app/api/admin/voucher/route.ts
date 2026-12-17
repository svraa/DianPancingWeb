import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

async function ensureAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Akses ditolak. Khusus Admin." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function GET() {
  const guard = await ensureAdmin();
  if (guard.error) return guard.error;

  const vouchers = await prisma.voucher.findMany({
    include: {
      _count: { select: { redeems: true, orderVouchers: true } },
    },
    orderBy: [{ statusVoucher: "asc" }, { tanggalBerakhir: "desc" }],
  });

  return NextResponse.json({ vouchers });
}

export async function POST(request: Request) {
  const guard = await ensureAdmin();
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const namaVoucher = String(body?.namaVoucher ?? "").trim();
    const kodeVoucher = String(body?.kodeVoucher ?? "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    const tipeVoucher = String(body?.tipeVoucher ?? "DISKON")
      .trim()
      .toUpperCase();
    const jenisDiskon = String(body?.jenisDiskon ?? "")
      .trim()
      .toUpperCase();
    const nilaiDiskonRaw = Number(body?.nilaiDiskon ?? 0);
    const maksPotonganRaw =
      body?.maksPotongan !== undefined &&
      body?.maksPotongan !== null &&
      body?.maksPotongan !== ""
        ? Number(body.maksPotongan)
        : null;
    const minimalBelanja = Number(body?.minimalBelanja ?? 0);
    const perluRedeem = body?.perluRedeem !== false;
    const tanggalMulai = new Date(String(body?.tanggalMulai ?? ""));
    const tanggalBerakhir = new Date(String(body?.tanggalBerakhir ?? ""));
    const statusVoucher =
      String(body?.statusVoucher ?? "Aktif").trim() || "Aktif";

    if (namaVoucher.length < 3) {
      return NextResponse.json(
        { error: "Nama voucher minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (!/^[A-Z0-9_-]{3,24}$/.test(kodeVoucher)) {
      return NextResponse.json(
        {
          error:
            "Kode voucher harus 3–24 karakter huruf kapital/angka tanpa spasi.",
        },
        { status: 400 }
      );
    }

    if (!["DISKON", "ONGKIR"].includes(tipeVoucher)) {
      return NextResponse.json(
        { error: "Tipe voucher harus DISKON atau ONGKIR." },
        { status: 400 }
      );
    }

    if (!["PERSEN", "NOMINAL", "GRATIS_ONGKIR"].includes(jenisDiskon)) {
      return NextResponse.json(
        { error: "Jenis diskon harus PERSEN, NOMINAL, atau GRATIS_ONGKIR." },
        { status: 400 }
      );
    }

    if (jenisDiskon === "GRATIS_ONGKIR" && tipeVoucher !== "ONGKIR") {
      return NextResponse.json(
        {
          error: "Jenis GRATIS_ONGKIR hanya berlaku untuk Tipe Voucher ONGKIR.",
        },
        { status: 400 }
      );
    }

    const nilaiDiskon =
      jenisDiskon === "GRATIS_ONGKIR" ? 0 : Math.floor(nilaiDiskonRaw);

    if (
      jenisDiskon !== "GRATIS_ONGKIR" &&
      (!Number.isInteger(nilaiDiskon) || nilaiDiskon <= 0)
    ) {
      return NextResponse.json(
        { error: "Nilai diskon harus lebih besar dari 0." },
        { status: 400 }
      );
    }

    if (jenisDiskon === "PERSEN" && nilaiDiskon > 100) {
      return NextResponse.json(
        { error: "Diskon persen maksimal 100%." },
        { status: 400 }
      );
    }

    if (
      maksPotonganRaw !== null &&
      (!Number.isInteger(maksPotonganRaw) || maksPotonganRaw <= 0)
    ) {
      return NextResponse.json(
        { error: "Maksimal potongan harus berupa angka bulat positif." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(minimalBelanja) || minimalBelanja < 0) {
      return NextResponse.json(
        { error: "Minimal belanja tidak boleh negatif." },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(tanggalMulai.getTime()) ||
      Number.isNaN(tanggalBerakhir.getTime())
    ) {
      return NextResponse.json(
        { error: "Tanggal mulai dan tanggal berakhir wajib valid." },
        { status: 400 }
      );
    }

    if (tanggalBerakhir.getTime() <= tanggalMulai.getTime()) {
      return NextResponse.json(
        { error: "Tanggal berakhir harus setelah tanggal mulai." },
        { status: 400 }
      );
    }

    const existing = await prisma.voucher.findUnique({
      where: { kodeVoucher },
      select: { idVoucher: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Kode voucher "${kodeVoucher}" sudah terdaftar.` },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const idVoucher = await generateId(ID_PREFIX.VOUCHER, tx);
      return tx.voucher.create({
        data: {
          idVoucher,
          kodeVoucher,
          namaVoucher,
          tipeVoucher,
          jenisDiskon,
          nilaiDiskon,
          maksPotongan: jenisDiskon === "PERSEN" ? maksPotonganRaw : null,
          minimalBelanja,
          perluRedeem,
          tanggalMulai,
          tanggalBerakhir,
          statusVoucher,
        },
        include: {
          _count: { select: { redeems: true, orderVouchers: true } },
        },
      });
    });

    return NextResponse.json(
      {
        message: `Voucher ${created.kodeVoucher} berhasil ditambahkan.`,
        voucher: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/voucher error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan voucher baru." },
      { status: 500 }
    );
  }
}
