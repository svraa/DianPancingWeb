import Image from "next/image";

export function BrandLogo({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const boxClass =
    size === "sm"
      ? "h-9 w-9 p-0.5 rounded-lg"
      : size === "lg"
        ? "h-16 w-16 p-1 rounded-2xl"
        : "h-11 w-11 p-0.5 rounded-xl";

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-white shadow-xs ring-1 ring-[#D4E4EC] ${boxClass}`}
    >
      <Image
        src="/images/logo-dian-pancing.jpeg"
        alt="Logo Resmi Dian Pancing Solo"
        fill
        sizes={size === "lg" ? "64px" : "44px"}
        className="object-contain"
        priority
      />
    </div>
  );
}
