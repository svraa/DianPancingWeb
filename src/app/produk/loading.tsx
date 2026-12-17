export default function ProdukLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-32 animate-pulse rounded-2xl bg-[#0B2A3C]/20" />
      <div className="h-24 animate-pulse rounded-2xl bg-white" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div
            key={n}
            className="h-80 animate-pulse rounded-2xl border border-[#D4E4EC] bg-white"
          />
        ))}
      </div>
    </div>
  );
}
