'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient, hasSupabaseAuthCookie } from '@/lib/supabase/server';
import { isSupabaseReachable } from '@/lib/supabase/health';

function formatAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('email address') && lower.includes('invalid')) {
    return 'Supabase blocked this email (short/common test addresses like name@gmail.com are rejected by Supabase anti-bounce rules). Please use your real email or a university email like yourname@university.edu.';
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Supabase free-tier email rate limit reached. For demo testing, turn OFF "Confirm email" in Supabase → Authentication → Providers → Email.';
  }
  if (lower.includes('fetch failed') || lower.includes('abort')) {
    return 'Temporary network hiccup connecting to Supabase. Please click submit once more.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email inbox first (or disable "Confirm email" in Supabase Auth settings for instant demo sign-in).';
  }
  return message;
}

export async function signUp(formData: FormData) {
  if (!(await isSupabaseReachable())) {
    return {
      error:
        'Database is currently offline. Start local Supabase (`npx supabase start`) or connect your Supabase Cloud URL in `.env.local`.',
    };
  }

  const email = ((formData.get('email') as string) || '').trim().toLowerCase();
  const password = (formData.get('password') as string) || '';
  const fullName = ((formData.get('full_name') as string) || '').trim();

  if (!email || !email.includes('@')) {
    return { error: 'Please enter a valid email address.' };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || email.split('@')[0],
          university_email: email,
        },
      },
    });

    if (error) {
      return { error: formatAuthError(error.message) };
    }

    // If Supabase has "Confirm email" enabled, session will be null until verified
    if (data.user && !data.session) {
      return {
        message:
          'Account created! Please check your email inbox to confirm your address before signing in.',
      };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error during sign up.';
    return { error: formatAuthError(msg) };
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signIn(formData: FormData) {
  if (!(await isSupabaseReachable())) {
    return {
      error:
        'Database is currently offline. Start local Supabase (`npx supabase start`) or connect your Supabase Cloud URL in `.env.local`.',
    };
  }

  const email = ((formData.get('email') as string) || '').trim().toLowerCase();
  const password = (formData.get('password') as string) || '';

  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: formatAuthError(error.message) };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error during sign in.';
    return { error: formatAuthError(msg) };
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signOut() {
  if (await isSupabaseReachable()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Proceed to clear redirect even on transient error
    }
  }
  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function getUser() {
  try {
    if (!(await hasSupabaseAuthCookie()) || !(await isSupabaseReachable())) {
      return null;
    }
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}
