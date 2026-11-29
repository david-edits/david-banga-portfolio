import { useCallback, useEffect, useRef, useState } from 'react';

const FLAT_TRANSFORM = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';

/**
 * Interactive 3D depth card with smooth perspective tilt & dynamic specular glare.
 * Always resets cleanly back to 0deg on leave, fast pointer flick, or scroll.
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
  const isTiltedRef = useRef(false);
  const [transform, setTransform] = useState(FLAT_TRANSFORM);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const resetTilt = useCallback(() => {
    if (!isTiltedRef.current) return;
    isTiltedRef.current = false;
    setTransform(FLAT_TRANSFORM);
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  // Guarantee reset even if mouseleave is missed (e.g., scrolling while hovering or fast flick)
  useEffect(() => {
    const checkBounds = (clientX, clientY) => {
      if (!isTiltedRef.current || !cardRef.current) return;
      const r = cardRef.current.getBoundingClientRect();
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) {
        resetTilt();
      }
    };

    const onDocMove = (e) => checkBounds(e.clientX, e.clientY);
    const onScroll = () => resetTilt();
    const onBlur = () => resetTilt();

    window.addEventListener('pointermove', onDocMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('pointermove', onDocMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', onBlur);
    };
  }, [resetTilt]);

  const handleMouseMove = (e) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    isTiltedRef.current = true;
    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`
    );
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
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
      style={{
        transform,
        transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative preserve-3d will-change-transform ${className}`}
      {...props}
    >
      {/* Dynamic 3D specular glare layer */}
      <div
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle 280px at ${glare.x}% ${glare.y}%, ${glareColor}, transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
