import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Star, MessageSquare, Quote, CheckCircle2 } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const { testimonials } = useWebsiteData();

  const publishedTestimonials = testimonials.filter((t) => t.is_published);

  return (
    <section id="testimonials" className="py-24 bg-dark-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-900 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Client Endorsements</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Client Testimonials & Field Reputation
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Read direct feedback from architects, developers, and luxury homeowners who entrusted Mohammad Mahfooz with their flagship construction builds.
          </p>
        </div>

        {/* Testimonials Grid */}
        {publishedTestimonials.length === 0 ? (
          <div className="text-center py-16 bg-dark-900 rounded-2xl border border-dark-800 max-w-2xl mx-auto">
            <MessageSquare className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-200 font-display">Client Reviews Coming Soon</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Verified client testimonials published in the Admin Dashboard will be featured here.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {publishedTestimonials.map((item) => (
            <div
              key={item.id}
              className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-8 glow-card flex flex-col justify-between relative group transition-all"
            >
              <Quote className="w-10 h-10 text-gold-500/20 absolute top-6 right-6 pointer-events-none group-hover:text-gold-500/30 transition-colors" />

              <div className="space-y-4">
                {/* Star rating */}
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < item.rating
                          ? 'text-gold-400 fill-gold-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-sm text-slate-200 leading-relaxed italic font-light">
                  "{item.review_text}"
                </p>

                {item.project_type && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-dark-950 border border-dark-800 text-[11px] text-gold-400 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Project: {item.project_type}</span>
                  </div>
                )}
              </div>

              {/* Author */}
              <div className="pt-6 mt-6 border-t border-dark-800 flex items-center gap-3.5">
                {item.avatar_url ? (
                  <img
                    src={item.avatar_url}
                    alt={item.client_name}
                    className="w-11 h-11 rounded-full object-cover border border-gold-500/40"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center font-bold text-gold-400 text-sm">
                    {item.client_name.substring(0, 2).toUpperCase()}
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-bold text-white font-display">
                    {item.client_name}
                  </h4>
                  {item.client_role_company && (
                    <p className="text-xs text-slate-400">
                      {item.client_role_company}
                    </p>
                  )}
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
