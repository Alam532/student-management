import { ArrowRight, BookOpenCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RouteSetupPage({ title, description, links = [] }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <BookOpenCheck aria-hidden="true" className="h-6 w-6" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-600">
          Student Management System
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-3 leading-7 text-slate-600">{description}</p>
        {links.length > 0 && (
          <nav aria-label="Available pages" className="mt-7 flex flex-wrap gap-3">
            {links.map(({ label, to }) => (
              <Link
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
                key={to}
                to={to}
              >
                {label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
