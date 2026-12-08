import { useState } from 'react';
import { Mail, Send, CheckCircle2, Copy, Check, ArrowUpRight, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';
import SocialsFolder from './SocialsFolder';

const EMAIL = 'editor.david263@gmail.com';

const PROJECT_NICHES = [
  'Short Form / Reels',
  'Real Estate',
  'Commercial Ad',
  'Cinema Ads',
  'Health & Dietitian',
  'Product Showcase',
  'Luxury Tiles / Interior',
  'Marketing & Campaign Ads',
  'Cinematic & Storytelling',
  'AI-Driven Content',
  'Others',
];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    niche: PROJECT_NICHES[0],
    message: '',
  });

  const handleCopy = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !email || !message) return;

    setSubmitting(true);
    setErrorMsg('');

    const [supaRes, mailRes] = await Promise.allSettled([
      supabase.from('inquiries').insert([
        {
          name,
          email,
          niche: form.niche,
          message,
        },
      ]),
      fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New Portfolio Inquiry: ${form.niche} (${name})`,
          _template: 'table',
          name,
          email,
          niche: form.niche,
          message,
        }),
      }),
    ]);

    setSubmitting(false);

    const supaOk = supaRes.status === 'fulfilled' && !supaRes.value?.error;
    let mailOk = false;
    if (mailRes.status === 'fulfilled' && mailRes.value?.ok) {
      try {
        const json = await mailRes.value.json();
        mailOk = json?.success === 'true' || json?.success === true || mailRes.value.ok;
      } catch {
        mailOk = true;
      }
    }

    if (!supaOk && !mailOk) {
      setErrorMsg('Could not send your inquiry right now. Please try again or email directly.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <section id="contact" className="relative py-20 sm:py-28">
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-[#FF5E14]/15 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Direct Mail & Info */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
              <Mail className="h-3.5 w-3.5" />
              Let’s Create Together
            </div>

            <KineticHeading
              as="h2"
              className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              segments={[
                { text: 'Start Your' },
                { text: 'Next Edit', className: 'text-[#FF5E14]', accentOnHover: true },
              ]}
            />

            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Have raw footage, a brand campaign, or an AI-driven concept in mind? Send a direct
              email or fill out the project brief and I’ll get back to you promptly.
            </p>

            <Tilt3DCard
              maxTilt={6}
              className="mt-8 rounded-3xl border border-white/12 bg-[#0d0d12] p-6 shadow-xl"
            >
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-white/45">
                Direct Email
              </div>
              <div className="mt-2 break-all text-base font-semibold text-white">{EMAIL}</div>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`mailto:${EMAIL}?subject=Video%20Editing%20Inquiry`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5E14] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(255,94,20,0.45)] transition-colors hover:bg-[#ff7332]"
                >
                  Open Mail App
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/10"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Email
                    </>
                  )}
                </button>
              </div>
            </Tilt3DCard>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/12 bg-[#0d0d12]/95 p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-white">
                    Message Received!
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-white/65">
                    Thanks, <span className="text-white font-medium">{form.name}</span>. Your{' '}
                    <span className="text-[#FF7A2F]">{form.niche}</span> inquiry is ready — David
                    will connect with you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', email: '', niche: PROJECT_NICHES[0], message: '' });
                    }}
                    className="mt-6 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-medium text-white/75">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Alex Morgan"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#FF5E14]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-white/75">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="alex@brand.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#FF5E14]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/75">
                      Project Niche
                    </label>
                    <select
                      value={form.niche}
                      onChange={(e) => setForm({ ...form, niche: e.target.value })}
                      className="w-full rounded-xl border border-white/12 bg-[#14141a] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#FF5E14]"
                    >
                      {PROJECT_NICHES.map((niche) => (
                        <option key={niche} value={niche} className="bg-[#0d0d12] text-white">
                          {niche}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/75">
                      Project Details & Vision
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell me about your footage, style references, and timeline..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#FF5E14]"
                    />
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                      <p>{errorMsg}</p>
                      <a
                        href={`mailto:${EMAIL}?subject=${encodeURIComponent(
                          `Portfolio Inquiry: ${form.niche} (${form.name.trim() || 'Client'})`
                        )}&body=${encodeURIComponent(
                          `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nNiche: ${form.niche}\n\n${form.message.trim()}`
                        )}`}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FF5E14] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#ff7332]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Send via Mail App (Pre-filled)
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5E14] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_0_30px_rgba(255,94,20,0.45)] transition-all hover:bg-[#ff7332] hover:shadow-[0_0_40px_rgba(255,94,20,0.7)] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Project Inquiry
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Floating 3D Social Media Folder */}
        <SocialsFolder />
      </div>
    </section>
  );
}
