import { LoaderCircle } from 'lucide-react';

export default function Loader({ label = 'Loading...', compact = false }) {
  return (
    <div
      aria-live="polite"
      className={`flex items-center justify-center gap-3 text-sm text-slate-500 ${
        compact ? 'py-8' : 'min-h-64 py-12'
      }`}
      role="status"
    >
      <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-brand-600" />
      <span>{label}</span>
    </div>
  );
}
