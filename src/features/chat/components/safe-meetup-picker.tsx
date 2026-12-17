'use client';

import { useState } from 'react';
import { MapPin, X, Send } from 'lucide-react';
import { CAMPUS_MEETUP_ZONES, HANDOFF_TIME_SLOTS } from '@/lib/constants';

interface SafeMeetupPickerProps {
  defaultSpot?: string;
  onPropose: (message: string) => Promise<void>;
  disabled?: boolean;
}

export function SafeMeetupPicker({
  defaultSpot,
  onPropose,
  disabled = false,
}: SafeMeetupPickerProps) {
  const initialSpot = (defaultSpot || '').split(' • ')[0] || CAMPUS_MEETUP_ZONES[0].name;
  const [open, setOpen] = useState(false);
  const [spot, setSpot] = useState(initialSpot);
  const [time, setTime] = useState('12:00');
  const [sending, setSending] = useState(false);

  const handleSendProposal = async () => {
    setSending(true);
    await onPropose(
      `📍 Safe Meetup Proposal: Let's meet at ${spot} at ${time}. Does that work for you?`
    );
    setSending(false);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
        title="Propose a verified campus safe meetup spot"
      >
        <MapPin className="w-4 h-4 text-primary-emerald" />
        <span className="hidden sm:inline">Suggest Meetup</span>
      </button>

      {open && (
        <div className="absolute bottom-12 left-0 w-80 bg-card border border-border rounded-xl shadow-xl p-4 z-30 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Propose Safe Campus Meetup</h4>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-muted text-muted-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Handoff Spot
              </label>
              <select
                value={spot}
                onChange={(e) => setSpot(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-border rounded-lg bg-background"
              >
                {CAMPUS_MEETUP_ZONES.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Fixed Handoff Time (24h)
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-border rounded-lg bg-background"
              >
                {HANDOFF_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendProposal}
            disabled={sending || !time}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg hover:opacity-90 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {sending ? 'Sending...' : 'Send Meetup Proposal'}
          </button>
        </div>
      )}
    </div>
  );
}
