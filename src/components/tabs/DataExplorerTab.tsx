import React, { useMemo, useState } from 'react';
import { Search, RotateCcw, ArrowUpDown, Download, FileSpreadsheet, ChevronLeft, ChevronRight } from 'lucide-react';
import { EmployeeRecord } from '../../types/hr';

interface DataExplorerTabProps {
  filteredRecords: EmployeeRecord[];
  onExportCSV: (records: EmployeeRecord[]) => void;
  onExportExcel: (records: EmployeeRecord[]) => void;
}

type SortKey = keyof EmployeeRecord;

export const DataExplorerTab: React.FC<DataExplorerTabProps> = ({
  filteredRecords,
  onExportCSV,
  onExportExcel,
}) => {
  const [searchId, setSearchId] = useState('');
  const [localDept, setLocalDept] = useState('All');
  const [localLevel, setLocalLevel] = useState('All');
  const [localLocation, setLocalLocation] = useState('All');
  const [localAttrition, setLocalAttrition] = useState<'All' | 'Yes' | 'No'>('All');
  const [localExitType, setLocalExitType] = useState('All');

  const [sortKey, setSortKey] = useState<SortKey>('Employee_ID');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const departments = useMemo(() => Array.from(new Set(filteredRecords.map((r) => r.Department))).sort(), [filteredRecords]);
  const levels = useMemo(() => Array.from(new Set(filteredRecords.map((r) => r.Job_Level))).sort(), [filteredRecords]);
  const locations = useMemo(() => Array.from(new Set(filteredRecords.map((r) => r.Location))).sort(), [filteredRecords]);
  const exitTypes = useMemo(
    () => Array.from(new Set(filteredRecords.map((r) => r.Exit_Type).filter(Boolean))).sort(),
    [filteredRecords]
  );

  const explorerRecords = useMemo(() => {
    const q = searchId.trim().toLowerCase();
    const filtered = filteredRecords.filter((r) => {
      if (q && !r.Employee_ID.toLowerCase().includes(q)) return false;
      if (localDept !== 'All' && r.Department !== localDept) return false;
      if (localLevel !== 'All' && r.Job_Level !== localLevel) return false;
      if (localLocation !== 'All' && r.Location !== localLocation) return false;
      if (localAttrition !== 'All' && r.Attrition !== localAttrition) return false;
      if (localExitType !== 'All' && r.Exit_Type !== localExitType) return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });

    return sorted;
  }, [filteredRecords, searchId, localDept, localLevel, localLocation, localAttrition, localExitType, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(explorerRecords.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = explorerRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const resetExplorerFilters = () => {
    setSearchId('');
    setLocalDept('All');
    setLocalLevel('All');
    setLocalLocation('All');
    setLocalAttrition('All');
    setLocalExitType('All');
    setPage(1);
  };

  const columns: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
    { key: 'Employee_ID', label: 'Employee ID' },
    { key: 'Department', label: 'Department' },
    { key: 'Job_Level', label: 'Job Level' },
    { key: 'Location', label: 'Location' },
    { key: 'Work_Mode', label: 'Work Mode' },
    { key: 'Tenure_Years', label: 'Tenure (Yrs)', numeric: true },
    { key: 'Annual_CTC_Lakh', label: 'CTC (₹L)', numeric: true },
    { key: 'Overtime', label: 'Overtime' },
    { key: 'Job_Satisfaction', label: 'Satisfaction', numeric: true },
    { key: 'Work_Life_Balance', label: 'WLB', numeric: true },
    { key: 'Manager_Rating', label: 'Mgr Rating', numeric: true },
    { key: 'Performance_Rating', label: 'Perf Rating', numeric: true },
    { key: 'Years_Since_Promotion', label: 'Promo Gap', numeric: true },
    { key: 'Training_Hours', label: 'Training Hrs', numeric: true },
    { key: 'Attrition', label: 'Attrition' },
    { key: 'Exit_Date', label: 'Exit Date' },
    { key: 'Exit_Type', label: 'Exit Type' },
    { key: 'Exit_Reason', label: 'Exit Reason' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">Data Explorer</h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect, search, sort, and export employee records. Demographic attributes (Gender, Age) are omitted from story views to maintain unbiased operational analysis.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onExportCSV(explorerRecords)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-[#F4F6FA] text-xs font-semibold text-[#101A35] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#3478F6]" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onExportExcel(explorerRecords)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#101A35] hover:bg-[#172746] text-xs font-semibold text-white whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#20A779]" />
            <span>Download Excel</span>
          </button>
        </div>
      </div>

      {/* Explorer Controls */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative">
            <label htmlFor="explorer-search" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Search Employee_ID
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                id="explorer-search"
                type="text"
                value={searchId}
                onChange={(e) => {
                  setSearchId(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. EMP-1042"
                className="w-full h-9 pl-8 pr-3 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35] focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-dept" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Department
            </label>
            <select
              id="exp-dept"
              value={localDept}
              onChange={(e) => {
                setLocalDept(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35]"
            >
              <option value="All">All</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exp-level" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Job Level
            </label>
            <select
              id="exp-level"
              value={localLevel}
              onChange={(e) => {
                setLocalLevel(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35]"
            >
              <option value="All">All</option>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exp-loc" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Location
            </label>
            <select
              id="exp-loc"
              value={localLocation}
              onChange={(e) => {
                setLocalLocation(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35]"
            >
              <option value="All">All</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exp-attr" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Attrition
            </label>
            <select
              id="exp-attr"
              value={localAttrition}
              onChange={(e) => {
                setLocalAttrition(e.target.value as 'All' | 'Yes' | 'No');
                setPage(1);
              }}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35]"
            >
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div>
            <label htmlFor="exp-exittype" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Exit Type
            </label>
            <select
              id="exp-exittype"
              value={localExitType}
              onChange={(e) => {
                setLocalExitType(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 px-2.5 text-sm bg-[#F4F6FA] border border-slate-200 rounded-lg text-[#101A35]"
            >
              <option value="All">All</option>
              {exitTypes.map((et) => (
                <option key={et} value={et}>
                  {et}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Showing <strong className="text-[#101A35] font-mono">{explorerRecords.length.toLocaleString()}</strong> matching records
          </span>
          <button
            type="button"
            onClick={resetExplorerFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3478F6] hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Table Filters</span>
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section className="bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#F4F6FA] border-b border-slate-200 text-left text-[11px] font-semibold text-slate-600">
                {columns.map((col) => (
                  <th key={col.key} className={`py-3 px-3 whitespace-nowrap ${col.numeric ? 'text-right' : ''}`}>
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 hover:text-[#101A35] focus:outline-none ${
                        col.numeric ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown
                        className={`w-3 h-3 ${sortKey === col.key ? 'text-[#3478F6]' : 'text-slate-400'}`}
                      />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-10 text-center text-sm text-slate-500">
                    No employee records match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.Employee_ID} className="hover:bg-[#EAF2FF]/35 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold text-[#101A35] whitespace-nowrap">
                      {row.Employee_ID}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{row.Department}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{row.Job_Level}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{row.Location}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{row.Work_Mode}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Tenure_Years}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">₹{row.Annual_CTC_Lakh}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={row.Overtime === 'Yes' ? 'text-[#F3A83B] font-semibold' : 'text-slate-600'}>
                        {row.Overtime}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Job_Satisfaction}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Work_Life_Balance}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Manager_Rating}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {row.Performance_Rating}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Years_Since_Promotion}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.Training_Hours}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`font-semibold ${row.Attrition === 'Yes' ? 'text-[#E35D6A]' : 'text-[#20A779]'}`}>
                        {row.Attrition}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.Exit_Date || '—'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">{row.Exit_Type || '—'}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">{row.Exit_Reason || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-[#F4F6FA]/60 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
              className="h-8 px-2 bg-white border border-slate-200 rounded-md text-[#101A35]"
            >
              <option value={15}>15</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Page <strong className="text-[#101A35] font-mono">{currentPage}</strong> of{' '}
              <strong className="text-[#101A35] font-mono">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
                className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
