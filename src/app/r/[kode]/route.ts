import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AFFILIATE_COOKIE_MAX_AGE_SECONDS,
  AFFILIATE_COOKIE_NAME,
  parseAffiliateCookie,
} from "@/lib/affiliate-config";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ kode: string }> }
) {
  const { kode } = await context.params;
  const cleanKode = decodeURIComponent(kode).trim();

  const tautan = await prisma.tautanAfiliasi.findUnique({
    where: { urlTautan: cleanKode },
    include: {
      affiliator: {
        select: { statusAffiliator: true },
      },
    },
  });

  if (!tautan || tautan.affiliator.statusAffiliator !== "Aktif") {
    return NextResponse.redirect(new URL("/produk", request.url));
  }

  await prisma.tautanAfiliasi.update({
    where: { idTautanAfiliasi: tautan.idTautanAfiliasi },
    data: { jumlahKlik: { increment: 1 } },
  });

  const currentMap = parseAffiliateCookie(
    request.cookies.get(AFFILIATE_COOKIE_NAME)?.value
  );
  currentMap[tautan.idProduk] = tautan.urlTautan;

  const destination = new URL(`/produk/${tautan.idProduk}`, request.url);
  const response = NextResponse.redirect(destination);

  const isHttps =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ===
      "https" || request.nextUrl.protocol === "https:";

  response.cookies.set(AFFILIATE_COOKIE_NAME, JSON.stringify(currentMap), {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: AFFILIATE_COOKIE_MAX_AGE_SECONDS,
  });

  return response;
}
