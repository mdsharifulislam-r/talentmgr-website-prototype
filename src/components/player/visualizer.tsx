"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/contexts/player-context";

/**
 * Canvas audio visualizer.
 *  - "waves": layered, flowing sine ribbons (ambient background)
 *  - "bars":  mirrored frequency bars
 *
 * Reads real frequency data from the player's AnalyserNode when available
 * (NEXT_PUBLIC_AUDIO_CORS=true); otherwise synthesises an organic signal that
 * swells when playing and settles when paused.
 */
export function Visualizer({ variant = "bars", bars = 64, className }: { variant?: "bars" | "waves"; bars?: number; className?: string }) {
  const { analyser, isPlaying } = usePlayer();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Read inside the animation loop without restarting it.
  const live = useRef({ analyser, isPlaying });
  useEffect(() => {
    live.current = { analyser, isPlaying };
  }, [analyser, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const freq = new Uint8Array(128);
    const levels = new Float32Array(bars);
    let energy = 0;
    let frame = 0;
    const start = performance.now();

    const sample = (t: number) => {
      const { analyser: node, isPlaying: playing } = live.current;
      energy += ((playing ? 1 : 0.08) - energy) * 0.04;
      if (node && playing) {
        node.getByteFrequencyData(freq);
        // Use the musically interesting lower ~70% of the spectrum.
        for (let i = 0; i < bars; i++) {
          const v = freq[Math.floor((i / bars) * freq.length * 0.7)] / 255;
          levels[i] += (v - levels[i]) * 0.35;
        }
        return;
      }
      for (let i = 0; i < bars; i++) {
        const x = i / bars;
        const bass = Math.exp(-x * 2.2); // more energy at the low end
        const v =
          0.45 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 0.42)) +
          0.35 * (0.5 + 0.5 * Math.sin(t * 3.7 - i * 0.23 + Math.sin(t * 0.6))) +
          0.2 * (0.5 + 0.5 * Math.sin(t * 7.3 + i * 1.7));
        const target = (0.25 + 0.75 * bass) * v * energy + 0.04;
        levels[i] += (target - levels[i]) * 0.18;
      }
    };

    const grad = () => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#ff9478");
      g.addColorStop(0.5, "#f7766b");
      g.addColorStop(1, "#a78bfa");
      return g;
    };

    const drawBars = () => {
      const gap = 3;
      const bw = Math.max(2, (w - gap * (bars - 1)) / bars);
      const mid = h / 2;
      ctx.fillStyle = grad();
      for (let i = 0; i < bars; i++) {
        // Mirror so the loudest (bass) bars sit in the centre.
        const lv = levels[Math.min(bars - 1, Math.floor(Math.abs(i - (bars - 1) / 2) * 2))];
        const bh = Math.max(3, lv * (h - 4));
        ctx.beginPath();
        ctx.roundRect(i * (bw + gap), mid - bh / 2, bw, bh, bw / 2);
        ctx.fill();
      }
    };

    const drawWaves = (t: number) => {
      const avg = levels.reduce((s, v) => s + v, 0) / bars;
      const layers = [
        { color: "rgba(255,148,120,0.55)", amp: 0.9, speed: 1, freq: 1.6, phase: 0 },
        { color: "rgba(167,139,250,0.5)", amp: 0.7, speed: -0.8, freq: 2.2, phase: 2 },
        { color: "rgba(245,241,234,0.25)", amp: 0.5, speed: 1.4, freq: 3.1, phase: 4 },
      ];
      ctx.lineWidth = 2;
      for (const l of layers) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const k = x / w;
          const env = Math.sin(Math.PI * k); // taper at both edges
          const y = h / 2 + Math.sin(k * Math.PI * 2 * l.freq + t * l.speed * 2 + l.phase) * env * (h / 2.4) * l.amp * (0.15 + avg * 2.2);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = l.color;
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 12;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    };

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      sample(reduce ? 0 : t);
      ctx.clearRect(0, 0, w, h);
      if (variant === "waves") drawWaves(reduce ? 0 : t);
      else drawBars();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [bars, variant]);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
