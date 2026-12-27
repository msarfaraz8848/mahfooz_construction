import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const supabaseUrl = /^[a-z0-9]{20}$/.test(rawSupabaseUrl)
  ? `https://${rawSupabaseUrl}.supabase.co`
  : rawSupabaseUrl;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

// Check if valid URL and key are provided
export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      /^https?:\/\/.+/.test(supabaseUrl) &&
      !supabaseUrl.includes('your-project-id') &&
      supabaseAnonKey.length > 20
  );
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Upload an image file to Supabase Storage 'contractor-media' bucket.
 * If Supabase is not connected, falls back to a Data URL so image uploading
 * can be tested without errors.
 */
export async function uploadImageToStorage(file: File, folder: string = 'uploads'): Promise<string> {
  // Validate file type (check MIME type with extension fallback for Windows browsers)
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  const hasValidExt = /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);
  if ((!file.type && !hasValidExt) || (file.type && !validTypes.includes(file.type))) {
    throw new Error('Unsupported image format. Please upload JPG, PNG, WebP, GIF, or SVG.');
  }

  // Max 10MB
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image size exceeds 10MB limit.');
  }

  if (supabase && isSupabaseConfigured()) {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueSuffix = Math.random().toString(36).slice(2, 8);
    const filePath = `${folder}/${Date.now()}-${uniqueSuffix}-${cleanFileName}`;

    const { error: uploadError } = await supabase.storage
      .from('contractor-media')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Supabase Storage upload failed: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from('contractor-media')
      .getPublicUrl(filePath);

    if (!publicUrlData?.publicUrl) {
      throw new Error('Upload succeeded but failed to retrieve public image URL.');
    }

    return publicUrlData.publicUrl;
  }

  // Graceful fallback for local development before Supabase keys are entered
  return readFileAsDataUrl(file);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Compress large raster images in local fallback mode to prevent localStorage quota exhaustion
      if (
        file.size > 700 * 1024 &&
        (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')
      ) {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1600;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(outType, 0.82));
        };
        img.onerror = () => resolve(result);
        img.src = result;
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}
