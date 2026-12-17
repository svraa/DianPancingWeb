import Image from "next/image";

export function MascotFish({
  className = "h-28 w-40",
  mood = "happy",
}: {
  className?: string;
  mood?: "happy" | "confused" | "swimming";
}) {
  const animClass =
    mood === "swimming"
      ? "animate-chibi-float"
      : mood === "confused"
        ? "animate-fish-sad"
        : "animate-chibi-float";

  return (
    <div
      className={`relative inline-flex items-center justify-center ${animClass} ${className}`}
    >
      <Image
        src="/images/cutey-fish.png"
        alt="Maskot CuteyFish Dian Pancing Solo"
        fill
        sizes="192px"
        className="object-contain drop-shadow-md"
      />
      {mood === "confused" && (
        <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#F7941D] text-sm font-extrabold text-white shadow">
          ?
        </span>
      )}
    </div>
  );
}
