import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, Heart, ShoppingBag, User, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAtelier } from '../../store/atelierStore';
import { useCustomer } from '../../store/customerStore';
import AtelierDrawers from './AtelierDrawers';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/women' },
  { label: 'Draping', to: '/draping' },
  { label: 'Journal', to: '/journal' },
  { label: 'Our Story', to: '/about' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const { isAuthenticated, user, logout } = useAuth();
  const { customer } = useCustomer();
  const {
    bagCount,
    wishlistCount,
    setSearchOpen,
    setWishlistOpen,
    setBagOpen,
  } = useAtelier();
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (event, item) => {
    if (!item.hash) return;
    event.preventDefault();
    setMenuOpen(false);
    const scrollTarget = () => {
      const el = document.getElementById(item.hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(scrollTarget, 180);
    } else {
      scrollTarget();
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:px-4 focus:py-2.5 focus:rounded-[6px] focus:bg-[#682E3B] focus:text-[#FFFCF6] focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Editorial Mulberry Atelier Ribbon (aligned to reference composition) */}
      {bannerVisible ? (
        <div className="bg-[#682E3B] text-[#FFFCF6] text-[11px] tracking-[0.14em] uppercase ld-mono px-4 py-2 flex items-center justify-center relative">
          <span className="text-center">
            Private Saree Draping Appointments &middot; Handloom Editions in Antique Ivory &amp; Mulberry Silk
          </span>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#E9DCC5] hover:text-[#FFFCF6] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 ld-glass-light ld-silk-weave border-b border-[#211B1B]/12">
        <nav
          aria-label="Primary Navigation"
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 flex items-center justify-between h-20 gap-2 sm:gap-4"
        >
          {/* Brand Wordmark */}
          <Link to="/" className="inline-flex items-center shrink-0 min-h-[44px]" aria-label="LuxeDrape Home">
            <img
              src="/assets/brand/logo-wordmark.svg"
              alt="LuxeDrape"
              className="h-7 sm:h-9 w-auto"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <ul className="hidden lg:flex items-center gap-5">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                {link.hash ? (
                  <a
                    href={link.to}
                    onClick={(e) => handleNavClick(e, link)}
                    className="ld-nav-link"
                  >
                    {link.label}
                  </a>
                ) : (
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `ld-nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>

          {/* Action Controls: Search, Wishlist, Bag, Account */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search collections"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#211B1B] hover:text-[#682E3B] hover:bg-[#E9DCC5]/65 transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Saved wishlist (${wishlistCount})`}
              className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#211B1B] hover:text-[#682E3B] hover:bg-[#E9DCC5]/65 transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.7} />
              {wishlistCount > 0 ? (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-[4px] bg-[#682E3B] text-[#FFFCF6] ld-mono text-[10px] flex items-center justify-center">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Shopping bag (${bagCount})`}
              className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#211B1B] hover:text-[#682E3B] hover:bg-[#E9DCC5]/65 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.7} />
              {bagCount > 0 ? (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-[4px] bg-[#964827] text-[#FFFCF6] ld-mono text-[10px] flex items-center justify-center">
                  {bagCount}
                </span>
              ) : null}
            </button>

            {isAuthenticated && user ? (
              <div className="hidden md:flex items-center gap-1 pl-2 ml-1 border-l border-[#211B1B]/15">
                <Link
                  to={user.role === 'master_admin' ? '/admin/dashboard' : '/admin/secondary'}
                  className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] bg-[#682E3B] text-[#FFFCF6] text-xs font-semibold hover:bg-[#4F212B] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{user.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#645B51] hover:text-[#682E3B] hover:bg-[#E9DCC5]/65 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : customer ? (
              <Link
                to="/account"
                aria-label="Customer Account"
                className="hidden sm:inline-flex min-h-[44px] px-3 items-center gap-1.5 rounded-[6px] bg-[#E9DCC5] border border-[#682E3B]/35 text-[#682E3B] text-xs font-semibold hover:bg-[#682E3B] hover:text-[#FFFCF6] transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {customer.fullName?.split(' ')[0] || 'Account'}
                </span>
              </Link>
            ) : (
              <Link
                to="/account"
                aria-label="Customer Account"
                className="hidden sm:inline-flex min-w-[44px] min-h-[44px] items-center justify-center gap-1.5 sm:px-2.5 rounded-[6px] text-[#211B1B] hover:text-[#682E3B] hover:bg-[#E9DCC5]/65 transition-colors"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.7} />
                <span className="hidden xl:inline text-xs font-medium uppercase tracking-[0.08em]">
                  Account
                </span>
              </Link>
            )}

            {/* Mobile drawer toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              aria-expanded={menuOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#211B1B] hover:bg-[#E9DCC5]/70 cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden overflow-hidden border-t border-[#211B1B]/12 bg-[#FFFCF6]"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map((link) =>
                  link.hash ? (
                    <a
                      key={link.label}
                      href={link.to}
                      onClick={(e) => handleNavClick(e, link)}
                      className="ld-nav-link w-full justify-between"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <NavLink
                      key={link.label}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `ld-nav-link w-full justify-between ${isActive ? 'is-active' : ''}`
                      }
                    >
                      {link.label}
                    </NavLink>
                  )
                )}

                <div className="pt-3 mt-3 border-t border-[#211B1B]/10 flex flex-col gap-2">
                  <Link
                    to={
                      isAuthenticated && user
                        ? user.role === 'master_admin'
                          ? '/admin/dashboard'
                          : '/admin/secondary'
                        : '/account'
                    }
                    onClick={() => setMenuOpen(false)}
                    className="ld-btn ld-btn--primary w-full"
                  >
                    {isAuthenticated && user
                      ? `Atelier: ${user.username}`
                      : customer
                        ? `Account: ${customer.fullName}`
                        : 'My Account / Orders'}
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <AtelierDrawers />
    </>
  );
}
