'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageUploader } from './image-uploader';
import { createListing, updateListing, type CategoryRecord } from '../actions';
import { CAMPUS_MEETUP_ZONES, HANDOFF_TIME_SLOTS } from '@/lib/constants';
import type { Database } from '@/types/database.types';

type ListingRow = Database['public']['Tables']['listings']['Row'];

const CONDITIONS = [
  { value: 'NEW', label: 'Brand New', description: 'Never used, original packaging' },
  { value: 'LIKE_NEW', label: 'Like New', description: 'Minimal wear, excellent condition' },
  { value: 'GOOD', label: 'Good', description: 'Normal wear, fully functional' },
  { value: 'USED', label: 'Used', description: 'Visible wear, still functional' },
];

const LISTING_TYPES = [
  { value: 'SELL', label: 'Sell', icon: '💵', description: 'List for a price' },
  { value: 'DONATE', label: 'Donate', icon: '🎁', description: 'Give away for free' },
  { value: 'SWAP', label: 'Swap', icon: '🔁', description: 'Exchange for another item' },
] as const;

interface CreateListingFormProps {
  categories: CategoryRecord[];
  initialData?: ListingRow;
}

export function CreateListingForm({ categories, initialData }: CreateListingFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [listingType, setListingType] = useState<'SELL' | 'DONATE' | 'SWAP'>(
    initialData?.listing_type || 'SELL'
  );
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  // Parse existing campus_spot (supports "Library • 14:00" or "Library")
  const parseInitialSpotAndTime = (raw?: string) => {
    if (!raw) return { spot: CAMPUS_MEETUP_ZONES[0].name, time: '12:00' };
    const parts = raw.split(' • ');
    const spot = parts[0] || CAMPUS_MEETUP_ZONES[0].name;
    let time = '12:00';
    if (parts[1]) {
      const trimmed = parts[1].trim();
      if (HANDOFF_TIME_SLOTS.includes(trimmed)) {
        time = trimmed;
      } else {
        const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (match) {
          let hour = parseInt(match[1], 10);
          const min = match[2];
          const period = match[3].toUpperCase();
          if (period === 'PM' && hour !== 12) hour += 12;
          if (period === 'AM' && hour === 12) hour = 0;
          const converted = `${String(hour).padStart(2, '0')}:${min}`;
          if (HANDOFF_TIME_SLOTS.includes(converted)) {
            time = converted;
          }
        }
      }
    }
    return { spot, time };
  };

  const initialHandoff = parseInitialSpotAndTime(initialData?.campus_spot);
  const [handoffTime, setHandoffTime] = useState<string>(initialHandoff.time);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set('images', JSON.stringify(images));
    formData.set('listing_type', listingType);

    const spotOnly = ((formData.get('campus_spot') as string) || '').trim();
    if (spotOnly && handoffTime) {
      formData.set('campus_spot', `${spotOnly} • ${handoffTime}`);
    }

    const result = isEditing && initialData
      ? await updateListing(initialData.id, formData)
      : await createListing(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8 bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Images */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Photos</h2>
          <p className="text-sm text-muted-foreground">
            Add up to 5 photos. First photo will be the cover image (optional, a placeholder is used if skipped).
          </p>
        </div>
        <ImageUploader
          onImagesChange={setImages}
          initialImages={initialData?.images || []}
          maxImages={5}
        />
      </section>

      {/* Basic Info */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Basic Information</h2>

        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1.5">
            Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={100}
            defaultValue={initialData?.title || ''}
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="e.g., Stewart Calculus 8th Edition Textbook"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1.5">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            required
            minLength={10}
            rows={4}
            maxLength={1000}
            defaultValue={initialData?.description || ''}
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Describe the item's condition, features, course code, or any helpful details..."
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category_id" className="block text-sm font-medium mb-1.5">
              Category *
            </label>
            <select
              id="category_id"
              name="category_id"
              required
              defaultValue={initialData?.category_id ? String(initialData.category_id) : ''}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="condition" className="block text-sm font-medium mb-1.5">
              Condition *
            </label>
            <select
              id="condition"
              name="condition"
              required
              defaultValue={initialData?.condition || ''}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select condition</option>
              {CONDITIONS.map((cond) => (
                <option key={cond.value} value={cond.value}>
                  {cond.label} — {cond.description}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Transaction Type */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Transaction Intent</h2>

        <div className="grid sm:grid-cols-3 gap-3">
          {LISTING_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setListingType(type.value)}
              className={`flex flex-col items-center p-4 border-2 rounded-xl transition-all ${
                listingType === type.value
                  ? 'border-primary bg-primary/10 shadow-sm'
                  : 'border-border hover:border-primary/40 bg-background'
              }`}
            >
              <span className="text-2xl mb-1.5">{type.icon}</span>
              <span className="font-semibold text-sm">{type.label}</span>
              <span className="text-xs text-muted-foreground text-center mt-0.5">
                {type.description}
              </span>
            </button>
          ))}
        </div>

        {listingType === 'SELL' && (
          <div>
            <label htmlFor="price" className="block text-sm font-medium mb-1.5">
              Price (USD) *
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={initialData?.price ?? ''}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="25.00"
            />
          </div>
        )}

        {listingType === 'SWAP' && (
          <div>
            <label htmlFor="swap_preference" className="block text-sm font-medium mb-1.5">
              What are you looking to swap for? *
            </label>
            <input
              id="swap_preference"
              name="swap_preference"
              type="text"
              required
              maxLength={200}
              defaultValue={initialData?.swap_preference || ''}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Linear Algebra textbook or TI-84 calculator"
            />
          </div>
        )}

        {listingType === 'DONATE' && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            🎁 This item will be listed as <strong>Free ($0.00)</strong> with a Donation badge. Thank you for supporting fellow students!
            <input type="hidden" name="price" value="0" />
          </div>
        )}
      </section>

      {/* Meetup Location & Fixed Handoff Time */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Campus Handoff Details</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="campus_spot" className="block text-sm font-medium mb-1.5">
              Preferred Handoff Spot *
            </label>
            <select
              id="campus_spot"
              name="campus_spot"
              required
              defaultValue={initialHandoff.spot}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CAMPUS_MEETUP_ZONES.map((zone) => (
                <option key={zone.id} value={zone.name}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="handoff_time" className="block text-sm font-medium mb-1.5">
              Preferred Handoff Time (24h) *
            </label>
            <select
              id="handoff_time"
              name="handoff_time"
              required
              value={handoffTime}
              onChange={(e) => setHandoffTime(e.target.value)}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {HANDOFF_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Choose a verified campus location and a specific fixed time for your handoff.
        </p>
      </section>

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 px-6 py-3 border border-border rounded-xl font-medium hover:bg-muted transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-mint to-primary-emerald text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity shadow-sm"
        >
          {loading
            ? isEditing
              ? 'Saving Changes...'
              : 'Publishing...'
            : isEditing
            ? 'Save Changes'
            : 'Publish Listing'}
        </button>
      </div>
    </form>
  );
}
