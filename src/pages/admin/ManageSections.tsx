import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { WebsiteSection } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { 
  Layers, 
  Save, 
  X, 
  Image as ImageIcon, 
  Eye, 
  EyeOff, 
  Sparkles
} from 'lucide-react';

export const ManageSections: React.FC = () => {
  const { sections, updateSection } = useWebsiteData();

  const sectionKeys = Object.keys(sections);
  const [selectedKey, setSelectedKey] = useState<string>(sectionKeys[0] || 'hero');

  const currentSection = sections[selectedKey] || {
    id: `sec-${selectedKey}`,
    section_key: selectedKey,
    title: '',
    subtitle: '',
    content: '',
    badge_text: '',
    primary_button_text: '',
    primary_button_link: '',
    secondary_button_text: '',
    secondary_button_link: '',
    image_url: '',
    is_published: true
  };

  // Local Form state for editing
  const [formData, setFormData] = useState<WebsiteSection>(currentSection);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);

  useEffect(() => {
    if (!sections[selectedKey] && sectionKeys.length > 0) {
      setSelectedKey(sectionKeys[0]);
      return;
    }
    if (!isEditing && sections[selectedKey]) {
      setFormData(sections[selectedKey]);
    }
  }, [sections, selectedKey, sectionKeys, isEditing]);

  const handleSelectSection = (key: string) => {
    setSelectedKey(key);
    setFormData(sections[key]);
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setFormData(sections[selectedKey]);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(sections[selectedKey]);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSection(selectedKey, formData);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    const newStatus = !formData.is_published;
    setFormData((prev) => ({ ...prev, is_published: newStatus }));
    await updateSection(selectedKey, { is_published: newStatus });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            2. Manage Website Content Sections
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Edit text, headings, badges, button actions, and imagery across all core sections.
          </p>
        </div>
      </div>

      {/* Section Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-dark-800">
        {sectionKeys.map((key) => {
          const s = sections[key];
          const isSelected = selectedKey === key;
          return (
            <button
              key={key}
              onClick={() => handleSelectSection(key)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shrink-0 flex items-center gap-2 ${
                isSelected
                  ? 'bg-gold-500 text-dark-950 font-bold shadow-md shadow-gold-500/20'
                  : 'bg-dark-900 text-slate-300 hover:text-white border border-dark-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Section: {key.replace('_', ' ')}</span>
              {!s.is_published && (
                <span className="text-[10px] px-1.5 py-0.2 bg-dark-950 text-gold-400 rounded">
                  Draft
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Editor Container */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dark-800">
          <div>
            <h3 className="text-lg font-bold font-display text-white uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{formData.section_key.replace('_', ' ')} Section</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Status:{' '}
              <span className={`font-semibold ${formData.is_published ? 'text-emerald-400' : 'text-gold-400'}`}>
                {formData.is_published ? 'Published (Live on site)' : 'Draft (Hidden from public)'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePublish}
              className="px-3.5 py-2 rounded-lg bg-dark-950 border border-dark-700 hover:border-gold-500/40 text-xs font-semibold text-slate-300 flex items-center gap-2 transition-colors"
            >
              {formData.is_published ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-gold-400" />
                  <span>Unpublish to Draft</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Publish to Public</span>
                </>
              )}
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="px-5 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-gold-500/20"
              >
                Edit Section
              </button>
            ) : null}
          </div>
        </div>

        {/* Section Form */}
        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Section Headline / Title
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            {/* Subtitle */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Subtitle / Eyebrow Text
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.subtitle || ''}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            {/* Badge Text */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Badge / Tag Text
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.badge_text || ''}
                onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            {/* Main Content / Paragraph */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Paragraph Description
              </label>
              <textarea
                rows={4}
                disabled={!isEditing}
                value={formData.content || ''}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors resize-none"
              />
            </div>

            {/* Buttons Customization */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Primary Button Label
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.primary_button_text || ''}
                onChange={(e) => setFormData({ ...formData, primary_button_text: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Primary Button Target Link
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.primary_button_link || ''}
                onChange={(e) => setFormData({ ...formData, primary_button_link: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Secondary Button Label
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.secondary_button_text || ''}
                onChange={(e) => setFormData({ ...formData, secondary_button_text: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Secondary Button Target Link
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.secondary_button_link || ''}
                onChange={(e) => setFormData({ ...formData, secondary_button_link: e.target.value })}
                className="w-full bg-dark-950 border border-dark-700 disabled:opacity-60 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>
          </div>

          {/* Section Image & Replacement */}
          <div className="pt-4 border-t border-dark-800">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Section Background / Feature Photograph
              </label>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setImageModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-dark-950 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Upload / Replace Photo</span>
                </button>
              )}
            </div>

            {formData.image_url ? (
              <div className="relative aspect-[21/9] max-h-60 w-full rounded-xl overflow-hidden bg-black border border-dark-700">
                <img
                  src={formData.image_url}
                  alt={formData.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-dark-950/80 text-[10px] text-slate-300 backdrop-blur-sm">
                  Active Section Image
                </div>
              </div>
            ) : (
              <div className="p-8 border border-dashed border-dark-700 rounded-xl text-center text-xs text-slate-500">
                No custom image assigned to this section.
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="pt-6 border-t border-dark-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-lg border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 disabled:opacity-50 text-dark-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-gold-500/20 flex items-center gap-2"
              >
                {isSaving ? (
                  <div className="w-4 h-4 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? 'Saving Changes...' : 'Save Section Changes'}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageSelected={({ imageUrl }) => {
          setFormData((prev) => ({ ...prev, image_url: imageUrl }));
        }}
        initialImageUrl={formData.image_url || ''}
        title={`Edit Image for ${formData.section_key} Section`}
        confirmLabel={formData.image_url ? 'Save Section Photo' : 'Confirm Photograph'}
      />
    </div>
  );
};
