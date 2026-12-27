import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { ServiceLocation } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { MapPin, Plus, Edit3, Trash2, X, Save, Sparkles } from 'lucide-react';

export const ManageLocations: React.FC = () => {
  const { locations, addLocation, updateLocation, deleteLocation } = useWebsiteData();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [cityName, setCityName] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [coverageDescription, setCoverageDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceLocation | null>(null);

  const resetForm = () => {
    setCityName('');
    setStateRegion('');
    setCoverageDescription('');
    setIsActive(true);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleStartAdd = () => {
    resetForm();
    setIsEditing(true);
  };

  const handleStartEdit = (loc: ServiceLocation) => {
    setEditingId(loc.id);
    setCityName(loc.city_name);
    setStateRegion(loc.state_region);
    setCoverageDescription(loc.coverage_description || '');
    setIsActive(loc.is_active);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim() || !stateRegion.trim()) {
      alert('City name and state/region are required.');
      return;
    }

    setIsSaving(true);
    try {
      const existing = editingId ? locations.find((item) => item.id === editingId) : undefined;
      const payload = {
        city_name: cityName.trim(),
        state_region: stateRegion.trim(),
        coverage_description: coverageDescription.trim() || undefined,
        is_active: isActive,
        display_order: existing?.display_order ?? locations.length + 1
      };

      if (editingId) {
        await updateLocation(editingId, payload);
      } else {
        await addLocation(payload);
      }
      resetForm();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error saving location');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteLocation(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            8. Service & Operational Locations
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage active geographic zones, municipalities, and regions where you execute builds.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleStartAdd}
            className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md shadow-gold-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Coverage Location</span>
          </button>
        )}
      </div>

      {isEditing && (
        <div className="bg-dark-900 border border-gold-500/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-dark-800">
            <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>{editingId ? 'Edit Location' : 'Add New Operational Area'}</span>
            </h3>
            <button onClick={resetForm} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  City or District Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. West Hills & Private Estates"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  State / Region Zone *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. West District / Greater Metro"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Coverage Description & Site Types
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe the projects executed in this zone (e.g. Hillside villas, corporate plazas, seismic retrofits)..."
                  value={coverageDescription}
                  onChange={(e) => setCoverageDescription(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 resize-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-dark-800 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-gold-500 border-dark-700"
                />
                <span>Active Location (Shown publicly)</span>
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 rounded-lg border border-dark-700 text-slate-300 text-xs font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : editingId ? 'Update Area' : 'Add Area'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Locations Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="bg-dark-900 border border-dark-800 rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 rounded-xl bg-dark-950 border border-gold-500/20 text-gold-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  loc.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                }`}>
                  {loc.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h4 className="text-base font-bold text-white font-display">
                {loc.city_name}
              </h4>
              <p className="text-xs text-gold-400 font-semibold uppercase tracking-wider mt-0.5">
                {loc.state_region}
              </p>
              {loc.coverage_description && (
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  {loc.coverage_description}
                </p>
              )}
            </div>

            <div className="pt-4 mt-6 border-t border-dark-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => updateLocation(loc.id, { is_active: !loc.is_active })}
                className="text-xs text-slate-400 hover:text-white"
              >
                {loc.is_active ? 'Deactivate' : 'Activate'}
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStartEdit(loc)}
                  className="p-1.5 rounded text-gold-400 hover:bg-dark-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(loc)}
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
        title="Confirm Location Deletion"
        message={`Delete "${deleteTarget?.city_name}"? It will be removed from your public service areas.`}
      />
    </div>
  );
};
