'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Shield, User as UserIcon, Package, MessageCircle, LogOut } from 'lucide-react';
import { signOut } from '@/features/auth/actions';
import type { User } from '@supabase/supabase-js';

interface UserNavProps {
  user: User | null;
  isAdmin?: boolean;
}

export function UserNav({ user, isAdmin = false }: UserNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="px-4 py-2 text-sm font-medium text-emerald-100/90 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          className="px-4 py-2 text-sm font-semibold text-[#061c17] bg-gradient-to-r from-[#10d08a] to-[#34d399] rounded-lg hover:brightness-110 transition-all shadow-md shadow-emerald-950/40"
        >
          Sign Up
        </Link>
      </div>
    );
  }

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors ring-1 ring-emerald-400/30"
        aria-label="User menu"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10d08a] to-[#009f6b] flex items-center justify-center text-[#061c17] text-sm font-bold">
          {initials}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 bg-card border border-border rounded-xl shadow-2xl py-1.5 z-50 text-foreground">
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              {isAdmin && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-colors"
            >
              <UserIcon className="w-4 h-4 text-muted-foreground" />
              My Profile
            </Link>

            <Link
              href="/listings/mine"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-colors"
            >
              <Package className="w-4 h-4 text-muted-foreground" />
              My Listings
            </Link>

            <Link
              href="/chat"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-muted transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-muted-foreground" />
              Messages
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-primary-emerald hover:bg-emerald-50 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Admin Console
              </Link>
            )}
          </div>

          <div className="border-t border-border my-1" />

          <form action={signOut}>
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
