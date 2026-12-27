import React, { useState, useEffect } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { ProjectPhoto } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Camera, Plus, Star, Trash2, Check, Sparkles, Image as ImageIcon, Edit3 } from 'lucide-react';

interface ManageProjectPhotosProps {
  initialProjectId?: string;
}

export const ManageProjectPhotos: React.FC<ManageProjectPhotosProps> = ({ initialProjectId }) => {
  const { projects, addProjectPhoto, updateProjectPhoto, deleteProjectPhoto, setCoverPhoto } = useWebsiteData();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId || projects[0]?.id || '');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<ProjectPhoto | null>(null);
  const [deletePhotoData, setDeletePhotoData] = useState<{ projectId: string; photoId: string } | null>(null);

  useEffect(() => {
    if (initialProjectId && projects.some((p) => p.id === initialProjectId)) {
      setSelectedProjectId(initialProjectId);
    } else if ((!selectedProjectId || !projects.some((p) => p.id === selectedProjectId)) && projects[0]) {
      setSelectedProjectId(projects[0].id);
    }
  }, [initialProjectId, projects, selectedProjectId]);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const photos = activeProject?.photos || [];

  const handleOpenAddModal = () => {
    setEditingPhoto(null);
    setUploadModalOpen(true);
  };

  const handleOpenEditModal = (photo: ProjectPhoto) => {
    setEditingPhoto(photo);
    setUploadModalOpen(true);
  };

  const handleCloseModal = () => {
    setUploadModalOpen(false);
    setEditingPhoto(null);
  };

  const handlePhotoSave = async ({
    imageUrl,
    caption,
    altText
  }: {
    imageUrl: string;
    caption?: string;
    altText?: string;
  }) => {
    if (!activeProject) return;

    if (editingPhoto) {
      await updateProjectPhoto(activeProject.id, editingPhoto.id, {
        image_url: imageUrl,
        caption: caption ?? '',
        alt_text: altText ?? ''
      });
    } else {
      await addProjectPhoto(activeProject.id, {
        image_url: imageUrl,
        caption,
        alt_text: altText,
        is_cover: photos.length === 0
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (deletePhotoData) {
      try {
        await deleteProjectPhoto(deletePhotoData.projectId, deletePhotoData.photoId);
      } finally {
        setDeletePhotoData(null);
      }
    }
  };

  const handleSetCover = async (projectId: string, photoId: string) => {
    try {
      await setCoverPhoto(projectId, photoId);
    } catch {
      // Toast is already displayed by WebsiteDataContext
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            4. Manage Project Photographs & Galleries
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload, edit, replace jobsite photographs, assign primary cover photos, captions, and alt text.
          </p>
        </div>

        {activeProject && (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Photo to this Project</span>
          </button>
        )}
      </div>

      {/* Project Selector Bar */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Camera className="w-5 h-5 text-gold-400 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Select Active Construction Project:
          </span>
        </div>

        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="bg-dark-950 border border-dark-700 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-gold-500 max-w-md w-full"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id} className="bg-dark-900">
              {p.title} ({p.photos?.length ?? 0} photos)
            </option>
          ))}
        </select>
      </div>

      {/* Photos Grid Container */}
      {activeProject ? (
        <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between pb-6 border-b border-dark-800 mb-6">
            <div>
              <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span>{activeProject.title} &bull; Image Gallery</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Total Photos Stored: <strong className="text-gold-400">{photos.length}</strong>
              </p>
            </div>
          </div>

          {photos.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-dark-800 rounded-2xl">
              <ImageIcon className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h4 className="text-base font-semibold text-slate-300">No additional gallery photos</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Only the cover photo exists for this project. Upload multiple high-res photos to create a full gallery.
              </p>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="mt-4 px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider"
              >
                Upload First Photo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo) => {
                const isCover = photo.is_cover || photo.image_url === activeProject.cover_image_url;

                return (
                  <div
                    key={photo.id}
                    className={`bg-dark-950 rounded-xl overflow-hidden border transition-all flex flex-col justify-between group ${
                      isCover ? 'border-gold-500 shadow-gold-glow' : 'border-dark-800 hover:border-dark-700'
                    }`}
                  >
                    {/* Thumbnail Image */}
                    <div className="relative aspect-video w-full overflow-hidden bg-black">
                      <img
                        src={photo.image_url}
                        alt={photo.alt_text || 'Project photo'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {isCover && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gold-500 text-dark-950 text-[10px] font-extrabold uppercase shadow-md">
                          <Star className="w-3 h-3 fill-dark-950" />
                          <span>Cover Photo</span>
                        </div>
                      )}
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-200 font-medium line-clamp-2">
                          {photo.caption || <span className="text-slate-600 italic">No caption provided</span>}
                        </p>
                        {photo.alt_text && (
                          <p className="text-[10px] text-slate-500 truncate">
                            Alt: {photo.alt_text}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-dark-800 flex items-center justify-between gap-2">
                        {!isCover ? (
                          <button
                            type="button"
                            onClick={() => handleSetCover(activeProject.id, photo.id)}
                            className="text-[11px] font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1 transition-colors"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>Make Cover</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 text-gold-400" />
                            <span>Main Cover</span>
                          </span>
                        )}

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(photo)}
                            className="px-2.5 py-1.5 rounded-lg text-gold-400 hover:text-gold-300 hover:bg-dark-900 border border-dark-800 hover:border-gold-500/40 transition-colors flex items-center gap-1 text-[11px] font-semibold"
                            title="Edit photograph, URL, or caption"
                            aria-label="Edit photograph"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletePhotoData({ projectId: activeProject.id, photoId: photo.id })}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-dark-900 transition-colors"
                            title="Delete photograph"
                            aria-label="Delete photograph"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Add / Edit Photo Modal with Preview, URL, Caption and Alt Text */}
      <ImageUploadModal
        isOpen={uploadModalOpen}
        onClose={handleCloseModal}
        onImageSelected={handlePhotoSave}
        title={
          editingPhoto
            ? `Edit Photograph — ${activeProject?.title}`
            : `Upload Photograph to ${activeProject?.title}`
        }
        initialImageUrl={editingPhoto?.image_url || ''}
        defaultCaption={editingPhoto?.caption || ''}
        defaultAltText={editingPhoto?.alt_text || ''}
        showCaptionFields={true}
        confirmLabel={editingPhoto ? 'Save Photo Changes' : 'Upload & Add Photo'}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletePhotoData}
        onClose={() => setDeletePhotoData(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Photo Deletion"
        message="Are you sure you want to delete this photograph from the project gallery? It will be permanently removed from storage."
        confirmLabel="Delete Photo"
        isDestructive={true}
      />
    </div>
  );
};
