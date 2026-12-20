'use server';

import { createSource } from '@/lib/source';

export interface SignupState { status: 'idle' | 'sent' | 'error'; error: string }

/** Email updates sign-up: the CMS stores it and sends the confirmation email (double opt-in). */
export async function subscribe(_prev: SignupState, form: FormData): Promise<SignupState> {
  const email = String(form.get('email') ?? '').trim().slice(0, 190);
  if (String(form.get('website') ?? '') !== '') return { status: 'sent', error: '' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: 'error', error: 'email' };
  if (form.get('consent') !== '1') return { status: 'error', error: 'consent' };
  const lists = form.getAll('lists').map(String).filter((l) => /^[a-z0-9_-]{1,40}$/.test(l));
  const result = await createSource().subscribe(email, lists.length ? lists : ['news']);
  if (result.ok) return { status: 'sent', error: '' };
  return { status: 'error', error: Object.keys(result.errors)[0] ?? 'failed' };
}
