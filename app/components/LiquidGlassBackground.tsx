"use client"

import * as React from "react"

export type HalftonePalette = {
  ground: string
  flow: string
  hot: string
  prism?: string
}

export type HalftoneFlowBackgroundProps = {
  palette?: HalftonePalette
  dotSize?: number
  scale?: number
  aberration?: number
  bevelDepth?: number
  frost?: number
  tint?: number
  className?: string
  children?: React.ReactNode
}

const hexToRgb = (hex: string): [number, number, number] => {
  const value = parseInt(hex.replace("#", ""), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"

const FRAG =
  "precision highp float;" +
  "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uHover;uniform float uIntro;uniform float uCell;" +
  "uniform vec3 uGround;uniform vec3 uFlow;uniform vec3 uHot;" +
  "float liquid(vec2 p,float t){float v=0.;float a=1.;mat2 r=mat2(.80,.60,-.60,.80);" +
  "for(int i=0;i<5;i++){p=r*p*1.32+vec2(.15,-.09)*t;v+=sin(p.x*2.4+t*.55)*cos(p.y*2.0-t*.43)*a;a*=.48;}" +
  "return v*.5+.5;}" +
  "void main(){vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;vec2 mouse=uMouse;" +
  "float t=uTime*.38;float field=liquid(uv,t);float nx=liquid(uv+vec2(.004,0.),t)-field;float ny=liquid(uv+vec2(0.,.004),t)-field;" +
  "vec2 normal=normalize(vec2(nx,ny)+.001);vec2 refraction=normal*(uIntro*(.018+.000001*uCell));" +
  "float md=length(uv-mouse);float lens=exp(-md*md*2.8)*uHover;refraction+=normalize(uv-mouse+.001)*lens*.012;" +
  "float band=.5+.5*sin(field*9.0+uv.x*2.2-uv.y*1.7+t*.7);" +
  "vec3 prism=.5+.5*cos(6.283*(field*.82+uv.x*.08+uv.y*.05+t*.035)+vec3(.15,1.18,2.42));" +
  "prism=mix(vec3(.62,.70,.76),prism,.52);" +
  "vec3 col=mix(uGround,uFlow,field*.48);col=mix(col,uHot,band*.20);" +
  "col=mix(col,prism,band*.22*(.55+lens*.45));" +
  "float red=liquid(uv+refraction*1.0,t);float blue=liquid(uv-refraction*1.0,t);col.r=mix(col.r,prism.r,abs(red-blue)*.20);col.b=mix(col.b,prism.b,abs(blue-red)*.20);" +
  "float bevel=length(normal)*(.12+.00001*uCell)*lens+pow(1.-abs(sin(field*5.+t)),3.)*.075;col+=uHot*bevel*.18;" +
  "float vignette=1.-smoothstep(.55,1.35,length(uv)*.78);col*=.72+.28*vignette;gl_FragColor=vec4(col,1.);}"

export default function HalftoneFlowBackground({
  palette = { ground: "#070a16", flow: "#3360f2", hot: "#a8c0ff" },
  dotSize = 7,
  scale = 120,
  aberration = 20,
  bevelDepth = 60,
  frost = 0,
  tint = 0,
  className = "",
  children,
}: HalftoneFlowBackgroundProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const canvas = document.createElement("canvas")
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"
    root.prepend(canvas)

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false })
    if (!gl) return

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vertex = compile(gl.VERTEX_SHADER, VERT)
    const fragment = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vertex || !fragment) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "p")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uniforms = {
      res: uniform("uRes"), time: uniform("uTime"), mouse: uniform("uMouse"),
      hover: uniform("uHover"), intro: uniform("uIntro"), cell: uniform("uCell"),
      ground: uniform("uGround"), flow: uniform("uFlow"), hot: uniform("uHot"),
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hover: 0, targetHover: 0 }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let elapsed = 0
    let visible = true
    let last = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!reduced.matches) elapsed += dt
      pointer.x += (pointer.tx - pointer.x) * 0.08
      pointer.y += (pointer.ty - pointer.y) * 0.08
      pointer.hover += (pointer.targetHover - pointer.hover) * 0.06

      const ground = hexToRgb(palette.ground)
      const flow = hexToRgb(palette.flow)
      const hot = hexToRgb(palette.hot)
      gl.uniform2f(uniforms.res, canvas.width, canvas.height)
      gl.uniform1f(uniforms.time, elapsed + 4)
      gl.uniform2f(uniforms.mouse, pointer.x, pointer.y)
      gl.uniform1f(uniforms.hover, reduced.matches ? 0 : pointer.hover)
      gl.uniform1f(uniforms.intro, 1)
      gl.uniform1f(uniforms.cell, dotSize * Math.min(2, window.devicePixelRatio || 1))
      gl.uniform3f(uniforms.ground, ground[0], ground[1], ground[2])
      gl.uniform3f(uniforms.flow, flow[0], flow[1], flow[2])
      gl.uniform3f(uniforms.hot, hot[0], hot[1], hot[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = (now: number) => {
      if (visible) draw(now)
      frame = requestAnimationFrame(loop)
    }

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = (event.clientX - rect.left - rect.width / 2) / rect.height
      pointer.ty = (rect.height / 2 - (event.clientY - rect.top)) / rect.height
      pointer.targetHover = 1
    }
    const onLeave = () => { pointer.targetHover = 0 }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    intersection.observe(root)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)

    resize()
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      intersection.disconnect()
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      canvas.remove()
    }
  }, [dotSize, palette])

  return (
    <div
      ref={rootRef}
      className={`hfh-background hfh-liquid-glass ${className}`}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        "--lg-scale": scale,
        "--lg-aberration": aberration,
        "--lg-bevel": bevelDepth,
        "--lg-frost": frost,
        "--lg-tint": tint,
      } as React.CSSProperties}
    >
      <style>{`
        .hfh-liquid-glass canvas {
          transform: scale(calc(var(--lg-scale, 120) / 100));
          transform-origin: center;
          filter: saturate(1.08) contrast(1.03) blur(calc(var(--lg-frost, 0) * 0.08px));
        }
        .hfh-liquid-glass::before {
          content: "";
          position: absolute;
          z-index: 1;
          inset: 0;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 24% 18%, rgba(180,210,255,.11), transparent 34%),
            radial-gradient(ellipse at 78% 72%, rgba(255,170,220,.08), transparent 38%),
            linear-gradient(125deg, rgba(255,255,255,.04), transparent 46%, rgba(150,190,255,.035));
          opacity: calc(var(--lg-aberration, 20) / 100);
          mix-blend-mode: screen;
        }
        .hfh-liquid-glass::after {
          content: "";
          position: absolute;
          z-index: 2;
          inset: 0;
          pointer-events: none;
          box-shadow:
            inset 0 calc(var(--lg-bevel, 60) * 0.04px) calc(var(--lg-bevel, 60) * 0.12px) rgba(255,255,255,.08),
            inset calc(var(--lg-bevel, 60) * -0.02px) calc(var(--lg-bevel, 60) * -0.05px) calc(var(--lg-bevel, 60) * 0.12px) rgba(0,0,0,.28);
          background: rgba(255,255,255,calc(var(--lg-tint, 0) * 0.01));
          backdrop-filter: blur(calc(var(--lg-frost, 0) * 0.08px));
        }
      `}</style>
      {children}
    </div>
  )
}
