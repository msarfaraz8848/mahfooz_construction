import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { ArrowRight, ShieldCheck, CheckCircle2, Building, HardHat } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { sections, settings } = useWebsiteData();

  const publishedHero = sections.hero?.is_published ? sections.hero : null;

  const hero = publishedHero || {
    title: settings.site_name || 'Mohammad Mahfooz',
    subtitle: settings.tagline || 'General Contracting & Construction Services',
    content: 'Delivering residential, commercial, and renovation construction with disciplined site supervision and transparent execution.',
    badge_text: 'Construction & Project Execution',
    primary_button_text: 'Explore Completed Projects',
    primary_button_link: '#projects',
    secondary_button_text: settings.hero_cta_text || 'Request an Accurate Quote',
    secondary_button_link: '#quote',
    image_url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1920&q=80'
  };

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden">
      {/* Background Image with Dark Vignette & Gold Atmospheric Glow */}
      <div className="absolute inset-0 z-0">
        {hero.image_url && (
          <img
            src={hero.image_url}
            alt="Luxury Construction & Contracting"
            className="w-full h-full object-cover object-center brightness-50 contrast-110 scale-105 transform animate-fade-in"
          />
        )}
        {/* Gradients to blend seamlessly into Obsidian Black */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/75 to-dark-950/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-950/95 via-dark-950/60 to-transparent" />
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl space-y-6">
          {/* Badge */}
          {hero.badge_text && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-dark-900/80 border border-gold-500/40 text-gold-300 text-xs font-semibold uppercase tracking-widest backdrop-blur-md shadow-lg shadow-gold-500/10">
              <ShieldCheck className="w-4 h-4 text-gold-400" />
              <span>{hero.badge_text}</span>
            </div>
          )}

          {/* Subtitle / Role */}
          {hero.subtitle && (
            <p className="text-gold-400 text-sm sm:text-base font-semibold tracking-wider uppercase">
              {hero.subtitle}
            </p>
          )}

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-display leading-[1.15]">
            {hero.title}
          </h1>

          {/* Paragraph / Intro */}
          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-2xl">
            {hero.content}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <a
              href={hero.secondary_button_link || '#quote'}
              onClick={(e) => {
                if (scrollToSection(hero.secondary_button_link || '#quote')) {
                  e.preventDefault();
                }
              }}
              className="px-8 py-4 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-xl shadow-gold-500/20 hover:shadow-gold-500/40 group active:scale-95"
            >
              <span>{hero.secondary_button_text || 'Request an Accurate Quote'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href={hero.primary_button_link || '#projects'}
              onClick={(e) => {
                if (scrollToSection(hero.primary_button_link || '#projects')) {
                  e.preventDefault();
                }
              }}
              className="px-8 py-4 rounded-xl bg-dark-900/80 hover:bg-dark-800 text-slate-100 hover:text-gold-300 font-semibold text-sm uppercase tracking-wider border border-slate-700 hover:border-gold-500/40 flex items-center justify-center gap-2 backdrop-blur-sm transition-all"
            >
              <Building className="w-4 h-4 text-gold-400" />
              <span>{hero.primary_button_text || 'View Completed Works'}</span>
            </a>
          </div>

          {/* Trust Pillar Badges */}
          <div className="pt-8 border-t border-dark-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
                <HardHat className="w-4 h-4 text-gold-400" />
              </div>
              <div>
                <p className="text-slate-200 font-semibold">Direct Supervision</p>
                <p className="text-[11px] text-slate-400">Owner-led jobsite oversight</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-gold-400" />
              </div>
              <div>
                <p className="text-slate-200 font-semibold">Guaranteed Price</p>
                <p className="text-[11px] text-slate-400">No surprise change orders</p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-gold-400" />
              </div>
              <div>
                <p className="text-slate-200 font-semibold">Quality Craftsmanship</p>
                <p className="text-[11px] text-slate-400">Disciplined execution & finishing</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
