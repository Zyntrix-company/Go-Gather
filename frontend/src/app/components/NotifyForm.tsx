import React, { useState } from 'react';
import { useInertUntilHydrated } from '../lib/useHydrated';

/** "Tell me when it's out" form, shown until a store URL is configured. Uses the contact API. */
export function NotifyForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const inertUntilHydrated = useInertUntilHydrated();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The API requires all five fields; only the email comes from the visitor.
        body: JSON.stringify({
          name: 'Website visitor',
          email,
          subject: 'Notify me when the app is available',
          country: 'Not provided',
          message: 'Sent from the download section of the website.',
        }),
      });
      if (!res.ok) throw new Error();
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <p role="status" className="font-semibold text-teal-700">
        Thanks! We'll email you when GatherrGo is ready to download.
      </p>
    );
  }

  return (
    <form {...inertUntilHydrated} onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="notify-email" className="sr-only">Email address</label>
        <input
          id="notify-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="flex-1 min-w-0 px-4 py-4 rounded-xl bg-white border border-teal-100 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all outline-none text-slate-700 placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="px-8 py-4 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white font-bold transition-all shadow-[0_4px_14px_0_rgba(20,184,166,0.39)] hover:-translate-y-1"
        >
          {status === 'sending' ? 'Sending...' : 'Notify me'}
        </button>
      </div>
      {status === 'error' && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          Something went wrong. Please try again, or email Hello@GatherrGo.com.
        </p>
      )}
    </form>
  );
}
