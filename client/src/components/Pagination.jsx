import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, limit, total, totalPages, onPageChange, onLimitChange }) {
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const pageCount = Math.min(totalPages, 5);
  const firstPage = Math.max(1, Math.min(page - 2, totalPages - pageCount + 1));
  const pages = Array.from({ length: pageCount }, (_, index) => firstPage + index);

  return (
    <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
        <span>
          Showing <span className="font-medium text-slate-700">{firstItem}–{lastItem}</span> of{' '}
          <span className="font-medium text-slate-700">{total}</span>
        </span>
        <label className="flex items-center gap-2">
          Rows
          <select
            aria-label="Rows per page"
            className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            onChange={(event) => onLimitChange(Number(event.target.value))}
            value={limit}
          >
            {[10, 25, 50, 100].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="Student list pages" className="flex items-center gap-1">
        <button
          aria-label="Previous page"
          className="rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        {pages.map((pageNumber) => (
          <button
            aria-current={pageNumber === page ? 'page' : undefined}
            aria-label={`Page ${pageNumber}`}
            className={`h-9 min-w-9 rounded-md px-2 text-sm font-medium transition ${
              pageNumber === page
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            type="button"
          >
            {pageNumber}
          </button>
        ))}
        <button
          aria-label="Next page"
          className="rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
