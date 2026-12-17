'use client';

import { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { updateMyProfile } from '../actions';
import { CAMPUS_MEETUP_ZONES } from '@/lib/constants';
import type { Database } from '@/types/database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

interface ProfileFormProps {
  profile: ProfileRow;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateMyProfile(formData);
    setSaving(false);

    if (res.success) {
      setStatus({ type: 'success', text: 'Profile updated successfully!' });
    } else {
      setStatus({ type: 'error', text: res.error || 'Could not save profile.' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status && (
        <div
          className={`p-3 rounded-lg text-sm flex items-center gap-2 ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-destructive/10 text-destructive border border-destructive/20'
          }`}
        >
          {status.type === 'success' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
          {status.text}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium mb-1.5">
            Full Name *
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            defaultValue={profile.full_name}
            className="w-full px-3.5 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label htmlFor="phone_number" className="block text-sm font-medium mb-1.5">
            WhatsApp Phone Number (optional)
          </label>
          <input
            id="phone_number"
            name="phone_number"
            type="tel"
            defaultValue={profile.phone_number || ''}
            placeholder="+1 555 123 4567"
            className="w-full px-3.5 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-[11px] text-muted-foreground mt-1">
            Enables one-click WhatsApp handshakes on your listings.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="campus_location" className="block text-sm font-medium mb-1.5">
          Preferred Campus Meetup Spot
        </label>
        <select
          id="campus_location"
          name="campus_location"
          defaultValue={profile.campus_location || ''}
          className="w-full px-3.5 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select a default campus spot</option>
          {CAMPUS_MEETUP_ZONES.map((zone) => (
            <option key={zone.id} value={zone.name}>
              {zone.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium mb-1.5">
          Short Bio / Major (optional)
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={300}
          defaultValue={profile.bio || ''}
          placeholder="e.g., Computer Science Junior • Usually around Engineering Hall"
          className="w-full px-3.5 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
