import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Testimonial } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Plus, Edit3, Trash2, Star, Save, X, Sparkles, Image as ImageIcon } from 'lucide-react';

export const ManageTestimonials: React.FC = () => {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useWebsiteData();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [clientName, setClientName] = useState('');
  const [clientRoleCompany, setClientRoleCompany] = useState('');
  const [projectType, setProjectType] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const resetForm = () => {
    setClientName('');
    setClientRoleCompany('');
    setProjectType('');
    setRating(5);
    setReviewText('');
    setAvatarUrl('');
    setIsPublished(true);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (t: Testimonial) => {
    setEditingId(t.id);
    setClientName(t.client_name);
    setClientRoleCompany(t.client_role_company || '');
    setProjectType(t.project_type || '');
    setRating(t.rating);
    setReviewText(t.review_text);
    setAvatarUrl(t.avatar_url || '');
    setIsPublished(t.is_published);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !reviewText.trim()) {
      alert('Client name and testimonial review text are required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        client_name: clientName.trim(),
        client_role_company: clientRoleCompany.trim() || undefined,
        project_type: projectType.trim() || undefined,
        rating,
        review_text: reviewText.trim(),
        avatar_url: avatarUrl || undefined,
        is_published: isPublished,
        display_order: 0
      };

      if (editingId) {
        await updateTestimonial(editingId, payload);
      } else {
        await addTestimonial(payload);
      }
      resetForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error saving testimonial');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteTestimonial(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            9. Client Testimonials & Reputation
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage client quotes, star reviews, project affiliations, and author photos.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartAdd}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Testimonial</span>
          </button>
        )}
      </div>

      {isEditing && (
        <div className="bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{editingId ? 'Edit Testimonial' : 'Add Client Testimonial'}</span>
            </h3>
            <button onClick={resetForm} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Client Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Sterling"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Role / Company Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Managing Partner, Sterling Development Group"
                  value={clientRoleCompany}
                  onChange={(e) => setClientRoleCompany(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Project Type / Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bespoke Modern Villa"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Star Rating (1 - 5)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value, 10))}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                >
                  <option value={5}>5 Stars - Exceptional</option>
                  <option value={4}>4 Stars - Great Work</option>
                  <option value={3}>3 Stars - Satisfactory</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Review Text *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter the client's detailed feedback regarding project precision, timeline governance, and craftsmanship..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>

            {/* Avatar upload */}
            <div className="pt-4 border-t border-dark-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={clientName}
                    className="w-14 h-14 rounded-full object-cover border border-gold-500/40"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-dark-950 border border-dark-700 flex items-center justify-center text-slate-500 text-xs">
                    No Avatar
                  </div>
                )}
                <div>
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                    Client Headshot / Photo
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageModalOpen(true)}
                    className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1 mt-1 font-semibold"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Upload Headshot</span>
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 rounded text-gold-500 border-dark-700"
                />
                <span>Published (Visible publicly)</span>
              </label>
            </div>

            <div className="pt-4 border-t border-dark-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-lg border border-dark-700 text-slate-300 text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : editingId ? 'Update Review' : 'Add Review'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Testimonials list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="bg-dark-900 border border-dark-800 rounded-2xl p-6 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < t.rating ? 'text-gold-400 fill-gold-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  t.is_published ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gold-500/10 text-gold-400'
                }`}>
                  {t.is_published ? 'Published' : 'Draft'}
                </span>
              </div>

              <p className="text-xs text-slate-300 italic line-clamp-3">
                "{t.review_text}"
              </p>

              <div className="flex items-center gap-3 pt-2">
                {t.avatar_url ? (
                  <img src={t.avatar_url} alt={t.client_name} className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-dark-950 flex items-center justify-center text-xs font-bold text-gold-400 border border-dark-700">
                    {t.client_name.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-white">{t.client_name}</h4>
                  <p className="text-[10px] text-slate-400 truncate max-w-[150px]">
                    {t.client_role_company}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-dark-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => updateTestimonial(t.id, { is_published: !t.is_published })}
                className="text-xs text-slate-400 hover:text-white"
              >
                {t.is_published ? 'Unpublish' : 'Publish'}
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStartEdit(t)}
                  className="p-1.5 rounded text-gold-400 hover:bg-dark-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  className="p-1.5 rounded text-red-400 hover:bg-dark-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageSelected={({ imageUrl }) => setAvatarUrl(imageUrl)}
        initialImageUrl={avatarUrl}
        title={avatarUrl ? 'Edit Client Testimonial Headshot' : 'Upload Client Testimonial Headshot'}
        confirmLabel={avatarUrl ? 'Save Headshot' : 'Confirm Photograph'}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Confirm Testimonial Deletion"
        message={`Delete review by "${deleteTarget?.client_name}"?`}
      />
    </div>
  );
};
