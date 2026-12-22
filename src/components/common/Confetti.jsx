import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/helpers";

const COLORS = ["#f5b63e", "#ff6f59", "#4adec0", "#7aa2ff", "#ffffff"];

/** Canvas confetti burst. Re-fires whenever `fire` changes to a truthy value. */
export default function Confetti({ fire }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!fire || prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const W = (canvas.width = window.innerWidth);
    const H = (canvas.height = window.innerHeight);
    const parts = Array.from({ length: 170 }, () => {
      const a = Math.random() * Math.PI - Math.PI; // upward fan
      const v = 9 + Math.random() * 13;
      return {
        x: W / 2, y: H * 0.55, vx: Math.cos(a) * v * (0.6 + Math.random()), vy: Math.sin(a) * v - 4,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        c: COLORS[(Math.random() * COLORS.length) | 0], life: 1,
      };
    });
    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of parts) {
        p.vy += 0.34; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.0075;
        if (p.life <= 0 || p.y > H + 20) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [fire]);

  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 200, pointerEvents: "none" }} />;
}
