import { useEffect, useRef, useState } from 'react';
import { Play, Sparkles, MoveHorizontal } from 'lucide-react';

/**
 * Apple-style bold dynamic cursor consistent across Windows & macOS.
 * - Default: frosted bold ring + precision dot.
 * - Photo/Video hover: morphs into a sleek blended lens/icon ring (no text labels!).
 */
export default function AppleCursor() {
  const outerRef = useRef(null);
  const dotRef = useRef(null);
  const visibleRef = useRef(false);
  const modeRef = useRef('default');
  const [cursorMode, setCursorMode] = useState('default');
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: mouse.x, y: mouse.y };
    const dot = { x: mouse.x, y: mouse.y };
    let rafId = 0;

    const setModeIfChanged = (next) => {
      if (modeRef.current !== next) {
        modeRef.current = next;
        setCursorMode(next);
      }
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setIsVisible(true);
      }

      const target = e.target;
      if (!target || !(target instanceof Element)) return;

      const customEl = target.closest('[data-cursor]');
      if (customEl) {
        setModeIfChanged(customEl.getAttribute('data-cursor') || 'default');
        return;
      }

      if (target.closest('input, textarea, select')) {
        setModeIfChanged('text');
        return;
      }

      if (target.closest('a, button, [role="button"]')) {
        setModeIfChanged('link');
        return;
      }

      setModeIfChanged('default');
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseLeave = () => {
      visibleRef.current = false;
      setIsVisible(false);
    };
    const handleMouseEnter = () => {
      visibleRef.current = true;
      setIsVisible(true);
    };

    const tick = () => {
      pos.x += (mouse.x - pos.x) * 0.22;
      pos.y += (mouse.y - pos.y) * 0.22;
      dot.x += (mouse.x - dot.x) * 0.55;
      dot.y += (mouse.y - dot.y) * 0.55;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dot.x}px, ${dot.y}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  if (!isVisible) return null;

  const isMedia = cursorMode === 'play' || cursorMode === 'drag' || cursorMode === 'inspect';

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      {/* Outer morphing Apple-style bold ring / blended lens */}
      <div
        ref={outerRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform ${
          cursorMode === 'inspect' ? 'mix-blend-difference' : ''
        }`}
      >
        <div
          className={[
            'flex items-center justify-center rounded-full transition-all duration-200 ease-out',
            isPressed ? 'scale-90' : 'scale-100',
            cursorMode === 'default' &&
              'h-9 w-9 border-2 border-white/60 bg-white/10 backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.12)]',
            cursorMode === 'link' &&
              'h-12 w-12 border-2 border-[#FF5E14] bg-[#FF5E14]/15 backdrop-blur-md shadow-[0_0_24px_rgba(255,94,20,0.45)]',
            cursorMode === 'text' &&
              'h-7 w-1 border-none bg-[#FF5E14] shadow-[0_0_12px_rgba(255,94,20,0.8)]',
            cursorMode === 'play' &&
              'h-14 w-14 border-2 border-white/80 bg-[#FF5E14]/75 text-white backdrop-blur-md shadow-[0_0_32px_rgba(255,94,20,0.7)]',
            cursorMode === 'drag' &&
              'h-12 w-12 border-2 border-white bg-[#FF5E14]/80 text-white backdrop-blur-md shadow-[0_0_28px_rgba(255,94,20,0.65)]',
            cursorMode === 'inspect' &&
              'h-16 w-16 border-2 border-white bg-white/90 text-black shadow-[0_0_28px_rgba(255,255,255,0.4)]',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {cursorMode === 'play' && <Play className="ml-0.5 h-5 w-5 fill-white" />}
          {cursorMode === 'drag' && <MoveHorizontal className="h-5 w-5" />}
          {cursorMode === 'inspect' && <Sparkles className="h-5 w-5" />}
        </div>
      </div>

      {/* Crisp inner Apple precision dot */}
      {cursorMode !== 'text' && !isMedia && (
        <div
          ref={dotRef}
          className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
        >
          <div
            className={`rounded-full transition-transform duration-150 ${
              cursorMode === 'link'
                ? 'h-2 w-2 bg-[#FF5E14] scale-125'
                : 'h-1.5 w-1.5 bg-white'
            } ${isPressed ? 'scale-75' : ''}`}
          />
        </div>
      )}
    </div>
  );
}
