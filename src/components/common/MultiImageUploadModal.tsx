import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import { uploadImageToStorage } from '../../lib/supabase';
import { UploadCloud, X, AlertCircle, CheckCircle2, Image as ImageIcon } from 'lucide-react';

export interface UploadedBatchPhoto {
  imageUrl: string;
  caption?: string;
  altText?: string;
  isCover?: boolean;
}

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
  caption: string;
  altText: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

interface MultiImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotosUploaded: (photos: UploadedBatchPhoto[]) => Promise<void>;
  title?: string;
  defaultSetFirstAsCover?: boolean;
}

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml'
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MultiImageUploadModal: React.FC<MultiImageUploadModalProps> = ({
  isOpen,
  onClose,
  onPhotosUploaded,
  title = 'Upload Multiple Project Photographs',
  defaultSetFirstAsCover = false
}) => {
  const [queue, setQueue] = useState<QueuedImage[]>([]);
  const [setFirstAsCover, setSetFirstAsCover] = useState<boolean>(defaultSetFirstAsCover);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const revokeAllObjectUrls = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
  };

  useEffect(() => {
    if (isOpen) {
      revokeAllObjectUrls();
      setQueue([]);
      setSetFirstAsCover(defaultSetFirstAsCover);
      setIsDragging(false);
      setIsUploading(false);
      setErrorMessage(null);
      setCompletedCount(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, defaultSetFirstAsCover]);

  useEffect(() => {
    return () => {
      revokeAllObjectUrls();
    };
  }, []);

  const handleClose = () => {
    if (isUploading) return;
    revokeAllObjectUrls();
    setQueue([]);
    setErrorMessage(null);
    setCompletedCount(0);
    onClose();
  };

  const addFilesToQueue = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const rejected: string[] = [];
    const accepted: QueuedImage[] = [];

    files.forEach((file) => {
      const hasValidExt = /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);
      if ((!file.type && !hasValidExt) || (file.type && !ALLOWED_IMAGE_TYPES.includes(file.type))) {
        rejected.push(`${file.name} (unsupported format)`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (exceeds 10 MB)`);
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(previewUrl);
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        caption: '',
        altText: '',
        status: 'pending'
      });
    });

    if (accepted.length > 0) {
      setQueue((prev) => [...prev, ...accepted]);
    }

    if (rejected.length > 0) {
      setErrorMessage(`Skipped invalid files: ${rejected.join(', ')}`);
    } else {
      setErrorMessage(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFilesToQueue(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isUploading) return;
    if (e.dataTransfer.files) {
      addFilesToQueue(e.dataTransfer.files);
    }
  };

  const handleRemoveItem = (id: string) => {
    if (isUploading) return;
    setQueue((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current = objectUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleCaptionChange = (id: string, value: string) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, caption: value } : item)));
  };

  const handleUploadAll = async () => {
    const itemsToUpload = queue.filter((item) => item.status === 'pending' || item.status === 'error');
    if (itemsToUpload.length === 0) return;

    setIsUploading(true);
    setErrorMessage(null);
    setCompletedCount(0);

    const uploadedResults: UploadedBatchPhoto[] = [];
    let failedCount = 0;

    for (let i = 0; i < itemsToUpload.length; i++) {
      const item = itemsToUpload[i];
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', error: undefined } : q))
      );

      try {
        const uploadedUrl = await uploadImageToStorage(item.file, 'website-photos');
        uploadedResults.push({
          imageUrl: uploadedUrl,
          caption: item.caption.trim() || undefined,
          altText: item.altText.trim() || item.file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          isCover: setFirstAsCover && uploadedResults.length === 0
        });
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: 'done' } : q))
        );
        setCompletedCount((prev) => prev + 1);
      } catch (err: any) {
        failedCount += 1;
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', error: err.message || 'Upload failed' }
              : q
          )
        );
      }
    }

    if (uploadedResults.length > 0) {
      try {
        await onPhotosUploaded(uploadedResults);
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to save uploaded photos to project.');
        setIsUploading(false);
        return;
      }
    }

    setIsUploading(false);

    if (failedCount === 0) {
      revokeAllObjectUrls();
      setQueue([]);
      onClose();
    } else {
      setErrorMessage(
        `${uploadedResults.length} uploaded, ${failedCount} failed. You can retry or remove the failed items.`
      );
    }
  };

  const pendingOrErrorCount = queue.filter((i) => i.status === 'pending' || i.status === 'error').length;
  const progressPercent = queue.length > 0 ? Math.round((completedCount / queue.length) * 100) : 0;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} maxWidth="4xl">
      <div className="space-y-5">
        {errorMessage && (
          <div className="p-3 bg-red-950/60 border border-red-500/30 rounded-lg flex items-start gap-2 text-red-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Multi-file Drop Zone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            if (!isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-dark-950/50 text-center ${
            isDragging
              ? 'border-gold-400 bg-gold-500/10'
              : 'border-dark-700 hover:border-gold-500/50'
          } ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <UploadCloud className="w-10 h-10 text-gold-400 mb-2.5" />
          <span className="text-sm font-medium text-slate-200">
            Click to select multiple photographs or drag &amp; drop them here
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Supports JPG, PNG, WebP, GIF, SVG &bull; Up to 10 MB per photo
          </span>
        </label>

        {/* Queued Previews */}
        {queue.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
                <ImageIcon className="w-4 h-4 text-gold-400" />
                <span>Selected Photos ({queue.length})</span>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={setFirstAsCover}
                  onChange={(e) => setSetFirstAsCover(e.target.checked)}
                  disabled={isUploading}
                  className="w-4 h-4 rounded border-dark-700 text-gold-500 focus:ring-gold-400"
                />
                <span>Set first uploaded photo as project cover</span>
              </label>
            </div>

            {isUploading && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Uploading photographs...</span>
                  <span className="text-gold-400 font-semibold">{progressPercent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-dark-950 border border-dark-800 overflow-hidden">
                  <div
                    className="h-full bg-gold-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-80 overflow-y-auto pr-1">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border bg-dark-950 overflow-hidden flex flex-col ${
                    item.status === 'done'
                      ? 'border-emerald-500/40'
                      : item.status === 'error'
                        ? 'border-red-500/50'
                        : 'border-dark-800'
                  }`}
                >
                  <div className="relative aspect-video bg-black">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-full object-cover"
                    />
                    {!isUploading && item.status !== 'done' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="absolute top-2 right-2 p-1 rounded-full bg-dark-950/85 hover:bg-red-600 text-slate-200 hover:text-white border border-dark-700 transition-colors"
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {item.status === 'uploading' && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                    {item.status === 'done' && (
                      <div className="absolute inset-0 bg-emerald-950/50 flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                      </div>
                    )}
                  </div>

                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-200 font-medium truncate" title={item.file.name}>
                        {item.file.name}
                      </span>
                      <span className="text-slate-500 shrink-0">{formatFileSize(item.file.size)}</span>
                    </div>

                    <input
                      type="text"
                      placeholder="Optional caption..."
                      value={item.caption}
                      onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                      disabled={isUploading || item.status === 'done'}
                      className="w-full bg-dark-900 border border-dark-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 disabled:opacity-60"
                    />

                    {item.error && (
                      <p className="text-[10px] text-red-400">{item.error}</p>
                    )}
                  </div>
                </div>
              ))}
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
            onClick={handleUploadAll}
            disabled={isUploading || pendingOrErrorCount === 0}
            className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 disabled:opacity-50 disabled:cursor-not-allowed text-dark-950 font-semibold text-sm transition-all shadow-lg shadow-gold-500/20 flex items-center gap-2"
          >
            {isUploading && (
              <div className="w-4 h-4 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
            )}
            <span>
              {isUploading
                ? `Uploading (${completedCount}/${queue.length})...`
                : `Upload ${pendingOrErrorCount} ${pendingOrErrorCount === 1 ? 'Photo' : 'Photos'}`}
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
