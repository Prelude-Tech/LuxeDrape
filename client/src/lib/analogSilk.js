/**
 * LuxeDrape Analog Silk Effects Engine — Runtime Controller
 * Rules:
 * - Offscreen animations automatically pause via IntersectionObserver
 * - Respects prefers-reduced-motion
 * - Canvas pixel dithering runs ONCE on downscaled campaign assets (never continuous on full-res photos)
 */

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// LuxeDrape tri-tone print palette: Ink (#211B1B), Mulberry Wine (#682E3B), Burnt Copper (#C16B45), Antique Ivory (#E9DCC5)
const PALETTE = {
  ink: [33, 27, 27],
  mulberry: [104, 46, 59],
  copper: [193, 107, 69],
  ivory: [233, 220, 197],
};

/**
 * Returns true if user prefers reduced motion.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Feature-detect CSS backdrop-filter and inline SVG displacement filter support.
 */
export function detectAnalogSilkCapabilities() {
  if (typeof document === 'undefined') {
    return { svgFilters: false, backdropFilter: false };
  }
  const svgFilters =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('filter', 'url(#ld-silk-ripple)')
      : false;
  const backdropFilter =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('backdrop-filter', 'blur(1px)') ||
        CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
      : false;

  document.documentElement.classList.toggle('ld-no-svg-filters', !svgFilters);
  document.documentElement.classList.toggle('ld-no-backdrop', !backdropFilter);
  return { svgFilters, backdropFilter };
}

/**
 * Shared IntersectionObserver that sets data-fx-offscreen="true" on offscreen nodes
 * so CSS animations pause automatically when scrolled out of view.
 */
export function observeOffscreenEffects(root = document) {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return () => {};
  }

  const targets = Array.from(root.querySelectorAll('[data-fx-observe]'));
  if (targets.length === 0) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.setAttribute(
          'data-fx-offscreen',
          entry.isIntersecting ? 'false' : 'true'
        );
      }
    },
    { rootMargin: '80px 0px', threshold: 0.01 }
  );

  targets.forEach((node) => observer.observe(node));
  return () => observer.disconnect();
}

/**
 * Observe `[data-silk-reveal]` elements entering the viewport and set `data-fx-revealed="true"`.
 */
export function observeSilkReveals(root = document) {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window) || prefersReducedMotion()) {
    Array.from(root.querySelectorAll('[data-silk-reveal]')).forEach((el) => {
      el.setAttribute('data-fx-revealed', 'true');
    });
    return () => {};
  }

  const targets = Array.from(root.querySelectorAll('[data-silk-reveal]'));
  if (targets.length === 0) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-fx-revealed', 'true');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '40px 0px', threshold: 0.08 }
  );

  targets.forEach((node) => observer.observe(node));
  return () => observer.disconnect();
}

/**
 * Trigger a brief, non-looping CRT tracking distortion pulse during campaign transitions.
 */
export function triggerTrackingPulse(element, durationMs = 400) {
  if (!element || prefersReducedMotion()) return;
  element.classList.remove('is-tracking');
  // Force style flush cleanly to restart a one-shot keyframe
  void element.offsetWidth;
  element.classList.add('is-tracking');
  window.setTimeout(() => {
    element.classList.remove('is-tracking');
  }, durationMs);
}

/**
 * Render an image once into ordered 4x4 Bayer risograph dithering on a downscaled canvas.
 * Never processes full-resolution photos continuously.
 *
 * @param {string} src - Image URL
 * @param {HTMLCanvasElement} canvas - Target canvas element
 * @param {Object} [opts]
 * @param {number} [opts.maxWidth=420] - Downscale ceiling in pixels
 * @param {'mulberry'|'copper'|'ink'} [opts.tone='mulberry'] - Primary ink shadow tone
 * @returns {Promise<void>}
 */
export function renderOrderedBayerDither(src, canvas, opts = {}) {
  const maxWidth = Math.min(opts.maxWidth || 420, 640);
  const toneKey = opts.tone && PALETTE[opts.tone] ? opts.tone : 'mulberry';
  const darkColor = PALETTE[toneKey];
  const midColor = PALETTE.copper;
  const lightColor = PALETTE.ivory;

  return new Promise((resolve, reject) => {
    if (!canvas || !src) {
      resolve();
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve();
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const frame = ctx.getImageData(0, 0, width, height);
        const data = frame.data;

        for (let y = 0; y < height; y += 1) {
          const bayerRow = BAYER_4X4[y & 3];
          for (let x = 0; x < width; x += 1) {
            const idx = (y * width + x) * 4;
            const alpha = data[idx + 3];
            if (alpha === 0) continue;

            const luma =
              (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) / 255;
            const threshold = (bayerRow[x & 3] + 0.5) / 16;

            let chosen;
            if (luma < threshold * 0.65) {
              chosen = PALETTE.ink;
            } else if (luma < threshold) {
              chosen = darkColor;
            } else if (luma < threshold + 0.14) {
              chosen = midColor;
            } else {
              chosen = lightColor;
            }

            data[idx] = chosen[0];
            data[idx + 1] = chosen[1];
            data[idx + 2] = chosen[2];
          }
        }

        ctx.putImageData(frame, 0, 0);
        resolve();
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

