import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Project, ProjectCategory } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ProjectDetailModal } from '../../components/public/ProjectDetailModal';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  Camera, 
  MapPin, 
  Calendar, 
  Save, 
  X,
  Sparkles
} from 'lucide-react';

interface ManageProjectsProps {
  onNavigateToPhotos?: (projectId: string) => void;
}

export const ManageProjects: React.FC<ManageProjectsProps> = ({ onNavigateToPhotos }) => {
  const { projects, addProject, updateProject, deleteProject, toggleProjectPublish } = useWebsiteData();

  const [isEditing, setIsEditing] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Residential');
  const [description, setDescription] = useState('');
  const [fullDetails, setFullDetails] = useState('');
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [completionYear, setCompletionYear] = useState(new Date().getFullYear().toString());
  const [areaSqft, setAreaSqft] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);

  // Deletion confirm state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  // Preview modal
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const categories: ProjectCategory[] = ['Residential', 'Commercial', 'Renovation', 'Industrial', 'Other'];

  const resetForm = () => {
    setTitle('');
    setSlug('');
    setCategory('Residential');
    setDescription('');
    setFullDetails('');
    setLocation('');
    setClientName('');
    setCompletionYear(new Date().getFullYear().toString());
    setAreaSqft('');
    setCoverImageUrl('');
    setIsPublished(true);
    setEditingProjectId(null);
    setIsEditing(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (p: Project) => {
    setEditingProjectId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setDescription(p.description);
    setFullDetails(p.full_details || '');
    setLocation(p.location);
    setClientName(p.client_name || '');
    setCompletionYear(p.completion_year);
    setAreaSqft(p.area_sqft ? p.area_sqft.toString() : '');
    setCoverImageUrl(p.cover_image_url);
    setIsPublished(p.is_published);
    setIsEditing(true);
  };

  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingProjectId) {
      setSlug(generateSlug(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !description.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    setIsSaving(true);
    try {
      const existingProject = editingProjectId
        ? projects.find((item) => item.id === editingProjectId)
        : undefined;

      const payload = {
        title: title.trim(),
        slug: slug.trim() || generateSlug(title),
        category,
        description: description.trim(),
        full_details: fullDetails.trim() || undefined,
        location: location.trim(),
        client_name: clientName.trim() || undefined,
        completion_year: completionYear.trim(),
        area_sqft: areaSqft ? parseInt(areaSqft, 10) : undefined,
        cover_image_url: coverImageUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80',
        is_featured: existingProject?.is_featured ?? false,
        is_published: isPublished,
        order_index: existingProject?.order_index ?? 0
      };

      if (editingProjectId) {
        await updateProject(editingProjectId, payload);
      } else {
        await addProject(payload);
      }
      resetForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error saving project');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerDelete = (p: Project) => {
    setProjectToDelete(p);
    setDeleteId(p.id);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      await deleteProject(deleteId);
      setDeleteId(null);
      setProjectToDelete(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            3. Project & Building Portfolio Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Create, edit, organize categories, and control public visibility for construction projects.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartAdd}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Construction Project</span>
          </button>
        )}
      </div>

      {/* Editor Card */}
      {isEditing && (
        <div className="bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{editingProjectId ? 'Edit Project Details' : 'Add New Building Project'}</span>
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
              {/* Project Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The Obsidian Heights Villa"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  URL Slug
                </label>
                <input
                  type="text"
                  required
                  placeholder="obsidian-heights-villa"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 font-mono text-xs"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c} className="bg-dark-950">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Jobsite Location *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. West Hills Heights"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Completion Year */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Completion Year
                </label>
                <input
                  type="text"
                  required
                  placeholder="2025"
                  value={completionYear}
                  onChange={(e) => setCompletionYear(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Construction Area (Sqft) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Area (Square Feet)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 7800"
                  value={areaSqft}
                  onChange={(e) => setAreaSqft(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Client Name (Optional) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Client / Commissioner (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Private Estate Client or AeroTech LLC"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Short Description (Shown on Card) *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="A concise summary of the architectural and structural highlights..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>

              {/* Full Details */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Comprehensive Architectural Specifications & Technical Scope
                </label>
                <textarea
                  rows={4}
                  placeholder="Detail deep foundation methods, concrete specs, MEP installations, exterior facade materials, and finishing standards..."
                  value={fullDetails}
                  onChange={(e) => setFullDetails(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>

            {/* Cover Photo */}
            <div className="pt-4 border-t border-dark-800">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Cover Photograph
                </label>
                <button
                  type="button"
                  onClick={() => setImageModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-dark-950 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Upload / Replace Cover Photo</span>
                </button>
              </div>

              {coverImageUrl ? (
                <div className="relative aspect-[16/9] max-h-64 w-full rounded-xl overflow-hidden bg-black border border-dark-700">
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="p-8 border border-dashed border-dark-700 rounded-xl text-center text-xs text-slate-500">
                  No cover photo selected yet. Click above to upload.
                </div>
              )}
            </div>

            {/* Publishing Status Toggle */}
            <div className="pt-4 border-t border-dark-800 flex items-center gap-3">
              <input
                type="checkbox"
                id="publishCheckbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded border-dark-700 text-gold-500 focus:ring-gold-400"
              />
              <label htmlFor="publishCheckbox" className="text-xs text-slate-300 select-none cursor-pointer">
                <strong>Publish immediately</strong> (Make visible to public website visitors)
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
                <span>{isSaving ? 'Saving Project...' : editingProjectId ? 'Update Project' : 'Create Project'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects List */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-dark-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-white">
              All Construction Projects ({projects.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click edit to modify details, upload photos, or toggle public status.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No projects found. Click "Add New Construction Project" to create your first build.
          </div>
        ) : (
          <div className="divide-y divide-dark-800">
            {projects.map((p) => {
              const photoCount = p.photos?.length ?? 0;

              return (
                <div
                  key={p.id}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-dark-850/60 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {p.cover_image_url ? (
                      <img
                        src={p.cover_image_url}
                        alt={p.title}
                        className="w-24 h-20 rounded-xl object-cover shrink-0 border border-dark-700 bg-black"
                      />
                    ) : (
                      <div className="w-24 h-20 rounded-xl shrink-0 border border-dark-700 bg-dark-950 flex items-center justify-center text-slate-600">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-dark-950 border border-gold-500/30 text-gold-400">
                          {p.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          p.is_published
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                            : 'bg-gold-500/10 border border-gold-500/30 text-gold-400'
                        }`}>
                          {p.is_published ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white font-display">
                        {p.title}
                      </h4>

                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gold-400" />
                          {p.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gold-400" />
                          {p.completion_year}
                        </span>
                        <span className="flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5 text-gold-400" />
                          {photoCount} photos
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {/* Manage Project Photos shortcut */}
                    {onNavigateToPhotos && (
                      <button
                        type="button"
                        onClick={() => onNavigateToPhotos(p.id)}
                        className="p-2 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-300 hover:text-gold-400 border border-dark-700 transition-colors"
                        title="Manage & Edit Project Photos"
                        aria-label="Manage Project Photos"
                      >
                        <Camera className="w-4 h-4 text-gold-400" />
                      </button>
                    )}

                    {/* Preview Modal Button */}
                    <button
                      type="button"
                      onClick={() => setPreviewProject(p)}
                      className="p-2 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700 transition-colors"
                      title="Preview Project as Visitors See It"
                    >
                      <Eye className="w-4 h-4 text-gold-400" />
                    </button>

                    {/* Toggle publish status */}
                    <button
                      type="button"
                      onClick={() => toggleProjectPublish(p.id)}
                      className="px-3 py-1.5 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-300 hover:text-white border border-dark-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      title="Toggle Draft vs Published"
                    >
                      {p.is_published ? <EyeOff className="w-3.5 h-3.5 text-gold-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                      <span>{p.is_published ? 'Unpublish' : 'Publish'}</span>
                    </button>

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => handleStartEdit(p)}
                      className="p-2 rounded-lg bg-dark-950 hover:bg-dark-800 text-gold-400 border border-dark-700 transition-colors"
                      title="Edit Project"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete with Confirmation Dialog */}
                    <button
                      type="button"
                      onClick={() => triggerDelete(p)}
                      className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => {
          setDeleteId(null);
          setProjectToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Confirm Project Deletion"
        message={`Are you sure you want to permanently delete the project "${projectToDelete?.title}"? All associated photographs and database records will be removed.`}
        confirmLabel="Permanently Delete Project"
        isDestructive={true}
      />

      {/* Cover Image Uploader */}
      <ImageUploadModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onImageSelected={({ imageUrl }) => setCoverImageUrl(imageUrl)}
        initialImageUrl={coverImageUrl}
        title={editingProjectId ? 'Edit Project Cover Photograph' : 'Upload Project Cover Photograph'}
        confirmLabel={coverImageUrl ? 'Save Cover Photo' : 'Confirm Photograph'}
      />

      {/* Project Preview Lightbox */}
      <ProjectDetailModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
};
