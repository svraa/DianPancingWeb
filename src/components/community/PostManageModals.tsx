"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, AlertCircle, Check, X, Trash2 } from "lucide-react";
import type { FeedPostItem } from "@/components/community/CommunityFeedClient";

export function EditPostModal({
  post,
  onClose,
  onSaved,
}: {
  post: FeedPostItem;
  onClose: () => void;
  onSaved: (updated: FeedPostItem) => void;
}) {
  const [judul, setJudul] = useState(post.judul);
  const [konten, setKonten] = useState(post.konten);
  const [foto, setFoto] = useState<string | null>(post.foto);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "community");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah foto.");
        return;
      }
      setFoto(data.url);
    } catch {
      setError("Koneksi bermasalah saat mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanJudul = judul.trim();
    const cleanKonten = konten.trim();

    if (cleanJudul.length < 3 || cleanJudul.length > 140) {
      setError("Judul postingan harus antara 3 hingga 140 karakter.");
      return;
    }
    if (cleanKonten.length < 5) {
      setError("Isi postingan minimal 5 karakter.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/community/posts/${post.idPostingan}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: cleanJudul,
          konten: cleanKonten,
          foto,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan perubahan postingan.");
        return;
      }
      onSaved(data.post as FeedPostItem);
    } catch {
      setError("Koneksi bermasalah saat menyimpan perubahan postingan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0B2A3C]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-post-dialog-title"
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#D4E4EC] bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2
            id="edit-post-dialog-title"
            className="text-base font-extrabold text-[#0B2A3C] sm:text-lg"
          >
            Edit Postingan
          </h2>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={onClose}
            aria-label="Tutup modal edit postingan"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="edit-post-judul"
              className="mb-1 block text-xs font-bold text-[#0B2A3C]"
            >
              Judul Postingan
            </label>
            <input
              id="edit-post-judul"
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-semibold text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-post-konten"
              className="mb-1 block text-xs font-bold text-[#0B2A3C]"
            >
              Isi Postingan
            </label>
            <textarea
              id="edit-post-konten"
              rows={4}
              required
              minLength={5}
              value={konten}
              onChange={(e) => setKonten(e.target.value)}
              className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
            />
          </div>

          {foto && (
            <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-[#D4E4EC] bg-[#EAF4F8]">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src={foto}
                  alt="Pratinjau foto postingan"
                  fill
                  sizes="384px"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => setFoto(null)}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B2A3C]/80 text-white hover:bg-[#0B2A3C]"
                aria-label="Hapus foto postingan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2A3C] transition hover:bg-[#EAF4F8]">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#0E6B7B]" />
              ) : (
                <ImagePlus className="h-4 w-4 text-[#0E6B7B]" />
              )}
              {uploading ? "Mengunggah..." : foto ? "Ganti Foto" : "Tambah Foto"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving || uploading}
                onClick={onClose}
                className="min-h-[40px] rounded-xl border border-[#CBDCE4] bg-white px-4 py-2 text-xs font-semibold text-[#0B2A3C] hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DeletePostModal({
  post,
  deleting,
  onCancel,
  onConfirm,
}: {
  post: FeedPostItem;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0B2A3C]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-post-dialog-title"
    >
      <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-t-3xl border border-[#D4E4EC] bg-white p-6 shadow-2xl sm:rounded-2xl">
        <h3
          id="delete-post-dialog-title"
          className="text-base font-extrabold text-[#0B2A3C]"
        >
          Hapus postingan ini?
        </h3>
        <p className="mt-2 line-clamp-2 rounded-xl bg-[#F6FAFC] p-3 text-xs font-semibold text-[#0B2A3C]">
          &ldquo;{post.judul}&rdquo;
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Postingan beserta seluruh balasan di dalamnya akan dihapus permanen.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="min-h-[40px] rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-semibold text-[#0B2A3C] hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            {deleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
