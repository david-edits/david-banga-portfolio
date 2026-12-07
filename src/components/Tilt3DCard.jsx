import { useCallback, useEffect, useRef } from 'react';

const FLAT_TRANSFORM = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';

/**
 * Interactive 3D depth card with smooth perspective tilt & dynamic specular glare.
 * Driven via direct DOM refs + rAF (zero React re-renders on mousemove) and resets cleanly.
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 9,
  glareColor = 'rgba(255, 94, 20, 0.22)',
  onMouseEnter,
  onMouseLeave,
  ...props
}) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const isTiltedRef = useRef(false);
  const pendingRef = useRef(null);
  const rafRef = useRef(0);

  const resetTilt = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pendingRef.current = null;
    if (!isTiltedRef.current) return;
    isTiltedRef.current = false;
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      cardRef.current.style.transform = FLAT_TRANSFORM;
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  }, []);

  useEffect(() => {
    const checkBounds = (e) => {
      if (!isTiltedRef.current || !cardRef.current) return;
      const r = cardRef.current.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        resetTilt();
      }
    };

    const onScroll = () => resetTilt();
    const onBlur = () => resetTilt();

    window.addEventListener('pointermove', checkBounds, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('pointermove', checkBounds);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', onBlur);
    };
  }, [resetTilt]);

  const handleMouseMove = (e) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    pendingRef.current = { clientX: e.clientX, clientY: e.clientY };
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const coords = pendingRef.current;
      const el = cardRef.current;
      if (!coords || !el) return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (coords.clientX - rect.left) / rect.width;
      const py = (coords.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);

      isTiltedRef.current = true;
      el.style.transition = 'transform 60ms linear';
      el.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

      if (glareRef.current) {
        glareRef.current.style.opacity = '1';
        glareRef.current.style.background = `radial-gradient(circle 280px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, ${glareColor}, transparent 70%)`;
      }
    });
  };

  const handleMouseLeave = (e) => {
    resetTilt();
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={onMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerLeave={resetTilt}
      style={{ transform: FLAT_TRANSFORM }}
      className={`relative preserve-3d will-change-transform ${className}`}
      {...props}
    >
      {/* Dynamic 3D specular glare layer */}
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {children}
    </div>
  );
}
