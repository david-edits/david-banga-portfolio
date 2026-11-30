import { useEffect, useRef, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';

const TOOLS = [
  {
    name: 'DaVinci Resolve',
    role: 'Color Grading & Finishing',
    detail: 'Node-based color science, film emulation, and cinema-grade LUT pipelines.',
    logo: '/logos/davinci.jpg',
  },
  {
    name: 'After Effects',
    role: 'Motion Graphics & VFX',
    detail: '3D camera tracking, kinetic typography, compositing, and seamless transitions.',
    logo: '/logos/after-effects.jpg',
  },
  {
    name: 'Premiere Pro',
    role: 'Editing & Sound Sync',
    detail: 'High-retention pacing, multi-cam narrative cuts, and rapid short-form workflows.',
    logo: '/logos/premiere.jpg',
  },
  {
    name: 'Adobe Photoshop',
    role: 'Thumbnails & Key Visuals',
    detail: 'High-CTR cover art, clean plate extensions, and custom texture compositing.',
    logo: '/logos/photoshop.jpg',
  },
  {
    name: 'Higgsfield AI',
    role: 'Realistic AI Video Gen',
    detail: 'Photorealistic AI motion sequences, dynamic camera moves, and next-gen shots.',
    logo: '/logos/higgsfield.jpg',
  },
  {
    name: 'ChatGPT & Claude AI',
    role: 'AI Creative Direction',
    detail: 'Hook engineering, script structuring, campaign angles, and workflow automation.',
    logo: '/logos/chatgpt.jpg',
  },
];

export default function AboutSoftwareSection() {
  const cardRefs = useRef([]);
  const [mobileStyles, setMobileStyles] = useState([]);

  // Apple Notification-Stack 3D depth effect on Phone (< 640px) only; Tablet & Desktop untouched
  useEffect(() => {
    let rafId = 0;

    const updateStack = () => {
      if (window.innerWidth >= 640) {
        setMobileStyles((prev) => (prev.length ? [] : prev));
        return;
      }

      const vh = window.innerHeight;
      const center = vh * 0.5;
      const next = cardRefs.current.map((el) => {
        if (!el) return {};
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height * 0.5;
        const norm = Math.max(-1, Math.min(1, (cardCenter - center) / (vh * 0.55)));
        const abs = Math.abs(norm);

        const scale = 1 - abs * 0.12; // 1.0 -> 0.88 at edges
        const opacity = 1 - abs * 0.42; // 1.0 -> 0.58 at edges
        const rotateX = norm * -14; // tilts gently top/bottom like iOS notification stack
        const translateY = norm * -10;

        return {
          transform: `perspective(900px) translate3d(0, ${translateY.toFixed(1)}px, 0) rotateX(${rotateX.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
          opacity: Number(opacity.toFixed(2)),
          transition: 'transform 120ms ease-out, opacity 120ms ease-out',
        };
      });

      setMobileStyles(next);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* About Header */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
              <UserCheck className="h-3.5 w-3.5" />
              About David Banga
            </div>
            <KineticHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              segments={[
                { text: 'Craft Meets' },
                { text: 'AI Filmmaking', className: 'text-[#FF5E14]', accentOnHover: true },
              ]}
            />
          </div>

          <p className="text-sm leading-relaxed text-white/70 lg:col-span-5">
            I’m <span className="font-semibold text-white">David Banga</span> — an enthusiast of
            video editing, filmmaking, and AI-driven content. From punchy short-form reels to luxury
            real estate, commercial ads, and cinematic storytelling, I blend precision post-production
            with cutting-edge generative AI.
          </p>
        </div>

        {/* 3D Software & AI Tools Grid with Logo + Text (+ iOS Notification Stack on Phone) */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, idx) => (
            <div
              key={tool.name}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={mobileStyles[idx] || undefined}
              className="will-change-transform"
            >
              <Tilt3DCard
                maxTilt={8}
                data-cursor="inspect"
                className="group h-full rounded-3xl border border-white/10 bg-[#0d0d12] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.6)] transition-colors hover:border-[#FF5E14]/60 hover:shadow-[0_0_45px_rgba(255,94,20,0.28)]"
              >
                <div className="flex items-center gap-4" style={{ transform: 'translateZ(26px)' }}>
                  <img
                    src={assetUrl(tool.logo)}
                    alt={tool.name}
                    className="h-14 w-14 shrink-0 rounded-2xl border border-white/15 object-cover shadow-[0_10px_28px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105"
                  />
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#FF7A2F]">
                      {tool.role}
                    </div>
                    <h3 className="mt-0.5 font-display text-xl font-bold text-white">{tool.name}</h3>
                  </div>
                </div>

                <p
                  style={{ transform: 'translateZ(16px)' }}
                  className="mt-4 text-xs leading-relaxed text-white/65"
                >
                  {tool.detail}
                </p>
              </Tilt3DCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
