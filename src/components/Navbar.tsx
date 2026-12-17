import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Aperture } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/films', label: 'Films' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { settings } = useStudio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const brandName = settings?.brand_name || 'CAPTURES BY VAMSHI';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-obsidian/90 backdrop-blur-xl border-b border-ivory-100/10 py-3.5 shadow-2xl'
            : 'bg-gradient-to-b from-obsidian/85 via-obsidian/40 to-transparent py-5'
        }`}
      >
        <div className="luxury-container flex items-center justify-between gap-6">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/50 bg-charcoal-900/70 text-gold-400 transition-transform duration-500 group-hover:rotate-45">
              <Aperture className="w-4 h-4" />
            </span>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl tracking-[0.18em] text-ivory-100 font-medium leading-none">
                {brandName}
              </span>
              <span className="text-[9px] uppercase tracking-[0.28em] text-gold-400/90 mt-1">
                By {settings?.photographer_name || 'Vamshi Teja'}
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative text-xs uppercase tracking-[0.2em] transition-colors duration-300 py-1 ${
                    isActive ? 'text-gold-300' : 'text-ivory-200/80 hover:text-ivory-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-gold-400"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/book"
              className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-gold-500 text-obsidian text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:bg-gold-300 hover:shadow-[0_0_24px_rgba(197,160,89,0.4)]"
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full border border-ivory-100/20 bg-charcoal-900/70 text-ivory-100 hover:border-gold-400"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-obsidian/98 backdrop-blur-2xl flex flex-col justify-between p-6 sm:p-10 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg tracking-[0.2em] text-ivory-100">{brandName}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="h-10 w-10 rounded-full border border-ivory-100/20 flex items-center justify-center text-ivory-100 hover:border-gold-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-5 my-auto" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `font-serif text-3xl sm:text-4xl tracking-wide transition-colors ${
                        isActive ? 'text-gold-300 italic' : 'text-ivory-100 hover:text-gold-300'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="pt-4"
              >
                <Link to="/book" className="btn-luxury-gold w-full">
                  Book Now
                </Link>
              </motion.div>
            </nav>

            <div className="border-t border-ivory-100/10 pt-5 text-xs text-ivory-400 flex flex-wrap justify-between gap-2">
              <span>{settings?.phone || '7730868335'}</span>
              <span>{settings?.email || 'kommuvamshi4@gmail.com'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
