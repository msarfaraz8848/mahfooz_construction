import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { ClipboardCheck, FileCheck, HardHat, Key, ArrowRight, Shield } from 'lucide-react';

export const HowWeWorkSection: React.FC = () => {
  const { sections } = useWebsiteData();
  if (!sections.how_we_work || !sections.how_we_work.is_published) return null;

  const workSection = sections.how_we_work;

  const steps = [
    {
      num: '01',
      title: 'Site Consultation & Geotechnical Feasibility',
      description: 'Comprehensive assessment of site conditions, soil bearing capacity, boundary surveys, and structural requirements with a guaranteed preliminary budget analysis.',
      icon: <ClipboardCheck className="w-6 h-6 text-gold-400" />
    },
    {
      num: '02',
      title: 'Architectural Coordination & Permitting',
      description: 'Aligning structural calculations with architectural blueprints, managing municipal zoning sign-offs, and locking in guaranteed materials procurement.',
      icon: <FileCheck className="w-6 h-6 text-gold-400" />
    },
    {
      num: '03',
      title: 'Precision Construction & Daily Oversight',
      description: 'Direct on-site leadership by Mohammad Mahfooz, rigorous quality inspections at every milestone (foundation, framing, MEP, finishes), and weekly client photo reporting.',
      icon: <HardHat className="w-6 h-6 text-gold-400" />
    },
    {
      num: '04',
      title: 'Commissioning, Occupancy & Warranty',
      description: 'Punch-list perfection, air balance testing, final municipal occupancy certificates, and delivery of a 2-year structural workmanship warranty package.',
      icon: <Key className="w-6 h-6 text-gold-400" />
    }
  ];

  return (
    <section id="process" className="py-24 bg-dark-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-900 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5" />
            <span>{workSection.badge_text || 'Engineering Governance'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            {workSection.title}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {workSection.content}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-7 flex flex-col justify-between glow-card relative group"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="p-3 rounded-xl bg-dark-950 border border-dark-700 group-hover:border-gold-500/30 transition-colors">
                    {step.icon}
                  </div>
                  <span className="text-3xl font-black font-display text-dark-700 group-hover:text-gold-500/40 transition-colors">
                    {step.num}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white font-display mb-3 group-hover:text-gold-300 transition-colors">
                  {step.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  {step.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-dark-800/80 flex items-center justify-between text-[11px] text-slate-500 font-semibold uppercase">
                <span>Phase {step.num}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400/50 group-hover:bg-gold-400" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom banner */}
        <div className="mt-14 p-8 rounded-2xl bg-gradient-to-r from-dark-900 via-dark-850 to-dark-900 border border-gold-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-lg font-bold font-display text-white">
              Ready to Review Your Site Plans with Mohammad Mahfooz?
            </h4>
            <p className="text-xs text-slate-400">
              Schedule a preliminary feasibility meeting with guaranteed pricing transparency.
            </p>
          </div>
          <a
            href={workSection.primary_button_link || '#quote'}
            onClick={(e) => {
              if (scrollToSection(workSection.primary_button_link || '#quote')) {
                e.preventDefault();
              }
            }}
            className="px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider shrink-0 transition-all shadow-md shadow-gold-500/20 flex items-center gap-2"
          >
            <span>{workSection.primary_button_text || 'Start Feasibility Inquiry'}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
