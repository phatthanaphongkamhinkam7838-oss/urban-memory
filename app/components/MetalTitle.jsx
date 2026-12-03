"use client";

import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { useEffect, useRef, useState } from "react";

const MASK_ID = "landing-title-metal-mask";

/** @param {{ id: string, label: string }} props */
export function MetalTitle({ id, label }) {
  const headingRef = useRef(null);
  const shaderRef = useRef(null);
  const shaderMount = useRef(null);
  const [mask, setMask] = useState(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) {
      return;
    }

    const updateMask = () => {
      const bounds = heading.getBoundingClientRect();
      const style = window.getComputedStyle(heading);
      const fontSize = Number.parseFloat(style.fontSize);
      const lineHeight = Number.parseFloat(style.lineHeight);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      let baseline = fontSize * 0.8;

      if (context) {
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const metrics = context.measureText(label);
        const fontHeight =
          metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;

        if (fontHeight > 0) {
          baseline =
            (lineHeight - fontHeight) / 2 + metrics.fontBoundingBoxAscent;
        }
      }

      setMask({
        width: bounds.width,
        height: bounds.height,
        fontSize,
        baseline,
        fontFamily: style.fontFamily,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing,
      });
    };

    const observer = new ResizeObserver(updateMask);
    observer.observe(heading);
    updateMask();

    return () => observer.disconnect();
  }, [label]);

  useEffect(() => {
    if (!shaderRef.current) {
      return;
    }

    try {
      shaderMount.current = new ShaderMount(
        shaderRef.current,
        liquidMetalFragmentShader,
        {
          u_repetition: 7,
          u_softness: 0.72,
          u_shiftRed: 0.48,
          u_shiftBlue: 0.48,
          u_distortion: 0.9,
          u_contour: 0.65,
          u_angle: 38,
          u_scale: 5,
          u_shape: 1,
          u_offsetX: 0.1,
          u_offsetY: -0.1,
        },
        undefined,
        0.6,
      );
    } catch (error) {
      console.error("[v0] Failed to load title shader:", error);
    }

    return () => {
      shaderMount.current?.destroy?.();
      shaderMount.current = null;
    };
  }, []);

  return (
    <h1 ref={headingRef} id={id}>
      <span className="liquid-metal-title__label">{label}</span>
      <div
        ref={shaderRef}
        className="liquid-metal-title__shader"
        style={{
          maskImage: `url(#${MASK_ID})`,
          maskRepeat: "no-repeat",
          maskSize: "100% 100%",
          WebkitMaskImage: `url(#${MASK_ID})`,
          WebkitMaskRepeat: "no-repeat",
          WebkitMaskSize: "100% 100%",
        }}
        aria-hidden="true"
      />
      {mask && (
        <svg
          width={mask.width}
          height={mask.height}
          viewBox={`0 0 ${mask.width} ${mask.height}`}
          aria-hidden="true"
          focusable="false"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <defs>
            <mask
              id={MASK_ID}
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={mask.width}
              height={mask.height}
            >
              <rect width={mask.width} height={mask.height} fill="black" />
              <text
                x={mask.width / 2}
                y={mask.baseline}
                fill="white"
                fontFamily={mask.fontFamily}
                fontSize={mask.fontSize}
                fontWeight={mask.fontWeight}
                letterSpacing={mask.letterSpacing}
                textAnchor="middle"
              >
                {label}
              </text>
            </mask>
          </defs>
        </svg>
      )}
    </h1>
  );
}
