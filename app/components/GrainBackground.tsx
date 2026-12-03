"use client";

import * as React from "react";

export default function GrainBackground({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`grain-background ${className}`}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        background: "#0b0c0d",
      }}
    >
      <style>{`
        .grain-background::before,
        .grain-background::after {
          content: "";
          position: absolute;
          inset: -35%;
        }
        .grain-background::before {
          opacity: .38;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='.58'/%3E%3C/svg%3E");
          mix-blend-mode: soft-light;
          animation: grain-shift .18s steps(2) infinite;
        }
        .grain-background::after {
          background:
            radial-gradient(42% 32% at 50% 46%, rgba(220,226,228,.09), transparent 72%),
            linear-gradient(135deg, transparent 0 52%, rgba(255,255,255,.018) 52.2%, transparent 52.5%);
          animation: grain-breathe 8s ease-in-out infinite alternate;
        }
        @keyframes grain-shift {
          0% { transform: translate3d(-3%, 2%, 0); }
          25% { transform: translate3d(3%, -2%, 0); }
          50% { transform: translate3d(-1%, 3%, 0); }
          75% { transform: translate3d(2%, -3%, 0); }
          100% { transform: translate3d(-2%, -1%, 0); }
        }
        @keyframes grain-breathe {
          from { transform: scale(1); opacity: .72; }
          to { transform: scale(1.04); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .grain-background::before,
          .grain-background::after { animation: none; }
        }
      `}</style>
    </div>
  );
}
