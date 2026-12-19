import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react';

export function LoadingStatus({ label = 'Loading your account...' }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 text-slate-600 shadow-sm">
        <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-brand-600" />
        <span>{label}</span>
      </div>
    </main>
  );
}

export function AuthErrorStatus({ message, onRetry }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section
        aria-live="polite"
        className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 shadow-sm"
      >
        <AlertCircle aria-hidden="true" className="mb-4 h-8 w-8 text-red-600" />
        <h1 className="text-lg font-semibold text-slate-900">Unable to verify your session</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
        <button
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          onClick={onRetry}
          type="button"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Try again
        </button>
      </section>
    </main>
  );
}
