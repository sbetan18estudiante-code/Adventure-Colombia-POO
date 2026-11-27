interface BrandLogoProps {
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Emblema geométrico original del prototipo académico Aventure Colombia
 * (montaña andina y sendero de exploración en azul #1F4E79 y verde #1B7F3B).
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const dimensions = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${dimensions} shrink-0 ${className}`}
    >
      <rect width="36" height="36" rx="9" fill="#1F4E79" />
      <path
        d="M6.5 26L14.8 11.5L21 21.5L24.6 16.2L29.5 26H6.5Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
      <path
        d="M15.2 26L21 17.6L26.8 26H15.2Z"
        fill="#1B7F3B"
      />
      <circle cx="26.5" cy="10.5" r="2.3" fill="#F5F8FC" />
    </svg>
  );
}
