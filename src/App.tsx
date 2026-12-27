import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WebsiteDataProvider } from './context/WebsiteDataContext';
import { PublicHomePage } from './pages/PublicHomePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminLayout, AdminTab } from './pages/admin/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { ManageSections } from './pages/admin/ManageSections';
import { ManageProjects } from './pages/admin/ManageProjects';
import { ManageProjectPhotos } from './pages/admin/ManageProjectPhotos';
import { ManageServices } from './pages/admin/ManageServices';
import { ManageAbout } from './pages/admin/ManageAbout';
import { ManageAchievements } from './pages/admin/ManageAchievements';
import { ManageLocations } from './pages/admin/ManageLocations';
import { ManageTestimonials } from './pages/admin/ManageTestimonials';
import { ManageContact } from './pages/admin/ManageContact';
import { ManageInquiries } from './pages/admin/ManageInquiries';
import { WebsiteSettingsPage } from './pages/admin/WebsiteSettingsPage';

type ViewMode = 'public' | 'login' | 'admin';

interface AppHistoryState {
  app: 'mahfooz';
  idx: number;
  photoProjectId?: string;
}

const ADMIN_TAB_PATHS: Record<AdminTab, string> = {
  overview: '/admin',
  sections: '/admin/sections',
  projects: '/admin/projects',
  photos: '/admin/photos',
  services: '/admin/services',
  about: '/admin/about',
  achievements: '/admin/achievements',
  locations: '/admin/locations',
  testimonials: '/admin/testimonials',
  contact: '/admin/contact',
  inquiries: '/admin/inquiries',
  settings: '/admin/settings'
};

function parseRoute(pathnameRaw: string, hashRaw: string): { view: ViewMode; tab: AdminTab } {
  const pathname = pathnameRaw.toLowerCase().replace(/\/+$/, '') || '/';
  const hash = hashRaw.toLowerCase();

  if (pathname === '/admin/login' || hash === '#/admin/login' || hash === '#login') {
    return { view: 'login', tab: 'overview' };
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/') || hash === '#/admin' || hash === '#admin') {
    const subSegment = pathname.startsWith('/admin/') ? pathname.slice('/admin/'.length) : '';
    const matchedTab = (Object.keys(ADMIN_TAB_PATHS) as AdminTab[]).find(
      (key) => key === subSegment
    );
    return { view: 'admin', tab: matchedTab || 'overview' };
  }

  return { view: 'public', tab: 'overview' };
}

