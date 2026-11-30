"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  prefersReducedMotion,
  isWebGLAvailable,
  getCappedPixelRatio,
  shouldEnable3DVisual,
} from "@/lib/motion/preferences";
import { BarberStaticEmblem } from "./barber-static-emblem";

export function BarberHeritage3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [contextFailed, setContextFailed] = useState(false);

  const reducedMotion = typeof window !== "undefined" ? prefersReducedMotion() : true;
  const webglSupported = typeof window !== "undefined" ? isWebGLAvailable() : false;
  const active3D = shouldEnable3DVisual({
    reducedMotion,
    webglSupported,
    isVisible: true,
  }) && !contextFailed;

  // Pause rendering when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Lightweight WebGL metallic brass rotating crest shader (zero heavy 3D bundle)
  useEffect(() => {
    if (!active3D || !isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) {
      requestAnimationFrame(() => setContextFailed(true));
      return;
    }

    const dpr = getCappedPixelRatio(1.5);
    const size = 180;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);

    const vsSource = `
      attribute vec2 aPos;
      uniform float uAngle;
      varying vec2 vUv;
      void main() {
        float c = cos(uAngle);
        float s = sin(uAngle);
        vec2 rotated = vec2(aPos.x * c - aPos.y * s * 0.35, aPos.y);
        vUv = aPos;
        gl_Position = vec4(rotated * 0.72, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      varying vec2 vUv;
      void main() {
        float dist = length(vUv);
        if (dist > 0.92 || (dist < 0.78 && dist > 0.25)) {
          // Subtle inner shear lines
          float blade1 = abs(vUv.x - vUv.y * 0.45);
          float blade2 = abs(vUv.x + vUv.y * 0.45);
          if (blade1 < 0.05 || blade2 < 0.05) {
            gl_FragColor = vec4(0.85, 0.65, 0.25, 0.92);
            return;
          }
          discard;
        }
        gl_FragColor = vec4(0.83, 0.63, 0.22, 0.85);
      }
    `;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const vertices = new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uAngle = gl.getUniformLocation(prog, "uAngle");
    let animId = 0;
    let angle = 0;

    const render = () => {
      angle += 0.012;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uAngle, angle);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(animId);
      setContextFailed(true);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
    };
  }, [active3D, isVisible]);

  return (
    <div ref={containerRef} className="my-4 flex items-center justify-center">
      {active3D ? (
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-amber-500/20 bg-stone-950/60 shadow-inner">
          <canvas
            ref={canvasRef}
            className="h-44 w-44"
            aria-hidden="true"
          />
          <span className="sr-only">RUKA BARBER 3D Heritage Crest</span>
        </div>
      ) : (
        <BarberStaticEmblem />
      )}
    </div>
  );
}
