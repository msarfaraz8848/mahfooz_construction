import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { Achievement } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Plus, Edit3, Trash2, Eye, EyeOff, Save, X, Sparkles } from 'lucide-react';

export const ManageAchievements: React.FC = () => {
  const { achievements, addAchievement, updateAchievement, deleteAchievement } = useWebsiteData();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [metricValue, setMetricValue] = useState('');
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState('Award');
  const [isPublished, setIsPublished] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);

  const iconOptions = ['Award', 'Building2', 'Ruler', 'ShieldCheck', 'Trophy', 'CheckCircle2'];

  const resetForm = () => {
    setMetricValue('');
    setLabel('');
    setDescription('');
    setIconName('Award');
    setIsPublished(true);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (a: Achievement) => {
    setEditingId(a.id);
    setMetricValue(a.metric_value);
    setLabel(a.label);
    setDescription(a.description || '');
    setIconName(a.icon_name || 'Award');
    setIsPublished(a.is_published);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricValue.trim() || !label.trim()) {
      alert('Metric number and label are required.');
      return;
    }

    setIsSaving(true);
    try {
      const existing = editingId ? achievements.find((item) => item.id === editingId) : undefined;
      const payload = {
        metric_value: metricValue.trim(),
        label: label.trim(),
        description: description.trim() || undefined,
        icon_name: iconName,
        display_order: existing?.display_order ?? achievements.length + 1,
        is_published: isPublished
      };

      if (editingId) {
        await updateAchievement(editingId, payload);
      } else {
        await addAchievement(payload);
      }
      resetForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error saving achievement');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteAchievement(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            7. Experience & Achievement Statistics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Display quantified contractor milestones, years in the field, completed structures, and safety standards.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartAdd}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Statistic</span>
          </button>
        )}
      </div>

      {/* Editor Form */}
      {isEditing && (
        <div className="bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{editingId ? 'Edit Statistic' : 'Add Metric Milestone'}</span>
            </h3>
            <button onClick={resetForm} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Metric Value */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Metric Display (e.g. 18+, 240+, 1.2M+, 100%) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 18+"
                  value={metricValue}
                  onChange={(e) => setMetricValue(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 font-bold focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Label */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Statistic Title / Label *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Years of Master Leadership"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Icon */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Associated Icon
                </label>
                <select
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                >
                  {iconOptions.map((ic) => (
                    <option key={ic} value={ic} className="bg-dark-900">
                      Icon: {ic}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Short Context Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Continuous high-level general contracting site supervision."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-dark-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-lg border border-dark-700 hover:bg-dark-800 text-slate-300 text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : editingId ? 'Update Metric' : 'Add Metric'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid of metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {achievements.map((item) => (
          <div
            key={item.id}
            className="bg-dark-900 border border-dark-800 rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl font-extrabold font-display gold-text-gradient">
                  {item.metric_value}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  item.is_published ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gold-500/10 text-gold-400'
                }`}>
                  {item.is_published ? 'Active' : 'Draft'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                {item.label}
              </h4>
              {item.description && (
                <p className="text-xs text-slate-400 mt-1 font-light leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>

            <div className="pt-4 mt-6 border-t border-dark-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => updateAchievement(item.id, { is_published: !item.is_published })}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                {item.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{item.is_published ? 'Hide' : 'Show'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  className="p-1.5 rounded text-gold-400 hover:bg-dark-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-1.5 rounded text-red-400 hover:bg-dark-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Confirm Statistic Deletion"
        message={`Delete "${deleteTarget?.label}"? It will no longer display on the achievements banner.`}
      />
    </div>
  );
};
