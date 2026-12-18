'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bookmark, Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { CAMPUS_MEETUP_ZONES } from '@/lib/constants';
import { saveSearch } from '@/features/profile/actions';
import type { CategoryRecord } from '../actions';
import type { Database } from '@/types/database.types';

type ListingType = Database['public']['Enums']['listing_type'];

const LISTING_TYPES = [
  { value: '', label: 'All' },
  { value: 'SELL', label: '🏷️ For Sale' },
  { value: 'DONATE', label: '🎁 Free' },
  { value: 'SWAP', label: '🔁 Swap' },
];

const CONDITIONS = [
  { value: '', label: 'Any Condition' },
  { value: 'NEW', label: 'Brand New' },
  { value: 'LIKE_NEW', label: 'Like New' },
  { value: 'GOOD', label: 'Good' },
  { value: 'USED', label: 'Used' },
];

interface ListingFiltersProps {
  categories: CategoryRecord[];
  basePath?: string;
  hideTypeFilter?: boolean;
  showReverseSwapFilter?: boolean;
  showPriceRange?: boolean;
  isAuthenticated?: boolean;
}

export function ListingFilters({
  categories,
  basePath = '/browse',
  hideTypeFilter = false,
  showReverseSwapFilter = false,
  showPriceRange = false,
  isAuthenticated = false,
}: ListingFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentType = searchParams.get('type') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentCondition = searchParams.get('condition') || '';
  const currentSpot = searchParams.get('spot') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentSwapSearch = searchParams.get('swapSearch') || '';
  const currentPriceMax = searchParams.get('priceMax') || '';

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [swapInput, setSwapInput] = useState(currentSwapSearch);
  const [priceInput, setPriceInput] = useState(currentPriceMax);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const updateFilters = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates: Record<string, string> = { search: searchInput.trim() };
    if (showReverseSwapFilter) updates.swapSearch = swapInput.trim();
    if (showPriceRange) updates.priceMax = priceInput.trim();
    updateFilters(updates);
  };

  const hasActiveFilters = Boolean(
    currentType ||
      currentCategory ||
      currentCondition ||
      currentSpot ||
      currentSearch ||
      currentSwapSearch ||
      currentPriceMax
  );

  const handleSaveSearch = async () => {
    setSaving(true);
    setSavedNotice(null);
    const catName = categories.find((c) => String(c.id) === currentCategory)?.name;
    const parts = [
      currentSearch && `"${currentSearch}"`,
      currentSwapSearch && `Wants "${currentSwapSearch}"`,
      currentType || (basePath === '/swap' ? 'SWAP' : ''),
      catName,
      currentPriceMax && (currentPriceMax === '0' ? 'Free Only' : `Up to ${currentPriceMax} EGP`),
    ].filter(Boolean);

    const label = parts.join(' • ') || 'Campus Listings';
    const result = await saveSearch({
      label,
      query: currentSearch || currentSwapSearch || null,
      listingType: (currentType as ListingType) || (basePath === '/swap' ? 'SWAP' : null),
      categoryId: currentCategory ? parseInt(currentCategory, 10) : null,
      maxPrice: currentPriceMax ? parseFloat(currentPriceMax) : null,
    });

    setSaving(false);
    if (result.success) {
      setSavedNotice('Search saved to your profile!');
      setTimeout(() => setSavedNotice(null), 3000);
    } else {
      setSavedNotice(result.error || 'Could not save search.');
    }
  };

  return (
    <div className="space-y-5 bg-card border border-border rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <SlidersHorizontal className="w-4 h-4 text-primary-emerald" />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setSwapInput('');
              setPriceInput('');
              router.push(basePath);
            }}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Text Search Form */}
      <form onSubmit={handleTextSubmit} className="space-y-3">
        <div>
          <label htmlFor="filter-search" className="block text-xs font-medium text-muted-foreground mb-1.5">
            Keyword Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="filter-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Title or description..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Reverse Swap Wishlist Filter */}
        {showReverseSwapFilter && (
          <div>
            <label htmlFor="filter-swap-search" className="block text-xs font-medium text-blue-700 mb-1.5">
              🔁 Reverse Swap Filter (What they want)
            </label>
            <input
              id="filter-swap-search"
              type="text"
              value={swapInput}
              onChange={(e) => setSwapInput(e.target.value)}
              placeholder="e.g., Calculator, Physics 101..."
              className="w-full px-3 py-2 text-sm border border-blue-200 rounded-lg bg-blue-50/40 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Type an item you own to find students looking for it.
            </p>
          </div>
        )}

        {/* Custom Max Price */}
        {showPriceRange && (
          <div>
            <label htmlFor="filter-price-max" className="block text-xs font-medium text-muted-foreground mb-1.5">
              Max Price (EGP)
            </label>
            <input
              id="filter-price-max"
              type="number"
              min="0"
              step="1"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              placeholder="e.g., 200 (0 = Free only)"
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}

        <button
          type="submit"
          className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          Apply Search
        </button>
      </form>

      {/* Type Filter */}
      {!hideTypeFilter && (
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-2">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {LISTING_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => updateFilters({ type: type.value })}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                  currentType === type.value
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-muted hover:bg-muted/80 text-foreground'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div>
        <label htmlFor="filter-category" className="block text-xs font-medium text-muted-foreground mb-1.5">
          Category
        </label>
        <select
          id="filter-category"
          value={currentCategory}
          onChange={(e) => updateFilters({ category: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={String(cat.id)}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Condition Filter */}
      <div>
        <label htmlFor="filter-condition" className="block text-xs font-medium text-muted-foreground mb-1.5">
          Condition
        </label>
        <select
          id="filter-condition"
          value={currentCondition}
          onChange={(e) => updateFilters({ condition: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {CONDITIONS.map((cond) => (
            <option key={cond.value} value={cond.value}>
              {cond.label}
            </option>
          ))}
        </select>
      </div>

      {/* Campus Meetup Spot Filter */}
      <div>
        <label htmlFor="filter-spot" className="block text-xs font-medium text-muted-foreground mb-1.5">
          Campus Pickup Zone
        </label>
        <select
          id="filter-spot"
          value={currentSpot}
          onChange={(e) => updateFilters({ spot: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Campus Zones</option>
          {CAMPUS_MEETUP_ZONES.map((zone) => (
            <option key={zone.id} value={zone.name}>
              {zone.name}
            </option>
          ))}
        </select>
      </div>

      {/* Save Search Button */}
      {isAuthenticated && hasActiveFilters && (
        <div className="pt-2 border-t border-border">
          <button
            type="button"
            onClick={handleSaveSearch}
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-primary/40 text-primary-emerald bg-primary/5 hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            {saving ? 'Saving...' : savedNotice || 'Save This Search Alert'}
          </button>
        </div>
      )}
    </div>
  );
}
