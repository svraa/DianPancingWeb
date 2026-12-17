"use client";

import { useEffect, useState } from "react";

const BUBBLES = [
  { left: "8%", bottom: "12%", size: 12, delay: "0s", duration: "8s" },
  { left: "18%", bottom: "6%", size: 8, delay: "1.5s", duration: "6.5s" },
  { left: "34%", bottom: "10%", size: 10, delay: "2.8s", duration: "7.5s" },
  { left: "52%", bottom: "4%", size: 14, delay: "0.7s", duration: "9s" },
  { left: "68%", bottom: "14%", size: 9, delay: "3.2s", duration: "6.8s" },
  { left: "81%", bottom: "8%", size: 12, delay: "1.9s", duration: "8.2s" },
  { left: "92%", bottom: "15%", size: 7, delay: "4.1s", duration: "7.2s" },
];

export function InteractiveWaterBg() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    function handleMove(e: MouseEvent) {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ny = (e.clientY / window.innerHeight - 0.5) * 10;
        setParallax({ x: nx, y: ny });
        rafId = 0;
      });
    }

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#EFF6FA] via-[#E8F4F8] to-[#E2F0F6]"
    >
      {/* Subtle radial water glow with gentle parallax */}
      <div
        className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-[#0E6B7B]/10 blur-3xl transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      />
      <div
        className="absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#F7941D]/8 blur-3xl transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${-parallax.x}px, ${-parallax.y}px, 0)`,
        }}
      />

      {/* Rising bubbles */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="animate-bubble absolute rounded-full border border-[#0E6B7B]/25 bg-white/40"
          style={{
            left: b.left,
            bottom: b.bottom,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        />
      ))}

      {/* Gentle river/water waves at bottom */}
      <div className="absolute inset-x-0 bottom-0 h-32 opacity-25">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-wave-slow h-full w-[108%]"
        >
          <path
            d="M0,64 C240,120 480,10 720,64 C960,118 1200,20 1440,64 L1440,160 L0,160 Z"
            fill="#0E6B7B"
            fillOpacity="0.24"
          />
        </svg>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 opacity-20">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="animate-wave-slower h-full w-[108%]"
        >
          <path
            d="M0,90 C300,30 600,140 900,80 C1150,30 1320,110 1440,70 L1440,160 L0,160 Z"
            fill="#0B2A3C"
            fillOpacity="0.22"
          />
        </svg>
      </div>
    </div>
  );
}
