import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import {
  LayoutDashboard,
  Layers,
  Building,
  Camera,
  Wrench,
  UserCheck,
  Award,
  MapPin,
  MessageSquareQuote,
  PhoneCall,
  MailQuestion,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Compass,
  Database
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ToastContainer } from '../../components/common/Toast';
import { BackButton } from '../../components/common/BackButton';

export type AdminTab =
  | 'overview'
  | 'sections'
  | 'projects'
  | 'photos'
  | 'services'
  | 'about'
  | 'achievements'
  | 'locations'
  | 'testimonials'
  | 'contact'
  | 'inquiries'
  | 'settings';

interface AdminLayoutProps {
  currentTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onNavigateHome: () => void;
  onBack: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  onTabChange,
  onNavigateHome,
  onBack,
  children
}) => {
  const { user, isAdmin, signOut, isSupabaseLive } = useAuth();
  const { inquiries } = useWebsiteData();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  if (!isAdmin || !user || (user.role !== 'admin' && user.role !== 'superadmin')) {
    return null;
  }

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const menuItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: '1. Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'sections', label: '2. Manage Website Sections', icon: <Layers className="w-4 h-4" /> },
    { id: 'projects', label: '3. Manage Projects', icon: <Building className="w-4 h-4" /> },
    { id: 'photos', label: '4. Manage Project Photos', icon: <Camera className="w-4 h-4" /> },
    { id: 'services', label: '5. Manage Services', icon: <Wrench className="w-4 h-4" /> },
    { id: 'about', label: '6. About the Contractor', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'achievements', label: '7. Experience & Achievements', icon: <Award className="w-4 h-4" /> },
    { id: 'locations', label: '8. Service Locations', icon: <MapPin className="w-4 h-4" /> },
    { id: 'testimonials', label: '9. Testimonials', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: 'contact', label: '10. Contact Information', icon: <PhoneCall className="w-4 h-4" /> },
    {
      id: 'inquiries',
      label: '11. Quote Inquiries',
      icon: <MailQuestion className="w-4 h-4" />,
      badge: newInquiriesCount > 0 ? newInquiriesCount : undefined
    },
    { id: 'settings', label: '12. Website Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  const handleSelectTab = (tab: AdminTab) => {
    onTabChange(tab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-dark-950 flex selection:bg-gold-500 selection:text-black">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-dark-900 border-r border-dark-800 shrink-0">
        {/* Brand header */}
        <div className="p-6 border-b border-dark-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 p-0.5">
              <div className="w-full h-full bg-dark-950 rounded-[7px] flex items-center justify-center">
                <Compass className="w-5 h-5 text-gold-400" />
              </div>
            </div>
            <div>
              <h2 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                Mohammad Mahfooz
              </h2>
              <span className="text-[10px] text-gold-400 uppercase tracking-widest font-semibold block">
                Admin Control Room
              </span>
            </div>
          </div>
        </div>

        {/* Database connectivity badge */}
        <div className="px-6 py-2.5 bg-dark-950/60 border-b border-dark-800/80 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
            <Database className="w-3.5 h-3.5 text-gold-400" />
            <span>Storage:</span>
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isSupabaseLive
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-red-500/10 text-red-400 border border-red-500/30'
          }`}>
            {isSupabaseLive ? 'Supabase Live' : 'Not Connected'}
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'bg-gold-500 text-dark-950 font-bold shadow-md shadow-gold-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-dark-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-dark-950' : 'text-gold-400'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded-full font-bold ${
                      isActive ? 'bg-dark-950 text-gold-400' : 'bg-red-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User profile & logout */}
        <div className="p-4 border-t border-dark-800 bg-dark-950/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-xs font-bold text-gold-400">
                MM
              </div>
              <div className="truncate max-w-[130px]">
                <p className="text-xs font-bold text-white truncate">{user?.full_name || 'Administrator'}</p>
                <p className="text-[10px] text-gold-400 truncate">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={() => setLogoutConfirmOpen(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-dark-800 transition-colors"
              title="Logout (Item 13)"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onNavigateHome}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-dark-950 hover:bg-dark-800 text-slate-300 hover:text-gold-400 text-xs font-medium border border-dark-800 transition-colors"
          >
            <span>View Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header bar */}
        <header className="h-16 bg-dark-900 border-b border-dark-800 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 text-slate-300 hover:text-white lg:hidden rounded-lg hover:bg-dark-800 shrink-0"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5 text-gold-400" />
            </button>
            <BackButton onClick={onBack} />
            <h1 className="text-sm sm:text-lg font-bold font-display text-white capitalize truncate min-w-0">
              {menuItems.find((m) => m.id === currentTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-950 border border-dark-700 hover:border-gold-500/40 text-slate-300 hover:text-gold-400 text-xs font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-gold-400" />
              <span>Live Public Site</span>
            </button>

            <button
              onClick={() => setLogoutConfirmOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-300 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">13. Logout</span>
            </button>
          </div>
        </header>

        {/* Scrollable Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[80vw] bg-dark-900 border-r border-dark-800 flex flex-col h-full z-10 shadow-2xl">
            <div className="p-5 border-b border-dark-800 flex items-center justify-between">
              <span className="font-display font-bold text-sm text-white">Administrator Menu</span>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-dark-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gold-500 text-dark-950 font-bold'
                        : 'text-slate-300 hover:bg-dark-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-dark-800">
              <button
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setLogoutConfirmOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span>13. Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={signOut}
        title="Confirm Administrator Logout"
        message="Are you sure you want to end your administrative session for Mohammad Mahfooz? You will need to sign in again to access editing controls."
        confirmLabel="Logout Now"
        cancelLabel="Stay Logged In"
        isDestructive={false}
      />

      <ToastContainer />
    </div>
  );
};
