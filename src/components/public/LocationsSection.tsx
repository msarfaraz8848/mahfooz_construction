import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { MapPin, CheckCircle, Navigation } from 'lucide-react';

export const LocationsSection: React.FC = () => {
  const { locations } = useWebsiteData();

  const activeLocations = locations.filter((l) => l.is_active);

  return (
    <section id="locations" className="py-24 bg-dark-900 border-t border-dark-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-950 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Navigation className="w-3.5 h-3.5" />
            <span>Operational Footprint</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Service Coverage Locations
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Active jobsite operations and certified general contracting across key metropolitan districts, luxury hillside enclaves, and commercial innovation corridors.
          </p>
        </div>

        {activeLocations.length === 0 ? (
          <div className="bg-dark-950 border border-dark-800 rounded-2xl p-10 text-center max-w-2xl mx-auto">
            <MapPin className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white font-display">Project Coverage Inquiries</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Service regions can be added from the Admin Dashboard. Submit a quote request to confirm site availability in your area.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeLocations.map((loc) => (
            <div
              key={loc.id}
              className="bg-dark-950 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card flex flex-col justify-between group transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-dark-900 border border-gold-500/20 text-gold-400">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active Sites
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white font-display group-hover:text-gold-300 transition-colors">
                    {loc.city_name}
                  </h3>
                  <p className="text-xs font-semibold text-gold-400 mt-1 uppercase tracking-wider">
                    {loc.state_region}
                  </p>
                </div>

                {loc.coverage_description && (
                  <p className="text-xs text-slate-400 leading-relaxed font-light">
                    {loc.coverage_description}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-6 border-t border-dark-800 flex items-center gap-2 text-[11px] text-slate-300">
                <CheckCircle className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                <span>Verified Regional Operations</span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};
