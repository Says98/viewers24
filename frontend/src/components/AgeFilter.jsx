import React from 'react';
import { Search, RotateCcw, ArrowUpDown, SlidersHorizontal, Share2, Heart, BadgeCheck, X } from 'lucide-react';
import { INTEREST_OPTIONS, formatInterestLabel } from '../constants/interests';
import { REFERRAL_SOURCE_VALUES } from '../constants/referrals';
import { WHO_ARE_YOU_OPTIONS } from '../constants/whoAreYou';

const FilterChip = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-left ${
      active
        ? 'bg-gold-btn text-white shadow-sm'
        : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-gold-400'
    }`}
  >
    {children}
  </button>
);

const toggleValue = (values, value) =>
  values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];

export const AgeFilter = ({
  minAge,
  setMinAge,
  maxAge,
  setMaxAge,
  search,
  setSearch,
  interests,
  setInterests,
  referralSources,
  setReferralSources,
  whoAreYou,
  setWhoAreYou,
  sortBy,
  setSortBy,
  order,
  setOrder,
  onReset
}) => {
  const selectedInterests = Array.isArray(interests) ? interests : [];
  const selectedReferrals = Array.isArray(referralSources) ? referralSources : [];
  const selectedWhoAreYou = Array.isArray(whoAreYou) ? whoAreYou : [];

  const handlePreset = (min, max) => {
    setMinAge(min);
    setMaxAge(max);
  };

  const isPresetActive = (min, max) => minAge === min && maxAge === max;

  const handleInterestToggle = (option) => {
    setInterests(toggleValue(selectedInterests, option));
  };

  const handleReferralToggle = (option) => {
    setReferralSources(toggleValue(selectedReferrals, option));
  };

  const handleWhoAreYouToggle = (option) => {
    setWhoAreYou(toggleValue(selectedWhoAreYou, option));
  };

  const hasAgeFilter = minAge !== '' || maxAge !== '';
  const hasActiveFilters =
    Boolean(search?.trim()) ||
    hasAgeFilter ||
    selectedInterests.length > 0 ||
    selectedReferrals.length > 0 ||
    selectedWhoAreYou.length > 0;

  const ageSummary = hasAgeFilter
    ? `${minAge || '0'} – ${maxAge || '120'}`
    : '';

  return (
    <aside className="w-full lg:w-72 xl:w-80 shrink-0">
      <div className="glass-panel p-4 rounded-2xl border border-gold-500/20 space-y-4 shadow-md lg:sticky lg:top-36 max-h-[calc(100vh-10rem)] overflow-y-auto">

        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-amber-50 border border-gold-500/30 flex items-center justify-center text-gold-600">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900">Filters</h3>
              <p className="text-[11px] text-slate-500 leading-snug">
                Search, type, age, interests & referrals
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all shrink-0"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 w-full mb-0.5">
              Active
            </span>

            {search?.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700 max-w-full">
                <span className="truncate">Search: {search.trim()}</span>
                <button type="button" onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-700 shrink-0" aria-label="Clear search">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {hasAgeFilter && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700">
                Age: {ageSummary}
                <button type="button" onClick={() => { setMinAge(''); setMaxAge(''); }} className="text-slate-400 hover:text-slate-700" aria-label="Clear age filter">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedWhoAreYou.map((item) => (
              <span
                key={`active-who-${item}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-plum-200 text-[10px] font-semibold text-plum-800"
              >
                <span className="truncate max-w-[140px]">{item}</span>
                <button type="button" onClick={() => handleWhoAreYouToggle(item)} className="text-plum-400 hover:text-plum-700 shrink-0" aria-label={`Remove ${item}`}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {selectedInterests.map((item) => (
              <span
                key={`active-interest-${item}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-rose-200 text-[10px] font-semibold text-rose-800"
              >
                {formatInterestLabel(item)}
                <button type="button" onClick={() => handleInterestToggle(item)} className="text-rose-400 hover:text-rose-700" aria-label={`Remove ${formatInterestLabel(item)}`}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {selectedReferrals.map((item) => (
              <span
                key={`active-referral-${item}`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-indigo-200 text-[10px] font-semibold text-indigo-800"
              >
                <span className="truncate max-w-[140px]">{item}</span>
                <button type="button" onClick={() => handleReferralToggle(item)} className="text-indigo-400 hover:text-indigo-700 shrink-0" aria-label={`Remove ${item}`}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Search Keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, phone, area..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Min Age
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                placeholder="e.g. 18"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 shadow-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Max Age
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                placeholder="e.g. 50"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Sort Order
            </label>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-gold-500 shadow-sm font-semibold"
              >
                <option value="created_at">Date Submitted</option>
                <option value="age">Age</option>
                <option value="name">Name</option>
                <option value="who_are_you">Who Are You</option>
                <option value="residential_area">Area</option>
                <option value="pincode">Pincode</option>
                <option value="referral_source">Referral Source</option>
              </select>
              <button
                type="button"
                onClick={() => setOrder(order === 'ASC' ? 'DESC' : 'ASC')}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:border-gold-500 transition-colors shadow-sm shrink-0"
                title={`Switch to ${order === 'ASC' ? 'Descending' : 'Ascending'}`}
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="flex items-center gap-2">
            <BadgeCheck className="w-3.5 h-3.5 text-plum-600 shrink-0" />
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Who Are You
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              ({selectedWhoAreYou.length || 'all'})
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <FilterChip active={selectedWhoAreYou.length === 0} onClick={() => setWhoAreYou([])}>
              All
            </FilterChip>
            {WHO_ARE_YOU_OPTIONS.map((option) => (
              <FilterChip
                key={option}
                active={selectedWhoAreYou.includes(option)}
                onClick={() => handleWhoAreYouToggle(option)}
              >
                {option}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Quick Age Presets
          </span>
          <div className="flex flex-col gap-1.5">
            <FilterChip active={isPresetActive('', '')} onClick={() => handlePreset('', '')}>
              All Ages
            </FilterChip>
            <FilterChip active={isPresetActive('', '17')} onClick={() => handlePreset('', '17')}>
              Under 18 (Youth)
            </FilterChip>
            <FilterChip active={isPresetActive('18', '35')} onClick={() => handlePreset('18', '35')}>
              18 - 35 (Young Adults)
            </FilterChip>
            <FilterChip active={isPresetActive('36', '60')} onClick={() => handlePreset('36', '60')}>
              36 - 60 (Adults)
            </FilterChip>
            <FilterChip active={isPresetActive('61', '')} onClick={() => handlePreset('61', '')}>
              60+ (Seniors)
            </FilterChip>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="flex items-center gap-2">
            <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Interests
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              ({selectedInterests.length || 'all'})
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <FilterChip active={selectedInterests.length === 0} onClick={() => setInterests([])}>
              All
            </FilterChip>
            {INTEREST_OPTIONS.map((option) => (
              <FilterChip
                key={option}
                active={selectedInterests.includes(option)}
                onClick={() => handleInterestToggle(option)}
              >
                {formatInterestLabel(option)}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="flex items-center gap-2">
            <Share2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Referral Source
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              ({selectedReferrals.length || 'all'})
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <FilterChip active={selectedReferrals.length === 0} onClick={() => setReferralSources([])}>
              All
            </FilterChip>
            {REFERRAL_SOURCE_VALUES.map((option) => (
              <FilterChip
                key={option}
                active={selectedReferrals.includes(option)}
                onClick={() => handleReferralToggle(option)}
              >
                {option}
              </FilterChip>
            ))}
          </div>
        </div>

      </div>
    </aside>
  );
};
