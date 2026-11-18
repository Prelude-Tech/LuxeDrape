import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Check, Copy, Share2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import { CampaignFrame } from '../components/fx/AnalogSilk';
import { SilkButton, WovenBadge } from '../components/ui/LuxeUI';
import { JOURNAL_ARTICLES } from '../data/journalData';

export default function JournalArticlePage() {
  const { slug } = useParams();
  const articleRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const article = useMemo(
    () => JOURNAL_ARTICLES.find((a) => a.slug === slug) || null,
    [slug]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return JOURNAL_ARTICLES.slice(0, 3);
    const sameCategory = JOURNAL_ARTICLES.filter(
      (a) => a.slug !== article.slug && a.category === article.category
    );
    const others = JOURNAL_ARTICLES.filter(
      (a) => a.slug !== article.slug && a.category !== article.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [article]);

  // Reading progress indicator scoped to the editorial essay height
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const handleScroll = () => {
      const node = articleRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const totalScrollable = Math.max(1, node.offsetHeight - window.innerHeight * 0.55);
      const passed = Math.max(0, -rect.top + window.innerHeight * 0.2);
      setProgress(Math.min(100, Math.round((passed / totalScrollable) * 100)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title || 'LuxeDrape Journal',
          text: article?.subtitle || '',
          url: shareUrl,
        });
        return;
      } catch {
        // Fall through smoothly to clipboard copy if user dismisses native sheet
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Article link copied to clipboard');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error('Copy link manually from the address bar');
    }
  };

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
        <Navbar />
        <main className="flex-1 max-w-xl mx-auto px-4 py-24 text-center space-y-5">
          <img src="/assets/brand/logo-symbol.svg" alt="" className="w-12 h-12 mx-auto" />
          <h1 className="ld-display text-3xl text-[#682E3B]">Essay Not Found</h1>
          <p className="text-sm text-[#645B51]">
            The editorial story you requested may have been moved or renamed.
          </p>
          <Link to="/journal" className="ld-btn ld-btn--primary">
            <ArrowLeft className="w-4 h-4" /> Return to Journal
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title={article.title}
        description={article.excerpt}
        path={`/journal/${article.slug}`}
        image={article.heroImage}
        type="article"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Journal', item: `${window.location.origin}/journal` },
              { '@type': 'ListItem', position: 3, name: article.title, item: `${window.location.origin}/journal/${article.slug}` },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.excerpt,
            author: { '@type': 'Organization', name: 'LuxeDrape' },
          },
        ]}
      />
      <Navbar />

      {/* Live Reading Progress Rail */}
      <div
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Article reading progress"
        className="sticky top-20 z-30 h-1 w-full bg-[#E9DCC5]/80"
      >
        <div
          className="h-full bg-gradient-to-r from-[#682E3B] to-[#C16B45] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main id="main-content" ref={articleRef} className="flex-1">
        {/* Clean Editorial Header */}
        <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/journal"
              className="inline-flex items-center gap-1.5 ld-mono text-xs text-[#682E3B] hover:underline min-h-[44px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Stories in Fabric
            </Link>

            <div className="flex items-center gap-2">
              <WovenBadge tone="ivory">{article.category}</WovenBadge>
              <span className="ld-mono text-xs text-[#645B51]">{article.readTime}</span>
            </div>
          </div>

          <div className="space-y-4">
            <p className="ld-type-meta text-[#8E4322]">{article.issueCode}</p>
            <h1 className="ld-type-display-xl text-[#682E3B]">{article.title}</h1>
            <p className="text-lg sm:text-xl text-[#211B1B] font-light max-w-3xl leading-relaxed">
              {article.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#211B1B]/14">
            <div className="ld-mono text-xs text-[#645B51]">
              {article.authorRole} &middot; {article.publishedLabel}
            </div>
            <SilkButton variant="secondary" onClick={handleShare} className="text-xs">
              {copied ? <Check className="w-3.5 h-3.5 inline mr-1" /> : <Share2 className="w-3.5 h-3.5 inline mr-1" />}
              {copied ? 'Link Copied' : 'Share Essay'}
            </SilkButton>
          </div>
        </header>

        {/* Large Feature Photography Plate */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pb-12">
          <CampaignFrame
            src={article.heroImage}
            alt={article.title}
            variant="silk"
            aspectClass="aspect-[16/9]"
            className="rounded-[14px] border border-[#211B1B]/16"
          />
          <p className="mt-3 ld-mono text-xs text-[#8E4322] border-l-2 border-[#C16B45] pl-3">
            {article.copperAnnotation}
          </p>
        </section>

        {/* Clean High-Readability Editorial Reading Column + Companion Vector Diagram */}
        <section className="bg-[#FFFCF6] border-y border-[#211B1B]/12 py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <article className="lg:col-span-8 space-y-10 max-w-[66ch]">
              <p className="text-lg text-[#211B1B] leading-[1.8] font-medium">
                {article.excerpt}
              </p>

              {article.sections.map((section) => (
                <div key={section.heading} className="space-y-4">
                  <h2 className="ld-display text-3xl text-[#682E3B]">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-base sm:text-[17px] text-[#211B1B] leading-[1.82]">
                      {p}
                    </p>
                  ))}
                  {section.pullQuote ? (
                    <blockquote className="my-6 py-4 px-5 bg-[#E9DCC5]/45 border-l-4 border-[#682E3B] ld-display italic text-2xl text-[#682E3B] leading-snug">
                      “{section.pullQuote}”
                    </blockquote>
                  ) : null}
                </div>
              ))}

              {/* End Share Bar */}
              <div className="pt-8 border-t border-[#211B1B]/12 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleShare}
                  className="ld-btn ld-btn--outline text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Link Copied' : 'Copy Article URL'}
                </button>
                <Link to="/draping" className="ld-btn ld-btn--primary text-xs">
                  Book Atelier Styling <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>

            {/* Sidebar Architectural Study */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="p-5 rounded-[12px] bg-[#E9DCC5]/45 border border-[#211B1B]/14 space-y-4">
                <span className="ld-type-meta text-[#8E4322] block">Companion Study</span>
                <img
                  src={article.illustration}
                  alt="Vector draping diagram"
                  className="w-full max-h-60 object-contain mx-auto"
                />
                <p className="text-xs text-[#645B51] leading-relaxed">
                  Diagram reference pairing structural fold tension with garment silhouette.
                </p>
                <Link to="/women/Sarees" className="ld-btn ld-btn--secondary w-full text-xs">
                  Browse Saree Archive
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Related Articles */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="ld-type-meta text-[#8E4322]">Continue Reading</p>
              <h2 className="ld-type-display-md text-[#682E3B]">Related Journal Stories</h2>
            </div>
            <Link to="/journal" className="ld-mono text-xs text-[#682E3B] hover:underline">
              Full Index &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <Link key={rel.slug} to={`/journal/${rel.slug}`} className="group block">
                <article className="ld-tactile-card p-5 bg-[#FFFCF6] h-full flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <span className="ld-woven-badge">{rel.category}</span>
                    <h3 className="ld-display text-2xl text-[#211B1B] group-hover:text-[#682E3B] leading-tight transition-colors">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-[#645B51] line-clamp-2">{rel.excerpt}</p>
                  </div>
                  <div className="pt-3 border-t border-[#211B1B]/10 flex items-center justify-between ld-mono text-[11px] text-[#8E4322]">
                    <span>{rel.readTime}</span>
                    <span>Read &rarr;</span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
