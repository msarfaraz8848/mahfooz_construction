import { supabase, isSupabaseConfigured } from '../lib/supabase';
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
import {
  INITIAL_SETTINGS,
  INITIAL_SECTIONS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_SERVICES,
  INITIAL_PROJECTS,
  INITIAL_LOCATIONS,
  INITIAL_TESTIMONIALS,
  INITIAL_INQUIRIES
} from '../lib/constants';

// Local storage keys for fallback persistence
const STORAGE_KEYS = {
  SETTINGS: 'mahfooz_settings',
  SECTIONS: 'mahfooz_sections',
  PROJECTS: 'mahfooz_projects',
  SERVICES: 'mahfooz_services',
  ACHIEVEMENTS: 'mahfooz_achievements',
  LOCATIONS: 'mahfooz_locations',
  TESTIMONIALS: 'mahfooz_testimonials',
  INQUIRIES: 'mahfooz_inquiries',
};

// Initialize fallback local storage if empty
function getLocal<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(item);
  } catch {
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to local persistence', err);
  }
}

export const apiService = {
  // ==========================================
  // SETTINGS
  // ==========================================
  async getSettings(): Promise<WebsiteSettings> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('website_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (!error && data) return data as WebsiteSettings;
      if (!error && !data) {
        return {
          id: '00000000-0000-0000-0000-000000000001',
          site_name: 'Mohammad Mahfooz',
          tagline: 'General Contracting & Construction Services',
          phone: '',
          whatsapp: '',
          email: '',
          address: '',
          working_hours: 'Monday – Saturday: 8:00 AM – 6:00 PM',
          google_maps_url: '',
          primary_accent_color: '#C5A028',
          hero_cta_text: 'Schedule a Private Site Review',
          logo_url: ''
        };
      }
      throw error;
    }
    return getLocal<WebsiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  },

  async updateSettings(settings: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    if (isSupabaseConfigured() && supabase) {
      const { data: existing } = await supabase
        .from('website_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from('website_settings')
          .update({ ...settings, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw error;
        return data as WebsiteSettings;
      }

      const { data, error } = await supabase
        .from('website_settings')
        .insert([{
          id: '00000000-0000-0000-0000-000000000001',
          site_name: 'Mohammad Mahfooz',
          tagline: 'General Contracting & Construction Services',
          ...settings,
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
      if (error) throw error;
      return data as WebsiteSettings;
    }
    const current = getLocal<WebsiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    const updated = { ...current, ...settings, updated_at: new Date().toISOString() };
    setLocal(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  },

  // ==========================================
  // SECTIONS
  // ==========================================
  async getSections(): Promise<Record<string, WebsiteSection>> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('website_sections')
        .select('*');
      if (!error && data) {
        const map: Record<string, WebsiteSection> = {};
        data.forEach(item => {
          map[item.section_key] = item;
        });
        return map;
      }
      throw error;
    }
    return getLocal<Record<string, WebsiteSection>>(STORAGE_KEYS.SECTIONS, INITIAL_SECTIONS);
  },

  async updateSection(sectionKey: string, payload: Partial<WebsiteSection>): Promise<WebsiteSection> {
    if (isSupabaseConfigured() && supabase) {
      const { id: _ignoredId, ...cleanPayload } = payload;
      const timestamp = new Date().toISOString();

      const { data: existing, error: fetchError } = await supabase
        .from('website_sections')
        .select('id')
        .eq('section_key', sectionKey)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { data, error } = await supabase
          .from('website_sections')
          .update({ ...cleanPayload, updated_at: timestamp })
          .eq('section_key', sectionKey)
          .select()
          .single();
        if (error) throw error;
        return data as WebsiteSection;
      }

      const defaultTitle =
        sectionKey === 'about'
          ? 'Craftsmanship and Engineering Integrity'
          : sectionKey === 'hero'
            ? 'Engineered Precision. Built for Generations.'
            : sectionKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      const { data, error } = await supabase
        .from('website_sections')
        .insert([{
          section_key: sectionKey,
          title: cleanPayload.title || defaultTitle,
          ...cleanPayload,
          is_published: cleanPayload.is_published ?? true,
          updated_at: timestamp
        }])
        .select()
        .single();
      if (error) throw error;
      return data as WebsiteSection;
    }
    const current = getLocal<Record<string, WebsiteSection>>(STORAGE_KEYS.SECTIONS, INITIAL_SECTIONS);
    const existing = current[sectionKey] || {
      id: `sec-${sectionKey}`,
      section_key: sectionKey,
      title: '',
      is_published: true
    };
    const updated = { ...existing, ...payload, updated_at: new Date().toISOString() };
    current[sectionKey] = updated;
    setLocal(STORAGE_KEYS.SECTIONS, current);
    return updated;
  },

  // ==========================================
  // PROJECTS
  // ==========================================
  async getProjects(includeUnpublished: boolean = false): Promise<Project[]> {
    if (isSupabaseConfigured() && supabase) {
      let query = supabase
        .from('projects')
        .select('*, photos:project_photos(*)')
        .order('order_index', { ascending: true });

      if (!includeUnpublished) {
        query = query.eq('is_published', true);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data.map((p: any) => ({
          ...p,
          photos: (p.photos || []).sort((a: any, b: any) => a.display_order - b.display_order)
        }));
      }
    }

    const projects = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS).map((p) => ({
      ...p,
      photos: (p.photos || []).slice().sort((a, b) => a.display_order - b.display_order)
    }));
    if (includeUnpublished) return projects;
    return projects.filter(p => p.is_published);
  },

  async getProjectBySlug(slug: string): Promise<Project | null> {
    const projects = await this.getProjects(true);
    return projects.find(p => p.slug === slug) || null;
  },

  async createProject(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `proj-${Date.now()}`;
    const newProject: Project = {
      ...project,
      id,
      photos: project.photos || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured() && supabase) {
      const { photos, ...projectData } = newProject;
      const { data, error } = await supabase
        .from('projects')
        .insert([projectData])
        .select()
        .single();
      if (error) throw error;
      
      // Insert photos if any
      if (photos && photos.length > 0) {
        const photoInserts = photos.map((ph, idx) => ({
          project_id: data.id,
          image_url: ph.image_url,
          caption: ph.caption || '',
          alt_text: ph.alt_text || '',
          is_cover: ph.is_cover || idx === 0,
          display_order: idx + 1
        }));
        await supabase.from('project_photos').insert(photoInserts);
      }
      return this.getProjects(true).then(list => list.find(p => p.id === data.id)!);
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    list.push(newProject);
    setLocal(STORAGE_KEYS.PROJECTS, list);
    return newProject;
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    if (isSupabaseConfigured() && supabase) {
      const { photos, ...projectData } = updates;
      const { data, error } = await supabase
        .from('projects')
        .update({ ...projectData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return this.getProjects(true).then(list => list.find(p => p.id === data.id)!);
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const index = list.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Project not found');
    const updated = { ...list[index], ...updates, updated_at: new Date().toISOString() };
    list[index] = updated;
    setLocal(STORAGE_KEYS.PROJECTS, list);
    return updated;
  },

  async deleteProject(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const filtered = list.filter(p => p.id !== id);
    setLocal(STORAGE_KEYS.PROJECTS, filtered);
  },

  // ==========================================
  // PROJECT PHOTOS
  // ==========================================
  async addProjectPhoto(projectId: string, photo: { image_url: string; caption?: string; alt_text?: string; is_cover?: boolean }): Promise<ProjectPhoto> {
    const photoId = crypto.randomUUID ? crypto.randomUUID() : `photo-${Date.now()}`;
    const newPhoto: ProjectPhoto = {
      id: photoId,
      project_id: projectId,
      image_url: photo.image_url,
      caption: photo.caption || '',
      alt_text: photo.alt_text || '',
      is_cover: photo.is_cover || false,
      display_order: 1,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured() && supabase) {
      const { data: lastPhoto } = await supabase
        .from('project_photos')
        .select('display_order')
        .eq('project_id', projectId)
        .order('display_order', { ascending: false })
        .limit(1);

      const maxOrder = lastPhoto && lastPhoto.length > 0 ? Number(lastPhoto[0].display_order) || 0 : 0;
      newPhoto.display_order = maxOrder + 1;

      if (newPhoto.is_cover) {
        const { error: unsetErr } = await supabase
          .from('project_photos')
          .update({ is_cover: false })
          .eq('project_id', projectId);
        if (unsetErr) throw unsetErr;
      }

      const { data, error } = await supabase
        .from('project_photos')
        .insert([newPhoto])
        .select()
        .single();
      if (error) throw error;

      if (newPhoto.is_cover) {
        const { error: projErr } = await supabase
          .from('projects')
          .update({ cover_image_url: data.image_url, updated_at: new Date().toISOString() })
          .eq('id', projectId);
        if (projErr) throw projErr;
      }

      return data as ProjectPhoto;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const project = list.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    project.photos = project.photos || [];
    if (newPhoto.is_cover) {
      project.photos.forEach(p => { p.is_cover = false; });
      project.cover_image_url = newPhoto.image_url;
    }
    newPhoto.display_order = project.photos.length + 1;
    project.photos.push(newPhoto);
    project.updated_at = new Date().toISOString();
    setLocal(STORAGE_KEYS.PROJECTS, list);
    return newPhoto;
  },

  async updateProjectPhoto(
    projectId: string,
    photoId: string,
    updates: { image_url?: string; caption?: string; alt_text?: string }
  ): Promise<ProjectPhoto> {
    if (isSupabaseConfigured() && supabase) {
      const payload: Record<string, any> = {};
      if (updates.image_url !== undefined) payload.image_url = updates.image_url;
      if (updates.caption !== undefined) payload.caption = updates.caption;
      if (updates.alt_text !== undefined) payload.alt_text = updates.alt_text;

      const { data, error } = await supabase
        .from('project_photos')
        .update(payload)
        .eq('id', photoId)
        .eq('project_id', projectId)
        .select()
        .single();
      if (error) throw error;

      const updatedPhoto = data as ProjectPhoto;
      if (updatedPhoto.is_cover && updates.image_url) {
        const { error: projErr } = await supabase
          .from('projects')
          .update({ cover_image_url: updates.image_url, updated_at: new Date().toISOString() })
          .eq('id', projectId);
        if (projErr) throw projErr;
      }

      return updatedPhoto;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const project = list.find(p => p.id === projectId);
    if (!project || !project.photos) throw new Error('Project or photograph not found');

    const idx = project.photos.findIndex(p => p.id === photoId);
    if (idx === -1) throw new Error('Photograph record not found');

    const existing = project.photos[idx];
    const previousUrl = existing.image_url;
    const updatedPhoto: ProjectPhoto = {
      ...existing,
      image_url: updates.image_url !== undefined ? updates.image_url : existing.image_url,
      caption: updates.caption !== undefined ? updates.caption : existing.caption,
      alt_text: updates.alt_text !== undefined ? updates.alt_text : existing.alt_text
    };
    project.photos[idx] = updatedPhoto;

    if (updates.image_url && (existing.is_cover || project.cover_image_url === previousUrl)) {
      project.cover_image_url = updates.image_url;
    }
    project.updated_at = new Date().toISOString();
    setLocal(STORAGE_KEYS.PROJECTS, list);
    return updatedPhoto;
  },

  async deleteProjectPhoto(projectId: string, photoId: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { data: targetPhoto } = await supabase
        .from('project_photos')
        .select('*')
        .eq('id', photoId)
        .eq('project_id', projectId)
        .single();

      const { error } = await supabase
        .from('project_photos')
        .delete()
        .eq('id', photoId)
        .eq('project_id', projectId);
      if (error) throw error;

      const { data: remaining } = await supabase
        .from('project_photos')
        .select('*')
        .eq('project_id', projectId)
        .order('display_order', { ascending: true });

      const remainingList = remaining || [];

      if (remainingList.length > 0) {
        // Re-normalize sequential display_order after deletion
        await Promise.all(
          remainingList.map((item: any, idx: number) => {
            const desiredOrder = idx + 1;
            if (item.display_order === desiredOrder) return Promise.resolve();
            return supabase!
              .from('project_photos')
              .update({ display_order: desiredOrder })
              .eq('id', item.id)
              .eq('project_id', projectId);
          })
        );
      }

      if (targetPhoto?.is_cover) {
        if (remainingList.length > 0) {
          await supabase
            .from('project_photos')
            .update({ is_cover: true })
            .eq('id', remainingList[0].id)
            .eq('project_id', projectId);
          await supabase
            .from('projects')
            .update({ cover_image_url: remainingList[0].image_url, updated_at: new Date().toISOString() })
            .eq('id', projectId);
        } else {
          await supabase
            .from('projects')
            .update({ cover_image_url: '', updated_at: new Date().toISOString() })
            .eq('id', projectId);
        }
      }
      return;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const project = list.find(p => p.id === projectId);
    if (project && project.photos) {
      const removed = project.photos.find(p => p.id === photoId);
      project.photos = project.photos
        .filter(p => p.id !== photoId)
        .sort((a, b) => a.display_order - b.display_order)
        .map((photo, idx) => ({ ...photo, display_order: idx + 1 }));
      if (removed && (removed.is_cover || project.cover_image_url === removed.image_url)) {
        if (project.photos.length > 0) {
          project.photos[0].is_cover = true;
          project.cover_image_url = project.photos[0].image_url;
        } else {
          project.cover_image_url = '';
        }
      }
      project.updated_at = new Date().toISOString();
      setLocal(STORAGE_KEYS.PROJECTS, list);
    }
  },

  async setCoverPhoto(projectId: string, photoId: string): Promise<void> {
    const projects = await this.getProjects(true);
    const project = projects.find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    const targetPhoto = project.photos?.find(ph => ph.id === photoId);
    if (!targetPhoto) throw new Error('Target photograph not found');

    if (isSupabaseConfigured() && supabase) {
      const { error: unsetErr } = await supabase
        .from('project_photos')
        .update({ is_cover: false })
        .eq('project_id', projectId);
      if (unsetErr) throw unsetErr;

      const { error: setErr } = await supabase
        .from('project_photos')
        .update({ is_cover: true })
        .eq('id', photoId)
        .eq('project_id', projectId);
      if (setErr) throw setErr;

      const { error: projErr } = await supabase
        .from('projects')
        .update({ cover_image_url: targetPhoto.image_url, updated_at: new Date().toISOString() })
        .eq('id', projectId);
      if (projErr) throw projErr;
      return;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const p = list.find(item => item.id === projectId);
    if (p && p.photos) {
      p.photos.forEach(photo => {
        photo.is_cover = photo.id === photoId;
      });
      p.cover_image_url = targetPhoto.image_url;
      p.updated_at = new Date().toISOString();
      setLocal(STORAGE_KEYS.PROJECTS, list);
    }
  },

  async reorderProjectPhotos(projectId: string, orderedPhotoIds: string[]): Promise<void> {
    if (orderedPhotoIds.length === 0) return;

    if (isSupabaseConfigured() && supabase) {
      const updates = orderedPhotoIds.map((photoId, idx) =>
        supabase!
          .from('project_photos')
          .update({ display_order: idx + 1 })
          .eq('id', photoId)
          .eq('project_id', projectId)
      );

      const results = await Promise.all(updates);
      const firstError = results.find((res) => res.error)?.error;
      if (firstError) throw firstError;

      await supabase
        .from('projects')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', projectId);
      return;
    }

    const list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
    const project = list.find(item => item.id === projectId);
    if (project && project.photos) {
      const orderMap = new Map(orderedPhotoIds.map((id, idx) => [id, idx + 1]));
      project.photos = project.photos
        .map((photo) => ({
          ...photo,
          display_order: orderMap.get(photo.id) ?? photo.display_order
        }))
        .sort((a, b) => a.display_order - b.display_order);
      project.updated_at = new Date().toISOString();
      setLocal(STORAGE_KEYS.PROJECTS, list);
    }
  },

  // ==========================================
  // SERVICES
  // ==========================================
  async getServices(includeUnpublished: boolean = false): Promise<Service[]> {
    if (isSupabaseConfigured() && supabase) {
      let query = supabase
        .from('services')
        .select('*')
        .order('display_order', { ascending: true });
      if (!includeUnpublished) query = query.eq('is_published', true);
      const { data, error } = await query;
      if (!error && data) return data as Service[];
    }
    const services = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    if (includeUnpublished) return services;
    return services.filter(s => s.is_published);
  },

  async createService(service: Omit<Service, 'id' | 'created_at' | 'updated_at'>): Promise<Service> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `srv-${Date.now()}`;
    const newService: Service = {
      ...service,
      id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('services')
        .insert([newService])
        .select()
        .single();
      if (error) throw error;
      return data as Service;
    }

    const list = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    list.push(newService);
    setLocal(STORAGE_KEYS.SERVICES, list);
    return newService;
  },

  async updateService(id: string, updates: Partial<Service>): Promise<Service> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('services')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Service;
    }

    const list = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    const index = list.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Service not found');
    const updated = { ...list[index], ...updates, updated_at: new Date().toISOString() };
    list[index] = updated;
    setLocal(STORAGE_KEYS.SERVICES, list);
    return updated;
  },

  async deleteService(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return;
    }

    const list = getLocal<Service[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    setLocal(STORAGE_KEYS.SERVICES, list.filter(s => s.id !== id));
  },

  // ==========================================
  // ACHIEVEMENTS / STATS
  // ==========================================
  async getAchievements(includeUnpublished: boolean = false): Promise<Achievement[]> {
    if (isSupabaseConfigured() && supabase) {
      let query = supabase
        .from('achievements')
        .select('*')
        .order('display_order', { ascending: true });
      if (!includeUnpublished) query = query.eq('is_published', true);
      const { data, error } = await query;
      if (!error && data) return data as Achievement[];
    }
    const items = getLocal<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    if (includeUnpublished) return items;
    return items.filter(a => a.is_published);
  },

  async updateAchievement(id: string, updates: Partial<Achievement>): Promise<Achievement> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('achievements')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Achievement;
    }

    const list = getLocal<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    const index = list.findIndex(a => a.id === id);
    if (index === -1) throw new Error('Achievement not found');
    const updated = { ...list[index], ...updates };
    list[index] = updated;
    setLocal(STORAGE_KEYS.ACHIEVEMENTS, list);
    return updated;
  },

  async createAchievement(item: Omit<Achievement, 'id'>): Promise<Achievement> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `ach-${Date.now()}`;
    const newAch: Achievement = { ...item, id };
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('achievements')
        .insert([newAch])
        .select()
        .single();
      if (error) throw error;
      return data as Achievement;
    }
    const list = getLocal<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    list.push(newAch);
    setLocal(STORAGE_KEYS.ACHIEVEMENTS, list);
    return newAch;
  },

  async deleteAchievement(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('achievements').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const list = getLocal<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    setLocal(STORAGE_KEYS.ACHIEVEMENTS, list.filter(a => a.id !== id));
  },

  // ==========================================
  // SERVICE LOCATIONS
  // ==========================================
  async getLocations(includeInactive: boolean = false): Promise<ServiceLocation[]> {
    if (isSupabaseConfigured() && supabase) {
      let query = supabase
        .from('service_locations')
        .select('*')
        .order('display_order', { ascending: true });
      if (!includeInactive) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (!error && data) return data as ServiceLocation[];
    }
    const items = getLocal<ServiceLocation[]>(STORAGE_KEYS.LOCATIONS, INITIAL_LOCATIONS);
    if (includeInactive) return items;
    return items.filter(l => l.is_active);
  },

  async updateLocation(id: string, updates: Partial<ServiceLocation>): Promise<ServiceLocation> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('service_locations')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as ServiceLocation;
    }
    const list = getLocal<ServiceLocation[]>(STORAGE_KEYS.LOCATIONS, INITIAL_LOCATIONS);
    const index = list.findIndex(l => l.id === id);
    if (index === -1) throw new Error('Location not found');
    const updated = { ...list[index], ...updates };
    list[index] = updated;
    setLocal(STORAGE_KEYS.LOCATIONS, list);
    return updated;
  },

  async createLocation(item: Omit<ServiceLocation, 'id'>): Promise<ServiceLocation> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `loc-${Date.now()}`;
    const newLoc: ServiceLocation = { ...item, id };
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('service_locations')
        .insert([newLoc])
        .select()
        .single();
      if (error) throw error;
      return data as ServiceLocation;
    }
    const list = getLocal<ServiceLocation[]>(STORAGE_KEYS.LOCATIONS, INITIAL_LOCATIONS);
    list.push(newLoc);
    setLocal(STORAGE_KEYS.LOCATIONS, list);
    return newLoc;
  },

  async deleteLocation(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('service_locations').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const list = getLocal<ServiceLocation[]>(STORAGE_KEYS.LOCATIONS, INITIAL_LOCATIONS);
    setLocal(STORAGE_KEYS.LOCATIONS, list.filter(l => l.id !== id));
  },

  // ==========================================
  // TESTIMONIALS
  // ==========================================
  async getTestimonials(includeUnpublished: boolean = false): Promise<Testimonial[]> {
    if (isSupabaseConfigured() && supabase) {
      let query = supabase
        .from('testimonials')
        .select('*')
        .order('display_order', { ascending: true });
      if (!includeUnpublished) query = query.eq('is_published', true);
      const { data, error } = await query;
      if (!error && data) return data as Testimonial[];
    }
    const items = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    if (includeUnpublished) return items;
    return items.filter(t => t.is_published);
  },

  async createTestimonial(testimonial: Omit<Testimonial, 'id'>): Promise<Testimonial> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `test-${Date.now()}`;
    const newTest: Testimonial = { ...testimonial, id, created_at: new Date().toISOString() };
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .insert([newTest])
        .select()
        .single();
      if (error) throw error;
      return data as Testimonial;
    }
    const list = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    list.push(newTest);
    setLocal(STORAGE_KEYS.TESTIMONIALS, list);
    return newTest;
  },

  async updateTestimonial(id: string, updates: Partial<Testimonial>): Promise<Testimonial> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('testimonials')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Testimonial;
    }
    const list = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    const index = list.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Testimonial not found');
    const updated = { ...list[index], ...updates };
    list[index] = updated;
    setLocal(STORAGE_KEYS.TESTIMONIALS, list);
    return updated;
  },

  async deleteTestimonial(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('testimonials').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const list = getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    setLocal(STORAGE_KEYS.TESTIMONIALS, list.filter(t => t.id !== id));
  },

  // ==========================================
  // QUOTE INQUIRIES
  // ==========================================
  async getInquiries(): Promise<QuoteInquiry[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('quote_inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as QuoteInquiry[];
      return [];
    }
    return getLocal<QuoteInquiry[]>(STORAGE_KEYS.INQUIRIES, INITIAL_INQUIRIES);
  },

  async submitInquiry(inquiry: Omit<QuoteInquiry, 'id' | 'status' | 'created_at' | 'updated_at'>): Promise<QuoteInquiry> {
    const id = crypto.randomUUID ? crypto.randomUUID() : `inq-${Date.now()}`;
    const newInquiry: QuoteInquiry = {
      ...inquiry,
      id,
      status: 'new',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase
        .from('quote_inquiries')
        .insert([{
          id: newInquiry.id,
          customer_name: newInquiry.customer_name,
          phone_number: newInquiry.phone_number,
          email: newInquiry.email ?? null,
          project_location: newInquiry.project_location,
          construction_type: newInquiry.construction_type,
          estimated_budget: newInquiry.estimated_budget ?? null,
          plot_area: newInquiry.plot_area ?? null,
          requirements: newInquiry.requirements,
          status: 'new',
          admin_notes: null,
          created_at: newInquiry.created_at,
          updated_at: newInquiry.updated_at
        }]);
      if (error) throw error;
      return newInquiry;
    }

    const list = getLocal<QuoteInquiry[]>(STORAGE_KEYS.INQUIRIES, INITIAL_INQUIRIES);
    list.unshift(newInquiry);
    setLocal(STORAGE_KEYS.INQUIRIES, list);
    return newInquiry;
  },

  async updateInquiryStatus(id: string, status: InquiryStatus, admin_notes?: string): Promise<QuoteInquiry> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from('quote_inquiries')
        .update({ status, admin_notes, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as QuoteInquiry;
    }

    const list = getLocal<QuoteInquiry[]>(STORAGE_KEYS.INQUIRIES, INITIAL_INQUIRIES);
    const index = list.findIndex(i => i.id === id);
    if (index === -1) throw new Error('Inquiry not found');
    const updated = {
      ...list[index],
      status,
      ...(admin_notes !== undefined ? { admin_notes } : {}),
      updated_at: new Date().toISOString()
    };
    list[index] = updated;
    setLocal(STORAGE_KEYS.INQUIRIES, list);
    return updated;
  },

  async deleteInquiry(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('quote_inquiries').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const list = getLocal<QuoteInquiry[]>(STORAGE_KEYS.INQUIRIES, INITIAL_INQUIRIES);
    setLocal(STORAGE_KEYS.INQUIRIES, list.filter(i => i.id !== id));
  }
};
