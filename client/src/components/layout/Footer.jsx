import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAtelier } from '../../store/atelierStore';

export default function Footer() {
  const { openBooking } = useAtelier();

  return (
    <footer data-surface="dark" className="bg-[#211B1B] text-[#CFC5B7] border-t border-[#E9DCC5]/15 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E9DCC5]/12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <Link to="/" className="inline-block" aria-label="LuxeDrape Home">
              <img
                src="/assets/brand/logo-wordmark-light.svg"
                alt="LuxeDrape"
                className="h-9 w-auto"
              />
            </Link>
            <p className="ld-display italic text-2xl text-[#E9DCC5]">
              “Draped in your own story.”
            </p>
            <p className="text-sm text-[#CFC5B7] max-w-sm leading-relaxed">
              An Indian luxury fashion and draping house treating every saree as a living canvas — balancing handloom craft, personal styling, and expressive contemporary silhouettes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openBooking('Private Bridal Draping')}
                className="ld-btn ld-btn--accent text-xs"
              >
                Book Draping Session <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <Link to="/women" className="ld-btn ld-btn--outline text-xs">
                Explore Archive
              </Link>
            </div>
          </div>

          {/* House & Collections */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="ld-type-meta text-[#E2A284]">Collections</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/women/Sarees" className="hover:text-[#FFFCF6] transition-colors">
                  Sarees &amp; Bridal Edit
                </Link>
              </li>
              <li>
                <Link to="/women" className="hover:text-[#FFFCF6] transition-colors">
                  Women Atelier
                </Link>
              </li>
              <li>
                <Link to="/men" className="hover:text-[#FFFCF6] transition-colors">
                  Men Tailoring
                </Link>
              </li>
              <li>
                <Link to="/kids" className="hover:text-[#FFFCF6] transition-colors">
                  Kids Festive
                </Link>
              </li>
              <li>
                <Link to="/unisex" className="hover:text-[#FFFCF6] transition-colors">
                  Shawls &amp; Unisex Drapes
                </Link>
              </li>
            </ul>
          </div>

          {/* House Architecture */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="ld-type-meta text-[#E2A284]">Editorial</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/draping" className="hover:text-[#FFFCF6] transition-colors">
                  Art of Draping
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-[#FFFCF6] transition-colors">
                  Stories in Fabric
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FFFCF6] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <a href="/#drape-library" className="hover:text-[#FFFCF6] transition-colors">
                  Drape Library
                </a>
              </li>
            </ul>
          </div>

          {/* Operations */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="ld-type-meta text-[#E2A284]">Client &amp; Atelier</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/account" className="hover:text-[#FFFCF6] transition-colors">
                  Customer Account
                </Link>
              </li>
              <li>
                <Link to="/orders/track" className="hover:text-[#FFFCF6] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#FFFCF6] transition-colors inline-flex items-center gap-1.5">
                  <span>Staff &amp; Admin</span>
                  <ArrowRight className="w-3 h-3 text-[#C16B45]" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CFC5B7]/80">
          <p>&copy; {new Date().getFullYear()} LuxeDrape Fashion &amp; Draping House.</p>
          <p className="ld-mono uppercase tracking-[0.12em]">
            Analog Silk Editorial System &middot; INR (₹)
          </p>
        </div>
      </div>
    </footer>
  );
}
