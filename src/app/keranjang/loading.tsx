export default function KeranjangLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="h-28 animate-pulse rounded-2xl bg-white" />
          <div className="h-28 animate-pulse rounded-2xl bg-white" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-white lg:col-span-4" />
      </div>
    </div>
  );
}
