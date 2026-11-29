import { useEffect, useState } from 'react';
import { Sparkles, Clock } from 'lucide-react';

function getGreetingData(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return {
      greeting: 'Good Morning',
      vibe: 'Fresh timeline. Ready to cut something bold.',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      greeting: 'Good Afternoon',
      vibe: 'Peak creative hours. Welcome to David’s edit suite.',
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      greeting: 'Good Evening',
      vibe: 'Golden hour grading & cinema-grade storytelling.',
    };
  }
  return {
    greeting: 'Late Night Studio Session',
    vibe: 'Best edits happen after dark. Welcome in.',
  };
}

export default function TimeGreetingBanner() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const { greeting, vibe } = getGreetingData(now);
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-xs text-white/85 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5E14] opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF5E14]" />
      </span>
      <span className="font-semibold text-[#FF7A2F]">{greeting}</span>
      <span className="hidden text-white/40 sm:inline">•</span>
      <span className="hidden text-white/75 sm:inline">{vibe}</span>
      <span className="inline-flex items-center gap-1 rounded-full bg-white/8 px-2 py-0.5 font-mono-tech text-[11px] text-white/80">
        <Clock className="h-3 w-3 text-[#FF5E14]" />
        {timeStr}
      </span>
      <Sparkles className="h-3.5 w-3.5 text-[#FF7A2F]" />
    </div>
  );
}
