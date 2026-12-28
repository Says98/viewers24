import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

const DEFAULT_LIMIT_OPTIONS = [6, 9, 12, 24];

export const PaginationBar = ({
  pagination,
  page,
  limit,
  onPageChange,
  onLimitChange,
  isLoading = false,
  limitOptions = DEFAULT_LIMIT_OPTIONS,
  showLimitSelector = true,
  variant = 'default',
  itemLabel = 'events'
}) => {
  if (!pagination || pagination.total === 0) {
    return null;
  }

  const isPublic = variant === 'public';

  // Public site: only show page controls when there is more than one page
  if (isPublic && pagination.totalPages <= 1) {
    return null;
  }

  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
    .filter((p) =>
      p === 1 ||
      p === pagination.totalPages ||
      Math.abs(p - pagination.page) <= 1
    );

  const buttonClass = isPublic
    ? 'p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:border-gold-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
    : 'p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed';

  const activePageClass = isPublic
    ? 'bg-gold-btn text-white border-gold-600 shadow-sm'
    : 'bg-gold-btn text-white border-gold-600';

  const controls = (
    <div className="flex items-center gap-1">
      {!isPublic && (
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={!pagination.hasPrevPage || isLoading}
          className={buttonClass}
          aria-label="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={!pagination.hasPrevPage || isLoading}
        className={buttonClass}
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="hidden sm:flex items-center gap-1 px-1">
        {pageNumbers.map((p, index) => {
          const prev = pageNumbers[index - 1];
          const showEllipsis = prev && p - prev > 1;

          return (
            <React.Fragment key={p}>
              {showEllipsis && (
                <span className="px-2 text-xs font-bold text-slate-400">…</span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(p)}
                disabled={isLoading}
                className={`min-w-[2.25rem] px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                  pagination.page === p
                    ? activePageClass
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-amber-50'
                }`}
              >
                {p}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      <span className="sm:hidden px-2 text-xs font-bold text-slate-600">
        {pagination.page} / {pagination.totalPages}
      </span>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={!pagination.hasNextPage || isLoading}
        className={buttonClass}
        aria-label="Next page"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {!isPublic && (
        <button
          type="button"
          onClick={() => onPageChange(pagination.totalPages)}
          disabled={!pagination.hasNextPage || isLoading}
          className={buttonClass}
          aria-label="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  if (isPublic) {
    return (
      <nav className="flex justify-center pt-8" aria-label="Pagination">
        {controls}
      </nav>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
        <div>
          Showing{' '}
          <span className="font-extrabold text-slate-900">{start}</span>
          {' '}to{' '}
          <span className="font-extrabold text-slate-900">{end}</span>
          {' '}of{' '}
          <span className="font-extrabold text-slate-900">{pagination.total}</span>
          {' '}{itemLabel}
        </div>

        {showLimitSelector && onLimitChange && (
          <div className="flex items-center gap-2">
            <label htmlFor="pagination-limit" className="text-slate-500 font-bold">
              Per page:
            </label>
            <select
              id="pagination-limit"
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              disabled={isLoading}
              className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold focus:outline-none focus:border-gold-500 shadow-sm disabled:opacity-60"
            >
              {limitOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && controls}
    </div>
  );
};
