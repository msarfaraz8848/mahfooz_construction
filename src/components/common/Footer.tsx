import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { Compass, Phone, Mail, MapPin, Clock, Lock, ArrowUp } from 'lucide-react';

interface FooterProps {
  onNavigateLogin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateLogin }) => {
  const { settings, services } = useWebsiteData();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cleanPhone = settings.phone ? settings.phone.replace(/[^0-9+]/g, '') : '';

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (scrollToSection(href)) {
      e.preventDefault();
    }
  };

  return (
    <footer className="bg-dark-950 border-t border-dark-800 text-slate-400 text-sm relative">
      {/* Subtle top gold accent line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 p-0.5">
                <div className="w-full h-full bg-dark-950 rounded-[7px] flex items-center justify-center">
                  <Compass className="w-5 h-5 text-gold-400" />
                </div>
              </div>
              <div>
                <span className="font-display text-base font-bold tracking-wider text-slate-100 uppercase block">
                  {settings.site_name}
                </span>
                <span className="text-[10px] tracking-widest text-gold-400 uppercase font-medium block">
                  General Contracting & Construction
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.tagline}. Dedicated to residential, commercial, and renovation construction with disciplined site supervision.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-900 border border-dark-700 text-[11px] text-gold-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400"></span>
                Quality-Driven Site Execution
              </span>
            </div>
          </div>

          {/* Core Services Quick Links */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-semibold tracking-wider text-slate-100 uppercase">
              Core Capabilities
            </h4>
            <ul className="space-y-2 text-xs">
              {services.filter((s) => s.is_published).slice(0, 5).map((srv) => (
                <li key={srv.id}>
                  <a
                    href="#services"
                    onClick={(e) => handleAnchorClick(e, '#services')}
                    className="hover:text-gold-400 transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-slate-600 group-hover:bg-gold-400 transition-colors"></span>
                    <span>{srv.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-semibold tracking-wider text-slate-100 uppercase">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#about" onClick={(e) => handleAnchorClick(e, '#about')} className="hover:text-gold-400 transition-colors">About Mohammad Mahfooz</a></li>
              <li><a href="#projects" onClick={(e) => handleAnchorClick(e, '#projects')} className="hover:text-gold-400 transition-colors">Completed Projects</a></li>
              <li><a href="#gallery" onClick={(e) => handleAnchorClick(e, '#gallery')} className="hover:text-gold-400 transition-colors">Architectural Gallery</a></li>
              <li><a href="#achievements" onClick={(e) => handleAnchorClick(e, '#achievements')} className="hover:text-gold-400 transition-colors">Experience & Achievements</a></li>
              <li><a href="#locations" onClick={(e) => handleAnchorClick(e, '#locations')} className="hover:text-gold-400 transition-colors">Service Locations</a></li>
              <li><a href="#testimonials" onClick={(e) => handleAnchorClick(e, '#testimonials')} className="hover:text-gold-400 transition-colors">Client Testimonials</a></li>
              <li><a href="#quote" onClick={(e) => handleAnchorClick(e, '#quote')} className="hover:text-gold-400 transition-colors text-gold-400 font-medium">Request a Quote</a></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-semibold tracking-wider text-slate-100 uppercase">
              Contractor Office
            </h4>
            <div className="space-y-3 text-xs">
              {settings.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </div>
              )}
              {cleanPhone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                  <a href={`tel:${cleanPhone}`} className="hover:text-gold-400 transition-colors">
                    {settings.phone}
                  </a>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-gold-400 transition-colors">
                    {settings.email}
                  </a>
                </div>
              )}
              {settings.working_hours && (
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>{settings.working_hours}</span>
                </div>
              )}
              {!settings.address && !cleanPhone && !settings.email && (
                <p className="text-slate-500 italic">
                  Configure office address, phone, and email in Admin Dashboard.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar with Discreet Admin Portal Link & Scroll to Top */}
        <div className="mt-14 pt-8 border-t border-dark-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {settings.site_name}. All rights reserved. Architectural and structural excellence.
          </p>

          <div className="flex items-center gap-6">
            {/* Discreet Admin Login Link */}
            <button
              type="button"
              onClick={onNavigateLogin}
              className="flex items-center gap-1.5 text-slate-600 hover:text-gold-400 transition-colors group text-[11px]"
              title="Secure Administrator Access"
            >
              <Lock className="w-3.5 h-3.5 group-hover:text-gold-400" />
              <span>Admin Portal</span>
            </button>

            {/* Back to top */}
            <button
              type="button"
              onClick={scrollToTop}
              className="p-2 rounded-lg bg-dark-900 border border-dark-800 hover:border-gold-500/40 text-slate-400 hover:text-gold-400 transition-all"
              aria-label="Scroll to top"
              title="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
