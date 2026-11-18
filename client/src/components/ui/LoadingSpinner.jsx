/**
 * LuxeDrape Silk Ribbon Loader (Part 5)
 * Replaces generic spinner with a flowing Mulberry & Burnt Copper silk ribbon wave.
 */
export default function LoadingSpinner({ size = 'md', className = '', label = 'Loading' }) {
  const dimensions = {
    sm: { width: 32, height: 18 },
    md: { width: 52, height: 24 },
    lg: { width: 76, height: 32 },
  };
  const { width, height } = dimensions[size] || dimensions.md;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`inline-flex items-center justify-center ${className}`}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 80 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 16C16 4 28 28 40 16C52 4 64 28 76 16"
          stroke="#682E3B"
          strokeOpacity="0.24"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M4 16C16 4 28 28 40 16C52 4 64 28 76 16"
          stroke="#682E3B"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="ld-silk-loader-path"
        />
        <path
          d="M4 20C18 8 30 30 42 18C54 6 66 26 76 14"
          stroke="#C16B45"
          strokeOpacity="0.72"
          strokeWidth="1.25"
          strokeLinecap="round"
          className="ld-silk-loader-path"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
