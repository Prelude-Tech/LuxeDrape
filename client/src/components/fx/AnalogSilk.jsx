import { useEffect, useRef, useState } from 'react';
import {
  detectAnalogSilkCapabilities,
  prefersReducedMotion,
  renderOrderedBayerDither,
} from '../../lib/analogSilk';

/**
 * Mounts shared SVG <defs> filters & silk masks once at the application root,
 * ensuring cross-browser inline SVG filter resolution with zero layout footprint.
 */
export function AnalogSilkDefs() {
  useEffect(() => {
    detectAnalogSilkCapabilities();
  }, []);

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        {/* Subtle fabric ripple displacement for hovered campaign imagery */}
        <filter id="ld-silk-ripple" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.014 0.028"
            numOctaves="2"
            seed="7"
            result="silkNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="silkNoise"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Restrained CRT barrel/screen micro-curvature */}
        <filter id="ld-crt-curvature" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence
            type="sine"
            baseFrequency="0.004 0.008"
            numOctaves="1"
            seed="3"
            result="crtCurve"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="crtCurve"
            scale="3.5"
            xChannelSelector="R"
            yChannelSelector="B"
          />
        </filter>

        {/* Occasional horizontal tracking slip during campaign transitions */}
        <filter id="ld-crt-tracking" x="-4%" y="0%" width="108%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.002 0.22"
            numOctaves="1"
            seed="11"
            result="trackNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="trackNoise"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Optical glass edge refraction for architectural dividers */}
        <filter id="ld-glass-refract" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.025 0.006"
            numOctaves="1"
            seed="19"
            result="glassRib"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="glassRib"
            scale="4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Hook that pauses CSS effects automatically when the element scrolls offscreen.
 */
export function useOffscreenEffect() {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.setAttribute(
            'data-fx-offscreen',
            entry.isIntersecting ? 'false' : 'true'
          );
        }
      },
      { rootMargin: '100px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/**
 * Reusable campaign media frame implementing CRT / Silk / Risograph treatments
 * cleanly separated from interactive controls and crisp typography.
 */
export function CampaignFrame({
  src,
  alt,
  variant = 'silk',
  chromatic = false,
  scanlines = false,
  curvature = false,
  priority = false,
  reveal = false,
  aspectClass = 'aspect-[3/4]',
  className = '',
  children,
}) {
  const frameRef = useOffscreenEffect();

  const variantClass =
    variant === 'crt'
      ? 'ld-crt-frame ld-crt-noise'
      : variant === 'riso'
        ? 'ld-riso-plate ld-paper-grain'
        : variant === 'glass'
          ? 'ld-glass-optical'
          : 'ld-silk-satin ld-silk-weave';

  return (
    <div
      ref={frameRef}
      data-fx-observe="true"
      data-fx-curvature={curvature ? 'true' : undefined}
      data-silk-reveal={reveal ? 'true' : undefined}
      className={`relative overflow-hidden ${aspectClass} ${variantClass} ${
        chromatic ? 'ld-crt-chromatic' : ''
      } ${scanlines ? 'ld-crt-scanlines' : ''} ${className}`}
    >
      {src ? (
        <div className="ld-crt-frame__inner relative w-full h-full">
          <img
            src={src}
            alt={alt || ''}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding={priority ? 'sync' : 'async'}
            className={`w-full h-full object-cover object-center ${
              variant === 'crt' ? 'ld-crt-frame__media' : 'ld-silk-displace__media'
            }`}
          />
          {chromatic && !prefersReducedMotion() ? (
            <>
              <img
                src={src}
                alt=""
                aria-hidden="true"
                className="ld-crt-chromatic-layer ld-crt-chromatic-layer--r"
              />
              <img
                src={src}
                alt=""
                aria-hidden="true"
                className="ld-crt-chromatic-layer ld-crt-chromatic-layer--b"
              />
            </>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/**
 * Architectural LuxeDrape ghost monogram watermark for editorial grounds.
 */
export function MonogramWatermark({ className = '' }) {
  return (
    <img
      src="/assets/svg/monogram-watermark.svg"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}

/**
 * One-shot ordered Bayer dithering canvas for selected campaign illustrations.
 * Downscales imagery and falls back gracefully to a static halftone image if canvas fails.
 */
export function BayerDitherCanvas({
  src,
  alt,
  maxWidth = 380,
  tone = 'mulberry',
  className = '',
}) {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas || !src) return undefined;

    renderOrderedBayerDither(src, canvas, { maxWidth, tone }).catch(() => {
      if (active) setFallback(true);
    });

    return () => {
      active = false;
    };
  }, [src, maxWidth, tone]);

  if (fallback) {
    return (
      <div className={`ld-print-dither overflow-hidden ${className}`}>
        <img src={src} alt={alt || ''} className="w-full h-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt || 'Dithered editorial textile artwork'}
      className={`block w-full h-auto ${className}`}
    />
  );
}

