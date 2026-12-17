"use client";

import { Sparkles } from "lucide-react";

export function ReplayOnboardingButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("dps:open-onboarding"))}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#9AD3DF] transition hover:bg-white/20 hover:text-white"
    >
      <Sparkles className="h-3.5 w-3.5 text-[#F7941D]" />
      Putar Sambutan Maskot
    </button>
  );
}
