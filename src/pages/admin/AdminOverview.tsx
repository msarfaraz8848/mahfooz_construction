import React from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { AdminTab } from './AdminLayout';
import { formatBudgetLabel } from '../../lib/currency';
import {
  Building,
  CheckCircle,
  Camera,
  MailQuestion,
  Layers,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

interface AdminOverviewProps {
  onNavigateTab: (tab: AdminTab) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ onNavigateTab }) => {
  const { projects, inquiries } = useWebsiteData();

  // Calculate actual statistics from persistent state
  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.is_published).length;
  const draftProjects = totalProjects - publishedProjects;

  let storedPhotographsCount = 0;
  projects.forEach((p) => {
    storedPhotographsCount += (p.photos?.length || 1);
  });

  const totalInquiries = inquiries.length;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const recentInquiries = inquiries.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Contractor Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-dark-900 via-dark-850 to-dark-900 border border-gold-500/30 p-6 sm:p-8 overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-950 border border-gold-500/40 text-gold-400 text-xs font-semibold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Contractor Control Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
              Welcome back, Mohammad Mahfooz
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Manage all public sections, portfolio building projects, photographs, and incoming client estimates in real-time. Changes are permanently stored and immediately live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigateTab('projects')}
              className="px-5 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-gold-500/20"
            >
              + Add New Project
            </button>
            <button
              onClick={() => onNavigateTab('inquiries')}
              className="px-4 py-2.5 rounded-xl bg-dark-950 hover:bg-dark-800 text-slate-200 border border-dark-700 text-xs font-semibold uppercase tracking-wider transition-all"
            >
              Review Inquiries ({newInquiries})
            </button>
          </div>
        </div>

        {/* Ambient glow */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 4 Primary Database Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Projects */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Projects
            </span>
            <div className="p-2.5 rounded-xl bg-dark-950 border border-gold-500/20 text-gold-400">
              <Building className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold font-display text-white">
              {totalProjects}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="text-gold-400 font-semibold">{publishedProjects} Published</span>
              <span>&bull;</span>
              <span>{draftProjects} Drafts</span>
            </p>
          </div>
        </div>

        {/* Published Projects */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Live Visibility
            </span>
            <div className="p-2.5 rounded-xl bg-dark-950 border border-emerald-500/20 text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold font-display text-emerald-400">
              {publishedProjects}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Active on public portfolio
            </p>
          </div>
        </div>

        {/* Stored Photographs */}
        <div
          onClick={() => onNavigateTab('photos')}
          className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Project Photos
            </span>
            <div className="p-2.5 rounded-xl bg-dark-950 border border-gold-500/20 text-gold-400">
              <Camera className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold font-display text-white">
              {storedPhotographsCount}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              High-res photos across all builds
            </p>
          </div>
        </div>

        {/* Incoming Inquiries */}
        <div
          onClick={() => onNavigateTab('inquiries')}
          className="bg-dark-900 border border-dark-800 hover:border-gold-500/40 rounded-2xl p-6 glow-card cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Quote Inquiries
            </span>
            <div className="p-2.5 rounded-xl bg-dark-950 border border-gold-500/20 text-gold-400">
              <MailQuestion className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold font-display text-white">
              {totalInquiries}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="text-gold-400 font-semibold">{newInquiries} New Inquiries</span>
              <span>awaiting response</span>
            </p>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Direct Management Modules
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { id: 'sections' as AdminTab, label: 'Website Sections', icon: <Layers className="w-4 h-4" /> },
            { id: 'projects' as AdminTab, label: 'Manage Projects', icon: <Building className="w-4 h-4" /> },
            { id: 'services' as AdminTab, label: 'Manage Services', icon: <Building className="w-4 h-4" /> },
            { id: 'about' as AdminTab, label: 'Contractor Bio', icon: <CheckCircle className="w-4 h-4" /> },
            { id: 'testimonials' as AdminTab, label: 'Testimonials', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'settings' as AdminTab, label: 'Site Settings', icon: <TrendingUp className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigateTab(item.id)}
              className="p-4 rounded-xl bg-dark-900 border border-dark-800 hover:border-gold-500/40 text-left transition-all hover:-translate-y-0.5 group"
            >
              <div className="text-gold-400 mb-2">{item.icon}</div>
              <p className="text-xs font-semibold text-slate-200 group-hover:text-gold-300 transition-colors">
                {item.label}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Client Inquiries Table */}
      <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-dark-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-white">
              Recent Customer Quote Requests
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Confidential inquiries submitted through the public quote estimator form
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('inquiries')}
            className="text-xs font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1 uppercase tracking-wider"
          >
            <span>View All ({inquiries.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentInquiries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No quote inquiries submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-dark-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-dark-800">
                <tr>
                  <th className="py-3.5 px-6">Client Name</th>
                  <th className="py-3.5 px-6">Phone / Contact</th>
                  <th className="py-3.5 px-6">Construction Type</th>
                  <th className="py-3.5 px-6">Location</th>
                  <th className="py-3.5 px-6">Budget</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800/60">
                {recentInquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-dark-850/60 transition-colors">
                    <td className="py-4 px-6 font-semibold text-white">
                      {inq.customer_name}
                    </td>
                    <td className="py-4 px-6">
                      <div>{inq.phone_number}</div>
                      {inq.email && <div className="text-slate-500 text-[11px]">{inq.email}</div>}
                    </td>
                    <td className="py-4 px-6">{inq.construction_type}</td>
                    <td className="py-4 px-6">{inq.project_location}</td>
                    <td className="py-4 px-6 text-gold-400 font-medium">
                      {inq.estimated_budget ? formatBudgetLabel(inq.estimated_budget) : 'Not specified'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        inq.status === 'new'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : inq.status === 'contacted'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}>
                        {inq.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => onNavigateTab('inquiries')}
                        className="text-xs text-gold-400 hover:text-gold-300 font-semibold"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
