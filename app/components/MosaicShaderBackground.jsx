"use client";

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform vec2 resolution;
uniform float time;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 pixel = gl_FragCoord.xy;
  float cellSize = max(resolution.y / 30.0, 8.0);
  vec2 cell = floor(pixel / cellSize);
  vec2 tileUv = fract(pixel / cellSize);
  vec2 point = (cell + 0.5) * cellSize / resolution.y;
  float aspect = resolution.x / resolution.y;
  float t = time * 0.08;

  vec2 lightA = vec2(aspect * (0.5 + 0.27 * sin(t)), 0.52 + 0.2 * cos(t * 0.8));
  vec2 lightB = vec2(aspect * (0.5 + 0.35 * cos(t * 0.65 + 1.7)), 0.28 + 0.17 * sin(t));
  float light = 0.72 * exp(-4.0 * dot(point - lightA, point - lightA));
  light += 0.48 * exp(-5.0 * dot(point - lightB, point - lightB));
  light *= 0.55 + noise(point * 5.0 + t);
  light *= 0.82 + 0.18 * sin(time * 0.55 + hash(cell) * 6.28);
  light = floor(clamp(light, 0.0, 1.0) * 7.0) / 7.0;

  vec2 edge = abs(tileUv - 0.5);
  float tileMask = 1.0 - smoothstep(0.455, 0.49, max(edge.x, edge.y));
  vec3 cool = vec3(0.30, 0.40, 0.57);
  vec3 warm = vec3(0.45, 0.40, 0.34);
  float grain = noise(point * 3.0 + t * 0.35);
  vec3 color = mix(cool, warm, smoothstep(0.25, 0.8, grain)) * light * 0.8;
  color *= tileMask;
  color += vec3(0.006, 0.007, 0.011);

  float vignette = smoothstep(1.15, 0.2, length((pixel / resolution - 0.5) * vec2(1.0, 1.1)));
  color *= 0.55 + 0.45 * vignette;
  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) {
    console.error("[mosaic] Unable to create WebGL shader.");
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[mosaic] Shader compilation failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * @param {{ active: boolean }} props
 */
export function MosaicShaderBackground({ active }) {
  const hostRef = useRef(null);
  const activeRef = useRef(active);
  const activityHandlerRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.className = "experience-mosaic__canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      console.error("[mosaic] WebGL is unavailable; showing CSS fallback.");
      return () => canvas.remove();
    }

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      FRAGMENT_SHADER,
    );
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return () => {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    }

    const program = gl.createProgram();
    if (!program) {
      console.error("[mosaic] Unable to create WebGL program.");
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return () => canvas.remove();
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("[mosaic] Program linking failed:", gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return () => canvas.remove();
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    if (!buffer) {
      console.error("[mosaic] Unable to create WebGL buffer.");
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return () => canvas.remove();
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolution = gl.getUniformLocation(program, "resolution");
    const time = gl.getUniformLocation(program, "time");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let frameId = 0;
    let visible = false;
    let startTime = 0;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25) * 0.75;
      canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const render = (now) => {
      frameId = 0;
      if (!visible || !activeRef.current || document.hidden) return;
      if (!startTime) startTime = now;
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, reducedMotion.matches ? 0 : (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reducedMotion.matches) {
        frameId = requestAnimationFrame(render);
      }
    };
    const scheduleRender = () => {
      if (visible && activeRef.current && !document.hidden && !frameId) {
        frameId = requestAnimationFrame(render);
      }
    };
    const handleActivityChange = () => {
      if (activeRef.current) {
        scheduleRender();
      } else if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };
    activityHandlerRef.current = handleActivityChange;
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        scheduleRender();
      }
    });
    intersectionObserver.observe(host);
    const visibilityHandler = () => {
      if (document.hidden && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        scheduleRender();
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);

    return () => {
      activityHandlerRef.current = null;
      cancelAnimationFrame(frameId);
      document.removeEventListener("visibilitychange", visibilityHandler);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    activeRef.current = active;
    activityHandlerRef.current?.();
  }, [active]);

  return (
    <div
      ref={hostRef}
      className="experience-mosaic"
      data-active={active}
      aria-hidden="true"
    />
  );
}
