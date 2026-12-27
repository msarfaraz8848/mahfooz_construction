import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { scrollToSection } from '../../lib/scroll';
import { 
  Home, 
  Building2, 
  Hammer, 
  ClipboardCheck, 
  Check, 
  ArrowRight,
  Shield,
  Layers,
  Wrench
} from 'lucide-react';

export const ServicesSection: React.FC = () => {
  const { services } = useWebsiteData();

  // Map icon name string to Lucide component
  const getIcon = (name: string) => {
    switch (name) {
      case 'Home': return <Home className="w-6 h-6 text-gold-400" />;
      case 'Building2': return <Building2 className="w-6 h-6 text-gold-400" />;
      case 'Hammer': return <Hammer className="w-6 h-6 text-gold-400" />;
      case 'ClipboardCheck': return <ClipboardCheck className="w-6 h-6 text-gold-400" />;
      case 'Layers': return <Layers className="w-6 h-6 text-gold-400" />;
      default: return <Wrench className="w-6 h-6 text-gold-400" />;
    }
  };

  const publishedServices = services.filter(s => s.is_published);

  return (
    <section id="services" className="py-24 bg-dark-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-900 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5" />
            <span>General Contracting Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Engineered Contracting Services
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Delivering full-scale general contracting, specialized engineering, and construction management across all phases of residential and commercial developments.
          </p>
        </div>

        {/* Services Grid */}
        {publishedServices.length === 0 ? (
          <div className="text-center py-16 bg-dark-900 rounded-2xl border border-dark-800 max-w-2xl mx-auto">
            <Wrench className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-200 font-display">Services Being Updated</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Please request a quote or contact us directly to discuss your residential, commercial, or renovation requirements.
            </p>
            <a
              href="#quote"
              onClick={(e) => {
                if (scrollToSection('#quote')) e.preventDefault();
              }}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 text-xs font-bold uppercase tracking-wider transition-all"
            >
              <span>Request an Estimate</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {publishedServices.map((service) => (
            <div
              key={service.id}
              className="bg-dark-900 border border-dark-800 hover:border-gold-500/50 rounded-2xl overflow-hidden glow-card flex flex-col group transition-all duration-300"
            >
              {/* Image banner if present */}
              {service.image_url && (
                <div className="relative h-56 w-full overflow-hidden bg-dark-950">
                  <img
                    src={service.image_url}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 p-3 rounded-xl bg-dark-950/80 border border-gold-500/30 backdrop-blur-md">
                    {getIcon(service.icon_name)}
                  </div>
                </div>
              )}

              {/* Service Details */}
              <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  {!service.image_url && (
                    <div className="w-12 h-12 rounded-xl bg-dark-950 border border-gold-500/30 flex items-center justify-center mb-2">
                      {getIcon(service.icon_name)}
                    </div>
                  )}

                  <h3 className="text-xl sm:text-2xl font-bold text-white font-display group-hover:text-gold-300 transition-colors">
                    {service.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {service.short_description}
                  </p>

                  {service.detailed_description && (
                    <p className="text-xs text-slate-400 leading-relaxed font-light">
                      {service.detailed_description}
                    </p>
                  )}

                  {/* Bullet features */}
                  {service.features && service.features.length > 0 && (
                    <div className="pt-2 border-t border-dark-800 space-y-2">
                      <p className="text-[11px] font-bold text-gold-400 uppercase tracking-wider">
                        Core Scope & Deliverables
                      </p>
                      <ul className="space-y-1.5">
                        {service.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                            <Check className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Card CTA */}
                <div className="pt-4 border-t border-dark-800">
                  <a
                    href="#quote"
                    onClick={(e) => {
                      if (scrollToSection('#quote')) e.preventDefault();
                    }}
                    className="inline-flex items-center gap-2 text-xs font-bold text-gold-400 hover:text-gold-300 uppercase tracking-wider group-hover:translate-x-1 transition-all"
                  >
                    <span>Request Estimate for this Service</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};
