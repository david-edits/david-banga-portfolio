/**
 * Clipizo-inspired under-damped spring letter physics engine.
 * - Zero layout shift: measures real glyphs via TreeWalker + Range.getBoundingClientRect()
 * - Under-damped spring (SPRING = 240, DAMPING = 13) with radial cursor repulsion,
 *   sweep flick, click shockwave, and load/scroll hop wave.
 * - Automatically disables on coarse/touch pointers & prefers-reduced-motion.
 */

const SPRING = 240;
const DAMPING = 13;
const PUSH = 26;
const REACH = 150;
const WAVE_SPEED = 1400;
const HELLO_VEL = 420;
const CLICK_KICK = 900;
const MAX_ROT = 14;

export function initSpringLetters(rootSelector = 'h1, h2') {
  if (typeof window === 'undefined') return () => {};

  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fineHover || reducedMotion) return () => {};

  const controllers = new Map();
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerVx = 0;
  let pointerVy = 0;
  let lastPointerTime = performance.now();
  let rafId = 0;

  class HeadingController {
    constructor(el) {
      this.el = el;
      this.glyphs = [];
      this.overlay = null;
      this.active = false;
      this.hasWaved = false;
      this.savedColor = '';
      this.k = 1;
    }

    mount() {
      if (this.overlay) return;
      const computed = window.getComputedStyle(this.el);
      const fontSize = parseFloat(computed.fontSize) || 48;
      this.k = Math.max(fontSize / 86.4, 0.35);

      // Ensure relative positioning for overlay alignment
      if (computed.position === 'static') {
        this.el.style.position = 'relative';
      }

      const elRect = this.el.getBoundingClientRect();
      const overlay = document.createElement('span');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText =
        'position:absolute;inset:0;pointer-events:none;z-index:2;overflow:visible;';

      const walker = document.createTreeWalker(this.el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const glyphs = [];

      let node;
      while ((node = walker.nextNode())) {
        // Skip empty whitespace nodes or nodes inside aria-hidden
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const parentEl = node.parentElement;
        if (!parentEl || parentEl.closest('[aria-hidden="true"]')) continue;

        const parentStyle = window.getComputedStyle(parentEl);
        const text = node.nodeValue;

        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '\n' || ch === '\t') continue;

          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          const span = document.createElement('span');
          span.textContent = ch;
          span.style.cssText = `
            position:absolute;
            left:${rect.left - elRect.left}px;
            top:${rect.top - elRect.top}px;
            width:${rect.width}px;
            height:${rect.height}px;
            display:inline-block;
            color:${parentStyle.color};
            font-family:${parentStyle.fontFamily};
            font-size:${parentStyle.fontSize};
            font-weight:${parentStyle.fontWeight};
            font-style:${parentStyle.fontStyle};
            line-height:${parentStyle.lineHeight};
            letter-spacing:${parentStyle.letterSpacing};
            text-transform:${parentStyle.textTransform};
            will-change:transform;
            transform-origin:center center;
          `;
          overlay.appendChild(span);

          glyphs.push({
            span,
            cx: rect.left + rect.width * 0.5,
            cy: rect.top + rect.height * 0.5,
            baseX: rect.left - elRect.left,
            baseY: rect.top - elRect.top,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
          });
        }
      }

      if (!glyphs.length) return;

      this.savedColor = this.el.style.color;
      this.el.style.color = 'transparent';
      // Also hide colored child spans temporarily while overlay is mounted
      this.childSpans = Array.from(this.el.querySelectorAll('span')).filter(
        (s) => !s.hasAttribute('aria-hidden')
      );
      this.childSpans.forEach((s) => {
        s.dataset.prevColor = s.style.color;
        s.style.color = 'transparent';
      });

      this.el.appendChild(overlay);
      this.overlay = overlay;
      this.glyphs = glyphs;
      this.active = true;
    }

    teardown() {
      if (!this.overlay) return;
      this.overlay.remove();
      this.overlay = null;
      this.glyphs = [];
      this.active = false;
      this.el.style.color = this.savedColor || '';
      if (this.childSpans) {
        this.childSpans.forEach((s) => {
          s.style.color = s.dataset.prevColor || '';
          delete s.dataset.prevColor;
        });
        this.childSpans = null;
      }
    }

    triggerWave() {
      if (this.hasWaved) return;
      this.hasWaved = true;
      this.mount();
      if (!this.glyphs.length) return;

      const minX = Math.min(...this.glyphs.map((g) => g.cx));
      const speed = WAVE_SPEED * this.k;
      this.glyphs.forEach((g) => {
        const delayMs = ((g.cx - minX) / speed) * 1000;
        setTimeout(() => {
          if (this.active) {
            g.vy -= HELLO_VEL * this.k;
          }
        }, delayMs);
      });
    }

    triggerRipple(clickX, clickY) {
      this.mount();
      if (!this.glyphs.length) return;
      const elRect = this.el.getBoundingClientRect();
      this.glyphs.forEach((g) => {
        const gx = elRect.left + g.baseX + g.x;
        const gy = elRect.top + g.baseY + g.y;
        const dx = gx - clickX;
        const dy = gy - clickY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 420) {
          const delayMs = (dist / 1400) * 1000;
          const force = (1 - dist / 420) * CLICK_KICK * this.k;
          setTimeout(() => {
            if (!this.active) return;
            g.vx += (dx / dist) * force;
            g.vy += (dy / dist) * force - 0.25 * force;
          }, delayMs);
        }
      });
    }

    step(dt, isCursorNear) {
      if (!this.active) return false;
      const elRect = this.el.getBoundingClientRect();
      const reach = REACH * Math.max(this.k, 0.35);
      let moving = false;

      for (const g of this.glyphs) {
        const gx = elRect.left + g.baseX + 8;
        const gy = elRect.top + g.baseY + 8;
        const dx = gx - pointerX;
        const dy = gy - pointerY;
        const dist = Math.hypot(dx, dy);

        let targetX = 0;
        let targetY = 0;

        if (isCursorNear && dist < reach && dist > 0.01) {
          const falloff = Math.pow(1 - dist / reach, 2);
          const push = falloff * PUSH * this.k;
          targetX = (dx / dist) * push;
          targetY = (dy / dist) * push;

          // Sweep flick
          if (dist < reach * 0.6) {
            g.vx += pointerVx * 0.03 * this.k;
            g.vy += pointerVy * 0.03 * this.k;
          }
        }

        // Under-damped spring integration
        const ax = (targetX - g.x) * SPRING - g.vx * DAMPING;
        const ay = (targetY - g.y) * SPRING - g.vy * DAMPING;
        g.vx += ax * dt;
        g.vy += ay * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;

        const rot = Math.max(
          -MAX_ROT,
          Math.min(MAX_ROT, (g.x * 0.5 + g.vx * 0.004) / this.k)
        );

        g.span.style.transform = `translate3d(${g.x.toFixed(2)}px, ${g.y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;

        if (
          Math.abs(g.x) > 0.15 ||
          Math.abs(g.y) > 0.15 ||
          Math.abs(g.vx) > 0.5 ||
          Math.abs(g.vy) > 0.5
        ) {
          moving = true;
        }
      }

      if (!moving && !isCursorNear) {
        this.teardown();
      }
      return moving;
    }
  }

  const elements = Array.from(document.querySelectorAll(rootSelector)).filter(
    (el) => !el.closest('nav, footer, button, a')
  );
  elements.forEach((el) => controllers.set(el, new HeadingController(el)));

  const onMouseMove = (e) => {
    const now = performance.now();
    const dt = Math.max((now - lastPointerTime) / 1000, 0.008);
    pointerVx = Math.max(-4000, Math.min(4000, (e.clientX - pointerX) / dt));
    pointerVy = Math.max(-4000, Math.min(4000, (e.clientY - pointerY) / dt));
    pointerX = e.clientX;
    pointerY = e.clientY;
    lastPointerTime = now;

    controllers.forEach((ctrl, el) => {
      const rect = el.getBoundingClientRect();
      const pad = REACH * Math.max(ctrl.k, 0.35);
      const near =
        pointerX >= rect.left - pad &&
        pointerX <= rect.right + pad &&
        pointerY >= rect.top - pad &&
        pointerY <= rect.bottom + pad;
      if (near && !ctrl.active) {
        ctrl.mount();
      }
    });
  };

  const onClick = (e) => {
    if (e.target instanceof Element && e.target.closest('a, button, input, select, textarea')) {
      return;
    }
    controllers.forEach((ctrl, el) => {
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left - 120 &&
        e.clientX <= rect.right + 120 &&
        e.clientY >= rect.top - 120 &&
        e.clientY <= rect.bottom + 120
      ) {
        ctrl.triggerRipple(e.clientX, e.clientY);
      }
    });
  };

  // Scroll-triggered hello wave on headings as they enter viewport
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const ctrl = controllers.get(entry.target);
          if (ctrl && !ctrl.hasWaved) {
            setTimeout(() => ctrl.triggerWave(), 220);
          }
        }
      });
    },
    { threshold: 0.85 }
  );

  elements.forEach((el) => observer.observe(el));

  // Hero initial hello wave after fonts are ready
  document.fonts?.ready.then(() => {
    const first = elements[0];
    const ctrl = first ? controllers.get(first) : null;
    if (ctrl && window.scrollY <= 60) {
      setTimeout(() => ctrl.triggerWave(), 550);
    }
  });

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('click', onClick);

  let lastFrame = performance.now();
  const loop = (now) => {
    const dt = Math.min((now - lastFrame) / 1000, 0.033);
    lastFrame = now;

    controllers.forEach((ctrl, el) => {
      const rect = el.getBoundingClientRect();
      const pad = REACH * Math.max(ctrl.k, 0.35);
      const near =
        pointerX >= rect.left - pad &&
        pointerX <= rect.right + pad &&
        pointerY >= rect.top - pad &&
        pointerY <= rect.bottom + pad;
      ctrl.step(dt, near);
    });

    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('click', onClick);
    controllers.forEach((ctrl) => ctrl.teardown());
    controllers.clear();
  };
}
