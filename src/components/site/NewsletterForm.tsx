'use client';

import { useState } from 'react';
import { Loader2, Mail } from 'lucide-react';

export function NewsletterForm({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState('error');
        setMessage(data.error ?? 'ثبت ایمیل ممکن نشد.');
        return;
      }
      setState('done');
      setMessage('عضویت شما ثبت شد. از این پس خبرنامه آرومیست را دریافت می‌کنید.');
      setEmail('');
    } catch {
      setState('error');
      setMessage('خطای شبکه. لطفاً دوباره تلاش کنید.');
    }
  };

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex items-center gap-2 rounded-full border p-1.5 ${
          tone === 'dark' ? 'border-white/20 bg-white/10' : 'border-brand-line bg-white'
        }`}
      >
        <span className="ps-3 text-brand-muted">
          <Mail className="size-4" />
        </span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ایمیل خود را وارد کنید"
          aria-label="ایمیل برای عضویت در خبرنامه"
          className={`w-full bg-transparent text-sm outline-none ${
            tone === 'dark' ? 'text-white placeholder:text-white/50' : 'placeholder:text-[#B3AEA6]'
          }`}
          dir="ltr"
        />
        <button
          type="submit"
          disabled={state === 'loading'}
          className="btn btn-primary shrink-0 px-4 py-2 text-xs"
        >
          {state === 'loading' ? <Loader2 className="size-3.5 animate-spin" /> : 'عضویت'}
        </button>
      </div>
      {message && (
        <p
          className={`mt-2 text-[11px] ${
            state === 'error' ? 'text-brand-red' : tone === 'dark' ? 'text-white/80' : 'text-brand-green'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
