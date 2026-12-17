'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Menu, X, MessageCircle, Shield, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { UserNav } from './user-nav';
import type { User } from '@supabase/supabase-js';

interface NavbarClientProps {
  user: User | null;
  isAdmin?: boolean;
  navLinks: Array<{ href: string; label: string }>;
}

export function NavbarClient({ user, isAdmin = false, navLinks }: NavbarClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isActiveLink = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setSearchQuery('');
    if (trimmed) {
      router.push(`/browse?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/browse');
    }
  };

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center gap-1">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'px-3.5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              isActiveLink(link.href)
                ? 'text-[#10d08a] bg-[#10d08a]/15 ring-1 ring-[#10d08a]/30'
                : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Desktop Actions */}
      <div className="hidden md:flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-emerald-100/80 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors"
          aria-label="Quick search"
        >
          <Search className="w-4 h-4 text-[#10d08a]" />
          <span className="hidden lg:inline">Search...</span>
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono bg-[#061c17]/80 text-emerald-200 border border-white/15 rounded">
            Ctrl K
          </kbd>
        </button>

        {user && (
          <>
            <Link
              href="/chat"
              className={cn(
                'p-2 rounded-lg transition-colors',
                isActiveLink('/chat')
                  ? 'text-[#10d08a] bg-[#10d08a]/15'
                  : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
              )}
              title="Messages"
              aria-label="Messages"
            >
              <MessageCircle className="w-5 h-5" />
            </Link>

            <Link
              href={ROUTES.LISTINGS_CREATE}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#061c17] bg-gradient-to-r from-[#10d08a] to-[#34d399] rounded-lg hover:brightness-110 transition-all shadow-md shadow-emerald-950/40"
            >
              <Plus className="h-4 w-4" />
              List an Item
            </Link>
          </>
        )}

        <UserNav user={user} isAdmin={isAdmin} />
      </div>

      {/* Mobile Actions */}
      <div className="flex md:hidden items-center gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="p-2 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="p-2 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle mobile menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 md:hidden py-4 border-b border-emerald-400/15 bg-[#061c17]/98 backdrop-blur-xl shadow-2xl">
          <div className="container mx-auto px-4 flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                  isActiveLink(link.href)
                    ? 'text-[#10d08a] bg-[#10d08a]/15'
                    : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
                )}
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <>
                <div className="border-t border-white/10 my-2" />
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-emerald-100/80 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  My Profile
                </Link>
                <Link
                  href="/listings/mine"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-emerald-100/80 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  My Listings
                </Link>
                <Link
                  href="/chat"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-emerald-100/80 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  Messages
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2.5 text-sm font-medium text-[#10d08a] hover:bg-[#10d08a]/15 rounded-lg flex items-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    Admin Console
                  </Link>
                )}
                <Link
                  href={ROUTES.LISTINGS_CREATE}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#061c17] bg-gradient-to-r from-[#10d08a] to-[#34d399] rounded-lg hover:brightness-110 transition-all shadow-sm mt-2"
                >
                  <Plus className="h-4 w-4" />
                  List an Item
                </Link>
              </>
            ) : (
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-white border border-white/20 rounded-lg hover:bg-white/10"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-[#061c17] bg-gradient-to-r from-[#10d08a] to-[#34d399] rounded-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ctrl+K Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] bg-[#041410]/70 backdrop-blur-md flex items-start justify-center pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-card border border-emerald-200 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="w-5 h-5 text-primary-emerald flex-shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search textbooks, calculators, dorm lamps..."
                className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-base"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground hover:text-foreground"
              >
                ESC
              </button>
            </form>
            <div className="p-3 space-y-1 text-sm">
              <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Quick Links
              </p>
              <button
                type="button"
                onClick={() => { setSearchOpen(false); router.push('/swap'); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-left transition-colors"
              >
                <span>🔁 Browse Swap Hub</span>
                <ArrowRight className="w-4 h-4 text-primary-emerald" />
              </button>
              <button
                type="button"
                onClick={() => { setSearchOpen(false); router.push('/buy-free?priceMax=0'); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-left transition-colors"
              >
                <span>🎁 Free Campus Donations</span>
                <ArrowRight className="w-4 h-4 text-primary-emerald" />
              </button>
              <button
                type="button"
                onClick={() => { setSearchOpen(false); router.push('/impact'); }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-left transition-colors"
              >
                <span>🌱 Sustainability Impact Dashboard</span>
                <ArrowRight className="w-4 h-4 text-primary-emerald" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
