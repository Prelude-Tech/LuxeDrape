import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bookmark } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import {
  BayerDitherCanvas,
  CampaignFrame,
  MonogramWatermark,
} from '../components/fx/AnalogSilk';
import { WovenBadge } from '../components/ui/LuxeUI';
import { JOURNAL_ARTICLES, JOURNAL_CATEGORIES } from '../data/journalData';

export default function JournalPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'All') return JOURNAL_ARTICLES;
    return JOURNAL_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const leadArticle = filteredArticles[0] || null;
  const secondaryArticles = filteredArticles.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Stories in Fabric — The Journal"
        description="Editorial essays on handloom textile mechanics, draping guides, and bridal styling notes from LuxeDrape."
        path="/journal"
        image="/assets/images/fabric-macro-silk.webp"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Editorial Masthead */}
        <section className="relative overflow-hidden border-b border-[#211B1B]/14 py-14 sm:py-20 ld-silk-weave">
          <MonogramWatermark className="w-[420px] h-[420px] absolute -top-12 right-[6%] opacity-55" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <WovenBadge tone="ivory">The Editorial Journal</WovenBadge>
                <span className="ld-type-meta text-[#8E4322]">
                  Stories in Fabric &middot; Draping Monograph
                </span>
              </div>
              <Link to="/about" className="ld-mono text-xs text-[#682E3B] hover:underline">
                Read Our Story &rarr;
              </Link>
            </div>

            <h1 className="ld-type-display-xl text-[#682E3B] max-w-4xl">
              Essays on <span className="italic text-[#211B1B]">weave memory, pleats</span> &amp; lived elegance.
            </h1>

            {/* Category Navigation */}
            <nav
              aria-label="Journal categories"
              className="flex flex-wrap items-center gap-2 pt-3"
            >
              {JOURNAL_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-4 rounded-[6px] ld-mono text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                        : 'bg-[#FFFCF6]/85 border-[#211B1B]/14 text-[#211B1B] hover:border-[#682E3B] hover:text-[#682E3B]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </nav>
          </div>
        </section>

        {/* Featured Editorial + Asymmetric Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-16">
          {leadArticle ? (
            <Link to={`/journal/${leadArticle.slug}`} className="group block">
              <article className="ld-riso-plate rounded-[14px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#FFFCF6]">
                <div className="lg:col-span-7 relative overflow-hidden">
                  <CampaignFrame
                    src={leadArticle.heroImage}
                    alt={leadArticle.title}
                    variant="crt"
                    scanlines
                    chromatic
                    aspectClass="aspect-[16/10] lg:h-full"
                  />
                </div>

                <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-6 ld-selvedge-rule lg:border-t-0 lg:border-l lg:border-[#682E3B]/18">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between ld-mono text-[11px] text-[#8E4322]">
                      <span>{leadArticle.issueCode}</span>
                      <span>{leadArticle.readTime}</span>
                    </div>

                    <WovenBadge tone="copper">{leadArticle.category}</WovenBadge>

                    <h2 className="ld-type-display-lg text-[#211B1B] group-hover:text-[#682E3B] transition-colors">
                      {leadArticle.title}
                    </h2>

                    <p className="text-sm sm:text-base text-[#645B51] leading-relaxed">
                      {leadArticle.excerpt}
                    </p>

                    <p className="p-3 rounded-[6px] bg-[#E9DCC5]/50 border-l-2 border-[#C16B45] ld-mono text-[11px] text-[#8E4322]">
                      {leadArticle.copperAnnotation}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#211B1B]/10">
                    <span className="text-xs font-medium text-[#645B51]">
                      {leadArticle.authorRole}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#682E3B]">
                      Read Full Essay <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ) : null}

          {/* Secondary Asymmetric Essays Grid */}
          {secondaryArticles.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {secondaryArticles.map((article, idx) => (
                <Link
                  key={article.slug}
                  to={`/journal/${article.slug}`}
                  className={`${idx % 3 === 0 ? 'lg:col-span-7' : 'lg:col-span-5'} group block`}
                >
                  <article className="ld-tactile-card p-6 sm:p-8 bg-[#FFFCF6] h-full flex flex-col justify-between gap-6">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                      <div className="sm:col-span-5 rounded-[8px] overflow-hidden border border-[#211B1B]/14 bg-[#E9DCC5] ld-print-halftone">
                        <BayerDitherCanvas
                          src={article.heroImage}
                          alt={article.title}
                          maxWidth={340}
                          tone={article.ditherTone || 'mulberry'}
                        />
                      </div>

                      <div className="sm:col-span-7 space-y-2.5">
                        <div className="flex items-center justify-between ld-mono text-[11px] text-[#8E4322]">
                          <span>{article.category}</span>
                          <span>{article.readTime}</span>
                        </div>
                        <h3 className="ld-display text-2xl sm:text-3xl text-[#211B1B] group-hover:text-[#682E3B] leading-tight transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-sm text-[#645B51] line-clamp-3 leading-relaxed">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#211B1B]/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={article.illustration}
                          alt=""
                          aria-hidden="true"
                          className="w-8 h-10 object-contain opacity-80"
                        />
                        <span className="ld-mono text-[11px] text-[#645B51]">
                          {article.publishedLabel}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#682E3B]">
                        <Bookmark className="w-3.5 h-3.5" /> Read{' '}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : null}
        </section>

        {/* Bottom Cross-Link Banner */}
        <section className="relative overflow-hidden bg-[#682E3B] text-[#FFFCF6] py-16">
          <img
            src="/assets/svg/silk-pleat-divider.svg"
            alt=""
            aria-hidden="true"
            className="w-full h-14 object-cover opacity-35 mb-6 pointer-events-none"
          />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-5">
            <p className="ld-type-meta text-[#E2A284]">LuxeDrape Narrative</p>
            <h2 className="ld-type-display-lg text-[#FFFCF6]">
              Explore the philosophy shaping every fold.
            </h2>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link to="/about" className="ld-btn ld-btn--secondary">
                Our Story &amp; Craft
              </Link>
              <Link to="/draping" className="ld-btn ld-btn--accent">
                Book Draping Session
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