const MainApplication: React.FC = () => {
  const { user, isAdmin, isLoading } = useAuth();
  const hasAdminAccess = Boolean(
    isAdmin && user && (user.role === 'admin' || user.role === 'superadmin')
  );
  const initialRoute = parseRoute(window.location.pathname, window.location.hash);

  const [view, setView] = useState<ViewMode>(initialRoute.view);
  const [adminTab, setAdminTab] = useState<AdminTab>(initialRoute.tab);
  const [selectedPhotoProjectId, setSelectedPhotoProjectId] = useState<string | undefined>(
    (window.history.state as AppHistoryState | null)?.photoProjectId
  );
  const historyIdxRef = useRef<number>(
    typeof (window.history.state as AppHistoryState | null)?.idx === 'number'
      ? (window.history.state as AppHistoryState).idx
      : 0
  );

  // Sync URL and stamp initial in-app history entry without creating duplicates
  useEffect(() => {
    const currentState = window.history.state as AppHistoryState | null;
    if (!currentState || currentState.app !== 'mahfooz') {
      const initialState: AppHistoryState = {
        app: 'mahfooz',
        idx: historyIdxRef.current
      };
      window.history.replaceState(
        initialState,
        '',
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
    }

    const handleLocationChange = (event?: PopStateEvent) => {
      const parsed = parseRoute(window.location.pathname, window.location.hash);
      setView(parsed.view);
      if (parsed.view === 'admin') {
        setAdminTab(parsed.tab);
      }

      const eventState = (event?.state ?? window.history.state) as AppHistoryState | null;
      if (eventState && eventState.app === 'mahfooz') {
        historyIdxRef.current = typeof eventState.idx === 'number' ? eventState.idx : 0;
        setSelectedPhotoProjectId(eventState.photoProjectId);
      } else {
        setSelectedPhotoProjectId(undefined);
      }
    };

    const handleHashChange = () => handleLocationChange();

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigateTo = useCallback(
    (
      newView: ViewMode,
      path: string,
      options?: { replace?: boolean; tab?: AdminTab; photoProjectId?: string; preserveScroll?: boolean }
    ) => {
      const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
      const normalizedTarget = path.replace(/\/+$/, '') || '/';
      const nextTab = options?.tab ?? (newView === 'admin' ? adminTab : 'overview');

      setView(newView);
      if (newView === 'admin') {
        setAdminTab(nextTab);
      }
      if (options?.photoProjectId !== undefined || nextTab !== 'photos') {
        setSelectedPhotoProjectId(options?.photoProjectId);
      }

      const currentState = window.history.state as AppHistoryState | null;
      const isSameLocation =
        currentPath === normalizedTarget &&
        !window.location.hash &&
        currentState?.photoProjectId === options?.photoProjectId;

      if (!isSameLocation) {
        if (options?.replace) {
          const nextState: AppHistoryState = {
            app: 'mahfooz',
            idx: historyIdxRef.current,
            photoProjectId: options?.photoProjectId
          };
          window.history.replaceState(nextState, '', path);
        } else {
          const nextIdx = historyIdxRef.current + 1;
          historyIdxRef.current = nextIdx;
          const nextState: AppHistoryState = {
            app: 'mahfooz',
            idx: nextIdx,
            photoProjectId: options?.photoProjectId
          };
          window.history.pushState(nextState, '', path);
        }
      }

      if (!options?.preserveScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [adminTab]
  );

  // Normalize /admin/login URL to /admin when an authenticated admin visits login,
  // and redirect unauthorized direct /admin visits to /admin/login.
  useEffect(() => {
    if (!isLoading && view === 'login' && hasAdminAccess) {
      navigateTo('admin', ADMIN_TAB_PATHS[adminTab], { replace: true, tab: adminTab, preserveScroll: true });
    } else if (!isLoading && view === 'admin' && !hasAdminAccess) {
      navigateTo('login', '/admin/login', { replace: true, preserveScroll: true });
    }
  }, [isLoading, view, hasAdminAccess, adminTab, navigateTo]);

  const handleTabChange = useCallback(
    (tab: AdminTab, photoProjectId?: string) => {
      const targetPath = ADMIN_TAB_PATHS[tab] || '/admin';
      navigateTo('admin', targetPath, { tab, photoProjectId });
    },
    [navigateTo]
  );

  const handleGoBack = useCallback(() => {
    const state = window.history.state as AppHistoryState | null;
    const currentIdx = typeof state?.idx === 'number' ? state.idx : historyIdxRef.current;

    if (currentIdx > 0) {
      window.history.back();
      return;
    }

    // No previous page in website history: navigate to Home
    navigateTo('public', '/');
  }, [navigateTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs uppercase font-bold tracking-widest text-gold-400">
          Mohammad Mahfooz &bull; Initializing System...
        </span>
      </div>
    );
  }

  // 1. Admin Login Page
  if (view === 'login') {
    if (hasAdminAccess) {
      return (
        <AdminLayout
          currentTab={adminTab}
          onTabChange={(t) => handleTabChange(t)}
          onNavigateHome={() => navigateTo('public', '/')}
          onBack={handleGoBack}
        >
          {renderAdminContent(adminTab, handleTabChange, selectedPhotoProjectId)}
        </AdminLayout>
      );
    }
    return (
      <AdminLoginPage
        onLoginSuccess={() => navigateTo('admin', '/admin', { replace: true, tab: 'overview' })}
        onBack={handleGoBack}
        onNavigateHome={() => navigateTo('public', '/')}
      />
    );
  }

  // 2. Admin Dashboard (Protected Route)
  if (view === 'admin') {
    if (!hasAdminAccess) {
      return (
        <AdminLoginPage
          onLoginSuccess={() => navigateTo('admin', '/admin', { replace: true, tab: 'overview' })}
          onBack={handleGoBack}
          onNavigateHome={() => navigateTo('public', '/')}
        />
      );
    }
    return (
      <AdminLayout
        currentTab={adminTab}
        onTabChange={(t) => handleTabChange(t)}
        onNavigateHome={() => navigateTo('public', '/')}
        onBack={handleGoBack}
      >
        {renderAdminContent(adminTab, handleTabChange, selectedPhotoProjectId)}
      </AdminLayout>
    );
  }

  // 3. Public Website (Home page - no Back button shown)
  return (
    <PublicHomePage
      onNavigateLogin={() => navigateTo('login', '/admin/login')}
      onNavigateAdmin={() => navigateTo('admin', '/admin', { tab: 'overview' })}
    />
  );
};

function renderAdminContent(
  tab: AdminTab,
  onNavigateTab: (t: AdminTab, photoProjectId?: string) => void,
  selectedPhotoProjectId?: string
) {
  switch (tab) {
    case 'overview':
      return <AdminOverview onNavigateTab={(t) => onNavigateTab(t)} />;
    case 'sections':
      return <ManageSections />;
    case 'projects':
      return (
        <ManageProjects
          onNavigateToPhotos={(projectId) => onNavigateTab('photos', projectId)}
        />
      );
    case 'photos':
      return <ManageProjectPhotos initialProjectId={selectedPhotoProjectId} />;
    case 'services':
      return <ManageServices />;
    case 'about':
      return <ManageAbout />;
    case 'achievements':
      return <ManageAchievements />;
    case 'locations':
      return <ManageLocations />;
    case 'testimonials':
      return <ManageTestimonials />;
    case 'contact':
      return <ManageContact />;
    case 'inquiries':
      return <ManageInquiries />;
    case 'settings':
      return <WebsiteSettingsPage />;
    default:
      return <AdminOverview onNavigateTab={(t) => onNavigateTab(t)} />;
  }
}

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <WebsiteDataProvider>
        <MainApplication />
      </WebsiteDataProvider>
    </AuthProvider>
  );
};

export default App;
