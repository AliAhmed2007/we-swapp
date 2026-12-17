'use client';

import { useState } from 'react';

interface ListingGalleryProps {
  images: string[];
  title: string;
}

export function ListingGallery({ images, title }: ListingGalleryProps) {
  const safeImages = images.length > 0 ? images : ['/placeholder-image.svg'];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImages[activeIndex] || '/placeholder-image.svg'}
          alt={title}
          className="w-full h-full object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square rounded-lg overflow-hidden bg-muted border-2 transition-all ${
                activeIndex === idx
                  ? 'border-primary ring-2 ring-primary/30'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
