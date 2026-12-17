export default function ProdukDetailLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-8 rounded-2xl bg-white p-8 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200 lg:col-span-5" />
        <div className="space-y-4 lg:col-span-7">
          <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-1/3 animate-pulse rounded bg-slate-200" />
          <div className="h-24 animate-pulse rounded bg-slate-100" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
