import { put } from "@vercel/blob";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

export async function uploadImageFile(
  file: File,
  folder = "uploads",
  fallbackUrl = "/images/review-placeholder.svg"
): Promise<{ url: string; isFallback: boolean }> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Format file harus berupa JPG, PNG, WEBP, atau GIF.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 4 MB.");
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return {
      url: fallbackUrl,
      isFallback: true,
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const blob = await put(`${folder}/${Date.now()}-${safeName}`, file, {
    access: "public",
    token,
  });

  return {
    url: blob.url,
    isFallback: false,
  };
}
