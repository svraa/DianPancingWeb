"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageSquare,
  Send,
  Loader2,
  AlertCircle,
  Pencil,
  Trash2,
  Check,
  X,
  CheckCircle2,
} from "lucide-react";
import { formatWaktuIndonesia } from "@/lib/format";
import type { FeedPostItem } from "@/components/community/CommunityFeedClient";
import {
  EditPostModal,
  DeletePostModal,
} from "@/components/community/PostManageModals";

export interface ReplyItem {
  idFormReply: string;
  idPostingan: string;
  idPelanggan: string;
  authorName: string;
  isiReply: string;
  tanggalReply: string;
  diubahPada: string | null;
}

export function PostDetailClient({
  initialPost,
  initialReplies,
  isLoggedIn,
  currentUserId,
  currentUserRole,
}: {
  initialPost: FeedPostItem;
  initialReplies: ReplyItem[];
  isLoggedIn: boolean;
  currentUserId: string | null;
  currentUserRole: "PELANGGAN" | "ADMIN" | null;
}) {
  const router = useRouter();
  const [post, setPost] = useState(initialPost);
  const [replies, setReplies] = useState<ReplyItem[]>(initialReplies);
  const [isiReply, setIsiReply] = useState("");
  const [liking, setLiking] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Edit & Delete states
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDeleteReply, setConfirmDeleteReply] =
    useState<ReplyItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  // Post Edit & Delete states
  const [editingPostOpen, setEditingPostOpen] = useState(false);
  const [confirmDeletePostOpen, setConfirmDeletePostOpen] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  const [postNotice, setPostNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isPostOwner = Boolean(currentUserId && post.idPelanggan === currentUserId);

  async function handleLike() {
    if (!isLoggedIn) {
      router.push(
        `/masuk?next=${encodeURIComponent(`/community/posts/${post.idPostingan}`)}`
      );
      return;
    }
    if (liking) return;
    setLiking(true);
    try {
      const res = await fetch(`/api/community/posts/${post.idPostingan}/like`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setPost((prev) => ({
          ...prev,
          likedByMe: Boolean(data.liked),
          jumlahLikes: Number(data.jumlahLikes),
        }));
      }
    } finally {
      setLiking(false);
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push(
        `/masuk?next=${encodeURIComponent(`/community/posts/${post.idPostingan}`)}`
      );
      return;
    }

    const clean = isiReply.trim();
    if (!clean) {
      setError("Isi balasan tidak boleh kosong.");
      return;
    }
    if (clean.length > 500) {
      setError("Isi balasan maksimal 500 karakter.");
      return;
    }

    setError(null);
    setSending(true);
    try {
      const res = await fetch(
        `/api/community/posts/${post.idPostingan}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isiReply: clean }),
        }
      );

      if (res.status === 401) {
        router.push(
          `/masuk?next=${encodeURIComponent(`/community/posts/${post.idPostingan}`)}`
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim balasan.");
        return;
      }

      setReplies((prev) => [...prev, data.reply as ReplyItem]);
      setPost((prev) => ({ ...prev, replyCount: prev.replyCount + 1 }));
      setIsiReply("");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat mengirim balasan.");
    } finally {
      setSending(false);
    }
  }

  function startEdit(r: ReplyItem) {
    setEditError(null);
    setListError(null);
    setEditingReplyId(r.idFormReply);
    setEditText(r.isiReply);
  }

  function cancelEdit() {
    setEditingReplyId(null);
    setEditText("");
    setEditError(null);
  }

  async function handleSaveEdit(replyId: string) {
    const clean = editText.trim();
    if (!clean) {
      setEditError("Isi balasan tidak boleh kosong.");
      return;
    }
    if (clean.length > 500) {
      setEditError("Isi balasan maksimal 500 karakter.");
      return;
    }

    setEditError(null);
    setSavingEdit(true);
    try {
      const res = await fetch(
        `/api/community/posts/${post.idPostingan}/replies/${replyId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isiReply: clean }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Gagal menyimpan perubahan balasan.");
        return;
      }

      const updated = data.reply as ReplyItem;
      setReplies((prev) =>
        prev.map((item) =>
          item.idFormReply === replyId ? updated : item
        )
      );
      setEditingReplyId(null);
      setEditText("");
      router.refresh();
    } catch {
      setEditError("Koneksi bermasalah saat menyimpan perubahan balasan.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteReply) return;
    const replyId = confirmDeleteReply.idFormReply;
    setListError(null);
    setDeletingId(replyId);
    try {
      const res = await fetch(
        `/api/community/posts/${post.idPostingan}/replies/${replyId}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setListError(data.error || "Gagal menghapus balasan.");
        setConfirmDeleteReply(null);
        return;
      }

      setReplies((prev) => prev.filter((item) => item.idFormReply !== replyId));
      setPost((prev) => ({
        ...prev,
        replyCount:
          typeof data.replyCount === "number"
            ? data.replyCount
            : Math.max(0, prev.replyCount - 1),
      }));
      if (editingReplyId === replyId) {
        cancelEdit();
      }
      setConfirmDeleteReply(null);
      router.refresh();
    } catch {
      setListError("Koneksi bermasalah saat menghapus balasan.");
      setConfirmDeleteReply(null);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleConfirmDeletePost() {
    if (deletingPost) return;
    setDeletingPost(true);
    setPostNotice(null);
    try {
      const res = await fetch(`/api/community/posts/${post.idPostingan}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setPostNotice({
          type: "error",
          text: data.error || "Gagal menghapus postingan.",
        });
        setConfirmDeletePostOpen(false);
        setDeletingPost(false);
        return;
      }
      router.push("/community?deleted=1");
    } catch {
      setPostNotice({
        type: "error",
        text: "Koneksi bermasalah saat menghapus postingan.",
      });
      setConfirmDeletePostOpen(false);
      setDeletingPost(false);
    }
  }

  return (
    <div className="space-y-6">
      {postNotice && (
        <div
          role={postNotice.type === "error" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            postNotice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {postNotice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{postNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setPostNotice(null)}
            aria-label="Tutup notifikasi"
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Post Card */}
      <article className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B2A3C] text-sm font-extrabold text-[#F7941D]">
              {post.authorName
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("")}
            </div>
            <div>
              <p className="text-sm font-bold text-[#0B2A3C]">{post.authorName}</p>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span>{formatWaktuIndonesia(post.tanggalPost)} WIB</span>
                {post.diubahPada && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                    diedit ({formatWaktuIndonesia(post.diubahPada)} WIB)
                  </span>
                )}
              </div>
            </div>
          </div>

          {isPostOwner && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPostNotice(null);
                  setEditingPostOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-3 py-1.5 text-xs font-semibold text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setPostNotice(null);
                  setConfirmDeletePostOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          )}
        </div>

        <h1 className="mt-4 text-xl font-extrabold text-[#0B2A3C] sm:text-2xl">
          {post.judul}
        </h1>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
          {post.konten}
        </p>

        {post.foto && (
          <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E2EFF4] bg-[#EAF4F8]">
            <Image
              src={post.foto}
              alt={post.judul}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={liking}
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              post.likedByMe
                ? "bg-rose-50 text-rose-600"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${
                post.likedByMe ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            {post.jumlahLikes} Suka
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <MessageSquare className="h-4 w-4 text-[#0E6B7B]" />
            {replies.length} Balasan
          </span>
        </div>
      </article>

      {/* Reply Form */}
      <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-[#0B2A3C]">
          Tulis Balasan
        </h2>

        {!isLoggedIn ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6FAFC] p-4">
            <p className="text-xs text-slate-600">
              Silakan masuk untuk membalas diskusi ini.
            </p>
            <Link
              href={`/masuk?next=${encodeURIComponent(`/community/posts/${post.idPostingan}`)}`}
              className="rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B5663]"
            >
              Masuk
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReply} className="mt-3 space-y-3">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <textarea
              rows={3}
              required
              maxLength={500}
              value={isiReply}
              onChange={(e) => setIsiReply(e.target.value)}
              placeholder="Tulis tanggapan, tips, atau pertanyaan Anda (maks. 500 karakter)..."
              className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                {isiReply.length}/500 karakter
              </span>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2 text-sm font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {sending ? "Mengirim..." : "Kirim Balasan"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Replies List */}
      <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-[#0B2A3C]">
          Balasan ({replies.length})
        </h2>

        {listError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
        )}

        {replies.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Belum ada balasan. Jadilah yang pertama menanggapi postingan ini!
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {replies.map((r) => {
              const isOwner = Boolean(
                currentUserId && r.idPelanggan === currentUserId
              );
              const canDelete = isOwner || currentUserRole === "ADMIN";
              const isEditing = editingReplyId === r.idFormReply;
              const isDeleting = deletingId === r.idFormReply;

              return (
                <div
                  key={r.idFormReply}
                  className="py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0B2A3C]">
                        {r.authorName}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatWaktuIndonesia(r.tanggalReply)} WIB
                      </span>
                      {r.diubahPada && (
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          (diedit {formatWaktuIndonesia(r.diubahPada)} WIB)
                        </span>
                      )}
                    </div>

                    {(isOwner || canDelete) && !isEditing && (
                      <div className="flex items-center gap-1.5">
                        {isOwner && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => startEdit(r)}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#CBDCE4] px-3 py-1.5 text-xs font-semibold text-[#0E6B7B] transition hover:bg-[#EAF4F8] disabled:opacity-50 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px]"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => {
                              setListError(null);
                              setConfirmDeleteReply(r);
                            }}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px]"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                            Hapus
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-[#CBE0EA] bg-[#F8FCFE] p-3">
                      {editError && (
                        <div
                          role="alert"
                          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{editError}</span>
                        </div>
                      )}
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          {editText.trim().length}/500 karakter
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={cancelEdit}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCE4] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2A3C] hover:bg-slate-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(r.idFormReply)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0E6B7B] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
                          >
                            {savingEdit ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            {savingEdit ? "Menyimpan..." : "Simpan"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">
                      {r.isiReply}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Confirmation Dialog for Deleting Reply */}
      {confirmDeleteReply && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B2A3C]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-reply-dialog-title"
        >
          <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-t-3xl border border-[#D4E4EC] bg-white p-6 shadow-2xl sm:rounded-2xl">
            <h3
              id="delete-reply-dialog-title"
              className="text-base font-extrabold text-[#0B2A3C]"
            >
              Hapus balasan ini?
            </h3>
            <p className="mt-2 line-clamp-3 rounded-xl bg-[#F6FAFC] p-3 text-xs text-slate-600">
              &ldquo;{confirmDeleteReply.isiReply}&rdquo;
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Balasan yang dihapus tidak dapat dikembalikan dan jumlah balasan
              akan berkurang.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDeleteReply(null)}
                className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-semibold text-[#0B2A3C] hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {deletingId ? "Menghapus..." : "Hapus Balasan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingPostOpen && (
        <EditPostModal
          post={post}
          onClose={() => setEditingPostOpen(false)}
          onSaved={(updated) => {
            setPost(updated);
            setEditingPostOpen(false);
            setPostNotice({
              type: "success",
              text: "Postingan berhasil diperbarui.",
            });
            router.refresh();
          }}
        />
      )}

      {confirmDeletePostOpen && (
        <DeletePostModal
          post={post}
          deleting={deletingPost}
          onCancel={() => setConfirmDeletePostOpen(false)}
          onConfirm={handleConfirmDeletePost}
        />
      )}
    </div>
  );
}
