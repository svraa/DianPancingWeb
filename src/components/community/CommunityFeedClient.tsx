"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageSquare,
  ImagePlus,
  Send,
  Loader2,
  AlertCircle,
  X,
  MessageCircle,
  Users,
  PlusCircle,
  Pencil,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { formatWaktuIndonesia } from "@/lib/format";
import {
  EditPostModal,
  DeletePostModal,
} from "@/components/community/PostManageModals";

export interface FeedPostItem {
  idPostingan: string;
  idPelanggan: string;
  judul: string;
  konten: string;
  foto: string | null;
  tanggalPost: string;
  diubahPada?: string | null;
  jumlahLikes: number;
  authorName: string;
  replyCount: number;
  likedByMe: boolean;
}

export interface CommunitySummaryItem {
  idCommunity: string;
  namaCommunity: string;
  deskripsi: string;
  jumlahAnggota: number;
  joined: boolean;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function CommunityFeedClient({
  initialPosts,
  initialHasMore,
  isLoggedIn,
  currentUserId,
  userName,
  communities,
  initialNotice = null,
}: {
  initialPosts: FeedPostItem[];
  initialHasMore: boolean;
  isLoggedIn: boolean;
  currentUserId: string | null;
  userName: string | null;
  communities: CommunitySummaryItem[];
  initialNotice?: string | null;
}) {
  const router = useRouter();
  const [posts, setPosts] = useState<FeedPostItem[]>(initialPosts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);

  // Composer state
  const [judul, setJudul] = useState("");
  const [konten, setKonten] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [likingId, setLikingId] = useState<string | null>(null);
  const [feedNotice, setFeedNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(() =>
    initialNotice ? { type: "success", text: initialNotice } : null
  );
  const [editingPost, setEditingPost] = useState<FeedPostItem | null>(null);
  const [confirmDeletePost, setConfirmDeletePost] =
    useState<FeedPostItem | null>(null);
  const [deletingPost, setDeletingPost] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/community/posts?offset=${posts.length}&limit=5`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.idPostingan));
          const incoming = (data.posts as FeedPostItem[]).filter(
            (p) => !existingIds.has(p.idPostingan)
          );
          return [...prev, ...incoming];
        });
        setHasMore(Boolean(data.hasMore));
      }
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, posts.length]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setComposerError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "community");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.status === 401) {
        router.push("/masuk?next=%2Fcommunity");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setComposerError(data.error || "Gagal mengunggah foto.");
        return;
      }
      setFoto(data.url);
    } catch {
      setComposerError("Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push("/masuk?next=%2Fcommunity");
      return;
    }

    setComposerError(null);
    setPublishing(true);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, konten, foto }),
      });

      if (res.status === 401) {
        router.push("/masuk?next=%2Fcommunity");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setComposerError(data.error || "Gagal mempublikasikan postingan.");
        return;
      }

      setPosts((prev) => [data.post as FeedPostItem, ...prev]);
      setJudul("");
      setKonten("");
      setFoto(null);
      setFeedNotice({
        type: "success",
        text: data.message || "Postingan berhasil dipublikasikan!",
      });
      router.refresh();
    } catch {
      setComposerError("Koneksi bermasalah saat mengirim postingan.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleConfirmDeletePost() {
    if (!confirmDeletePost || deletingPost) return;
    const targetId = confirmDeletePost.idPostingan;
    setDeletingPost(true);
    setFeedNotice(null);
    try {
      const res = await fetch(`/api/community/posts/${targetId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedNotice({
          type: "error",
          text: data.error || "Gagal menghapus postingan.",
        });
        setConfirmDeletePost(null);
        return;
      }
      setPosts((prev) => prev.filter((p) => p.idPostingan !== targetId));
      setConfirmDeletePost(null);
      setFeedNotice({
        type: "success",
        text: data.message || "Postingan berhasil dihapus.",
      });
      router.refresh();
    } catch {
      setFeedNotice({
        type: "error",
        text: "Koneksi bermasalah saat menghapus postingan.",
      });
      setConfirmDeletePost(null);
    } finally {
      setDeletingPost(false);
    }
  }

