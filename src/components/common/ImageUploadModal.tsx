import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import { uploadImageToStorage } from '../../lib/supabase';
import { UploadCloud, Link as LinkIcon, Image as ImageIcon, AlertCircle } from 'lucide-react';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSelected: (data: { imageUrl: string; caption?: string; altText?: string }) => void | Promise<void>;
  title?: string;
  initialImageUrl?: string;
  defaultCaption?: string;
  defaultAltText?: string;
  showCaptionFields?: boolean;
  confirmLabel?: string;
}

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml'
];

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  isOpen,
  onClose,
  onImageSelected,
  title = 'Upload or Select Photograph',
  initialImageUrl = '',
  defaultCaption = '',
  defaultAltText = '',
  showCaptionFields = false,
  confirmLabel
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [directUrl, setDirectUrl] = useState<string>('');
  const [caption, setCaption] = useState<string>(defaultCaption);
  const [altText, setAltText] = useState<string>(defaultAltText);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasImageError, setHasImageError] = useState<boolean>(false);

  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const revokeObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (isOpen) {
      revokeObjectUrl();
      setActiveTab('upload');
      setSelectedFile(null);
      setPreviewUrl(initialImageUrl || '');
      setDirectUrl(initialImageUrl && !initialImageUrl.startsWith('blob:') ? initialImageUrl : '');
      setCaption(defaultCaption || '');
      setAltText(defaultAltText || '');
      setErrorMessage(null);
      setHasImageError(false);
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, initialImageUrl, defaultCaption, defaultAltText]);

  useEffect(() => {
    return () => {
      revokeObjectUrl();
    };
  }, []);

  const resetState = () => {
    revokeObjectUrl();
    setPreviewUrl('');
    setSelectedFile(null);
    setDirectUrl('');
    setCaption(defaultCaption);
    setAltText(defaultAltText);
    setErrorMessage(null);
    setHasImageError(false);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (isUploading) return;
    resetState();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    setHasImageError(false);
    const file = e.target.files?.[0];
    if (!file) return;

    const hasValidExt = /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);
    if ((!file.type && !hasValidExt) || (file.type && !ALLOWED_IMAGE_TYPES.includes(file.type))) {
      setErrorMessage('Please choose a valid image file (JPG, PNG, WebP, GIF, or SVG).');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Image size is too large (Maximum 10 MB).');
      e.target.value = '';
      return;
    }

    revokeObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
  };

  const handleDirectUrlChange = (value: string) => {
    revokeObjectUrl();
    setSelectedFile(null);
    setErrorMessage(null);
    setHasImageError(false);
    setDirectUrl(value);
    setPreviewUrl(value.trim());
  };

  const handleConfirm = async () => {
    setErrorMessage(null);

    if (hasImageError) {
      setErrorMessage('The selected image could not be loaded. Please choose another file or URL.');
      return;
    }

    let finalUrl = '';
    if (activeTab === 'upload') {
      if (!selectedFile && !previewUrl) {
        setErrorMessage('Please select an image file to upload.');
        return;
      }

      if (selectedFile) {
        setIsUploading(true);
        try {
          finalUrl = await uploadImageToStorage(selectedFile, 'website-photos');
        } catch (err: any) {
          setErrorMessage(err.message || 'Image upload failed.');
          setIsUploading(false);
          return;
        }
      } else {
        finalUrl = previewUrl;
      }
    } else {
      const trimmedUrl = directUrl.trim();
      if (!trimmedUrl) {
        setErrorMessage('Please enter an image URL.');
        return;
      }
      if (!isValidImageUrl(trimmedUrl)) {
        setErrorMessage('Please enter a valid http:// or https:// image URL.');
        return;
      }
      finalUrl = trimmedUrl;
    }

    setIsUploading(true);
    try {
      await onImageSelected({
        imageUrl: finalUrl,
        caption: caption.trim(),
        altText: altText.trim()
      });
      resetState();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save photograph changes.');
    } finally {
      setIsUploading(false);
    }
  };

  const effectiveConfirmLabel = confirmLabel || (initialImageUrl ? 'Save Changes' : 'Confirm Photograph');
  const canConfirm =
    !isUploading &&
    !hasImageError &&
    (activeTab === 'upload' ? Boolean(selectedFile || previewUrl) : Boolean(directUrl.trim()));

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} maxWidth="lg">
      <div className="space-y-5">
        {/* Tab switch */}
        <div className="flex border-b border-dark-700">
          <button
            type="button"
            onClick={() => {
              setActiveTab('upload');
              setErrorMessage(null);
            }}
            className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-all ${
              activeTab === 'upload'
                ? 'border-gold-500 text-gold-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            {initialImageUrl ? 'Upload Replacement File' : 'Upload File'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('url');
              setErrorMessage(null);
              if (directUrl.trim()) {
                setPreviewUrl(directUrl.trim());
              }
            }}
            className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-all ${
              activeTab === 'url'
                ? 'border-gold-500 text-gold-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Image Link / URL
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-950/60 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Tab 1: File Upload */}
        {activeTab === 'upload' ? (
          <div>
            <label className="border-2 border-dashed border-dark-700 hover:border-gold-500/50 rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-dark-950/50 group text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                className="hidden"
                onChange={handleFileChange}
              />
              <UploadCloud className="w-10 h-10 sm:w-12 sm:h-12 text-slate-500 group-hover:text-gold-400 transition-colors mb-3" />
              <span className="text-sm font-medium text-slate-200 group-hover:text-gold-400">
                {selectedFile
                  ? `Selected: ${selectedFile.name}`
                  : initialImageUrl
                    ? 'Click to select a replacement photograph (optional)'
                    : 'Click to browse or drop photograph here'}
              </span>
              <span className="text-xs text-slate-500 mt-1">Supports JPG, PNG, WebP, GIF, SVG up to 10MB</span>
            </label>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
              High-Resolution Image URL
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={directUrl}
              onChange={(e) => handleDirectUrlChange(e.target.value)}
              className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500"
            />
          </div>
        )}

        {/* Live Preview Container */}
        {previewUrl && (
          <div className="bg-dark-950 p-3 rounded-xl border border-dark-700">
            <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center justify-between gap-2 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-gold-400" />
                {selectedFile
                  ? 'New Photograph Preview'
                  : initialImageUrl && previewUrl === initialImageUrl
                    ? 'Current Photograph Preview'
                    : 'Photograph Live Preview'}
              </span>
              {selectedFile && initialImageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    revokeObjectUrl();
                    setSelectedFile(null);
                    setPreviewUrl(initialImageUrl);
                    setHasImageError(false);
                    setErrorMessage(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="text-[11px] font-medium normal-case text-gold-400 hover:text-gold-300"
                >
                  Revert to current image
                </button>
              )}
            </div>
            <div className="relative aspect-video max-h-56 w-full rounded-lg overflow-hidden bg-black/60 border border-dark-800 flex items-center justify-center">
              <img
                src={previewUrl}
                alt={altText || 'Upload preview'}
                className="max-h-full max-w-full object-contain"
                onLoad={() => {
                  setHasImageError(false);
                }}
                onError={() => {
                  setHasImageError(true);
                  setErrorMessage('Unable to load preview from this image source.');
                }}
              />
            </div>
          </div>
        )}

        {/* Optional Metadata: Caption & Alt Text */}
        {showCaptionFields && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Photo Caption</label>
              <input
                type="text"
                placeholder="e.g. Master bedroom cantilever terrace"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Alt Text (Accessibility & SEO)</label>
              <input
                type="text"
                placeholder="e.g. Exterior architectural view"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500"
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-700">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUploading}
            className="px-4 py-2.5 rounded-lg border border-slate-700 hover:bg-dark-800 disabled:opacity-50 text-slate-300 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 disabled:opacity-50 disabled:cursor-not-allowed text-dark-950 font-semibold text-sm transition-all shadow-lg shadow-gold-500/20 flex items-center gap-2"
          >
            {isUploading && (
              <div className="w-4 h-4 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
            )}
            {isUploading ? 'Saving Photograph...' : effectiveConfirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
