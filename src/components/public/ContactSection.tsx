import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { Phone, Mail, MapPin, Clock, MessageSquare, ArrowUpRight, Compass } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { settings } = useWebsiteData();

  const cleanPhone = settings.phone ? settings.phone.replace(/[^0-9+]/g, '') : '';
  const cleanWhatsApp = settings.whatsapp ? settings.whatsapp.replace(/[^0-9]/g, '') : '';

  const handleQuoteClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection('#quote')) e.preventDefault();
  };

  return (
    <section id="contact" className="py-24 bg-dark-950 border-t border-dark-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-900 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" />
            <span>Direct Contractor Communication</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Consult With Mohammad Mahfooz
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Reach out directly for project evaluations, site feasibility walkthroughs, or immediate general contracting inquiries.
          </p>
        </div>

        {/* Contact Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Phone */}
          <div className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-dark-950 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Direct Line
                </span>
                {cleanPhone ? (
                  <a
                    href={`tel:${cleanPhone}`}
                    className="text-base font-bold text-white hover:text-gold-400 transition-colors mt-1 block"
                  >
                    {settings.phone}
                  </a>
                ) : (
                  <span className="text-sm font-medium text-slate-400 mt-1 block">
                    Request via Quote Form
                  </span>
                )}
              </div>
            </div>
            {cleanPhone ? (
              <a
                href={`tel:${cleanPhone}`}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300 uppercase tracking-wider"
              >
                <span>Call Direct</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <a
                href="#quote"
                onClick={handleQuoteClick}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300 uppercase tracking-wider"
              >
                <span>Request Callback</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* WhatsApp Direct */}
          <div className="bg-dark-900 border border-dark-800 hover:border-emerald-500/40 rounded-2xl p-6 glow-card flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-dark-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Instant Messaging
                </span>
                <span className="text-base font-bold text-white mt-1 block">
                  WhatsApp Priority
                </span>
              </div>
            </div>
            {cleanWhatsApp ? (
              <a
                href={`https://wa.me/${cleanWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider"
              >
                <span>Launch Chat</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <a
                href="#quote"
                onClick={handleQuoteClick}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-gold-300 uppercase tracking-wider"
              >
                <span>Submit Inquiry</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Email */}
          <div className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-dark-950 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Official Correspondence
                </span>
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm font-bold text-white hover:text-gold-400 transition-colors mt-1 block break-all"
                  >
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-sm font-medium text-slate-400 mt-1 block">
                    Use Online Inquiry Form
                  </span>
                )}
              </div>
            </div>
            {settings.email ? (
              <a
                href={`mailto:${settings.email}`}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300 uppercase tracking-wider"
              >
                <span>Email Contractor</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <a
                href="#quote"
                onClick={handleQuoteClick}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300 uppercase tracking-wider"
              >
                <span>Send Project Details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Office & Site Hours */}
          <div className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-dark-950 border border-gold-500/30 flex items-center justify-center text-gold-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Contractor Field Hours
                </span>
                <span className="text-xs font-semibold text-slate-200 mt-1 block">
                  {settings.working_hours || 'Monday – Saturday: 8:00 AM – 6:00 PM'}
                </span>
              </div>
            </div>
            <span className="mt-6 text-[11px] text-slate-400 font-medium">
              Site reviews scheduled by appointment
            </span>
          </div>
        </div>

        {/* Office Location Banner */}
        <div className="p-8 rounded-2xl bg-dark-900 border border-dark-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-dark-950 border border-gold-500/30 text-gold-400 shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold font-display text-white">
                Main Contractor Headquarters
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                {settings.address || 'Consultation & site walkthroughs by appointment'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Site visits and architectural blueprint reviews by appointment only.
              </p>
            </div>
          </div>

          {settings.google_maps_url && (
            <a
              href={settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-lg bg-dark-950 hover:bg-dark-800 text-gold-400 border border-gold-500/30 text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors flex items-center gap-2"
            >
              <span>View on Google Maps</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
