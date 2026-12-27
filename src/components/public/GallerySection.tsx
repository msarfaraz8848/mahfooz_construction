import React, { useState, useEffect, useCallback } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Camera, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryPhotoItem {
  id: string;
  projectTitle: string;
  category: string;
  imageUrl: string;
  caption?: string;
  altText?: string;
}

export const GallerySection: React.FC = () => {
  const { projects } = useWebsiteData();
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  // Flatten all photos from published projects
  const allGalleryPhotos: GalleryPhotoItem[] = [];
  projects
    .filter((p) => p.is_published)
    .forEach((project) => {
      if (project.photos && project.photos.length > 0) {
        project.photos.forEach((photo) => {
          allGalleryPhotos.push({
            id: photo.id,
            projectTitle: project.title,
            category: project.category,
            imageUrl: photo.image_url,
            caption: photo.caption,
            altText: photo.alt_text
          });
        });
      } else if (project.cover_image_url) {
        allGalleryPhotos.push({
          id: project.id,
          projectTitle: project.title,
          category: project.category,
          imageUrl: project.cover_image_url,
          caption: project.description
        });
      }
    });

  const activePhoto = selectedImageIndex !== null ? allGalleryPhotos[selectedImageIndex] : null;

  const handleNext = useCallback(() => {
    if (allGalleryPhotos.length === 0) return;
    setSelectedImageIndex((prev) => (prev !== null ? (prev + 1) % allGalleryPhotos.length : null));
  }, [allGalleryPhotos.length]);

  const handlePrev = useCallback(() => {
    if (allGalleryPhotos.length === 0) return;
    setSelectedImageIndex((prev) =>
      prev !== null ? (prev - 1 + allGalleryPhotos.length) % allGalleryPhotos.length : null
    );
  }, [allGalleryPhotos.length]);

  useEffect(() => {
    if (selectedImageIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedImageIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, handleNext, handlePrev]);

  return (
    <section id="gallery" className="py-24 bg-dark-950 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-900 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
            <Camera className="w-3.5 h-3.5" />
            <span>Architectural Archive</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight">
            Jobsite & Architectural Gallery
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            High-definition visual documentation capturing structural precision, luxury craftsmanship, and finishing details from our recent building sites.
          </p>
        </div>

        {/* Photo Gallery Grid */}
        {allGalleryPhotos.length === 0 ? (
          <div className="text-center py-16 bg-dark-900 rounded-2xl border border-dark-800 max-w-2xl mx-auto">
            <Camera className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-200 font-display">Gallery Photos Coming Soon</h3>
            <p className="text-xs text-slate-400 mt-1.5">
              Project photographs uploaded through the Admin Dashboard will appear here automatically.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {allGalleryPhotos.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              onClick={() => setSelectedImageIndex(idx)}
              className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-dark-900 border border-dark-800 hover:border-gold-500/50 transition-all duration-300"
            >
              <img
                src={item.imageUrl}
                alt={item.altText || item.projectTitle}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-dark-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                <span className="text-[10px] uppercase font-bold text-gold-400 tracking-wider">
                  {item.category}
                </span>
                <p className="text-xs font-semibold text-white font-display line-clamp-1">
                  {item.projectTitle}
                </p>
                {item.caption && (
                  <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{item.caption}</p>
                )}
                <div className="mt-2 flex items-center gap-1 text-[11px] text-gold-400 font-medium">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Enlarge</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelectedImageIndex(null)}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex(null);
            }}
            className="absolute top-5 right-5 p-3 rounded-full bg-dark-900 border border-dark-700 text-slate-300 hover:text-white hover:border-gold-500 transition-colors z-50"
            aria-label="Close Lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Nav arrows */}
          {allGalleryPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-dark-900/80 border border-dark-700 text-slate-200 hover:bg-gold-500 hover:text-dark-950 transition-colors z-50"
                aria-label="Previous"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-dark-900/80 border border-dark-700 text-slate-200 hover:bg-gold-500 hover:text-dark-950 transition-colors z-50"
                aria-label="Next"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Active Image Container */}
          <div
            className="max-w-5xl max-h-[85vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.altText || activePhoto.projectTitle}
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl border border-gold-500/30"
            />
            <div className="mt-4 text-center">
              <span className="text-xs uppercase font-bold text-gold-400 tracking-widest block">
                {activePhoto.category} &bull; {activePhoto.projectTitle}
              </span>
              {activePhoto.caption && (
                <p className="text-sm text-slate-300 mt-1 max-w-xl">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