  async function handleToggleLike(idPostingan: string) {
    if (!isLoggedIn) {
      router.push("/masuk?next=%2Fcommunity");
      return;
    }
    if (likingId) return;
    setLikingId(idPostingan);
    try {
      const res = await fetch(`/api/community/posts/${idPostingan}/like`, {
        method: "POST",
      });
      if (res.status === 401) {
        router.push("/masuk?next=%2Fcommunity");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) =>
            p.idPostingan === idPostingan
              ? {
                  ...p,
                  likedByMe: Boolean(data.liked),
                  jumlahLikes: Number(data.jumlahLikes),
                }
              : p
          )
        );
      }
    } finally {
      setLikingId(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main X-Style Feed Column */}
      <div className="space-y-5 lg:col-span-8">
        {/* Top Bar with Chat Icon */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B2A3C] p-5 text-white shadow-sm">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
              Forum Pemancing Nusantara
            </span>
            <h1 className="mt-0.5 text-xl font-extrabold sm:text-2xl">
              Community Dian Pancing Solo
            </h1>
            <p className="mt-0.5 text-xs text-slate-200">
              Berbagi cerita spot, racikan umpan, dan diskusi perlengkapan pancing
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/community/chat"
              title="Buka Daftar & Chat Community"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat Community
            </Link>
          </div>
        </div>

        {/* Composer: Buat Postingan */}
        <section
          aria-label="Buat Postingan"
          className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs"
        >
          {!isLoggedIn ? (
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-[#0B2A3C]">
                  Ingin berbagi pengalaman mancing?
                </h2>
                <p className="text-xs text-slate-600">
                  Pengunjung dapat membaca feed secara bebas. Masuk untuk
                  membuat postingan, menyukai, membalas, atau ikut grup chat.
                </p>
              </div>
              <Link
                href="/masuk?next=%2Fcommunity"
                className="shrink-0 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
              >
                Masuk Sekarang
              </Link>
            </div>
          ) : (
            <form onSubmit={handlePublish} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E6B7B] text-xs font-extrabold text-white">
                  {initials(userName || "PM")}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B2A3C]">
                    Buat Postingan Baru
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Bagikan ke seluruh pemancing di feed umum
                  </p>
                </div>
              </div>

              {composerError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{composerError}</span>
                </div>
              )}

              <input
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Judul postingan (contoh: Strike Patin 4kg di Waduk Mulur!)"
                className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-semibold text-[#0B2A3C] placeholder:font-normal placeholder:text-slate-400 focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
              />

              <textarea
                rows={3}
                required
                minLength={5}
                value={konten}
                onChange={(e) => setKonten(e.target.value)}
                placeholder="Ceritakan teknik, ukuran senar, umpan yang dipakai, atau kondisi spot..."
                className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
              />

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
                    aria-label="Hapus foto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2 text-xs font-bold text-[#0B2A3C] transition hover:bg-[#EAF4F8]">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#0E6B7B]" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-[#0E6B7B]" />
                  )}
                  {uploading ? "Mengunggah..." : "Unggah Foto"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="submit"
                  disabled={publishing || uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#0B5663] disabled:opacity-60"
                >
                  {publishing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {publishing ? "Memposting..." : "Posting"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Feed Notification */}
        {feedNotice && (
          <div
            role={feedNotice.type === "error" ? "alert" : "status"}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
              feedNotice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedNotice.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedNotice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedNotice(null)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-1 hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Feed List */}
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-[#0B2A3C]">
              Belum ada postingan di feed komunitas.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const isPostOwner = Boolean(
                currentUserId && post.idPelanggan === currentUserId
              );
              return (
              <article
                key={post.idPostingan}
                className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs transition hover:border-[#0E6B7B]/40"
              >
                {/* Author Header */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B2A3C] text-xs font-extrabold text-[#F7941D]">
                      {initials(post.authorName)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0B2A3C]">
                        {post.authorName}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span>{formatWaktuIndonesia(post.tanggalPost)} WIB</span>
                        {post.diubahPada && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                            diedit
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
                          setFeedNotice(null);
                          setEditingPost(post);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBDCE4] px-2.5 py-1 text-xs font-semibold text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedNotice(null);
                          setConfirmDeletePost(post);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  )}
                </div>

                {/* Clickable Content -> Post Detail */}
                <Link
                  href={`/community/posts/${post.idPostingan}`}
                  className="mt-3 block group"
                >
                  <h2 className="text-base font-extrabold text-[#0B2A3C] group-hover:text-[#0E6B7B] sm:text-lg">
                    {post.judul}
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {post.konten}
                  </p>
                  {post.foto && (
                    <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E2EFF4] bg-[#EAF4F8]">
                      <Image
                        src={post.foto}
                        alt={post.judul}
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                </Link>

                {/* Actions: Like & Reply */}
                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    disabled={likingId === post.idPostingan}
                    onClick={() => handleToggleLike(post.idPostingan)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      post.likedByMe
                        ? "bg-rose-50 text-rose-600"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        post.likedByMe ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span>{post.jumlahLikes} Suka</span>
                  </button>

                  <Link
                    href={`/community/posts/${post.idPostingan}`}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-[#EAF4F8] hover:text-[#0E6B7B]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{post.replyCount} Balasan</span>
                  </Link>
                </div>
              </article>
              );
            })}

            {/* Infinite scroll sentinel & manual Load More */}
            <div ref={sentinelRef} className="py-2 text-center">
              {hasMore ? (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void loadMore()}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0E6B7B] bg-white px-5 py-2.5 text-sm font-bold text-[#0E6B7B] transition hover:bg-[#EAF4F8] disabled:opacity-60"
                >
                  {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loadingMore ? "Memuat postingan..." : "Muat Lebih Banyak"}
                </button>
              ) : (
                <p className="text-xs text-slate-500">
                  Semua postingan komunitas sudah ditampilkan.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar: Grup Community & Quick Actions */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="sticky top-24 space-y-4">
          <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#0E6B7B]" />
                <h2 className="text-base font-extrabold text-[#0B2A3C]">
                  Grup Community Chat
                </h2>
              </div>
              <Link
                href="/community/chat"
                className="text-xs font-bold text-[#0E6B7B] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Gabung grup berdasarkan kota atau teknik mancing favorit Anda.
            </p>

            <div className="mt-4 space-y-2.5">
              {communities.slice(0, 4).map((c) => (
                <Link
                  key={c.idCommunity}
                  href={c.joined ? `/community/chat/${c.idCommunity}` : "/community/chat"}
                  className="block rounded-xl border border-[#E2EFF4] bg-[#F8FCFE] p-3 transition hover:border-[#0E6B7B]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0B2A3C]">
                      {c.namaCommunity}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.joined
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {c.joined ? "Sudah Join" : "Belum Join"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-600">
                    {c.deskripsi}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#0E6B7B]">
                    {c.jumlahAnggota} anggota
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-4 grid gap-2">
              <Link
                href="/community/chat"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0E6B7B] py-2.5 text-xs font-bold text-white transition hover:bg-[#0B5663]"
              >
                <MessageCircle className="h-4 w-4" />
                Buka Daftar &amp; Chat Community
              </Link>
              <Link
                href="/community/chat?buat=1"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#CBDCE4] py-2.5 text-xs font-bold text-[#0B2A3C] transition hover:bg-slate-50"
              >
                <PlusCircle className="h-4 w-4 text-[#F7941D]" />
                Buat Community Baru
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={(updated) => {
            setPosts((prev) =>
              prev.map((p) =>
                p.idPostingan === updated.idPostingan ? updated : p
              )
            );
            setEditingPost(null);
            setFeedNotice({
              type: "success",
              text: "Postingan berhasil diperbarui.",
            });
            router.refresh();
          }}
        />
      )}

      {confirmDeletePost && (
        <DeletePostModal
          post={confirmDeletePost}
          deleting={deletingPost}
          onCancel={() => setConfirmDeletePost(null)}
          onConfirm={handleConfirmDeletePost}
        />
      )}
    </div>
  );
}
