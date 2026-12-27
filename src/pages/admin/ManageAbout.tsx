import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { Save, Image as ImageIcon, Sparkles } from 'lucide-react';

export const ManageAbout: React.FC = () => {
  const { sections, updateSection } = useWebsiteData();

  const aboutSection = sections.about || {
    id: 'sec-about',
    section_key: 'about',
    title: 'Decades of Unyielding Craftsmanship and Engineering Integrity',
    subtitle: 'About Mohammad Mahfooz',
    content: '',
    badge_text: 'Contractor Leadership',
    image_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    extra_data: {
      philosophy: 'Structural integrity is never a compromise.',
      certifications: ['General Contracting Experience', 'Dedicated Site Supervision']
    },
    is_published: true
  };

  const [title, setTitle] = useState(aboutSection.title);
  const [subtitle, setSubtitle] = useState(aboutSection.subtitle || '');
  const [badgeText, setBadgeText] = useState(aboutSection.badge_text || '');
  const [content, setContent] = useState(aboutSection.content || '');
  const [philosophy, setPhilosophy] = useState((aboutSection.extra_data?.philosophy as string) || '');
  const [certificationsText, setCertificationsText] = useState(
    ((aboutSection.extra_data?.certifications as string[]) || []).join('\n')
  );
  const [imageUrl, setImageUrl] = useState(aboutSection.image_url || '');

  useEffect(() => {
    if (!sections.about) return;
    const s = sections.about;
    setTitle(s.title);
    setSubtitle(s.subtitle || '');
    setBadgeText(s.badge_text || '');
    setContent(s.content || '');
    setPhilosophy((s.extra_data?.philosophy as string) || '');
    setCertificationsText(((s.extra_data?.certifications as string[]) || []).join('\n'));
    setImageUrl(s.image_url || '');
  }, [sections.about]);

  const [isSaving, setIsSaving] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const certifications = certificationsText
        .split('\n')
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      await updateSection('about', {
        title: title.trim(),
        subtitle: subtitle.trim() || undefined,
        badge_text: badgeText.trim() || undefined,
        content: content.trim(),
        image_url: imageUrl || undefined,
        extra_data: {
          ...aboutSection.extra_data,
          philosophy: philosophy.trim(),
          certifications
        }
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error updating About section');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            6. About Mohammad Mahfooz (Contractor Profile)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Update executive biography, leadership standards, licensing credentials, and portrait photography.
          </p>
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>Contractor Executive Bio & Principles</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Section Headline *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Subtitle */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Badge */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Badge / Tag
              </label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Biography Content */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Contractor Biography & Background *
              </label>
              <textarea
                rows={5}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
              />
            </div>

            {/* Contractor Philosophy Statement */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Contractor Philosophy / Core Creed
              </label>
              <textarea
                rows={2}
                value={philosophy}
                onChange={(e) => setPhilosophy(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
              />
            </div>

            {/* Certifications and Standards (one per line) */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Licensing, Insurance & Safety Certifications (Enter one per line)
              </label>
              <textarea
                rows={4}
                value={certificationsText}
                onChange={(e) => setCertificationsText(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none font-mono text-xs"
              />
            </div>
          </div>

          {/* Portrait Photo */}
          <div className="pt-4 border-t border-dark-800">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Contractor Executive Portrait Photograph
              </label>
              <button
                type="button"
                onClick={() => setImageModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-dark-950 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Upload / Replace Portrait</span>
              </button>
            </div>

            {imageUrl ? (
              <div className="relative aspect-[4/3] max-h-64 w-64 rounded-xl overflow-hidden bg-black border border-dark-700">
                <img src={imageUrl} alt="Mohammad Mahfooz" className="w-full h-full object-cover object-top" />
              </div>
            ) : null}
          </div>

          {/* Submit */}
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
              <span>{isSaving ? 'Updating...' : 'Save Contractor Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageSelected={({ imageUrl: newUrl }) => setImageUrl(newUrl)}
        initialImageUrl={imageUrl}
        title="Edit Contractor Portrait Photograph"
        confirmLabel={imageUrl ? 'Save Portrait Photo' : 'Confirm Photograph'}
      />
    </div>
  );
};
