'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2, ExternalLink, Bell } from 'lucide-react';
import { deleteSavedSearch } from '../actions';
import type { Database } from '@/types/database.types';

type SavedSearchRow = Database['public']['Tables']['saved_searches']['Row'] & {
  categories: { name: string } | null;
};

interface SavedSearchesListProps {
  initialSearches: SavedSearchRow[];
}

export function SavedSearchesList({ initialSearches }: SavedSearchesListProps) {
  const [searches, setSearches] = useState(initialSearches);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const buildUrl = (s: SavedSearchRow) => {
    const params = new URLSearchParams();
    if (s.query) params.set('search', s.query);
    if (s.listing_type) params.set('type', s.listing_type);
    if (s.category_id) params.set('category', String(s.category_id));
    if (s.max_price !== null) params.set('priceMax', String(s.max_price));

    const base = s.listing_type === 'SWAP' ? '/swap' : s.max_price !== null ? '/buy-free' : '/browse';
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const res = await deleteSavedSearch(id);
    setDeletingId(null);
    if (res.success) {
      setSearches((prev) => prev.filter((item) => item.id !== id));
    }
  };

  if (searches.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p>No saved searches yet.</p>
        <p className="text-xs mt-1">
          Apply filters on Browse, Swap Hub, or Buy &amp; Free and click &quot;Save This Search Alert&quot;.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {searches.map((search) => (
        <div
          key={search.id}
          className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-background"
        >
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{search.label}</p>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mt-0.5">
              {search.listing_type && <span>Type: {search.listing_type}</span>}
              {search.categories?.name && <span>Category: {search.categories.name}</span>}
              {search.max_price !== null && (
                <span>{search.max_price === 0 ? 'Free Only' : `Max ${search.max_price} EGP`}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Link
              href={buildUrl(search)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary-emerald hover:bg-primary/20 rounded-lg transition-colors"
            >
              Run
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(search.id)}
              disabled={deletingId === search.id}
              className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-muted transition-colors"
              aria-label="Delete saved search"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
