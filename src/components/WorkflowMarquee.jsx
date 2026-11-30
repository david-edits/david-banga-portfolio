import { assetUrl } from '../utils/assetUrl';

const WORKFLOW_ITEMS = [
  { name: 'DaVinci Resolve', tag: 'Color & Finishing', logo: '/logos/davinci.jpg' },
  { name: 'After Effects', tag: 'Motion & VFX', logo: '/logos/after-effects.jpg' },
  { name: 'Premiere Pro', tag: 'Narrative & Pacing', logo: '/logos/premiere.jpg' },
  { name: 'Photoshop', tag: 'Thumbnails & Retouch', logo: '/logos/photoshop.jpg' },
  { name: 'Higgsfield AI', tag: 'Realistic AI Video', logo: '/logos/higgsfield.jpg' },
  { name: 'ChatGPT', tag: 'Concept & Hooks', logo: '/logos/chatgpt.jpg' },
  { name: 'AI Visual Gen', tag: 'Photoreal Assets', logo: '/logos/chatgpt-teal.jpg' },
];

function MarqueeTrack({ keyPrefix }) {
  const repeated = [...WORKFLOW_ITEMS, ...WORKFLOW_ITEMS];
  return (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {repeated.map((item, idx) => (
        <div
          key={`${keyPrefix}-${item.name}-${idx}`}
          className="flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-[#0e0e13]/90 py-1.5 pr-4 pl-2 transition-colors hover:border-[#FF5E14]/50 hover:bg-[#161210]"
        >
          <img
            src={assetUrl(item.logo)}
            alt={item.name}
            className="h-8 w-8 rounded-xl object-cover shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
          />
          <div className="leading-tight">
            <div className="text-xs font-semibold text-white">{item.name}</div>
            <div className="text-[10px] text-white/45">{item.tag}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function WorkflowMarquee({ reverse = false, label = 'Consistent Production Workflow' }) {
  return (
    <div className="relative w-full overflow-hidden border-y border-white/8 bg-white/[0.015] py-4">
      {/* Warm orange edge glow lines */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#FF5E14]/60 to-transparent" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#FF5E14]/40 to-transparent" />

      {label && (
        <div className="mb-3 text-center">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-white/45">
            ⚡ {label}
          </span>
        </div>
      )}

      {/* Seamless CSS alpha mask so edges fade cleanly into fluid background */}
      <div
        className="marquee-wrapper relative overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
        }}
      >
        <div className={reverse ? 'animate-marquee-right' : 'animate-marquee-left'}>
          <MarqueeTrack keyPrefix="a" />
          <MarqueeTrack keyPrefix="b" />
        </div>
      </div>
    </div>
  );
}
