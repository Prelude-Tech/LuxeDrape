import { useEffect } from 'react';

const SITE_NAME = 'LuxeDrape';
const DEFAULT_IMAGE = '/assets/images/abstract-silk-glass.webp';

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let link = document.head.querySelector(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Manages unique document titles, meta descriptions, canonical URLs, Open Graph,
 * Twitter cards, robots noindex directives, and JSON-LD structured data per route.
 */
export default function SeoHead({
  title,
  description,
  path = '',
  image = DEFAULT_IMAGE,
  type = 'website',
  noIndex = false,
  structuredData = null,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Draped in Your Own Story`;
  const cleanDescription =
    description ||
    'LuxeDrape is a contemporary Indian fashion and draping house curating handwoven sarees, textiles, and private draping sessions.';

  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${path || window.location.pathname}`;
    const absoluteImage = image.startsWith('http') ? image : `${origin}${image}`;

    document.title = fullTitle;
    upsertMeta('name', 'description', cleanDescription);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', cleanDescription);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteImage);

    // Twitter
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', cleanDescription);
    upsertMeta('name', 'twitter:image', absoluteImage);

    // Structured Data (Organization + Page-specific Product / BreadcrumbList / Article)
    const ldNodes = [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: origin,
        logo: `${origin}/assets/brand/logo-monogram.png`,
        slogan: 'Draped in your own story.',
      },
      ...(Array.isArray(structuredData) ? structuredData : structuredData ? [structuredData] : []),
    ];

    const scriptId = 'ld-json-seo';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ldNodes);
  }, [fullTitle, cleanDescription, path, image, type, noIndex, structuredData]);

  return null;
}

