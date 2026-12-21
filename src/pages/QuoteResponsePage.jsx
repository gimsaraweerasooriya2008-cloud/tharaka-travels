import { useEffect, useState } from 'react';
import axios from 'axios';

export default function QuoteResponsePage() {
  const [state, setState] = useState({ loading: true, message: '', error: false });

  useEffect(() => {
    let redirectTimer;
    const parts = window.location.pathname.split('/').filter(Boolean);
    const reference = decodeURIComponent(parts[1] || '');
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const decision = params.get('decision');

    if (!reference || !token || !['confirm', 'decline'].includes(decision)) {
      setState({ loading: false, message: 'This quotation response link is invalid.', error: true });
      return undefined;
    }

    axios.post(
      `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'}/bookings/${encodeURIComponent(reference)}/quote-response`,
      { token, decision }
    ).then((response) => {
      setState({
        loading: false,
        message: response.data?.message || (decision === 'confirm' ? 'Your booking has been confirmed.' : 'You have declined this quotation.'),
        error: false
      });
      redirectTimer = window.setTimeout(() => window.location.assign('/'), 3500);
    }).catch((error) => {
      setState({
        loading: false,
        message: error.response?.data?.message || 'We could not process your response. This link may have expired or already been used.',
        error: true
      });
    });

    return () => {
      if (redirectTimer) window.clearTimeout(redirectTimer);
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xl">
        <img src="/tharaka-travels-logo.webp" alt="THARAKA TRAVELS" className="mx-auto mb-7 h-12 w-auto" />
        {state.loading ? (
          <>
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-[#C9A227]/20 border-t-[#C9A227]" />
            <h1 className="text-xl font-bold text-slate-800">Processing your response…</h1>
          </>
        ) : (
          <>
            <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${state.error ? 'bg-rose-100 text-rose-600' : 'bg-green-100 text-green-700'}`}>
              {state.error ? '!' : '✓'}
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">THARAKA TRAVELS</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">{state.message}</p>
            {!state.error && <p className="mt-2 text-xs text-slate-400">You will be redirected to the website shortly.</p>}
            <a href="/" className="mt-7 inline-flex rounded-lg bg-[#C9A227] px-7 py-3.5 text-base font-extrabold text-white">Back to website</a>
          </>
        )}
      </section>
    </main>
  );
}
