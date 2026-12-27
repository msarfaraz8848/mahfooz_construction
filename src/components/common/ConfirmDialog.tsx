import React from 'react';
import { Modal } from './Modal';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isDestructive = true,
  isLoading = false
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md">
      <div className="flex items-start gap-4 py-2">
        <div
          className={`p-3 rounded-full shrink-0 ${
            isDestructive ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-gold-500/10 text-gold-400'
          }`}
        >
          {isDestructive ? <Trash2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
        </div>
        <div className="text-slate-300 text-sm leading-relaxed">{message}</div>
      </div>

      <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-dark-700">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="px-4 py-2.5 rounded-lg border border-slate-700 hover:bg-dark-800 text-slate-300 text-sm font-medium transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          disabled={isLoading}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all shadow-lg ${
            isDestructive
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/30'
              : 'bg-gold-500 hover:bg-gold-400 text-dark-950 shadow-gold-500/20'
          }`}
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : isDestructive ? (
            <Trash2 className="w-4 h-4" />
          ) : null}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
