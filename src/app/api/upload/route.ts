import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { uploadImageFile } from "@/lib/upload";

const FOLDER_FALLBACKS: Record<string, string> = {
  reviews: "/images/review-placeholder.svg",
  community: "/images/community-spot.svg",
  chat: "/images/community-spot.svg",
  products: "/images/produk-joran.svg",
};

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk mengunggah gambar." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") ?? "reviews").trim();
    const folder = rawFolder in FOLDER_FALLBACKS ? rawFolder : "reviews";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    const result = await uploadImageFile(
      file,
      folder,
      FOLDER_FALLBACKS[folder]
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
