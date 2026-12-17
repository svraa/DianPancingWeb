import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "dps_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export interface SessionPayload {
  idPelanggan: string;
  email: string;
  namaLengkap: string;
  role: "PELANGGAN" | "ADMIN";
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    "dian-pancing-solo-fallback-dev-secret-ubah-di-env-production";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    idPelanggan: payload.idPelanggan,
    email: payload.email,
    namaLengkap: payload.namaLengkap,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.idPelanggan)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.idPelanggan !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.namaLengkap !== "string" ||
      (payload.role !== "PELANGGAN" && payload.role !== "ADMIN")
    ) {
      return null;
    }
    return {
      idPelanggan: payload.idPelanggan,
      email: payload.email,
      namaLengkap: payload.namaLengkap,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

async function isHttpsRequest(): Promise<boolean> {
  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim() === "https";
  }
  const origin = hdrs.get("origin") ?? "";
  return origin.startsWith("https://");
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  const secure = await isHttpsRequest();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const secure = await isHttpsRequest();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  if (!session) return null;

  const user = await prisma.pelanggan.findUnique({
    where: { idPelanggan: session.idPelanggan },
    select: {
      idPelanggan: true,
      namaLengkap: true,
      email: true,
      nomorTelepon: true,
      role: true,
      pendaftaranAffiliator: {
        select: {
          affiliator: {
            select: {
              idAffiliator: true,
              statusAffiliator: true,
              totalKomisi: true,
            },
          },
        },
        take: 1,
      },
      _count: {
        select: {
          keranjangItems: true,
        },
      },
    },
  });

  if (!user) return null;

  const affiliator = user.pendaftaranAffiliator[0]?.affiliator ?? null;

  return {
    idPelanggan: user.idPelanggan,
    namaLengkap: user.namaLengkap,
    email: user.email,
    nomorTelepon: user.nomorTelepon,
    role: user.role,
    isAffiliator: Boolean(affiliator),
    affiliator,
    cartCount: user._count.keranjangItems,
  };
}

export async function requireAuth(nextPath?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const query = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/masuk${query}`);
  }
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk?next=%2Fadmin");
  }
  if (user.role !== "ADMIN") {
    redirect("/akses-ditolak");
  }
  return user;
}
