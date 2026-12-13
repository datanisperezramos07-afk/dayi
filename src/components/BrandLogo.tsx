interface BrandLogoProps {
  size?: 'sm' | 'md';
  inverted?: boolean;
}

export function BrandLogo({ size = 'md', inverted = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSize}
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={inverted ? '#0284C7' : '#0B1F3A'}
        />
        <path
          d="M11 26V16.5C11 12.634 14.134 9.5 18 9.5C21.866 9.5 25 12.634 25 16.5V26"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15.25 26V17.25C15.25 15.7312 16.4812 14.5 18 14.5C19.5188 14.5 20.75 15.7312 20.75 17.25V26"
          stroke={inverted ? '#E0F2FE' : '#38BDF8'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0B1F3A]'
        }`}
      >
        Mi Portal
      </span>
    </span>
  );
}
