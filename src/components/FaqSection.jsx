import { useState } from 'react';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import KineticHeading from './KineticHeading';

const FAQS = [
  {
    num: '01',
    q: 'What types of videos do you edit?',
    a: 'I specialize in social media content, Instagram Reels, YouTube videos, brand commercials, cinematic edits, and promotional videos.',
  },
  {
    num: '02',
    q: 'Do you offer motion graphics and visual effects?',
    a: 'Yes! I work with motion graphics, VFX, compositing, color grading, and creative transitions to elevate your content.',
  },
  {
    num: '03',
    q: 'How long does it take to complete a project?',
    a: "Turnaround time depends on the project's scope and complexity. I'll confirm the estimated delivery timeline before we begin.",
  },
  {
    num: '04',
    q: 'Can you provide sample for the project?',
    a: 'Yes, i provide the sample but on the dependency of the project.',
  },
  {
    num: '05',
    q: 'Do you offer revisions?',
    a: 'Yes! Revisions are available according to the agreed project scope to ensure the final video aligns with your vision.',
  },
  {
    num: '06',
    q: 'How can I hire you for my next project?',
    a: "Simply reach out through my contact form with your project details. Let's discuss your vision and bring your ideas to life.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(-1);

  return (
    <section id="faqs" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
            <HelpCircle className="h-3.5 w-3.5" />
            Got Questions?
          </div>
          <KineticHeading
            as="h2"
            className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
            segments={[
              { text: 'Frequently Asked' },
              { text: 'Questions', className: 'text-[#FF5E14]', accentOnHover: true },
            ]}
          />
        </div>

        <div className="mt-12 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.num}
                className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                  isOpen
                    ? 'border-[#FF5E14]/50 bg-[#100d0c]'
                    : 'border-white/10 bg-[#0d0d12] hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono-tech text-xs font-semibold text-[#FF5E14]">
                      {item.num}
                    </span>
                    <span className="text-sm font-semibold text-white sm:text-base">
                      {item.q}
                    </span>
                  </div>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-[#FF5E14] bg-[#FF5E14] text-white'
                        : 'border-white/15 bg-white/5 text-white/70'
                    }`}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 pl-14 text-sm leading-relaxed text-white/70 sm:px-6 sm:pb-6 sm:pl-16">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
