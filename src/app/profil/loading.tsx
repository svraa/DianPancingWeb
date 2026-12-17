export default function ProfilLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-52 animate-pulse rounded-2xl bg-white lg:col-span-7" />
        <div className="h-52 animate-pulse rounded-2xl bg-white lg:col-span-5" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-white" />
      <div className="h-52 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}
