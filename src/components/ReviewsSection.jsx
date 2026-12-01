import { BadgeCheck } from 'lucide-react';

const REVIEWS = [
  {
    id: 'r1',
    quote:
      '“David elevated every frame of our brand campaign. From sound design and pacing to the final color grade, every cut felt intentional and boosted our retention.”',
    name: 'Aarav Mehta',
    role: 'Marketing Solutions',
    initials: 'AM',
    accent: 'from-[#FF5E14]/30 to-[#FF5E14]/10 border-[#FF5E14]/40',
  },
  {
    id: 'r2',
    quote:
      '“David approaches every edit with a deep sense of rhythm. His work is never just about flashy transitions—it’s about how every shot connects and holds attention.”',
    name: 'Daniel Reyes',
    role: 'Director, Framehaus',
    initials: 'DR',
    accent: 'from-white/20 to-white/5 border-white/25',
  },
  {
    id: 'r3',
    quote:
      '“Our luxury tile & architectural reels went from static product clips to cinema-grade visual stories. Fast turnaround, razor-sharp instincts, and zero hand-holding.”',
    name: 'Riya Kapoor',
    role: 'Creative Lead, Ceramica',
    initials: 'RK',
    accent: 'from-amber-400/25 to-amber-500/5 border-amber-400/35',
  },
  {
    id: 'r4',
    quote:
      '“Combining AI-generated visuals with live-action footage seamlessly is rare. David delivered commercial spots that outperformed our previous agency cuts 3x.”',
    name: 'Julian Pierce',
    role: 'Producer, Vektor Inc.',
    initials: 'JP',
    accent: 'from-sky-400/25 to-sky-500/5 border-sky-400/35',
  },
  {
    id: 'r5',
    quote:
      '“Working with David was effortless. He understood the brief immediately, nailed the audio mix on the first pass, and made our launch reel look like a theatrical trailer.”',
    name: 'Hana Samoto',
    role: 'Founder, Willow Studio',
    initials: 'HS',
    accent: 'from-emerald-400/25 to-emerald-500/5 border-emerald-400/35',
  },
];

function VerifiedIcon() {
  return (
    <BadgeCheck
      className="h-5 w-5 shrink-0 fill-[#0099FF] text-[#070709]"
      aria-label="Verified client"
    />
  );
}

function ReviewCard({ review, className = '' }) {
  return (
    <article
      className={`w-full max-w-[370px] rounded-[10px] border border-[rgba(187,187,187,0.2)] bg-[#070709]/95 p-5 pb-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-md transition-colors duration-300 hover:border-white/35 ${className}`}
    >
      <div className="flex flex-col gap-[30px]">
        <p className="text-[17px] font-medium leading-[1.35] tracking-normal text-white sm:text-[19px]">
          {review.quote}
        </p>

        <div className="h-px w-full bg-white/15" />

        <div className="flex items-center gap-5 pr-2">
          <div
            className={`flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[5px] border bg-gradient-to-br font-display text-sm font-bold tracking-wider text-white ${review.accent}`}
          >
            {review.initials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[18px] font-medium leading-[1.3] text-white sm:text-[19px]">
                {review.name}
              </span>
              <VerifiedIcon />
            </div>
            <p className="mt-0.5 text-sm font-semibold leading-[17px] tracking-[0.1px] text-[#999999]">
              {review.role}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ReviewsSection() {
  const marqueeText = 'Testimonial© - Reviews';

  return (
    <section
      id="reviews"
      className="relative mx-auto max-w-[1480px] overflow-x-clip pt-24 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Top 3-column Framer-style Eyebrow Strip */}
      <div className="mx-auto mb-8 flex max-w-6xl items-center justify-between gap-4 px-4 font-mono-tech text-[11px] uppercase tracking-[0.16em] sm:px-6 sm:text-[13px]">
        <span className="text-white">© TESTIMONIALS</span>
        <span className="text-white/55">(DB® — 06)</span>
        <span className="hidden text-white/30 sm:inline">REAL FEEDBACK</span>
      </div>

      {/* Sticky Background Marquee + CTA Layer (cards scroll over this) */}
      <div className="relative">
        <div className="pointer-events-none sticky top-0 z-[1] flex h-[60vh] w-full flex-col items-center justify-center overflow-hidden sm:h-[82vh]">
          <div className="w-full overflow-hidden">
            <div className="animate-marquee-left flex w-max items-center">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center gap-12 pr-12">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="font-display text-5xl font-extrabold tracking-tight text-white/90 select-none sm:text-7xl lg:text-[128px] lg:leading-none"
                    >
                      {marqueeText}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <a
            href="#contact"
            className="pointer-events-auto mt-8 inline-flex items-center justify-center rounded-full border-2 border-white px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition-all duration-200 hover:border-[#FF5E14] hover:bg-[#FF5E14] hover:text-white sm:mt-10 sm:px-8 sm:py-3.5"
          >
            Get In Touch
          </a>
        </div>

        {/* Staggered 2-1-2 Editorial Cards Layer */}
        <div className="relative z-[2] -mt-[34vh] flex flex-col items-center gap-12 px-4 sm:-mt-[42vh] sm:gap-24 sm:px-6 lg:gap-[180px]">
          {/* Row 1 & 2 */}
          <div className="flex w-full flex-col items-center justify-center gap-8 md:flex-row md:items-start md:justify-between md:gap-10 lg:justify-center lg:gap-[260px] xl:gap-[380px]">
            <ReviewCard review={REVIEWS[0]} />
            <div className="w-full max-w-[370px] md:pt-16 lg:pt-[140px]">
              <ReviewCard review={REVIEWS[1]} />
            </div>
          </div>

          {/* Row 3 (Centered Solo Card) */}
          <div className="flex w-full justify-center">
            <ReviewCard review={REVIEWS[2]} />
          </div>

          {/* Row 4 & 5 */}
          <div className="flex w-full flex-col items-center justify-center gap-8 md:flex-row md:items-start md:justify-between md:gap-10 lg:justify-center lg:gap-[260px] xl:gap-[380px]">
            <ReviewCard review={REVIEWS[3]} />
            <div className="w-full max-w-[370px] md:pt-16 lg:pt-[140px]">
              <ReviewCard review={REVIEWS[4]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
