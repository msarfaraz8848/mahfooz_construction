import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { useAuth } from '../../context/AuthContext';
import { scrollToSection } from '../../lib/scroll';
import { 
  Menu, 
  X, 
  Phone, 
  MessageSquare, 
  LayoutDashboard,
  Compass
} from 'lucide-react';

interface NavbarProps {
  onNavigateAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigateAdmin }) => {
  const { settings } = useWebsiteData();
  const { isAdmin } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Projects', href: '#projects' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Experience', href: '#achievements' },
    { label: 'Locations', href: '#locations' },
    { label: 'Reviews', href: '#testimonials' },
    { label: 'Contact', href: '#contact' }
  ];

  const cleanPhone = settings.phone ? settings.phone.replace(/[^0-9+]/g, '') : '';
  const cleanWhatsApp = settings.whatsapp ? settings.whatsapp.replace(/[^0-9]/g, '') : '';

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (scrollToSection(href, () => setMobileMenuOpen(false))) {
      e.preventDefault();
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-dark-950/95 backdrop-blur-md border-b border-gold-500/20 py-3 shadow-2xl'
          : 'bg-gradient-to-b from-dark-950/90 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 2xl:gap-4">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleAnchorClick(e, '#home')}
            className="flex items-center gap-2.5 2xl:gap-3 group flex-shrink-0"
          >
            <div className="w-9 h-9 2xl:w-10 2xl:h-10 rounded-lg bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 p-0.5 shadow-gold-glow flex-shrink-0">
              <div className="w-full h-full bg-dark-950 rounded-[7px] flex items-center justify-center">
                <Compass className="w-4 h-4 2xl:w-5 2xl:h-5 text-gold-400 group-hover:rotate-45 transition-transform duration-500" />
              </div>
            </div>
            <div className="whitespace-nowrap">
              <span className="font-display text-sm sm:text-base 2xl:text-lg font-bold tracking-wider text-slate-100 group-hover:text-gold-300 transition-colors uppercase block">
                {settings.site_name}
              </span>
              <span className="text-[9px] 2xl:text-[10px] tracking-wider 2xl:tracking-widest text-gold-400 font-medium block uppercase">
                General Contractor & Engineering
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-2.5 2xl:gap-6 whitespace-nowrap">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="text-[11px] 2xl:text-xs uppercase tracking-wide 2xl:tracking-widest text-slate-300 hover:text-gold-400 font-medium transition-colors relative py-1 whitespace-nowrap after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-gold-500 hover:after:w-full after:transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Quick Contact & Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* Direct Phone */}
            {cleanPhone && (
              <a
                href={`tel:${cleanPhone}`}
                className="hidden sm:flex items-center gap-2 p-2 2xl:px-3 2xl:py-2 text-xs font-semibold text-slate-300 hover:text-gold-400 border border-dark-700 hover:border-gold-500/40 rounded-lg transition-colors bg-dark-900/60 whitespace-nowrap flex-shrink-0"
                title={`Call ${settings.phone}`}
                aria-label={`Call ${settings.phone}`}
              >
                <Phone className="w-4 h-4 2xl:w-3.5 2xl:h-3.5 text-gold-400 flex-shrink-0" />
                <span className="hidden 2xl:inline whitespace-nowrap">{settings.phone}</span>
              </a>
            )}

            {/* Direct WhatsApp */}
            {cleanWhatsApp && (
              <a
                href={`https://wa.me/${cleanWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex p-2 text-emerald-400 hover:text-white border border-emerald-500/30 hover:bg-emerald-600/20 rounded-lg transition-colors bg-dark-900/60 flex-shrink-0"
                title="Direct WhatsApp Consultation"
                aria-label="Direct WhatsApp Consultation"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            )}

            {/* Admin Portal Shortcut if logged in */}
            {isAdmin && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-2 text-xs font-semibold text-gold-400 bg-gold-500/10 border border-gold-500/40 rounded-lg hover:bg-gold-500/20 transition-colors whitespace-nowrap flex-shrink-0"
                title="Access Admin Dashboard"
              >
                <LayoutDashboard className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
            )}

            {/* Primary CTA Quote */}
            <a
              href="#quote"
              onClick={(e) => handleAnchorClick(e, '#quote')}
              className="hidden sm:inline-flex px-3.5 py-2 2xl:px-5 2xl:py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-gold-500/20 hover:shadow-gold-500/40 active:scale-95 whitespace-nowrap flex-shrink-0"
            >
              Get a Quote
            </a>

            {/* Mobile / Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-slate-300 hover:text-white border border-dark-700 rounded-lg bg-dark-900 flex-shrink-0"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-gold-400" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-dark-950/98 border-b border-gold-500/20 px-6 py-6 mt-3 shadow-2xl backdrop-blur-xl animate-fade-in">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="text-sm uppercase tracking-wider text-slate-200 hover:text-gold-400 py-1 font-medium transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-dark-800 flex flex-col gap-3">
              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="flex items-center gap-2 text-xs text-slate-300 font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-gold-400" />
                  <span>Call: {settings.phone}</span>
                </a>
              )}
              {cleanWhatsApp && (
                <a
                  href={`https://wa.me/${cleanWhatsApp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-emerald-400 font-semibold"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
              <a
                href="#quote"
                onClick={(e) => handleAnchorClick(e, '#quote')}
                className="w-full text-center py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 text-xs font-bold uppercase tracking-wider shadow-lg shadow-gold-500/20 mt-2"
              >
                Request an Accurate Quote
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
