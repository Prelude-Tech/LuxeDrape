import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import {
  BayerDitherCanvas,
  CampaignFrame,
  MonogramWatermark,
} from '../components/fx/AnalogSilk';
import { WovenBadge } from '../components/ui/LuxeUI';
import { STORY_SECTIONS } from '../data/storyContent';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Our Story & Philosophy"
        description="Learn how LuxeDrape approaches Indian textiles, calibrated saree pleating, and personal expression."
        path="/about"
        image="/assets/images/abstract-silk-glass.webp"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Opening Statement */}
        <section className="relative overflow-hidden border-b border-[#211B1B]/14 py-16 sm:py-24 ld-silk-weave">
          <MonogramWatermark className="w-[460px] h-[460px] absolute -top-10 right-[8%] opacity-60" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <WovenBadge tone="ivory">Our Story</WovenBadge>
                <span className="ld-type-meta text-[#8E4322]">
                  Contemporary Indian Fashion &amp; Draping House
                </span>
              </div>

              <h1 className="ld-type-display-xl text-[#682E3B]">
                Draped in <span className="italic text-[#211B1B]">your own</span> story.
              </h1>

              <p className="text-lg sm:text-xl text-[#211B1B] font-light leading-relaxed max-w-2xl">
                A saree is not just an outfit. It is a canvas. Everything we build at LuxeDrape centers on the quiet interplay between honest textiles and personal silhouette.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/women" className="ld-btn ld-btn--primary">
                  Explore Sarees <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/draping" className="ld-btn ld-btn--secondary">
                  <Calendar className="w-4 h-4" /> Book Draping Session
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CampaignFrame
                src="/assets/images/abstract-silk-glass.webp"
                alt="Mulberry silk and antique ivory textile folds with fluted glass"
                variant="crt"
                scanlines
                chromatic
                aspectClass="aspect-[4/5]"
              />
            </div>
          </div>
        </section>

        {/* All Six Core House Narrative Sections in Asymmetric Editorial Flow */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 space-y-14">
          {STORY_SECTIONS.map((section, idx) => {
            const isAlt = idx % 2 === 1;
            return (
              <article
                key={section.id}
                id={section.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-10 first:pt-0 ld-selvedge-rule first:border-t-0"
              >
                <div className={`lg:col-span-5 space-y-3 ${isAlt ? 'lg:order-2' : ''}`}>
                  <span className="ld-mono text-xs text-[#8E4322] block">
                    {section.index} // {section.annotation}
                  </span>
                  <h2 className="ld-type-display-lg text-[#682E3B]">{section.title}</h2>
                  <p className="ld-display italic text-2xl text-[#211B1B]">{section.lead}</p>
                </div>

                <div
                  className={`lg:col-span-7 bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 space-y-4 shadow-[var(--shadow-fabric)] ${
                    isAlt ? 'lg:order-1' : ''
                  }`}
                >
                  {section.body.map((paragraph, pIdx) => (
                    <p key={pIdx} className="text-base text-[#211B1B] leading-[1.8]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            );
          })}
        </section>

        {/* Visual Craft & Risograph Interlude */}
        <section
          data-surface="dark"
          className="bg-[#211B1B] text-[#FFFCF6] border-y border-[#E9DCC5]/14 py-16 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 rounded-[12px] overflow-hidden border border-[#E9DCC5]/18 bg-[#2C2424] ld-print-halftone">
              <BayerDitherCanvas
                src="/assets/images/fabric-macro-silk.webp"
                alt="Ordered Bayer textile detail study"
                maxWidth={400}
                tone="copper"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="ld-type-meta text-[#E2A284]">Visual Dialogue // Analog Silk</p>
              <h2 className="ld-type-display-lg text-[#E9DCC5]">
                Every fold is a conversation between textile weight &amp; wearer.
              </h2>
              <p className="text-base text-[#CFC5B7] leading-relaxed max-w-xl">
                Read deeper notes on yarn tension, draping engineering, and regional styling inside the LuxeDrape Journal, or step directly into our studio scheduler.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/journal" className="ld-btn ld-btn--secondary">
                  Read the Journal
                </Link>
                <Link to="/draping" className="ld-btn ld-btn--accent">
                  Reserve Draping Studio
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
