import React, { useState, useEffect, useCallback } from 'react';
import { Project } from '../../types';
import { Modal } from '../common/Modal';
import { scrollToSection } from '../../lib/scroll';
import { MapPin, Calendar, Maximize2, Tag, ChevronLeft, ChevronRight, User, Image as ImageIcon } from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const photos = project
    ? project.photos && project.photos.length > 0
      ? project.photos
      : project.cover_image_url
        ? [{ id: 'cover', project_id: project.id, image_url: project.cover_image_url, is_cover: true, display_order: 1 }]
        : []
    : [];

  useEffect(() => {
    if (!project) return;
    const coverIdx = photos.findIndex((ph) => ph.is_cover);
    setActivePhotoIndex(coverIdx >= 0 ? coverIdx : 0);
    // Reset whenever a different project is opened or its photo list changes length/order
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, photos.length]);

  const handleNextPhoto = useCallback(() => {
    if (photos.length <= 1) return;
    setActivePhotoIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const handlePrevPhoto = useCallback(() => {
    if (photos.length <= 1) return;
    setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (!project || photos.length <= 1) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNextPhoto();
      if (e.key === 'ArrowLeft') handlePrevPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, photos.length, handleNextPhoto, handlePrevPhoto]);

  if (!project) return null;

  const currentPhoto = photos[activePhotoIndex] || photos[0];

  return (
    <Modal isOpen={!!project} onClose={onClose} title={project.title} maxWidth="4xl">
      <div className="space-y-6">
        {/* Main Photo Viewer */}
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black/90 border border-dark-700 shadow-2xl flex items-center justify-center">
          {currentPhoto?.image_url ? (
            <img
              src={currentPhoto.image_url}
              alt={currentPhoto.alt_text || project.title}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-600">
              <ImageIcon className="w-12 h-12 mb-2" />
              <span className="text-xs">No project photos uploaded yet.</span>
            </div>
          )}

          {/* Navigation Arrows if multiple photos */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevPhoto}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-dark-950/80 hover:bg-gold-500 hover:text-dark-950 text-white transition-colors border border-dark-700"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextPhoto}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-dark-950/80 hover:bg-gold-500 hover:text-dark-950 text-white transition-colors border border-dark-700"
                aria-label="Next photograph"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Photo Caption Badge */}
          {currentPhoto?.caption && (
            <div className="absolute bottom-3 left-3 right-3 p-3 rounded-lg bg-dark-950/90 border border-dark-700 backdrop-blur-md text-xs text-slate-200">
              {currentPhoto.caption}
            </div>
          )}
        </div>

        {/* Thumbnail Selector */}
        {photos.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {photos.map((photo, idx) => (
              <button
                type="button"
                key={photo.id}
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                  idx === activePhotoIndex
                    ? 'border-gold-500 ring-2 ring-gold-500/30 scale-105'
                    : 'border-dark-700 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.image_url}
                  alt={photo.alt_text || 'Thumbnail'}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Project Meta Information Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
            <span className="text-[10px] text-gold-400 uppercase font-semibold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Category
            </span>
            <p className="text-sm font-semibold text-slate-100 mt-1">{project.category}</p>
          </div>

          <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
            <span className="text-[10px] text-gold-400 uppercase font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Location
            </span>
            <p className="text-sm font-semibold text-slate-100 mt-1">{project.location}</p>
          </div>

          <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
            <span className="text-[10px] text-gold-400 uppercase font-semibold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Year Completed
            </span>
            <p className="text-sm font-semibold text-slate-100 mt-1">{project.completion_year}</p>
          </div>

          <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
            <span className="text-[10px] text-gold-400 uppercase font-semibold flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5" /> Construction Area
            </span>
            <p className="text-sm font-semibold text-slate-100 mt-1">
              {project.area_sqft ? `${project.area_sqft.toLocaleString()} sq ft` : 'Custom Spec'}
            </p>
          </div>
        </div>

        {/* Descriptions */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gold-400 uppercase tracking-wider">
            Scope & Architectural Execution
          </h4>
          <p className="text-sm text-slate-200 leading-relaxed">{project.description}</p>
          {project.full_details && (
            <p className="text-xs text-slate-400 leading-relaxed font-light">{project.full_details}</p>
          )}
        </div>

        {/* Client details if recorded */}
        {project.client_name && (
          <div className="flex items-center gap-2 text-xs text-slate-400 pt-2 border-t border-dark-800">
            <User className="w-4 h-4 text-gold-400" />
            <span>Commissioned By: <strong className="text-slate-200">{project.client_name}</strong></span>
          </div>
        )}

        {/* Modal Action CTA */}
        <div className="pt-4 border-t border-dark-800 flex items-center justify-between">
          <a
            href="#quote"
            onClick={(e) => {
              onClose();
              if (scrollToSection('#quote')) e.preventDefault();
            }}
            className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-gold-500/20"
          >
            Inquire About Similar Build
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-medium transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </Modal>
  );
};
