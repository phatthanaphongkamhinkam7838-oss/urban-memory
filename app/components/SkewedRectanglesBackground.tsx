"use client";

import * as React from "react";

export default function SkewedRectanglesBackground({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`skewed-rectangles-background ${className}`}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        background: "#0b0c0d",
      }}
    >
      <div className="skewed-rectangles-background__scene">
        {Array.from({ length: 18 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <style>{`
        .skewed-rectangles-background__scene {
          position: absolute;
          left: 50%;
          bottom: -24%;
          width: 150%;
          height: 92%;
          transform: translateX(-50%) perspective(620px) rotateX(58deg);
          transform-origin: 50% 100%;
          mask-image: linear-gradient(to bottom, transparent 4%, black 42%, black 100%);
          opacity: .82;
        }
        .skewed-rectangles-background__scene::before,
        .skewed-rectangles-background__scene::after {
          content: "";
          position: absolute;
          inset: 0;
        }
        .skewed-rectangles-background__scene::before {
          background-image:
            linear-gradient(rgba(210,214,216,.11) 1px, transparent 1px),
            linear-gradient(90deg, rgba(210,214,216,.11) 1px, transparent 1px);
          background-size: 54px 54px;
          animation: skewed-grid-flow 14s linear infinite;
        }
        .skewed-rectangles-background__scene::after {
          background:
            radial-gradient(ellipse at 50% 74%, rgba(220,225,228,.16), transparent 38%),
            linear-gradient(90deg, transparent 20%, rgba(255,255,255,.025) 50%, transparent 80%);
        }
        .skewed-rectangles-background__scene > span {
          position: absolute;
          left: 50%;
          bottom: 50%;
          width: 4px;
          height: 4px;
          border: 1px solid rgba(220,225,228,.14);
          transform-origin: 50% 50%;
        }
        ${Array.from({ length: 18 }, (_, index) => {
          const angle = (360 / 18) * index;
          const distance = 9 + (index % 6) * 8;
          return `.skewed-rectangles-background__scene > span:nth-child(${index + 1}) { transform: translate(-50%, -50%) rotate(${angle}deg) translateY(${distance}px); }`;
        }).join("")}
        @keyframes skewed-grid-flow {
          from { background-position: 0 0, 0 0; }
          to { background-position: 54px 54px, 54px 54px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .skewed-rectangles-background__scene::before { animation: none; }
        }
      `}</style>
    </div>
  );
}
