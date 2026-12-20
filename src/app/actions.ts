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

export interface CmsFormState { status: 'idle' | 'sent' | 'error'; errors: Record<string, string>; message: string; values: Record<string, string> }

/** A CMS form placed on a facility, program or board page. The CMS validates, stores, routes and emails it. */
export async function sendCmsForm(_prev: CmsFormState, form: FormData): Promise<CmsFormState> {
  const id = String(form.get('_form') ?? '');
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value !== 'string' || key.startsWith('_') || key.startsWith('$') || key === 'website' || !/^[a-z0-9_]{1,64}$/.test(key)) continue;
    values[key] = values[key] ? `${values[key]}, ${value.slice(0, 5000)}` : value.slice(0, 5000);
  }
  if (String(form.get('website') ?? '') !== '') return { status: 'sent', errors: {}, message: '', values: {} };
  if (!/^\d+$/.test(id)) return { status: 'error', errors: { form: 'failed' }, message: '', values };
  const result = await createSource().submitForm(id, values);
  if (result.ok) return { status: 'sent', errors: {}, message: result.message ?? '', values: {} };
  return { status: 'error', errors: result.errors, message: '', values };
}
