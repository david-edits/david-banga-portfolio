import { useEffect, useRef } from 'react';

/**
 * Interactive animated universe starfield & cosmic nebula background.
 * Reacts subtly to mouse movement for living depth at 60fps.
 */
export default function UniverseBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let rafId = 0;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const STAR_COUNT = Math.min(200, Math.floor((width * height) / 8500));
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 0.85 + 0.15, // depth factor
      r: Math.random() * 1.5 + 0.35,
      twinkleSpeed: Math.random() * 0.025 + 0.008,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.22,
    }));

    const nebulas = [
      { x: 0.2, y: 0.25, r: 420, color: 'rgba(255, 94, 20, 0.075)', dx: 0.00018, dy: 0.00012 },
      { x: 0.78, y: 0.42, r: 480, color: 'rgba(110, 65, 220, 0.065)', dx: -0.00014, dy: 0.00016 },
      { x: 0.48, y: 0.82, r: 450, color: 'rgba(255, 122, 47, 0.055)', dx: 0.00012, dy: -0.00015 },
    ];

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouse.tx = (e.clientX / width - 0.5) * 32;
      mouse.ty = (e.clientY / height - 0.5) * 32;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let t = 0;
    const render = () => {
      t += 1;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Subtle drifting cosmic nebulas
      for (const neb of nebulas) {
        const nx = (neb.x + Math.sin(t * neb.dx * 10) * 0.05) * width - mouse.x * 0.4;
        const ny = (neb.y + Math.cos(t * neb.dy * 10) * 0.05) * height - mouse.y * 0.4;
        const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, neb.r);
        grad.addColorStop(0, neb.color);
        grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(nx, ny, neb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling parallax stars
      for (const s of stars) {
        s.y -= 0.14 * s.z;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }

        const px = s.x - mouse.x * s.z;
        const py = s.y - mouse.y * s.z;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase));

        ctx.fillStyle = s.warm
          ? `rgba(255, 165, 105, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
