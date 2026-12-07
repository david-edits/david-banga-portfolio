import { useEffect, useRef } from 'react';

/**
 * Interactive liquid-fluid plasma & aurora background.
 * Renders smooth, flowing organic fluid waves & mouse-reactive energy trails at 60fps.
 */
export default function FluidBackground({ theme = 'dark' }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Render at reduced resolution so GPU fill-rate stays ultra-smooth during scroll & glass blur
    const getScale = () => (window.innerWidth < 768 ? 0.35 : 0.45);
    let scale = getScale();
    let width = (canvas.width = Math.max(1, Math.floor(window.innerWidth * scale)));
    let height = (canvas.height = Math.max(1, Math.floor(window.innerHeight * scale)));
    let rafId = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      tx: width * 0.5,
      ty: height * 0.35,
    };

    const blobs = [
      {
        bx: 0.28,
        by: 0.25,
        r: 0.44,
        speedX: 0.00045,
        speedY: 0.00035,
        phase: 0,
        colorA: 'rgba(255, 94, 20, 0.22)',
        colorB: 'rgba(255, 94, 20, 0)',
      },
      {
        bx: 0.72,
        by: 0.35,
        r: 0.48,
        speedX: -0.00038,
        speedY: 0.00042,
        phase: 2.1,
        colorA: 'rgba(130, 60, 230, 0.16)',
        colorB: 'rgba(130, 60, 230, 0)',
      },
      {
        bx: 0.5,
        by: 0.72,
        r: 0.5,
        speedX: 0.00032,
        speedY: -0.00036,
        phase: 4.2,
        colorA: 'rgba(255, 132, 56, 0.14)',
        colorB: 'rgba(255, 132, 56, 0)',
      },
      {
        bx: 0.18,
        by: 0.78,
        r: 0.38,
        speedX: 0.0004,
        speedY: 0.00028,
        phase: 1.4,
        colorA: 'rgba(30, 144, 255, 0.1)',
        colorB: 'rgba(30, 144, 255, 0)',
      },
    ];

    const handleResize = () => {
      scale = getScale();
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
    };

    const handleMouseMove = (e) => {
      pointer.tx = e.clientX * scale;
      pointer.ty = e.clientY * scale;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let t = 0;
    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }
      t += 1;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      const isLight = themeRef.current === 'light';

      // Base canvas
      ctx.fillStyle = isLight ? '#f5f4f0' : '#070709';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = isLight ? 'source-over' : 'screen';

      const maxDim = Math.max(width, height);

      // Flowing fluid blobs
      for (const b of blobs) {
        const cx =
          (b.bx + Math.sin(t * b.speedX * 14 + b.phase) * 0.16) * width +
          (pointer.x - width * 0.5) * 0.06;
        const cy =
          (b.by + Math.cos(t * b.speedY * 14 + b.phase) * 0.14) * height +
          (pointer.y - height * 0.5) * 0.06;
        const radius = b.r * maxDim;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        if (isLight) {
          grad.addColorStop(0, b.colorA.replace(/[\d.]+\)$/, '0.13)'));
          grad.addColorStop(0.55, b.colorA.replace(/[\d.]+\)$/, '0.04)'));
          grad.addColorStop(1, b.colorB);
        } else {
          grad.addColorStop(0, b.colorA);
          grad.addColorStop(0.55, b.colorA.replace(/[\d.]+\)$/, '0.05)'));
          grad.addColorStop(1, b.colorB);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Interactive cursor fluid wake
      const cursorGrad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        maxDim * 0.26
      );
      cursorGrad.addColorStop(0, isLight ? 'rgba(255, 94, 20, 0.11)' : 'rgba(255, 108, 36, 0.16)');
      cursorGrad.addColorStop(0.5, isLight ? 'rgba(255, 94, 20, 0.03)' : 'rgba(255, 94, 20, 0.05)');
      cursorGrad.addColorStop(1, 'rgba(255, 94, 20, 0)');
      ctx.fillStyle = cursorGrad;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, maxDim * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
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
