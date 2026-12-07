interface EliteCarzLogoProps {
  variant?: 'dark-bg' | 'light-bg';
  showTagline?: boolean;
}

export default function EliteCarzLogo({
  variant = 'dark-bg',
  showTagline = false,
}: EliteCarzLogoProps) {
  const textColor = variant === 'dark-bg' ? 'text-white' : 'text-[#09090B]';
  const subTextColor = variant === 'dark-bg' ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width="42"
        height="42"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        {/* Outer Motorsport Shield Badge */}
        <path
          d="M22 2L38 7.5V21C38 31.2 31.2 38.4 22 42C12.8 38.4 6 31.2 6 21V7.5L22 2Z"
          fill="#09090B"
          stroke="#DC2626"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Inner Precision Highlight Shield */}
        <path
          d="M22 5.2L34.8 9.6V20.8C34.8 29.1 29.3 35.1 22 38.2C14.7 35.1 9.2 29.1 9.2 20.8V9.6L22 5.2Z"
          stroke="#27272A"
          strokeWidth="1"
        />
        {/* Dynamic Crimson Racing Horizon Arc */}
        <path
          d="M11 19.2C14.5 14.5 18.8 13 24.5 13C28.8 13 31.4 14.4 33.4 17"
          stroke="#DC2626"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Crisp White Front-Quarter GT Grille & Headlight Visor */}
        <path
          d="M10.5 23.5L13.6 19.3C14.3 18.4 15.4 17.9 16.6 17.9H27.4C28.6 17.9 29.7 18.4 30.4 19.3L33.5 23.5C33.8 24 33.5 24.6 32.9 24.6H11.1C10.5 24.6 10.2 24 10.5 23.5Z"
          fill="#FFFFFF"
        />
        {/* Sharp LED Headlight Slits */}
        <path d="M12.5 22.1L16.2 21.3" stroke="#09090B" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M31.5 22.1L27.8 21.3" stroke="#09090B" strokeWidth="1.7" strokeLinecap="round" />
        {/* Center Crimson Emblem Bar */}
        <rect x="19.5" y="21" width="5" height="2.2" rx="1.1" fill="#DC2626" />
        {/* Lower Split Bumper & EC Signature Accents */}
        <path d="M13 28.2H31" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M16.5 31.8H27.5" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      <span className="flex flex-col text-left leading-none">
        <span className={`font-display text-lg sm:text-xl font-bold tracking-tight ${textColor}`}>
          ELITE <span className="text-[#DC2626]">CARZ</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] font-semibold tracking-widest uppercase mt-0.5 ${subTextColor}`}>
            Self Drive · Delhi NCR
          </span>
        )}
      </span>
    </span>
  );
}
