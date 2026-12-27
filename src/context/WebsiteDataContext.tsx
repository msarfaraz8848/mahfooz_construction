import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  WebsiteSettings,
  WebsiteSection,
  Project,
  ProjectPhoto,
  Service,
  Achievement,
  ServiceLocation,
  Testimonial,
  QuoteInquiry,
  InquiryStatus
} from '../types';
import { apiService } from '../services/api';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import {
  INITIAL_SETTINGS,
  INITIAL_SECTIONS,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_ACHIEVEMENTS,
  INITIAL_LOCATIONS,
  INITIAL_TESTIMONIALS,
  INITIAL_INQUIRIES
} from '../lib/constants';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface WebsiteDataContextType {
  settings: WebsiteSettings;
  sections: Record<string, WebsiteSection>;
  projects: Project[];
  services: Service[];
  achievements: Achievement[];
  locations: ServiceLocation[];
  testimonials: Testimonial[];
  inquiries: QuoteInquiry[];
  isLoading: boolean;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  refreshAllData: () => Promise<void>;

  // Settings
  updateSettings: (settings: Partial<WebsiteSettings>) => Promise<void>;

  // Sections
  updateSection: (sectionKey: string, payload: Partial<WebsiteSection>) => Promise<void>;

  // Projects
  addProject: (project: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  toggleProjectPublish: (id: string) => Promise<void>;

  // Project Photos
  addProjectPhoto: (projectId: string, photo: { image_url: string; caption?: string; alt_text?: string; is_cover?: boolean }) => Promise<ProjectPhoto>;
  addProjectPhotos: (projectId: string, photos: { image_url: string; caption?: string; alt_text?: string; is_cover?: boolean }[]) => Promise<ProjectPhoto[]>;
  updateProjectPhoto: (projectId: string, photoId: string, updates: { image_url?: string; caption?: string; alt_text?: string }) => Promise<ProjectPhoto>;
  deleteProjectPhoto: (projectId: string, photoId: string) => Promise<void>;
  setCoverPhoto: (projectId: string, photoId: string) => Promise<void>;
  reorderProjectPhotos: (projectId: string, orderedPhotoIds: string[]) => Promise<void>;

  // Services
  addService: (service: Omit<Service, 'id' | 'created_at' | 'updated_at'>) => Promise<Service>;
  updateService: (id: string, updates: Partial<Service>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;

  // Achievements
  addAchievement: (achievement: Omit<Achievement, 'id'>) => Promise<Achievement>;
  updateAchievement: (id: string, updates: Partial<Achievement>) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;

  // Locations
  addLocation: (location: Omit<ServiceLocation, 'id'>) => Promise<ServiceLocation>;
  updateLocation: (id: string, updates: Partial<ServiceLocation>) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;

  // Testimonials
  addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => Promise<Testimonial>;
  updateTestimonial: (id: string, updates: Partial<Testimonial>) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;

  // Inquiries
  submitQuoteInquiry: (inquiry: Omit<QuoteInquiry, 'id' | 'status' | 'created_at' | 'updated_at'>) => Promise<QuoteInquiry>;
  updateInquiryStatus: (id: string, status: InquiryStatus, admin_notes?: string) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // Modal Lightbox state
  selectedProjectForModal: Project | null;
  setSelectedProjectForModal: (project: Project | null) => void;
}

const WebsiteDataContext = createContext<WebsiteDataContextType | undefined>(undefined);

export const WebsiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useAuth();
  const isSupabaseLive = isSupabaseConfigured();

  const [settings, setSettings] = useState<WebsiteSettings>(
    isSupabaseLive
      ? {
          id: '00000000-0000-0000-0000-000000000001',
          site_name: 'Mohammad Mahfooz',
          tagline: 'General Contracting & Construction Services',
          phone: '',
          whatsapp: '',
          email: '',
          address: '',
          working_hours: '',
          google_maps_url: '',
          primary_accent_color: '#C5A028',
          hero_cta_text: 'Request a Quote',
          logo_url: ''
        }
      : INITIAL_SETTINGS
  );
  const [sections, setSections] = useState<Record<string, WebsiteSection>>(
    isSupabaseLive ? {} : INITIAL_SECTIONS
  );
  const [projects, setProjects] = useState<Project[]>(isSupabaseLive ? [] : INITIAL_PROJECTS);
  const [services, setServices] = useState<Service[]>(isSupabaseLive ? [] : INITIAL_SERVICES);
  const [achievements, setAchievements] = useState<Achievement[]>(
    isSupabaseLive ? [] : INITIAL_ACHIEVEMENTS
  );
  const [locations, setLocations] = useState<ServiceLocation[]>(
    isSupabaseLive ? [] : INITIAL_LOCATIONS
  );
  const [testimonials, setTestimonials] = useState<Testimonial[]>(
    isSupabaseLive ? [] : INITIAL_TESTIMONIALS
  );
  const [inquiries, setInquiries] = useState<QuoteInquiry[]>(
    isSupabaseLive ? [] : INITIAL_INQUIRIES
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedProjectForModal, setSelectedProjectForModal] = useState<Project | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      setIsLoading(true);
      const includeDrafts = isAdmin || !isSupabaseLive;
      const [
        fetchedSettings,
        fetchedSections,
        fetchedProjects,
        fetchedServices,
        fetchedAchievements,
        fetchedLocations,
        fetchedTestimonials,
        fetchedInquiries
      ] = await Promise.all([
        apiService.getSettings(),
        apiService.getSections(),
        apiService.getProjects(includeDrafts),
        apiService.getServices(includeDrafts),
        apiService.getAchievements(includeDrafts),
        apiService.getLocations(includeDrafts),
        apiService.getTestimonials(includeDrafts),
        isAdmin ? apiService.getInquiries() : Promise.resolve([] as QuoteInquiry[])
      ]);

      setSettings(fetchedSettings);
      setSections(fetchedSections);
      setProjects(fetchedProjects);
      setServices(fetchedServices);
      setAchievements(fetchedAchievements);
      setLocations(fetchedLocations);
      setTestimonials(fetchedTestimonials);
      setInquiries(fetchedInquiries);
    } catch (err: any) {
      console.error('Error refreshing website data:', err);
      showToast('Unable to load live website data.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, isSupabaseLive, showToast]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // SETTINGS
  const updateSettings = async (newSettings: Partial<WebsiteSettings>) => {
    const updated = await apiService.updateSettings(newSettings);
    setSettings(updated);
    showToast('Website settings updated successfully.');
  };

  // SECTIONS
  const updateSection = async (sectionKey: string, payload: Partial<WebsiteSection>) => {
    const updated = await apiService.updateSection(sectionKey, payload);
    setSections((prev) => ({ ...prev, [sectionKey]: updated }));
    showToast(`Section "${sectionKey.toUpperCase()}" updated successfully.`);
  };

  // PROJECTS
  const addProject = async (project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> => {
    const created = await apiService.createProject(project);
    setProjects((prev) => [...prev, created]);
    showToast(`Project "${created.title}" created successfully.`);
    return created;
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const updated = await apiService.updateProject(id, updates);
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    showToast('Project updated successfully.');
  };

  const deleteProject = async (id: string) => {
    await apiService.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    showToast('Project deleted successfully.');
  };

  const toggleProjectPublish = async (id: string) => {
    const project = projects.find((p) => p.id === id);
    if (!project) return;
    const newStatus = !project.is_published;
    await updateProject(id, { is_published: newStatus });
    showToast(`Project is now ${newStatus ? 'Published' : 'Draft (Unpublished)'}.`);
  };

  // PROJECT PHOTOS
  const addProjectPhoto = async (
    projectId: string,
    photo: { image_url: string; caption?: string; alt_text?: string; is_cover?: boolean }
  ) => {
    try {
      const newPhoto = await apiService.addProjectPhoto(projectId, photo);
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      showToast('Photograph added to project gallery.');
      return newPhoto;
    } catch (err: any) {
      showToast(err.message || 'Failed to add photograph.', 'error');
      throw err;
    }
  };

  const addProjectPhotos = async (
    projectId: string,
    photos: { image_url: string; caption?: string; alt_text?: string; is_cover?: boolean }[]
  ): Promise<ProjectPhoto[]> => {
    const created: ProjectPhoto[] = [];
    try {
      for (const photo of photos) {
        const newPhoto = await apiService.addProjectPhoto(projectId, photo);
        created.push(newPhoto);
      }
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      if (created.length > 0) {
        showToast(`${created.length} ${created.length === 1 ? 'photograph' : 'photographs'} added to project gallery.`);
      }
      return created;
    } catch (err: any) {
      // Refresh so any photos that succeeded before an error remain visible
      try {
        const updatedProjects = await apiService.getProjects(true);
        setProjects(updatedProjects);
      } catch {
        // Ignore refresh failure during error handling
      }
      showToast(err.message || 'Failed to add photographs.', 'error');
      throw err;
    }
  };

  const updateProjectPhoto = async (
    projectId: string,
    photoId: string,
    updates: { image_url?: string; caption?: string; alt_text?: string }
  ) => {
    try {
      const updated = await apiService.updateProjectPhoto(projectId, photoId, updates);
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      showToast('Photograph updated successfully.');
      return updated;
    } catch (err: any) {
      showToast(err.message || 'Failed to update photograph.', 'error');
      throw err;
    }
  };

  const deleteProjectPhoto = async (projectId: string, photoId: string) => {
    try {
      await apiService.deleteProjectPhoto(projectId, photoId);
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      showToast('Photograph deleted.');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete photograph.', 'error');
      throw err;
    }
  };

  const setCoverPhoto = async (projectId: string, photoId: string) => {
    try {
      await apiService.setCoverPhoto(projectId, photoId);
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      showToast('Project cover photograph updated.');
    } catch (err: any) {
      showToast(err.message || 'Failed to update cover photograph.', 'error');
      throw err;
    }
  };

  const reorderProjectPhotos = async (projectId: string, orderedPhotoIds: string[]) => {
    try {
      await apiService.reorderProjectPhotos(projectId, orderedPhotoIds);
      const updatedProjects = await apiService.getProjects(true);
      setProjects(updatedProjects);
      showToast('Project photo order updated.');
    } catch (err: any) {
      showToast(err.message || 'Failed to reorder photographs.', 'error');
      throw err;
    }
  };

  // SERVICES
  const addService = async (service: Omit<Service, 'id' | 'created_at' | 'updated_at'>): Promise<Service> => {
    const created = await apiService.createService(service);
    setServices((prev) => [...prev, created]);
    showToast(`Service "${created.title}" added.`);
    return created;
  };

  const updateService = async (id: string, updates: Partial<Service>) => {
    const updated = await apiService.updateService(id, updates);
    setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
    showToast('Service details updated.');
  };

  const deleteService = async (id: string) => {
    await apiService.deleteService(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast('Service removed.');
  };

  // ACHIEVEMENTS
  const addAchievement = async (achievement: Omit<Achievement, 'id'>) => {
    const created = await apiService.createAchievement(achievement);
    setAchievements((prev) => [...prev, created]);
    showToast('Achievement metric added.');
    return created;
  };

  const updateAchievement = async (id: string, updates: Partial<Achievement>) => {
    const updated = await apiService.updateAchievement(id, updates);
    setAchievements((prev) => prev.map((a) => (a.id === id ? updated : a)));
    showToast('Achievement metric updated.');
  };

  const deleteAchievement = async (id: string) => {
    await apiService.deleteAchievement(id);
    setAchievements((prev) => prev.filter((a) => a.id !== id));
    showToast('Achievement metric removed.');
  };

  // LOCATIONS
  const addLocation = async (location: Omit<ServiceLocation, 'id'>) => {
    const created = await apiService.createLocation(location);
    setLocations((prev) => [...prev, created]);
    showToast('Operational location added.');
    return created;
  };

  const updateLocation = async (id: string, updates: Partial<ServiceLocation>) => {
    const updated = await apiService.updateLocation(id, updates);
    setLocations((prev) => prev.map((l) => (l.id === id ? updated : l)));
    showToast('Location updated.');
  };

  const deleteLocation = async (id: string) => {
    await apiService.deleteLocation(id);
    setLocations((prev) => prev.filter((l) => l.id !== id));
    showToast('Location removed.');
  };

  // TESTIMONIALS
  const addTestimonial = async (testimonial: Omit<Testimonial, 'id'>) => {
    const created = await apiService.createTestimonial(testimonial);
    setTestimonials((prev) => [...prev, created]);
    showToast('Customer testimonial added.');
    return created;
  };

  const updateTestimonial = async (id: string, updates: Partial<Testimonial>) => {
    const updated = await apiService.updateTestimonial(id, updates);
    setTestimonials((prev) => prev.map((t) => (t.id === id ? updated : t)));
    showToast('Testimonial updated.');
  };

  const deleteTestimonial = async (id: string) => {
    await apiService.deleteTestimonial(id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    showToast('Testimonial removed.');
  };

  // INQUIRIES
  const submitQuoteInquiry = async (
    inquiry: Omit<QuoteInquiry, 'id' | 'status' | 'created_at' | 'updated_at'>
  ): Promise<QuoteInquiry> => {
    const created = await apiService.submitInquiry(inquiry);
    setInquiries((prev) => [created, ...prev]);
    showToast('Your quote request was submitted successfully! Mohammad Mahfooz will contact you shortly.', 'success');
    return created;
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus, admin_notes?: string) => {
    const updated = await apiService.updateInquiryStatus(id, status, admin_notes);
    setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
    showToast(`Inquiry marked as ${status.replace('_', ' ').toUpperCase()}.`);
  };

  const deleteInquiry = async (id: string) => {
    await apiService.deleteInquiry(id);
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    showToast('Inquiry record deleted.');
  };

  return (
    <WebsiteDataContext.Provider
      value={{
        settings,
        sections,
        projects,
        services,
        achievements,
        locations,
        testimonials,
        inquiries,
        isLoading,
        toasts,
        showToast,
        removeToast,
        refreshAllData,
        updateSettings,
        updateSection,
        addProject,
        updateProject,
        deleteProject,
        toggleProjectPublish,
        addProjectPhoto,
        addProjectPhotos,
        updateProjectPhoto,
        deleteProjectPhoto,
        setCoverPhoto,
        reorderProjectPhotos,
        addService,
        updateService,
        deleteService,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        addLocation,
        updateLocation,
        deleteLocation,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        submitQuoteInquiry,
        updateInquiryStatus,
        deleteInquiry,
        selectedProjectForModal,
        setSelectedProjectForModal
      }}
    >
      {children}
    </WebsiteDataContext.Provider>
  );
};

export const useWebsiteData = () => {
  const context = useContext(WebsiteDataContext);
  if (!context) {
    throw new Error('useWebsiteData must be used within a WebsiteDataProvider');
  }
  return context;
};
