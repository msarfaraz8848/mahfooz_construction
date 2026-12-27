import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { CheckCircle2, Shield, Compass, ArrowUpRight, User } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const { sections } = useWebsiteData();
  const [imageError, setImageError] = useState(false);

  const about = sections.about || {
    title: 'Craftsmanship and Engineering Integrity',
    subtitle: 'About Mohammad Mahfooz',
    content:
      'Mohammad Mahfooz leads construction execution focused on structural durability, disciplined site management, and clear client communication from foundation to finishing.',
    badge_text: 'Contractor Leadership',
    primary_button_text: 'View Our Capabilities',
    primary_button_link: '#services',
    secondary_button_text: 'Direct Inquiries',
    secondary_button_link: '#contact',
    image_url: '',
    extra_data: {
      philosophy:
        'Structural integrity is never a compromise. We build as if our own name is etched into every cubic meter of concrete.',
      certifications: []
    }
  };

  useEffect(() => {
    setImageError(false);
  }, [about.image_url]);

  const certifications = (about.extra_data?.certifications as string[]) || [];
  const hasValidPhoto = Boolean(about.image_url && about.image_url.trim()) && !imageError;

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (scrollToSection(href)) {
      e.preventDefault();
    }
  };

  return (
    <section id="about" className="py-24 bg-dark-900 border-t border-dark-800 relative overflow-hidden">
      {/* Background Gold glow */}
      <div className="absolute right-0 top-1/3 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Images Grid */}
          <div className="lg:col-span-5 relative">
            <div className="relative z-10 rounded-2xl overflow-hidden border border-gold-500/30 shadow-2xl shadow-black/80 bg-dark-950">
              {hasValidPhoto ? (
                <img
                  key={about.image_url}
                  src={about.image_url}
                  alt="Mohammad Mahfooz - Construction Contractor"
                  className="w-full h-[460px] object-cover object-top hover:scale-105 transition-transform duration-700"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-[460px] flex flex-col items-center justify-center bg-gradient-to-b from-dark-900 to-dark-950 text-center px-6">
                  <div className="w-24 h-24 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mb-4">
                    <User className="w-12 h-12 text-gold-400" />
                  </div>
                  <p className="text-sm font-display font-bold text-slate-200">Mohammad Mahfooz</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Upload the contractor portrait photo from the Admin Dashboard.
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/20 to-transparent pointer-events-none" />
              
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-dark-900/90 border border-gold-500/30 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gold-500 flex items-center justify-center text-dark-950 font-bold shrink-0">
                    <Compass className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm tracking-wide">Mohammad Mahfooz</h4>
                    <p className="text-gold-400 text-xs">Principal Contractor & Site Director</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative frame elements */}
            <div className="absolute -top-3 -left-3 w-24 h-24 border-t-2 border-l-2 border-gold-500/50 rounded-tl-xl pointer-events-none z-20" />
            <div className="absolute -bottom-3 -right-3 w-24 h-24 border-b-2 border-r-2 border-gold-500/50 rounded-br-xl pointer-events-none z-20" />
          </div>

          {/* About Text Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-950 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
              <Shield className="w-3.5 h-3.5" />
              <span>{about.badge_text || 'Contractor Leadership'}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight leading-tight">
              {about.title}
            </h2>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-light">
              {about.content}
            </p>

            {/* Contractor Philosophy Quote Box */}
            {about.extra_data?.philosophy && (
              <div className="p-5 rounded-xl bg-dark-950 border-l-4 border-gold-500 border-r border-t border-b border-dark-800">
                <p className="text-gold-200/90 italic text-sm leading-relaxed">
                  "{about.extra_data.philosophy}"
                </p>
                <p className="text-xs text-slate-400 mt-2 font-medium">
                  — Mohammad Mahfooz, General Contractor
                </p>
              </div>
            )}

            {/* Credentials / Pillars checklist */}
            {certifications.length > 0 && (
              <div className="pt-2">
                <h4 className="text-xs font-bold text-gold-400 uppercase tracking-widest mb-3">
                  Core Standards & Highlights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {certifications.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <a
                href={about.primary_button_link || '#services'}
                onClick={(e) => handleAnchorClick(e, about.primary_button_link || '#services')}
                className="px-6 py-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-gold-500/20 flex items-center gap-2"
              >
                <span>{about.primary_button_text || 'View Our Capabilities'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={about.secondary_button_link || '#contact'}
                onClick={(e) => handleAnchorClick(e, about.secondary_button_link || '#contact')}
                className="px-6 py-3 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-200 hover:text-gold-300 border border-dark-700 text-xs font-semibold uppercase tracking-wider transition-all"
              >
                {about.secondary_button_text || 'Direct Inquiries'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
