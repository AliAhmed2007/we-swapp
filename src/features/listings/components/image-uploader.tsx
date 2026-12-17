'use client';

import { useState, useCallback } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { MAX_IMAGE_SIZE_BYTES, ACCEPTED_IMAGE_TYPES } from '@/lib/constants';

interface ImageUploaderProps {
  onImagesChange: (urls: string[]) => void;
  initialImages?: string[];
  maxImages?: number;
}

export function ImageUploader({
  onImagesChange,
  initialImages = [],
  maxImages = 5,
}: ImageUploaderProps) {
  const [images, setImages] = useState<string[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadImage = useCallback(async (file: File) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(`Unsupported file type: ${file.name}. Use JPG, PNG, or WEBP.`);
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error(`${file.name} exceeds the 5MB size limit.`);
    }

    const supabase = createClient();
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `listings/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('listing-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const {
      data: { publicUrl },
    } = supabase.storage.from('listing-images').getPublicUrl(filePath);

    return publicUrl;
  }, []);

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setError(null);

    if (images.length + files.length > maxImages) {
      setError(`You can upload up to ${maxImages} images total.`);
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls = await Promise.all(files.map((file) => uploadImage(file)));
      const newImages = [...images, ...uploadedUrls];
      setImages(newImages);
      onImagesChange(newImages);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to upload images. Please try again.';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    await processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading || images.length >= maxImages) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onImagesChange(newImages);
  };

  const setAsCover = (index: number) => {
    if (index === 0) return;
    const selected = images[index];
    const rest = images.filter((_, i) => i !== index);
    const reordered = [selected, ...rest];
    setImages(reordered);
    onImagesChange(reordered);
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor="image-upload"
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
          dragActive
            ? 'border-primary bg-primary/10'
            : uploading
            ? 'border-muted bg-muted/20'
            : 'border-border hover:bg-muted/50'
        }`}
      >
        {uploading ? (
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Uploading photos...</p>
          </div>
        ) : (
          <div className="text-center px-4">
            <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              Drag &amp; drop or click to upload ({images.length}/{maxImages})
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              PNG, JPG, WEBP up to 5MB each
            </p>
          </div>
        )}
        <input
          id="image-upload"
          type="file"
          className="hidden"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          multiple
          onChange={handleFileChange}
          disabled={uploading || images.length >= maxImages}
        />
      </label>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          {error}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {images.map((url, index) => (
            <div key={`${url}-${index}`} className="relative group aspect-square rounded-lg overflow-hidden border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Upload ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1.5 right-1.5 p-1 bg-destructive text-white rounded-full opacity-90 hover:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {index === 0 ? (
                <div className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-primary text-primary-foreground text-[11px] font-semibold rounded">
                  Cover
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAsCover(index)}
                  className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-black/65 text-white text-[11px] rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                >
                  <ImageIcon className="w-3 h-3" />
                  Set Cover
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
