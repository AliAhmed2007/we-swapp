'use client';

import { motion } from 'framer-motion';
import { ListingCard, type ListingWithRelations } from './listing-card';
import { staggerContainerVariants, fadeInUpVariants } from '@/lib/animations';

interface ListingGridProps {
  listings: ListingWithRelations[];
  emptyMessage?: string;
}

export function ListingGrid({ listings, emptyMessage = 'No listings found' }: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <motion.div
        className="text-center py-16 bg-white border border-emerald-100 rounded-2xl shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <svg
          className="w-20 h-20 mx-auto mb-4 text-emerald-600/30"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
        <h3 className="text-xl font-semibold mb-2">{emptyMessage}</h3>
        <p className="text-muted-foreground">Try adjusting your filters or check back later</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
    >
      {listings.map((listing) => (
        <motion.div key={listing.id} variants={fadeInUpVariants}>
          <ListingCard listing={listing} />
        </motion.div>
      ))}
    </motion.div>
  );
}
