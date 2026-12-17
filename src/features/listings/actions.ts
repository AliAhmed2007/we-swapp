'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseReachable } from '@/lib/supabase/health';
import { DEMO_CATEGORIES, DEMO_LISTINGS } from '@/lib/demo-data';
import type { Database } from '@/types/database.types';

type ListingType = Database['public']['Enums']['listing_type'];
type ListingCondition = Database['public']['Enums']['listing_condition'];
type ListingStatus = Database['public']['Enums']['listing_status'];

export interface CategoryRecord {
  id: number;
  name: string;
  slug: string;
  avg_weight_kg: number | null;
  avg_value_usd: number | null;
}

export async function getCategories(): Promise<CategoryRecord[]> {
  try {
    if (!(await isSupabaseReachable())) {
      return DEMO_CATEGORIES;
    }
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug, avg_weight_kg, avg_value_usd')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return DEMO_CATEGORIES;
    }

    return data;
  } catch {
    return DEMO_CATEGORIES;
  }
}

export async function createListing(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to create a listing' };
  }

  // Check if user is banned
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_banned')
    .eq('id', user.id)
    .single();

  if (profile?.is_banned) {
    return { error: 'Your account has been suspended from posting listings.' };
  }

  const imagesJson = (formData.get('images') as string) || '[]';
  let images: string[] = [];
  try {
    images = JSON.parse(imagesJson);
  } catch {
    images = [];
  }

  const title = ((formData.get('title') as string) || '').trim();
  const description = ((formData.get('description') as string) || '').trim();
  const categoryId = parseInt((formData.get('category_id') as string) || '', 10);
  const condition = formData.get('condition') as ListingCondition;
  const listingType = formData.get('listing_type') as ListingType;
  const campusSpot = ((formData.get('campus_spot') as string) || 'Library').trim();
  const swapPreference = ((formData.get('swap_preference') as string) || '').trim() || null;
  const rawPrice = parseFloat((formData.get('price') as string) || '0');
  const price = listingType === 'SELL' ? (Number.isFinite(rawPrice) ? Math.max(0, rawPrice) : 0) : 0;

  if (!title || title.length < 3) {
    return { error: 'Please enter a title (at least 3 characters).' };
  }
  if (!description || description.length < 10) {
    return { error: 'Please enter a description (at least 10 characters).' };
  }
  if (!Number.isFinite(categoryId)) {
    return { error: 'Please select a valid category.' };
  }
  if (listingType === 'SWAP' && !swapPreference) {
    return { error: 'Please specify what you are looking to swap for.' };
  }

  const { data: inserted, error } = await supabase
    .from('listings')
    .insert({
      user_id: user.id,
      title,
      description,
      category_id: categoryId,
      condition,
      listing_type: listingType,
      price,
      swap_preference: listingType === 'SWAP' ? swapPreference : null,
      images,
      campus_spot: campusSpot,
      status: 'AVAILABLE',
    })
    .select('id')
    .single();

  if (error || !inserted) {
    console.error('Error creating listing:', error);
    return { error: error?.message || 'Failed to create listing. Please try again.' };
  }

  revalidatePath('/');
  revalidatePath('/browse');
  revalidatePath('/swap');
  revalidatePath('/buy-free');
  revalidatePath('/listings/mine');
  revalidatePath('/profile');
  redirect(`/listings/${inserted.id}`);
}

