"use client";

import { cn } from "@/lib/utils";

type Marquee3DProps = {
  images: string[];
  className?: string;
  duration?: number;
};

export function Marquee3D({ images, className, duration = 34 }: Marquee3DProps) {
  const imageCount = Math.max(images.length, 8);
  const filledImages = Array.from(
    { length: imageCount },
    (_, index) => images[index % images.length],
  );
  const columns = Array.from({ length: 4 }, (_, columnIndex) =>
    filledImages.filter((_, index) => index % 4 === columnIndex),
  );

  return (
    <div
      aria-hidden="true"
      className={cn("banner-marquee relative isolate overflow-hidden", className)}
      style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
    >
      <div className="banner-marquee-grid">
        {columns.map((column, columnIndex) => (
          <div
            className="banner-marquee-column"
            key={columnIndex}
            style={{
              animation: `banner-marquee-scroll calc(var(--marquee-duration) * ${columnIndex % 2 ? 1.18 : 1}) linear infinite alternate`,
              animationDelay: `${columnIndex * -2.5}s`,
            }}
          >
            {[...column, ...column, ...column].map((src, tileIndex) => (
              <div className="banner-marquee-tile" key={`${columnIndex}-${tileIndex}`}>
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                    event.currentTarget.parentElement?.classList.add("asset-fallback");
                  }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/35" />
    </div>
  );
}
