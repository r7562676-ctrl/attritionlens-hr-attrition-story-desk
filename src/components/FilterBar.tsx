import React, { useEffect, useState } from 'react';
import { Filter, RotateCcw, Check } from 'lucide-react';
import { GlobalFilters } from '../types/hr';

interface FilterBarProps {
  appliedFilters: GlobalFilters;
  onApplyFilters: (filters: GlobalFilters) => void;
  onResetFilters: () => void;
  departments: string[];
  jobLevels: string[];
  locations: string[];
  workModes: string[];
  totalCount: number;
  filteredCount: number;
}

export const DEFAULT_FILTERS: GlobalFilters = {
  department: 'All',
  jobLevel: 'All',
  location: 'All',
  workMode: 'All',
  attritionStatus: 'All',
};

export const FilterBar: React.FC<FilterBarProps> = ({
  appliedFilters,
  onApplyFilters,
  onResetFilters,
  departments,
  jobLevels,
  locations,
  workModes,
  totalCount,
  filteredCount,
}) => {
  const [draft, setDraft] = useState<GlobalFilters>(appliedFilters);

  useEffect(() => {
    setDraft(appliedFilters);
  }, [appliedFilters]);

  const activeFilterEntries: Array<{ key: string; value: string }> = [];
  if (appliedFilters.department !== 'All') activeFilterEntries.push({ key: 'Dept', value: appliedFilters.department });
  if (appliedFilters.jobLevel !== 'All') activeFilterEntries.push({ key: 'Level', value: appliedFilters.jobLevel });
  if (appliedFilters.location !== 'All') activeFilterEntries.push({ key: 'Location', value: appliedFilters.location });
  if (appliedFilters.workMode !== 'All') activeFilterEntries.push({ key: 'Mode', value: appliedFilters.workMode });
  if (appliedFilters.attritionStatus !== 'All') {
    activeFilterEntries.push({
      key: 'Attrition',
      value: appliedFilters.attritionStatus === 'Yes' ? 'Exited Only' : 'Active Only',
    });
  }

  const hasPendingChanges =
    draft.department !== appliedFilters.department ||
    draft.jobLevel !== appliedFilters.jobLevel ||
    draft.location !== appliedFilters.location ||
    draft.workMode !== appliedFilters.workMode ||
    draft.attritionStatus !== appliedFilters.attritionStatus;

  const hasAnyActive = activeFilterEntries.length > 0;

  return (
    <section
      aria-label="Global Workforce Filters"
      className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs"
    >
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-1">
          <div>
            <label htmlFor="filter-dept" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Department
            </label>
            <select
              id="filter-dept"
              value={draft.department}
              onChange={(e) => setDraft((prev) => ({ ...prev, department: e.target.value }))}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-level" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Job Level
            </label>
            <select
              id="filter-level"
              value={draft.jobLevel}
              onChange={(e) => setDraft((prev) => ({ ...prev, jobLevel: e.target.value }))}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              <option value="All">All Job Levels</option>
              {jobLevels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-location" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Location
            </label>
            <select
              id="filter-location"
              value={draft.location}
              onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              <option value="All">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-workmode" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Work Mode
            </label>
            <select
              id="filter-workmode"
              value={draft.workMode}
              onChange={(e) => setDraft((prev) => ({ ...prev, workMode: e.target.value }))}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              <option value="All">All Work Modes</option>
              {workModes.map((wm) => (
                <option key={wm} value={wm}>
                  {wm}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-attrition" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Attrition Status
            </label>
            <select
              id="filter-attrition"
              value={draft.attritionStatus}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  attritionStatus: e.target.value as GlobalFilters['attritionStatus'],
                }))
              }
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              <option value="All">All Employees</option>
              <option value="Yes">Exited Only (Yes)</option>
              <option value="No">Active Only (No)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onApplyFilters(draft)}
            className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] ${
              hasPendingChanges
                ? 'bg-[#3478F6] text-white hover:bg-[#2563EB]'
                : 'bg-[#172746] text-white hover:bg-[#101A35]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Filters</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_FILTERS);
              onResetFilters();
            }}
            disabled={!hasAnyActive && !hasPendingChanges}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 bg-white hover:bg-[#F4F6FA] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Active filter indicators & record coverage */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#101A35]">
            <Filter className="w-3.5 h-3.5 text-[#3478F6]" />
            Active Scope:
          </span>
          {activeFilterEntries.length === 0 ? (
            <span className="text-slate-500">Full Dataset (No filters applied)</span>
          ) : (
            activeFilterEntries.map((item, idx) => (
              <span key={item.key} className="text-[#101A35] font-medium">
                {idx > 0 && <span className="text-slate-300 mr-2">·</span>}
                <span className="text-slate-500 font-normal">{item.key}: </span>
                {item.value}
              </span>
            ))
          )}
          {hasPendingChanges && (
            <span className="text-[#F3A83B] font-medium">
              · Unapplied filter changes — click Apply Filters
            </span>
          )}
        </div>

        <div className="tabular-nums font-medium text-slate-600">
          Showing <span className="font-mono font-semibold text-[#101A35]">{filteredCount.toLocaleString()}</span> of{' '}
          <span className="font-mono">{totalCount.toLocaleString()}</span> records
        </div>
      </div>
    </section>
  );
};
