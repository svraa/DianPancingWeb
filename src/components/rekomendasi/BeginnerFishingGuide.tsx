"use client";

import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ShieldAlert,
  Leaf,
  CheckCircle2,
} from "lucide-react";
import {
  BEGINNER_FISHING_GUIDE_STEPS,
  SAFETY_AND_ENVIRONMENT_NOTES,
} from "@/lib/fishing-guide-data";

export function BeginnerFishingGuide({
  pengalaman,
}: {
  pengalaman: string;
}) {
  const isBeginnerTier =
    pengalaman === "Pemula" || pengalaman === "Butuh Bimbingan";

  const [sectionOpen, setSectionOpen] = useState(isBeginnerTier);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  function toggleCompleted(stepNum: number) {
    setCompletedSteps((prev) =>
      prev.includes(stepNum)
        ? prev.filter((s) => s !== stepNum)
        : [...prev, stepNum]
    );
  }

  return (
    <section
      aria-labelledby="panduan-pemula-heading"
      className="overflow-hidden rounded-2xl border border-[#CBE0EA] bg-[#F6FBFE] shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEAF0] bg-gradient-to-r from-[#0B2A3C] to-[#0E6B7B] px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7941D] text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9AD3DF]">
              {isBeginnerTier
                ? `Disarankan Khusus untuk Level ${pengalaman}`
                : `Materi Tambahan Opsional (Level ${pengalaman})`}
            </p>
            <h3
              id="panduan-pemula-heading"
              className="text-base font-extrabold sm:text-lg"
            >
              Panduan Memancing untuk Pemula
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSectionOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25"
        >
          {sectionOpen ? (
            <>
              Tutup Panduan <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Buka Panduan (9 Langkah) <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {sectionOpen && (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Ikuti 9 langkah bertahap di bawah ini agar sesi mancing pertama Anda
              nyaman, aman, dan menyenangkan.
            </span>
            <span className="rounded-full bg-white px-3 py-1 font-bold text-[#0E6B7B] ring-1 ring-[#D4E4EC]">
              Progres: {completedSteps.length}/
              {BEGINNER_FISHING_GUIDE_STEPS.length} langkah dipahami
            </span>
          </div>

          <div className="space-y-2.5">
            {BEGINNER_FISHING_GUIDE_STEPS.map((step) => {
              const isOpen = activeStep === step.stepNumber;
              const isDone = completedSteps.includes(step.stepNumber);
              return (
                <div
                  key={step.stepNumber}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? "border-[#0E6B7B] bg-white shadow-xs"
                      : "border-[#DCEAF0] bg-white/85 hover:border-[#0E6B7B]/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStep(isOpen ? 0 : step.stepNumber)
                    }
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isDone
                            ? "bg-emerald-600 text-white"
                            : isOpen
                              ? "bg-[#F7941D] text-white"
                              : "bg-[#EAF4F8] text-[#0B2A3C]"
                        }`}
                      >
                        {isDone ? "✓" : step.stepNumber}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[#0B2A3C]">
                          {step.stepNumber}. {step.judul}
                        </p>
                        <p className="text-xs text-slate-500">
                          {step.ringkasan}
                        </p>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#0E6B7B]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-3 border-t border-slate-100 bg-[#FBFEFF] px-4 py-4 text-sm text-slate-700">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#EAF4F8] px-3 py-1 text-[11px] font-bold text-[#0E6B7B]">
                          Ilustrasi Konsep: {step.ilustrasiLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCompleted(step.stepNumber)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            isDone
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isDone ? "Sudah Paham" : "Tandai Paham"}
                        </button>
                      </div>

                      <p className="leading-relaxed">{step.penjelasan}</p>

                      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-950">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#F7941D]" />
                        <div>
                          <strong className="font-bold">Tips Penting: </strong>
                          {step.tipsPenting}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
              <h4 className="flex items-center gap-2 text-sm font-extrabold text-rose-900">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                Catatan Keselamatan Pemancing
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-rose-950">
                {SAFETY_AND_ENVIRONMENT_NOTES.keselamatan.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <h4 className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
                <Leaf className="h-4 w-4 text-emerald-600" />
                Etika &amp; Kelestarian Lingkungan Perairan
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-emerald-950">
                {SAFETY_AND_ENVIRONMENT_NOTES.lingkungan.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
