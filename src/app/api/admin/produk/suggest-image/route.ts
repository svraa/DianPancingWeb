import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { suggestProductImageServer } from "@/lib/product-image-server";

export async function POST(request: Request) {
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
    const body = await request.json();
    const namaProduk = String(body?.namaProduk ?? "").trim();
    const kategori = String(body?.kategori ?? "Joran").trim();
    const deskripsiProduk = String(body?.deskripsiProduk ?? "").trim();

    const result = await suggestProductImageServer({
      namaProduk,
      kategori,
      deskripsiProduk,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Gagal menentukan gambar produk otomatis." },
      { status: 500 }
    );
  }
}
