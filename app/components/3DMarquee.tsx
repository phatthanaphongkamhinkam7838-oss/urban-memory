"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function ThreeDMarquee({
  images,
  className,
}: {
  images: string[];
  className?: string;
}) {
  const chunkSize = Math.ceil(images.length / 4);
  const columns = Array.from({ length: 4 }, (_, index) =>
    images.slice(index * chunkSize, (index + 1) * chunkSize),
  );

  return (
    <div className={cn("mx-auto block h-[min(76svh,820px)] min-h-[440px] overflow-hidden", className)}>
      <div className="flex size-full items-center justify-center">
        <div className="size-[1250px] shrink-0 scale-[0.48] sm:scale-[0.62] md:scale-[0.78] lg:scale-[0.9] xl:scale-100">
          <div
            style={{
              transform: "rotateX(55deg) rotateY(0deg) rotateZ(-45deg)",
            }}
            className="relative top-[-30px] grid size-full origin-top-left grid-cols-4 gap-6 sm:gap-8"
          >
            {columns.map((column, columnIndex) => (
              <motion.div
                animate={{ y: columnIndex % 2 === 0 ? 100 : -100 }}
                transition={{
                  duration: columnIndex % 2 === 0 ? 10 : 15,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                key={columnIndex}
                className="flex flex-col items-start gap-8"
              >
                {column.map((image, imageIndex) => (
                  <div className="relative" key={`${image}-${imageIndex}`}>
                    <Image
                      src={image}
                      alt="Project banner"
                      width={480}
                      height={320}
                      className="aspect-[3/2] w-[210px] rounded-lg object-cover ring-1 ring-white/20 shadow-[0_12px_40px_rgba(0,0,0,0.55)] sm:w-[240px] md:w-[270px] lg:w-[300px]"
                    />
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
