import { FormEvent, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { EventSearchFilters } from '../hooks/useEvents';

const CATEGORIES = ['', 'concert', 'conference', 'sports', 'theatre'];

export function EventSearchBar({
  onSearch,
}: {
  onSearch: (filters: EventSearchFilters) => void;
}) {
  const [filters, setFilters] = useState<EventSearchFilters>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch({ ...filters });
  };

  const handleReset = () => {
    setFilters({});
    onSearch({});
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="search-name" className="block text-xs font-medium text-slate-600">
            Event Name
          </label>
          <input
            id="search-name"
            type="text"
            value={filters.name ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
            placeholder="Search by event name..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-venue" className="block text-xs font-medium text-slate-600">
            Venue
          </label>
          <input
            id="search-venue"
            type="text"
            value={filters.venue ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, venue: e.target.value }))}
            placeholder="Filter by venue..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="search-category" className="block text-xs font-medium text-slate-600">
            Category
          </label>
          <select
            id="search-category"
            aria-label="Category"
            value={filters.category ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize focus:border-indigo-500 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat || 'all'} value={cat}>
                {cat ? cat : 'All Categories'}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="block text-xs font-medium text-slate-600">
              Min Price ($)
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              value={filters.minPrice ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
              placeholder="0"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="block text-xs font-medium text-slate-600">
              Max Price ($)
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              value={filters.maxPrice ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
              placeholder="500"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="start-date" className="block text-xs font-medium text-slate-600">
            From Date
          </label>
          <input
            id="start-date"
            type="date"
            value={filters.startDate ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="end-date" className="block text-xs font-medium text-slate-600">
            To Date
          </label>
          <input
            id="end-date"
            type="date"
            value={filters.endDate ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </form>
  );
}
