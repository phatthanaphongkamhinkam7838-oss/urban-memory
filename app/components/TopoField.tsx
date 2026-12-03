"use client";

import { useEffect, useRef, useState } from "react";

export type TopoBandCount = 6 | 10 | 16;

type TopoFieldProps = {
  bands?: TopoBandCount;
  driftSpeed?: number;
};

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_bands;
  uniform float u_dpr;

  vec3 mod289(vec3 x) {
    return x - floor(x * (1.0 / 289.0)) * 289.0;
  }

  vec2 mod289(vec2 x) {
    return x - floor(x * (1.0 / 289.0)) * 289.0;
  }

  vec3 permute(vec3 x) {
    return mod289(((x * 34.0) + 1.0) * x);
  }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );

    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) +
      i.x + vec3(0.0, i1.x, 1.0)
    );

    vec3 m = max(
      0.5 - vec3(
        dot(x0, x0),
        dot(x12.xy, x12.xy),
        dot(x12.zw, x12.zw)
      ),
      0.0
    );
    m = m * m;
    m = m * m;

    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution;
    st.x *= u_resolution.x / u_resolution.y;
    vec2 samplePoint = st * 1.4 + vec2(u_time * 0.015, u_time * 0.025);

    float bandValue = (snoise(samplePoint) * 0.5 + 0.5) * u_bands;
    float triangleWave = abs(fract(bandValue) - 0.5) * 2.0;
    float contour = 1.0 - smoothstep(0.0, 0.02, triangleWave);

    float gridPitch = 48.0 * u_dpr;
    vec2 gridPosition = gl_FragCoord.xy / gridPitch;
    vec2 gridDistance = min(fract(gridPosition), 1.0 - fract(gridPosition)) * gridPitch;
    float gridLine = 1.0 - smoothstep(0.35, 1.25, min(gridDistance.x, gridDistance.y));

    float alpha = contour * 0.45 + gridLine * 0.12;
    gl_FragColor = vec4(vec3(1.0) * alpha, alpha);
  }
`;

function createShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    console.error("TopoField: WebGL could not create a shader.");
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("TopoField shader compilation failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

export function TopoField({
  bands = 10,
  driftSpeed = 1,
}: TopoFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const selectedBandsRef = useRef<TopoBandCount>(bands);
  const renderRef = useRef<() => void>(() => {});
  const [selectedBands, setSelectedBands] = useState<TopoBandCount>(bands);

  const selectBands = (nextBands: TopoBandCount) => {
    selectedBandsRef.current = nextBands;
    setSelectedBands(nextBands);
    renderRef.current();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });

    if (!canvas || !root || !gl) {
      return;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      console.error("TopoField: WebGL could not create a program.");
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("TopoField program linking failed:", gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }

    const positionAttribute = gl.getAttribLocation(program, "a_position");
    const resolutionUniform = gl.getUniformLocation(program, "u_resolution");
    const timeUniform = gl.getUniformLocation(program, "u_time");
    const bandsUniform = gl.getUniformLocation(program, "u_bands");
    const dprUniform = gl.getUniformLocation(program, "u_dpr");
    const buffer = gl.createBuffer();

    if (
      positionAttribute < 0 ||
      !resolutionUniform ||
      !timeUniform ||
      !bandsUniform ||
      !dprUniform ||
      !buffer
    ) {
      console.error("TopoField: WebGL shader attributes or uniforms are unavailable.");
      gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    gl.enableVertexAttribArray(positionAttribute);
    gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isInView = true;
    let isDocumentVisible = document.visibilityState === "visible";
    let frameId = 0;
    let elapsed = 0;
    let previousFrameTime = 0;
    let disposed = false;

    const draw = (time: number) => {
      if (disposed) return;

      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolutionUniform, width, height);
      gl.uniform1f(timeUniform, time);
      gl.uniform1f(bandsUniform, selectedBandsRef.current);
      gl.uniform1f(dprUniform, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const stop = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      previousFrameTime = 0;
    };

    const animate = (timestamp: number) => {
      frameId = 0;
      if (disposed || !isInView || !isDocumentVisible || reducedMotion.matches) {
        return;
      }

      if (previousFrameTime) {
        elapsed += ((timestamp - previousFrameTime) / 1000) * Math.max(0, driftSpeed);
      }
      previousFrameTime = timestamp;
      draw(elapsed);
      frameId = requestAnimationFrame(animate);
    };

    const start = () => {
      if (reducedMotion.matches) {
        stop();
        draw(24);
      } else if (isInView && isDocumentVisible && !frameId) {
        frameId = requestAnimationFrame(animate);
      }
    };

    renderRef.current = () => draw(reducedMotion.matches ? 24 : elapsed);

    const handleResize = () => renderRef.current();
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(handleResize);
    resizeObserver?.observe(root);
    if (!resizeObserver) window.addEventListener("resize", handleResize);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            isInView = entry.isIntersecting;
            if (isInView) start();
            else stop();
          });
    intersectionObserver?.observe(root);

    const handleVisibilityChange = () => {
      isDocumentVisible = document.visibilityState === "visible";
      if (isDocumentVisible) start();
      else stop();
    };
    const handleMotionChange = () => {
      if (reducedMotion.matches) {
        stop();
        draw(24);
      } else {
        start();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotion.addEventListener("change", handleMotionChange);
    start();

    return () => {
      disposed = true;
      stop();
      renderRef.current = () => {};
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotion.removeEventListener("change", handleMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [driftSpeed]);

  return (
    <div ref={rootRef} className="topo-field">
      <canvas
        ref={canvasRef}
        className="topo-field__canvas"
        aria-hidden="true"
      />
    </div>
  );
}
