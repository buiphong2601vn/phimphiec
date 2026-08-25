'use client';

/**
 * Deep dark ocean backdrop with drifting aurora blobs tinted by the
 * user-selected accent color. Fixed behind all content.
 */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-abyss">
      {/* ambient base wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 800px at 80% -10%, rgba(2,132,199,0.16), transparent 60%), radial-gradient(1000px 700px at -10% 30%, rgba(56,189,248,0.10), transparent 55%), radial-gradient(900px 900px at 50% 110%, rgba(3,105,161,0.14), transparent 60%)',
        }}
      />
      {/* drifting aurora blobs */}
      <div
        className="absolute -top-32 left-[12%] h-[420px] w-[420px] rounded-full blur-[110px] animate-aurora"
        style={{ background: 'rgb(var(--accent-rgb) / 0.18)' }}
      />
      <div
        className="absolute top-[35%] -right-24 h-[380px] w-[380px] rounded-full blur-[110px] animate-aurora"
        style={{ background: 'rgba(2,132,199,0.20)', animationDelay: '-7s' }}
      />
      <div
        className="absolute bottom-[-140px] left-[35%] h-[460px] w-[460px] rounded-full blur-[130px] animate-aurora"
        style={{ background: 'rgb(var(--accent-rgb) / 0.10)', animationDelay: '-13s' }}
      />
      {/* fine grid texture */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at 50% 0%, black 0%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, black 0%, transparent 75%)',
        }}
      />
    </div>
  );
}
