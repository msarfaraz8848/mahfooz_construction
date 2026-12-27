import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Save, Sparkles, Palette, Globe, Compass, Image as ImageIcon } from 'lucide-react';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';

export const WebsiteSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useWebsiteData();

  const [siteName, setSiteName] = useState(settings.site_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [heroCtaText, setHeroCtaText] = useState(settings.hero_cta_text);
  const [accentColor, setAccentColor] = useState(settings.primary_accent_color || '#C5A028');
  const [logoUrl, setLogoUrl] = useState(settings.logo_url || '');

  const [isSaving, setIsSaving] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);

  useEffect(() => {
    setSiteName(settings.site_name || '');
    setTagline(settings.tagline || '');
    setHeroCtaText(settings.hero_cta_text || '');
    setAccentColor(settings.primary_accent_color || '#C5A028');
    setLogoUrl(settings.logo_url || '');
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings({
        site_name: siteName.trim(),
        tagline: tagline.trim(),
        hero_cta_text: heroCtaText.trim(),
        primary_accent_color: accentColor,
        logo_url: logoUrl.trim() || undefined
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error updating settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            12. Global Website & Branding Settings
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure site title, contractor brand identity, primary luxury accent tone, and call-to-actions.
          </p>
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>Identity & Luxury Branding Controls</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Site / Contractor Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-gold-400" />
                <span>Contractor Site Brand Name *</span>
              </label>
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Tagline */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-gold-400" />
                <span>Executive Tagline *</span>
              </label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Hero CTA Button Text */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Hero Primary Call-To-Action Text
              </label>
              <input
                type="text"
                value={heroCtaText}
                onChange={(e) => setHeroCtaText(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Accent Gold Color Tone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-gold-400" />
                <span>Primary Luxury Gold Accent Tone</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer bg-dark-950 border border-dark-700 p-0.5"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2 text-sm text-slate-100 font-mono text-xs focus:outline-none focus:border-gold-500 uppercase"
                />
              </div>
            </div>
          </div>

          {/* Logo Upload */}
          <div className="pt-4 border-t border-dark-800">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Contractor Architectural Logo
              </label>
              <button
                type="button"
                onClick={() => setLogoModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-dark-950 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Upload Logo Image</span>
              </button>
            </div>

            {logoUrl ? (
              <div className="p-4 bg-dark-950 rounded-xl border border-dark-700 max-w-xs flex items-center justify-between">
                <img src={logoUrl} alt="Logo preview" className="max-h-12 object-contain" />
                <button
                  type="button"
                  onClick={() => setLogoUrl('')}
                  className="text-xs text-red-400 hover:text-red-300 ml-4 font-semibold"
                >
                  Remove Logo
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Using default geometric architectural emblem. Uploading a custom logo will replace it.
              </p>
            )}
          </div>

          <div className="pt-6 border-t border-dark-800 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-7 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-50 text-dark-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-gold-500/20 flex items-center gap-2"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{isSaving ? 'Updating...' : 'Save Website Settings'}</span>
            </button>
          </div>
        </form>
      </div>

      <ImageUploadModal
        isOpen={logoModalOpen}
        onClose={() => setLogoModalOpen(false)}
        onImageSelected={({ imageUrl }) => setLogoUrl(imageUrl)}
        initialImageUrl={logoUrl}
        title={logoUrl ? 'Edit Brand Logo Emblem' : 'Upload Brand Logo Emblem'}
        confirmLabel={logoUrl ? 'Save Brand Logo' : 'Confirm Photograph'}
      />
    </div>
  );
};
