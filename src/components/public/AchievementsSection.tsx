import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Award, Building2, Ruler, ShieldCheck, Trophy } from 'lucide-react';

export const AchievementsSection: React.FC = () => {
  const { achievements } = useWebsiteData();

  const getIcon = (name: string) => {
    switch (name) {
      case 'Award': return <Award className="w-7 h-7 text-gold-400" />;
      case 'Building2': return <Building2 className="w-7 h-7 text-gold-400" />;
      case 'Ruler': return <Ruler className="w-7 h-7 text-gold-400" />;
      case 'ShieldCheck': return <ShieldCheck className="w-7 h-7 text-gold-400" />;
      default: return <Trophy className="w-7 h-7 text-gold-400" />;
    }
  };

  const publishedAchievements = achievements.filter((a) => a.is_published);

  const gridColsClass =
    publishedAchievements.length === 1
      ? 'grid-cols-1 max-w-md mx-auto'
      : publishedAchievements.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
        : publishedAchievements.length === 3
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section id="achievements" className="py-20 bg-dark-900 border-t border-b border-dark-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {publishedAchievements.length === 0 ? (
          <div className="bg-dark-950 border border-dark-800 rounded-2xl p-10 text-center max-w-2xl mx-auto">
            <Trophy className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white font-display">Experience & Milestones</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Experience highlights and key achievements can be published from the Admin Dashboard.
            </p>
          </div>
        ) : (
        <div className={`grid ${gridColsClass} gap-6`}>
          {publishedAchievements.map((item) => (
            <div
              key={item.id}
              className="p-8 rounded-2xl bg-dark-950 border border-dark-800 hover:border-gold-500/40 glow-card flex flex-col justify-between group transition-all"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 rounded-xl bg-dark-900 border border-gold-500/20 group-hover:border-gold-500/50 transition-colors">
                  {getIcon(item.icon_name)}
                </div>
                <div className="w-2 h-2 rounded-full bg-gold-400/30 group-hover:bg-gold-400 transition-colors" />
              </div>

              <div>
                <span className="text-4xl sm:text-5xl font-extrabold font-display gold-text-gradient block tracking-tight">
                  {item.metric_value}
                </span>
                <h4 className="text-sm font-bold text-slate-100 uppercase tracking-wider mt-2 group-hover:text-gold-300 transition-colors">
                  {item.label}
                </h4>
                {item.description && (
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed font-light">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
};