export async function updateListing(listingId: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to edit a listing' };
  }

  const { data: existing } = await supabase
    .from('listings')
    .select('user_id')
    .eq('id', listingId)
    .single();

  if (!existing || existing.user_id !== user.id) {
    return { error: 'You are not authorized to edit this listing' };
  }

  const imagesJson = (formData.get('images') as string) || '[]';
  let images: string[] = [];
  try {
    images = JSON.parse(imagesJson);
  } catch {
    images = [];
  }

  const title = ((formData.get('title') as string) || '').trim();
  const description = ((formData.get('description') as string) || '').trim();
  const categoryId = parseInt((formData.get('category_id') as string) || '', 10);
  const condition = formData.get('condition') as ListingCondition;
  const listingType = formData.get('listing_type') as ListingType;
  const campusSpot = ((formData.get('campus_spot') as string) || 'Library').trim();
  const swapPreference = ((formData.get('swap_preference') as string) || '').trim() || null;
  const rawPrice = parseFloat((formData.get('price') as string) || '0');
  const price = listingType === 'SELL' ? (Number.isFinite(rawPrice) ? Math.max(0, rawPrice) : 0) : 0;

  if (!title || title.length < 3) {
    return { error: 'Please enter a title (at least 3 characters).' };
  }
  if (!Number.isFinite(categoryId)) {
    return { error: 'Please select a valid category.' };
  }

  const { error } = await supabase
    .from('listings')
    .update({
      title,
      description,
      category_id: categoryId,
      condition,
      listing_type: listingType,
      price,
      swap_preference: listingType === 'SWAP' ? swapPreference : null,
      images,
      campus_spot: campusSpot,
      updated_at: new Date().toISOString(),
    })
    .eq('id', listingId);

  if (error) {
    console.error('Error updating listing:', error);
    return { error: 'Failed to update listing. Please try again.' };
  }

  revalidatePath(`/listings/${listingId}`);
  revalidatePath('/browse');
  revalidatePath('/swap');
  revalidatePath('/buy-free');
  revalidatePath('/listings/mine');
  revalidatePath('/profile');
  redirect(`/listings/${listingId}`);
}

function filterDemoListings(filters?: {
  type?: ListingType;
  types?: ListingType[];
  category?: number;
  condition?: ListingCondition;
  campusSpot?: string;
  search?: string;
  swapSearch?: string;
  priceMax?: number;
  priceMin?: number;
  limit?: number;
  userId?: string;
  includeAllStatuses?: boolean;
}) {
  let result = [...DEMO_LISTINGS];

  if (filters?.userId) {
    result = result.filter((l) => l.user_id === filters.userId);
  }
  if (filters?.type) {
    result = result.filter((l) => l.listing_type === filters.type);
  } else if (filters?.types && filters.types.length > 0) {
    result = result.filter((l) => filters.types!.includes(l.listing_type));
  }
  if (filters?.category) {
    result = result.filter((l) => l.category_id === filters.category);
  }
  if (filters?.condition) {
    result = result.filter((l) => l.condition === filters.condition);
  }
  if (filters?.campusSpot) {
    const spotPrefix = filters.campusSpot.toLowerCase();
    result = result.filter((l) => l.campus_spot.toLowerCase().startsWith(spotPrefix));
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (l) => l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q)
      );
    }
  }
  if (filters?.swapSearch) {
    const sq = filters.swapSearch.trim().toLowerCase();
    if (sq) {
      result = result.filter((l) => (l.swap_preference || '').toLowerCase().includes(sq));
    }
  }
  if (typeof filters?.priceMax === 'number' && Number.isFinite(filters.priceMax)) {
    if (filters.priceMax === 0) {
      result = result.filter((l) => l.listing_type === 'DONATE');
    } else {
      result = result.filter((l) => Number(l.price || 0) <= filters.priceMax!);
    }
  }
  if (typeof filters?.priceMin === 'number' && Number.isFinite(filters.priceMin) && filters.priceMin > 0) {
    result = result.filter((l) => Number(l.price || 0) >= filters.priceMin!);
  }
  if (filters?.limit) {
    result = result.slice(0, filters.limit);
  }
  return result;
}

export async function getListings(filters?: {
  type?: ListingType;
  types?: ListingType[];
  category?: number;
  condition?: ListingCondition;
  campusSpot?: string;
  search?: string;
  swapSearch?: string;
  priceMax?: number;
  priceMin?: number;
  limit?: number;
  userId?: string;
  includeAllStatuses?: boolean;
}) {
  try {
    if (!(await isSupabaseReachable())) {
      return { listings: filterDemoListings(filters), error: null };
    }

    const supabase = await createClient();

    let query = supabase
      .from('listings')
      .select(`
        *,
        profiles!listings_user_id_fkey (
          full_name,
          university_email,
          is_verified
        ),
        categories!listings_category_id_fkey (
          name,
          slug
        )
      `)
      .order('created_at', { ascending: false });

    if (!filters?.includeAllStatuses) {
      query = query.eq('status', 'AVAILABLE');
    }

    if (filters?.userId) {
      query = query.eq('user_id', filters.userId);
    }

    if (filters?.type) {
      query = query.eq('listing_type', filters.type);
    } else if (filters?.types && filters.types.length > 0) {
      query = query.in('listing_type', filters.types);
    }

    if (filters?.category) {
      query = query.eq('category_id', filters.category);
    }

    if (filters?.condition) {
      query = query.eq('condition', filters.condition);
    }

    if (filters?.campusSpot) {
      query = query.ilike('campus_spot', `${filters.campusSpot}%`);
    }

    if (filters?.search) {
      const q = filters.search.trim();
      if (q) {
        query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
      }
    }

    if (filters?.swapSearch) {
      const sq = filters.swapSearch.trim();
      if (sq) {
        query = query.ilike('swap_preference', `%${sq}%`);
      }
    }

    if (typeof filters?.priceMax === 'number' && Number.isFinite(filters.priceMax)) {
      if (filters.priceMax === 0) {
        query = query.eq('listing_type', 'DONATE');
      } else {
        query = query.lte('price', filters.priceMax);
      }
    }

    if (typeof filters?.priceMin === 'number' && Number.isFinite(filters.priceMin) && filters.priceMin > 0) {
      query = query.gte('price', filters.priceMin);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      return { listings: filterDemoListings(filters), error: null };
    }

    return { listings: data || [], error: null };
  } catch {
    return { listings: filterDemoListings(filters), error: null };
  }
}

