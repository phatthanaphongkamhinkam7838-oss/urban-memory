"use client";

import * as React from "react";

const VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";

const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;
uniform float uPtrOn;
uniform vec3 uAccent;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} 
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);} 
float fbm(vec2 p){float v=0.0;float a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.0;a*=.5;}return v;}
void main(){vec2 frag=gl_FragCoord.xy;float cell=max(uRes.y/30.0,9.0);vec2 id=floor(frag/cell);vec2 f=fract(frag/cell);vec2 p=(id+.5)*cell/uRes.y;float ax=uRes.x/uRes.y;float t=uTime*.07;
vec2 l1=vec2(ax*.5+.38*sin(t*2.1),.56+.14*cos(t*1.7));vec2 l2=vec2(ax*.5-.55*cos(t*1.3),.2+.1*sin(t*2.3));vec2 l3=vec2(ax*.5+.62*cos(t*.9+2.0),.86+.08*sin(t*1.1));
float L=.62*exp(-2.6*dot(p-l1,p-l1))+.42*exp(-3.8*dot(p-l2,p-l2))+.3*exp(-5.0*dot(p-l3,p-l3));L+=uPtrOn*.5*exp(-14.0*dot(p-uPtr,p-uPtr));float n=fbm(p*3.0+vec2(t*1.6,-t*1.1));L*=.45+n;float h=hash(id);L*=.8+.28*sin(uTime*(.5+h*1.4)+h*40.0);L=clamp(floor(clamp(L,0.0,1.0)*8.0+h*.6)/8.0,0.0,1.0);
vec2 q=abs(f-.5);float tile=smoothstep(.47,.41,max(q.x,q.y));vec3 cool=vec3(.36,.40,.44);vec3 warm=vec3(.46,.42,.38);vec3 col=mix(cool,warm,smoothstep(.25,.75,n))*L*.38;col=mix(col,uAccent*L*.42,.12*L);col*=tile*(.72+.20*f.y);col+=vec3(.006,.006,.008);
vec2 uv=frag/uRes;float vig=smoothstep(1.25,.25,length((uv-.5)*vec2(1.0,1.15)));col*=.38+.32*vig;col+=(hash(frag+fract(uTime))-0.5)/255.0;gl_FragColor=vec4(col,1.0);}`;

export default function MosaicPromptBackground({
  className = "",
  accent = [0.62, 0.72, 0.86],
}: {
  className?: string;
  accent?: [number, number, number];
}) {
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    root.appendChild(canvas);

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertex = compile(gl.VERTEX_SHADER, VERT);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      res: uniform("uRes"), time: uniform("uTime"), ptr: uniform("uPtr"), ptrOn: uniform("uPtrOn"), accent: uniform("uAccent"),
    };

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, targetOn: 0 };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = true;
    let width = 1;
    let height = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
      width = Math.max(1, Math.round(rect.width * scale));
      height = Math.max(1, Math.round(rect.height * scale));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    const started = performance.now();
    const frame = (now: number) => {
      if (visible) {
        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;
        pointer.on += (pointer.targetOn - pointer.on) * 0.08;
        gl.uniform2f(uniforms.res, width, height);
        gl.uniform1f(uniforms.time, reduced.matches ? 12 : (now - started) / 1000);
        gl.uniform2f(uniforms.ptr, pointer.x, pointer.y);
        gl.uniform1f(uniforms.ptrOn, reduced.matches ? 0 : pointer.on);
        gl.uniform3f(uniforms.accent, accent[0], accent[1], accent[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (event.clientX - rect.left) / rect.height;
      pointer.ty = (rect.bottom - event.clientY) / rect.height;
      pointer.targetOn = 1;
    };
    const onLeave = () => { pointer.targetOn = 0; };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    intersectionObserver.observe(root);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      canvas.remove();
    };
  }, [accent]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", background: "#050506" }}
    />
  );
}
