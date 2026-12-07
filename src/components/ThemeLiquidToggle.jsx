import { Moon, Sun } from 'lucide-react';

/**
 * Apple-inspired Liquid Glass Dark / Light mode toggle pill.
 * Compact enough to sit beside the Dynamic Island on Mobile, Tablet & Desktop.
 */
export default function ThemeLiquidToggle({ theme = 'dark', onToggle }) {
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      onClick={onToggle}
      data-cursor="pointer"
      className={`group relative flex h-10 w-[68px] shrink-0 items-center rounded-full p-1 backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11 sm:w-[76px] ${
        isLight
          ? 'border border-black/12 bg-white/75 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_10px_28px_rgba(17,17,22,0.12)]'
          : 'border border-white/20 bg-[#121218]/75 shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_12px_32px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Liquid Glass Top Specular Sheen */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-2 top-[2px] h-[42%] rounded-full transition-opacity duration-300 ${
          isLight
            ? 'bg-gradient-to-b from-white/90 to-transparent opacity-90'
            : 'bg-gradient-to-b from-white/22 to-transparent opacity-80'
        }`}
      />

      {/* Background Track Icons */}
      <span className="relative z-0 flex w-full items-center justify-between px-1.5 sm:px-2">
        <Moon
          className={`h-3.5 w-3.5 transition-all duration-300 ${
            isLight ? 'text-black/35 scale-90' : 'text-white/40 scale-90'
          }`}
        />
        <Sun
          className={`h-3.5 w-3.5 transition-all duration-300 ${
            isLight ? 'text-[#FF5E14]/45 scale-90' : 'text-white/40 scale-90'
          }`}
        />
      </span>

      {/* Sliding Liquid Glass Thumb */}
      <span
        style={{
          transform: isLight ? 'translate3d(28px, 0, 0)' : 'translate3d(0px, 0, 0)',
        }}
        className={`absolute left-1 top-1 z-10 flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:h-9 sm:w-9 ${
          isLight
            ? 'translate-x-[0px] sm:translate-x-[4px] border border-white/90 bg-gradient-to-b from-white via-[#fff7f2] to-[#ffe6d6] text-[#FF5E14] shadow-[0_4px_14px_rgba(255,94,20,0.28),inset_0_1px_1px_rgba(255,255,255,1)]'
            : 'border border-white/35 bg-gradient-to-b from-white/30 via-white/15 to-[#FF5E14]/25 text-white shadow-[0_4px_16px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.55)]'
        }`}
      >
        {isLight ? (
          <Sun className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
        ) : (
          <Moon className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-12" />
        )}
      </span>
    </button>
  );
}
