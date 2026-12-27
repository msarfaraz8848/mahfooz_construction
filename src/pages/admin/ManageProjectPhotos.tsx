import React, { useState, useEffect, useCallback } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { ProjectPhoto } from '../../types';
import { ImageUploadModal } from '../../components/common/ImageUploadModal';
import { MultiImageUploadModal, UploadedBatchPhoto } from '../../components/common/MultiImageUploadModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  Camera,
  Plus,
  Star,
  Trash2,
  Check,
  Sparkles,
  Image as ImageIcon,
  Edit3,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  X,
  GripVertical
} from 'lucide-react';

interface ManageProjectPhotosProps {
  initialProjectId?: string;
}

export const ManageProjectPhotos: React.FC<ManageProjectPhotosProps> = ({ initialProjectId }) => {
  const {
    projects,
    addProjectPhoto,
    addProjectPhotos,
    updateProjectPhoto,
    deleteProjectPhoto,
    setCoverPhoto,
    reorderProjectPhotos
  } = useWebsiteData();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId || projects[0]?.id || '');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [multiUploadModalOpen, setMultiUploadModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<ProjectPhoto | null>(null);
  const [deletePhotoData, setDeletePhotoData] = useState<{ projectId: string; photoId: string } | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [isSettingCoverId, setIsSettingCoverId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    if (initialProjectId && projects.some((p) => p.id === initialProjectId)) {
      setSelectedProjectId(initialProjectId);
    } else if ((!selectedProjectId || !projects.some((p) => p.id === selectedProjectId)) && projects[0]) {
      setSelectedProjectId(projects[0].id);
    }
  }, [initialProjectId, projects, selectedProjectId]);

  useEffect(() => {
    setPreviewIndex(null);
    setDraggedIndex(null);
    setDragOverIndex(null);
  }, [selectedProjectId]);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const photos = (activeProject?.photos || []).slice().sort((a, b) => a.display_order - b.display_order);
  const hasExplicitCover = photos.some((ph) => ph.is_cover);

  const isPhotoCover = (photo: ProjectPhoto): boolean => {
    if (hasExplicitCover) return Boolean(photo.is_cover);
    return Boolean(activeProject?.cover_image_url && photo.image_url === activeProject.cover_image_url);
  };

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

  const handleBatchPhotosUploaded = async (batch: UploadedBatchPhoto[]) => {
    if (!activeProject || batch.length === 0) return;

    await addProjectPhotos(
      activeProject.id,
      batch.map((item, idx) => ({
        image_url: item.imageUrl,
        caption: item.caption,
        alt_text: item.altText,
        is_cover: Boolean(item.isCover || (photos.length === 0 && idx === 0))
      }))
    );
  };

  const handleConfirmDelete = async () => {
    if (deletePhotoData) {
      try {
        await deleteProjectPhoto(deletePhotoData.projectId, deletePhotoData.photoId);
        setPreviewIndex(null);
      } finally {
        setDeletePhotoData(null);
      }
    }
  };

  const handleSetCover = async (projectId: string, photoId: string) => {
    setIsSettingCoverId(photoId);
    try {
      await setCoverPhoto(projectId, photoId);
    } catch {
      // Toast is already displayed by WebsiteDataContext
    } finally {
      setIsSettingCoverId(null);
    }
  };

  const applyReorder = async (fromIndex: number, toIndex: number) => {
    if (!activeProject || isReordering) return;
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= photos.length) return;

    const reordered = photos.slice();
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    setIsReordering(true);
    try {
      await reorderProjectPhotos(
        activeProject.id,
        reordered.map((ph) => ph.id)
      );
    } catch {
      // Toast is already displayed by WebsiteDataContext
    } finally {
      setIsReordering(false);
    }
  };

  const handleDropOnCard = async (targetIndex: number) => {
    const sourceIndex = draggedIndex;
    setDraggedIndex(null);
    setDragOverIndex(null);
    if (sourceIndex === null || sourceIndex === targetIndex) return;
    await applyReorder(sourceIndex, targetIndex);
  };

  const activePreviewPhoto = previewIndex !== null ? photos[previewIndex] : null;

  const handleNextPreview = useCallback(() => {
    if (photos.length === 0) return;
    setPreviewIndex((prev) => (prev !== null ? (prev + 1) % photos.length : null));
  }, [photos.length]);

  const handlePrevPreview = useCallback(() => {
    if (photos.length === 0) return;
    setPreviewIndex((prev) => (prev !== null ? (prev - 1 + photos.length) % photos.length : null));
  }, [photos.length]);

  useEffect(() => {
    if (previewIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewIndex(null);
      if (e.key === 'ArrowRight') handleNextPreview();
      if (e.key === 'ArrowLeft') handlePrevPreview();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewIndex, handleNextPreview, handlePrevPreview]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            4. Manage Project Photographs &amp; Galleries
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload single or multiple photos, replace individual images, reorder galleries, assign cover photos, and preview full-size images.
          </p>
        </div>

        {activeProject && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMultiUploadModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-dark-900 hover:bg-dark-800 text-gold-400 border border-gold-500/40 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Multiple Photos</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Photo to this Project</span>
            </button>
          </div>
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-dark-800 mb-6">
            <div>
              <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span>{activeProject.title} &bull; Image Gallery</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Total Photos Stored: <strong className="text-gold-400">{photos.length}</strong>
                {photos.length > 1 && (
                  <span className="ml-2 text-slate-500">
                    &bull; Drag cards or use arrows to reorder display sequence on the Public Website
                  </span>
                )}
              </p>
            </div>
            {isReordering && (
              <span className="text-xs text-gold-400 font-semibold flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
                Saving new order...
              </span>
            )}
          </div>

          {photos.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-dark-800 rounded-2xl px-4">
              {activeProject.cover_image_url ? (
                <div className="max-w-xs mx-auto mb-5 rounded-xl overflow-hidden border border-dark-700 bg-black">
                  <img
                    src={activeProject.cover_image_url}
                    alt={activeProject.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="py-1.5 px-3 bg-dark-950 text-[10px] text-slate-400 uppercase tracking-wider">
                    Current Project Cover Image
                  </div>
                </div>
              ) : (
                <ImageIcon className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              )}
              <h4 className="text-base font-semibold text-slate-300">No gallery photos added yet</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Upload one or multiple high-resolution photos to build and organize this project&apos;s public gallery.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMultiUploadModalOpen(true)}
                  className="px-4 py-2.5 rounded-lg bg-dark-950 hover:bg-dark-800 text-gold-400 border border-gold-500/40 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Multiple Photos</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="px-5 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider"
                >
                  Upload First Photo
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo, idx) => {
                const isCover = isPhotoCover(photo);
                const isDragTarget = dragOverIndex === idx && draggedIndex !== idx;

                return (
                  <div
                    key={photo.id}
                    draggable={photos.length > 1 && !isReordering}
                    onDragStart={() => setDraggedIndex(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (draggedIndex !== null && dragOverIndex !== idx) {
                        setDragOverIndex(idx);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverIndex === idx) setDragOverIndex(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnCard(idx);
                    }}
                    onDragEnd={() => {
                      setDraggedIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`bg-dark-950 rounded-xl overflow-hidden border transition-all flex flex-col justify-between group ${
                      isDragTarget
                        ? 'border-gold-400 ring-2 ring-gold-400/40 scale-[1.01]'
                        : isCover
                          ? 'border-gold-500 shadow-gold-glow'
                          : 'border-dark-800 hover:border-dark-700'
                    } ${draggedIndex === idx ? 'opacity-50' : ''}`}
                  >
                    {/* Thumbnail Image */}
                    <div
                      className="relative aspect-video w-full overflow-hidden bg-black cursor-pointer"
                      onClick={() => setPreviewIndex(idx)}
                      title="Click to preview full-size photograph"
                    >
                      <img
                        src={photo.image_url}
                        alt={photo.alt_text || 'Project photo'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Order Badge & Drag Handle */}
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-md bg-dark-950/85 border border-dark-700 text-slate-200 text-[10px] font-bold backdrop-blur-sm">
                        {photos.length > 1 && (
                          <GripVertical className="w-3 h-3 text-slate-400 cursor-grab" />
                        )}
                        <span>#{idx + 1}</span>
                      </div>

                      {isCover && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gold-500 text-dark-950 text-[10px] font-extrabold uppercase shadow-md">
                          <Star className="w-3 h-3 fill-dark-950" />
                          <span>Cover Photo</span>
                        </div>
                      )}

                      {/* Hover Preview Hint */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-950/90 border border-gold-500/40 text-gold-400 text-[11px] font-semibold">
                          <ZoomIn className="w-3.5 h-3.5" />
                          Preview Full Size
                        </span>
                      </div>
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

                      {/* Order Controls Row */}
                      {photos.length > 1 && (
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-dark-800/80">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                            Position {idx + 1} of {photos.length}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => applyReorder(idx, idx - 1)}
                              disabled={idx === 0 || isReordering}
                              className="p-1.5 rounded-lg bg-dark-900 border border-dark-800 text-slate-300 hover:text-gold-400 hover:border-gold-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move earlier"
                              aria-label="Move photograph earlier"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => applyReorder(idx, idx + 1)}
                              disabled={idx === photos.length - 1 || isReordering}
                              className="p-1.5 rounded-lg bg-dark-900 border border-dark-800 text-slate-300 hover:text-gold-400 hover:border-gold-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move later"
                              aria-label="Move photograph later"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="pt-3 border-t border-dark-800 flex items-center justify-between gap-2">
                        {!isCover ? (
                          <button
                            type="button"
                            onClick={() => handleSetCover(activeProject.id, photo.id)}
                            disabled={isSettingCoverId === photo.id}
                            className="text-[11px] font-semibold text-gold-400 hover:text-gold-300 disabled:opacity-50 flex items-center gap-1 transition-colors"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{isSettingCoverId === photo.id ? 'Updating...' : 'Make Cover'}</span>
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
                            onClick={() => setPreviewIndex(idx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-gold-400 hover:bg-dark-900 border border-transparent hover:border-dark-800 transition-colors"
                            title="Preview full-size photograph"
                            aria-label="Preview photograph"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(photo)}
                            className="px-2.5 py-1.5 rounded-lg text-gold-400 hover:text-gold-300 hover:bg-dark-900 border border-dark-800 hover:border-gold-500/40 transition-colors flex items-center gap-1 text-[11px] font-semibold"
                            title="Edit or replace photograph, URL, or caption"
                            aria-label="Edit or replace photograph"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit / Replace</span>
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

      {/* Full-size Photo Preview Lightbox */}
      {activePreviewPhoto && activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setPreviewIndex(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewIndex(null);
            }}
            className="absolute top-5 right-5 p-3 rounded-full bg-dark-900 border border-dark-700 text-slate-300 hover:text-white hover:border-gold-500 transition-colors z-50"
            aria-label="Close Preview"
          >
            <X className="w-6 h-6" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevPreview();
                }}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-dark-900/80 border border-dark-700 text-slate-200 hover:bg-gold-500 hover:text-dark-950 transition-colors z-50"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextPreview();
                }}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-dark-900/80 border border-dark-700 text-slate-200 hover:bg-gold-500 hover:text-dark-950 transition-colors z-50"
                aria-label="Next photograph"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[85vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePreviewPhoto.image_url}
              alt={activePreviewPhoto.alt_text || activeProject.title}
              className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-2xl border border-gold-500/30"
            />
            <div className="mt-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-2 text-xs uppercase font-bold text-gold-400 tracking-widest">
                <span>
                  Photo {(previewIndex ?? 0) + 1} of {photos.length}
                </span>
                {isPhotoCover(activePreviewPhoto) && (
                  <span className="px-2 py-0.5 rounded bg-gold-500 text-dark-950 text-[10px]">
                    Cover Photo
                  </span>
                )}
              </div>
              {activePreviewPhoto.caption && (
                <p className="text-sm text-slate-200 max-w-xl">{activePreviewPhoto.caption}</p>
              )}
              {activePreviewPhoto.alt_text && (
                <p className="text-xs text-slate-500">Alt: {activePreviewPhoto.alt_text}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit / Replace Single Photo Modal */}
      <ImageUploadModal
        isOpen={uploadModalOpen}
        onClose={handleCloseModal}
        onImageSelected={handlePhotoSave}
        title={
          editingPhoto
            ? `Edit / Replace Photograph — ${activeProject?.title}`
            : `Upload Photograph to ${activeProject?.title}`
        }
        initialImageUrl={editingPhoto?.image_url || ''}
        defaultCaption={editingPhoto?.caption || ''}
        defaultAltText={editingPhoto?.alt_text || ''}
        showCaptionFields={true}
        confirmLabel={editingPhoto ? 'Save Photo Changes' : 'Upload & Add Photo'}
      />

      {/* Batch Multi-Photo Upload Modal */}
      <MultiImageUploadModal
        isOpen={multiUploadModalOpen}
        onClose={() => setMultiUploadModalOpen(false)}
        onPhotosUploaded={handleBatchPhotosUploaded}
        title={`Upload Multiple Photos — ${activeProject?.title}`}
        defaultSetFirstAsCover={photos.length === 0}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletePhotoData}
        onClose={() => setDeletePhotoData(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Photo Deletion"
        message="Are you sure you want to delete this photograph from the project gallery? It will be permanently removed from the project."
        confirmLabel="Delete Photo"
        isDestructive={true}
      />
    </div>
  );
};
