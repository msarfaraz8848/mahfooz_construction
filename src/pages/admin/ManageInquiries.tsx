import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { QuoteInquiry, InquiryStatus } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatBudgetLabel } from '../../lib/currency';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Trash2, 
  MessageSquare, 
  Filter, 
  Save
} from 'lucide-react';

export const ManageInquiries: React.FC = () => {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useWebsiteData();

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedInquiry, setSelectedInquiry] = useState<QuoteInquiry | null>(null);
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [newStatus, setNewStatus] = useState<InquiryStatus>('new');
  const [deleteTarget, setDeleteTarget] = useState<QuoteInquiry | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const statuses: InquiryStatus[] = ['new', 'in_review', 'contacted', 'estimated', 'archived'];

  const filteredInquiries = filterStatus === 'all'
    ? inquiries
    : inquiries.filter((i) => i.status === filterStatus);

  const handleOpenDetail = (inq: QuoteInquiry) => {
    setSelectedInquiry(inq);
    setNewStatus(inq.status);
    setAdminNotes(inq.admin_notes || '');
  };

  const handleSaveNotesAndStatus = async () => {
    if (!selectedInquiry) return;
    setIsSaving(true);
    try {
      await updateInquiryStatus(selectedInquiry.id, newStatus, adminNotes);
      setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus, admin_notes: adminNotes } : null));
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error updating inquiry');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteInquiry(deleteTarget.id);
      if (selectedInquiry?.id === deleteTarget.id) {
        setSelectedInquiry(null);
      }
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            11. Private Customer Quote Inquiries
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Exclusive administrator CRM. Inquiries are stored in encrypted database tables and protected by RLS.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gold-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-dark-900 border border-dark-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-gold-500"
          >
            <option value="all">All Inquiries ({inquiries.length})</option>
            <option value="new">New Inquiries</option>
            <option value="in_review">In Review</option>
            <option value="contacted">Contacted</option>
            <option value="estimated">Estimated</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inquiries List */}
        <div className={`${selectedInquiry ? 'lg:col-span-5' : 'lg:col-span-12'} bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden shadow-xl`}>
          <div className="p-4 border-b border-dark-800 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Customer Lead Records ({filteredInquiries.length})
            </span>
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              No inquiries matching this status.
            </div>
          ) : (
            <div className="divide-y divide-dark-800 max-h-[700px] overflow-y-auto">
              {filteredInquiries.map((inq) => {
                const isSelected = selectedInquiry?.id === inq.id;
                const dateFormatted = new Date(inq.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });

                return (
                  <div
                    key={inq.id}
                    onClick={() => handleOpenDetail(inq)}
                    className={`p-4 sm:p-5 cursor-pointer transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-dark-950 border-l-4 border-gold-500'
                        : 'hover:bg-dark-850/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          {inq.customer_name}
                        </h4>
                        <p className="text-xs text-gold-400 font-medium mt-0.5">
                          {inq.construction_type}
                        </p>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        inq.status === 'new'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : inq.status === 'contacted'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : inq.status === 'estimated'
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {inq.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gold-400" />
                        {inq.project_location}
                      </span>
                      <span>{dateFormatted}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Inquiry Detail Panel */}
        {selectedInquiry && (
          <div className="lg:col-span-7 bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-dark-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-gold-400 tracking-wider">
                  Lead Specification Dossier
                </span>
                <h3 className="text-xl font-bold font-display text-white mt-1">
                  {selectedInquiry.customer_name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(selectedInquiry)}
                className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/30 transition-colors"
                title="Delete this inquiry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Contact Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${selectedInquiry.phone_number.replace(/[^0-9+]/g, '')}`}
                className="px-4 py-2 rounded-lg bg-dark-950 border border-dark-700 hover:border-gold-500/40 text-xs font-semibold text-white flex items-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-gold-400" />
                <span>Call {selectedInquiry.phone_number}</span>
              </a>

              {selectedInquiry.email && (
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="px-4 py-2 rounded-lg bg-dark-950 border border-dark-700 hover:border-gold-500/40 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5 text-gold-400" />
                  <span>Email Client</span>
                </a>
              )}

              <a
                href={`https://wa.me/${selectedInquiry.phone_number.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-dark-950 border border-emerald-500/30 hover:border-emerald-500 text-xs font-semibold text-emerald-400 flex items-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Message</span>
              </a>
            </div>

            {/* Project Specifications Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Location</span>
                <span className="text-xs font-bold text-white mt-0.5 block">{selectedInquiry.project_location}</span>
              </div>
              <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Type</span>
                <span className="text-xs font-bold text-white mt-0.5 block">{selectedInquiry.construction_type}</span>
              </div>
              <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Estimated Budget</span>
                <span className="text-xs font-bold text-gold-400 mt-0.5 block">
                  {selectedInquiry.estimated_budget
                    ? formatBudgetLabel(selectedInquiry.estimated_budget)
                    : 'Unspecified'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-dark-950 border border-dark-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Plot / Area</span>
                <span className="text-xs font-bold text-white mt-0.5 block">
                  {selectedInquiry.plot_area || 'Not specified'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-dark-950 border border-dark-800 col-span-2">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Date Received</span>
                <span className="text-xs font-bold text-white mt-0.5 block">
                  {new Date(selectedInquiry.created_at).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Client Detailed Scope */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 block">
                Client Project Description & Requirements:
              </span>
              <div className="p-4 rounded-xl bg-dark-950 border border-dark-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.requirements}
              </div>
            </div>

            {/* Contractor CRM Status & Notes */}
            <div className="pt-4 border-t border-dark-800 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Pipeline Lead Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as InquiryStatus)}
                    className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2 text-xs font-semibold text-slate-100 focus:outline-none focus:border-gold-500"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s} className="bg-dark-900">
                        {s.replace('_', ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Internal Contractor Notes (Private to Mohammad Mahfooz)
                </label>
                <textarea
                  rows={3}
                  placeholder="Record phone call outcomes, site visit scheduling, preliminary cost estimations..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotesAndStatus}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md shadow-gold-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Updating...' : 'Update Lead Status & Notes'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Confirm Inquiry Record Deletion"
        message={`Are you sure you want to permanently delete the inquiry submitted by "${deleteTarget?.customer_name}"?`}
      />
    </div>
  );
};
