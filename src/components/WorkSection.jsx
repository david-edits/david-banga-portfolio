import { useRef, useState } from 'react';
import { Play, X, Sparkles, Film } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';

const NICHES = [
  'All',
  'Real Estate',
  'Commercial Ad',
  'Cinema Ads',
  'Health & Dietitian',
  'Products',
  'Luxury Tiles',
  'Marketing & Campaigns',
  'Cinematic & Storytelling',
];

const PROJECTS = [
  {
    id: 'p1',
    title: 'Obsidian Penthouse Tour',
    niche: 'Real Estate',
    tools: 'DaVinci Resolve • After Effects',
    videoSrc: '/videos/real-estate-1.mp4',
    filterStyle: 'contrast(1.08) saturate(1.1)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p1b',
    title: 'Skyline Villa Showcase',
    niche: 'Real Estate',
    tools: 'Premiere Pro • DaVinci Resolve',
    videoSrc: '/videos/real-estate-2.mp4',
    filterStyle: 'contrast(1.06) saturate(1.08)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p2',
    title: 'Aurelia Porcelain & Marble',
    niche: 'Luxury Tiles',
    tools: 'Premiere Pro • Higgsfield AI',
    videoSrc: '/demo-reel.mp4',
    filterStyle: 'contrast(1.18) sepia(0.15) saturate(1.2)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p3',
    title: 'Pulse Chrono — Launch Film',
    niche: 'Products',
    tools: 'After Effects • DaVinci Resolve',
    videoSrc: '/videos/product-1.mp4',
    filterStyle: 'contrast(1.06) saturate(1.08)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p4',
    title: 'Vitality & Nutrition Blueprint',
    niche: 'Health & Dietitian',
    tools: 'Premiere Pro • Claude • ChatGPT',
    videoSrc: '/demo-reel.mp4',
    filterStyle: 'brightness(1.06) contrast(1.08) saturate(1.12)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p5',
    title: 'Apex Performance Campaign',
    niche: 'Marketing & Campaigns',
    tools: 'DaVinci Resolve • After Effects',
    videoSrc: '/demo-reel.mp4',
    filterStyle: 'contrast(1.15) saturate(1.25)',
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'p6',
    title: 'Midnight Horizon — Short Film',
    niche: 'Cinematic & Storytelling',
    tools: 'DaVinci Resolve • Higgsfield AI',
    videoSrc: '/videos/cinematic-1.mp4',
    filterStyle: 'contrast(1.06) saturate(1.08)',
    aspect: 'aspect-[4/5]',
  },
];

function ProjectVideoCard({ project, onOpen }) {
  const videoRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseEnter = () => {
    setHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <Tilt3DCard
      maxTilt={8}
      data-cursor="play"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpen(project)}
      className="group overflow-hidden rounded-3xl border border-white/12 bg-[#0d0d12] p-3 shadow-[0_20px_60px_rgba(0,0,0,0.65)] transition-all duration-300 hover:border-[#FF5E14]/60 hover:shadow-[0_0_50px_rgba(255,94,20,0.32)]"
    >
      <div className={`relative ${project.aspect} w-full overflow-hidden rounded-2xl bg-black`}>
        <video
          ref={videoRef}
          src={assetUrl(project.videoSrc)}
          muted
          loop
          playsInline
          preload="metadata"
          style={{ filter: project.filterStyle }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/20 to-transparent" />

        {/* Top Niche Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <Film className="h-3 w-3 text-[#FF5E14]" />
          {project.niche}
        </div>

        {/* Center Play Icon */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            hovered ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md">
            <Play className="ml-0.5 h-5 w-5 fill-white" />
          </span>
        </div>
      </div>
    </Tilt3DCard>
  );
}

export default function WorkSection() {
  const [activeNiche, setActiveNiche] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects =
    activeNiche === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.niche.toLowerCase() === activeNiche.toLowerCase());

  return (
    <section id="work" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
              <Sparkles className="h-3.5 w-3.5" />
              Selected Client Work
            </div>
            <KineticHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              segments={[
                { text: 'Multi-Niche' },
                { text: 'Edits', className: 'text-[#FF5E14]', accentOnHover: true },
              ]}
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            Hover any card for instant looping preview. Filter across real estate, luxury tiles,
            products, health & dietitian, commercial ads, and cinematic storytelling.
          </p>
        </div>

        {/* Niche Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {NICHES.map((niche) => {
            const active = activeNiche === niche;
            return (
              <button
                key={niche}
                type="button"
                onClick={() => setActiveNiche(niche)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-[#FF5E14] text-white shadow-[0_0_20px_rgba(255,94,20,0.45)]'
                    : 'border border-white/12 bg-white/[0.04] text-white/70 hover:border-white/25 hover:text-white'
                }`}
              >
                {niche}
              </button>
            );
          })}
        </div>

        {/* Video Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectVideoCard
              key={project.id}
              project={project}
              onOpen={setSelectedProject}
            />
          ))}
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#0d0d12] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {selectedProject.niche}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <video
              src={assetUrl(selectedProject.videoSrc)}
              controls
              autoPlay
              loop
              playsInline
              style={{ filter: selectedProject.filterStyle }}
              className="max-h-[70vh] w-full rounded-2xl bg-black object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
