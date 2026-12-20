'use client';

import { useActionState } from 'react';
import { subscribe, type SignupState } from '@/app/actions';

const ERRORS: Record<string, string> = {
  email: 'Enter an email address like name@example.com.',
  consent: 'Please tick the box so we can send you updates.',
  lists: 'Choose at least one topic.',
  too_many: 'Too many sign-ups from here. Please try again in an hour.',
  form: 'We could not sign you up. Please try again.',
  failed: 'We could not sign you up. Please try again.',
};

/** Email updates sign-up. The CMS sends a confirmation email before anything else. */
export function Newsletter() {
  const [state, action, pending] = useActionState<SignupState, FormData>(subscribe, { status: 'idle', error: '' });
  const err = state.error && (ERRORS[state.error] ?? ERRORS.failed);
  return (
    <div className="newsletter">
      <strong>Get email updates</strong>
      {state.status === 'sent' ? (
        <p role="status">Thank you. Check your inbox and confirm your email to start getting updates.</p>
      ) : (
        <form action={action} noValidate>
          <p className="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></p>
          <label htmlFor="nl-email">Email</label>
          {err && <span className="field-error" id="nl-email-err">{err}</span>}
          <span className="inline-form">
            <input id="nl-email" name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={err ? true : undefined} aria-describedby={err ? 'nl-email-err' : undefined} />
            <button className="button" type="submit" disabled={pending}>Sign up</button>
          </span>
          <label className="consent"><input type="checkbox" name="consent" value="1" required /> Send me news by email. I can unsubscribe with one click.</label>
        </form>
      )}
    </div>
  );
}