export async function getListing(id: string) {
  try {
    if (!(await isSupabaseReachable())) {
      const demo = DEMO_LISTINGS.find((l) => l.id === id) || null;
      return { listing: demo, error: demo ? null : 'Listing not found' };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('listings')
      .select(`
        *,
        profiles!listings_user_id_fkey (
          full_name,
          university_email,
          campus_location,
          phone_number,
          is_verified
        ),
        categories!listings_category_id_fkey (
          name,
          slug
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      const demo = DEMO_LISTINGS.find((l) => l.id === id) || null;
      if (demo) return { listing: demo, error: null };
      return { listing: null, error: error.message || 'Failed to fetch listing' };
    }

    // Increment view count asynchronously (non-blocking)
    void supabase.rpc('increment_listing_views', { p_listing_id: id });

    return { listing: data, error: null };
  } catch {
    const demo = DEMO_LISTINGS.find((l) => l.id === id) || null;
    return { listing: demo, error: demo ? null : 'Database connection unavailable' };
  }
}

export async function updateListingStatus(listingId: string, status: ListingStatus) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'You must be logged in' };
  }

  const { data: listing } = await supabase
    .from('listings')
    .select('user_id')
    .eq('id', listingId)
    .single();

  if (!listing || listing.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  const { error } = await supabase
    .from('listings')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', listingId);

  if (error) {
    console.error('Error updating listing status:', error);
    return { success: false, error: 'Failed to update listing status' };
  }

  revalidatePath('/');
  revalidatePath(`/listings/${listingId}`);
  revalidatePath('/browse');
  revalidatePath('/swap');
  revalidatePath('/buy-free');
  revalidatePath('/impact');
  revalidatePath('/listings/mine');
  revalidatePath('/profile');
  revalidatePath('/chat');
  return { success: true };
}

export async function markListingCompleted(listingId: string) {
  return updateListingStatus(listingId, 'COMPLETED');
}

export async function deleteListing(listingId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'You must be logged in' };
  }

  const { data: listing } = await supabase
    .from('listings')
    .select('user_id')
    .eq('id', listingId)
    .single();

  if (!listing || listing.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  const { error } = await supabase.from('listings').delete().eq('id', listingId);

  if (error) {
    console.error('Error deleting listing:', error);
    return { success: false, error: 'Failed to delete listing' };
  }

  revalidatePath('/');
  revalidatePath('/browse');
  revalidatePath('/swap');
  revalidatePath('/buy-free');
  revalidatePath('/listings/mine');
  revalidatePath('/profile');
  return { success: true };
}

export async function reportListing(listingId: string, reason: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Please sign in to report a listing.' };
  }

  const trimmed = reason.trim();
  if (trimmed.length < 5) {
    return { success: false, error: 'Please provide a brief reason (at least 5 characters).' };
  }

  const { error } = await supabase.from('listing_reports').insert({
    listing_id: listingId,
    reporter_id: user.id,
    reason: trimmed,
    status: 'PENDING',
  });

  if (error) {
    console.error('Error reporting listing:', error);
    return { success: false, error: 'Failed to submit report. Please try again.' };
  }

  revalidatePath('/admin/listings');
  return { success: true };
}
