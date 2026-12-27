import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Service } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { 
  Wrench, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  Save, 
  X, 
  Sparkles, 
  Image as ImageIcon
} from 'lucide-react';

export const ManageServices: React.FC = () => {
  const { services, addService, updateService, deleteService } = useWebsiteData();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [iconName, setIconName] = useState('Home');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const availableIcons = ['Home', 'Building2', 'Hammer', 'ClipboardCheck', 'Layers', 'Wrench'];

  const resetForm = () => {
    setTitle('');
    setShortDescription('');
    setDetailedDescription('');
    setFeaturesText('');
    setIconName('Home');
    setImageUrl('');
    setIsPublished(true);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (s: Service) => {
    setEditingId(s.id);
    setTitle(s.title);
    setShortDescription(s.short_description);
    setDetailedDescription(s.detailed_description || '');
    setFeaturesText((s.features || []).join('\n'));
    setIconName(s.icon_name || 'Home');
    setImageUrl(s.image_url || '');
    setIsPublished(s.is_published);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDescription.trim()) {
      alert('Title and short description are required.');
      return;
    }

    setIsSaving(true);
    try {
      const features = featuresText
        .split('\n')
        .map((f) => f.trim())
        .filter((f) => f.length > 0);

      const existing = editingId ? services.find((item) => item.id === editingId) : undefined;
      const payload = {
        title: title.trim(),
        short_description: shortDescription.trim(),
        detailed_description: detailedDescription.trim() || undefined,
        features,
        icon_name: iconName,
        image_url: imageUrl || undefined,
        display_order: existing?.display_order ?? services.length + 1,
        is_published: isPublished
      };

      if (editingId) {
        await updateService(editingId, payload);
      } else {
        await addService(payload);
      }
      resetForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error saving service');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteService(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            5. Manage Construction Services
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure contracting offerings, specifications, scope deliverables, and icons.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartAdd}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Service</span>
          </button>
        )}
      </div>

      {/* Editor Modal/Card */}
      {isEditing && (
        <div className="bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{editingId ? 'Edit Service' : 'Add New Contracting Service'}</span>
            </h3>
            <button
              onClick={resetForm}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bespoke Luxury Residences"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Icon Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Display Icon
                </label>
                <select
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                >
                  {availableIcons.map((ic) => (
                    <option key={ic} value={ic} className="bg-dark-900">
                      Icon: {ic}
                    </option>
                  ))}
                </select>
              </div>

              {/* Short Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Short Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Concise 1-2 sentence overview shown prominently on service cards..."
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>

              {/* Detailed Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Technical Specifications & Scope Details
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide technical depth on engineering protocols, subcontractors, inspections..."
                  value={detailedDescription}
                  onChange={(e) => setDetailedDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>

              {/* Features List (one per line) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Deliverable Highlights & Features (Enter one per line)
                </label>
                <textarea
                  rows={4}
                  placeholder="Seismic deep foundations&#10;Structural concrete framing&#10;Architectural glazing&#10;Smart MEP systems"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none font-mono text-xs"
                />
              </div>
            </div>

            {/* Service Image */}
            <div className="pt-4 border-t border-dark-800">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Service Banner Photograph
                </label>
                <button
                  type="button"
                  onClick={() => setImageModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-dark-950 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Upload / Replace Photo</span>
                </button>
              </div>

              {imageUrl ? (
                <div className="relative aspect-[16/9] max-h-52 w-full rounded-xl overflow-hidden bg-black border border-dark-700">
                  <img src={imageUrl} alt="Service preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="p-6 border border-dashed border-dark-700 rounded-xl text-center text-xs text-slate-500">
                  No image attached. Click above to upload an image.
                </div>
              )}
            </div>

            {/* Visibility Toggle */}
            <div className="pt-4 border-t border-dark-800 flex items-center gap-3">
              <input
                type="checkbox"
                id="servicePublishCheck"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded border-dark-700 text-gold-500 focus:ring-gold-400"
              />
              <label htmlFor="servicePublishCheck" className="text-xs text-slate-300 select-none cursor-pointer">
                <strong>Publish Service</strong> (Active on public website)
              </label>
            </div>

            {/* Form Actions */}
            <div className="pt-6 border-t border-dark-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-lg border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Cancel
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
                <span>{isSaving ? 'Saving...' : editingId ? 'Update Service' : 'Add Service'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Services List */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-dark-800">
          <h3 className="text-base font-bold font-display text-white">
            Current Construction Capabilities ({services.length})
          </h3>
        </div>

        <div className="divide-y divide-dark-800">
          {services.map((srv) => (
            <div
              key={srv.id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-dark-850/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                {srv.image_url ? (
                  <img
                    src={srv.image_url}
                    alt={srv.title}
                    className="w-20 h-16 rounded-xl object-cover shrink-0 border border-dark-700 bg-black"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-dark-950 border border-gold-500/30 flex items-center justify-center shrink-0 text-gold-400 font-bold">
                    <Wrench className="w-6 h-6" />
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      srv.is_published
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-gold-500/10 border border-gold-500/30 text-gold-400'
                    }`}>
                      {srv.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-xs text-slate-500">Icon: {srv.icon_name}</span>
                  </div>

                  <h4 className="text-base font-bold text-white font-display">
                    {srv.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-1 max-w-xl">
                    {srv.short_description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => updateService(srv.id, { is_published: !srv.is_published })}
                  className="px-3 py-1.5 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  {srv.is_published ? <EyeOff className="w-3.5 h-3.5 text-gold-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{srv.is_published ? 'Unpublish' : 'Publish'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStartEdit(srv)}
                  className="p-2 rounded-lg bg-dark-950 hover:bg-dark-800 text-gold-400 border border-dark-700 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(srv)}
                  className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageSelected={({ imageUrl }) => setImageUrl(imageUrl)}
        initialImageUrl={imageUrl}
        title={imageUrl ? 'Edit Service Photograph' : 'Upload Service Photograph'}
        confirmLabel={imageUrl ? 'Save Service Photo' : 'Confirm Photograph'}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Confirm Service Deletion"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This service will be removed from the public website.`}
        confirmLabel="Delete Service"
        isDestructive={true}
      />
    </div>
  );
};
