import React, { useEffect, useMemo, useState } from 'react';
import {
  Upload,
  RotateCcw,
  FileBarChart2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  DataDictionaryEntry,
  DatasetMetadata,
  EmployeeRecord,
  GlobalFilters,
  NavTabId,
} from './types/hr';
import {
  DEFAULT_DATASET_NOTES,
  DEFAULT_DATA_DICTIONARY,
  EXPECTED_WORKBOOK_NAME,
} from './data/defaultDataset';
import { parseUploadedFile } from './utils/datasetParser';
import { applyGlobalFilters, computeAnalytics } from './utils/analytics';
import {
  exportBusinessStoryPDF,
  exportCompleteReportPDF,
  exportFilteredCSV,
  exportFilteredExcel,
} from './utils/exportUtils';
import { HorizontalNav } from './components/HorizontalNav';
import { DEFAULT_FILTERS, FilterBar } from './components/FilterBar';
import { UploadModal } from './components/UploadModal';
import { UploadRequiredCard } from './components/UploadRequiredCard';
import { OverviewTab } from './components/tabs/OverviewTab';
import { WorkforceTab } from './components/tabs/WorkforceTab';
import { AttritionTab } from './components/tabs/AttritionTab';
import { DriversTab } from './components/tabs/DriversTab';
import { HighPerformersTab } from './components/tabs/HighPerformersTab';
import { ActionPlanTab } from './components/tabs/ActionPlanTab';
import { DataExplorerTab } from './components/tabs/DataExplorerTab';
import { MethodologyTab } from './components/tabs/MethodologyTab';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

interface StoredDatasetState {
  records: EmployeeRecord[];
  dictionary: DataDictionaryEntry[];
  notes: string[];
  metadata: DatasetMetadata;
}

const STORAGE_KEY = 'attritionlens_uploaded_dataset_v1';

const EMPTY_METADATA: DatasetMetadata = {
  sourceName: `Awaiting upload (${EXPECTED_WORKBOOK_NAME})`,
  isDefault: true,
  recordCount: 0,
  periodLabel: '1 April 2025 – 31 March 2026',
  lastUpdated: 'Pending Upload',
};

function loadCachedDataset(): StoredDatasetState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDatasetState;
    if (Array.isArray(parsed.records) && parsed.records.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export default function App() {
  const cached = useMemo(() => loadCachedDataset(), []);

  const [baselineDataset, setBaselineDataset] = useState<StoredDatasetState | null>(cached);
  const [records, setRecords] = useState<EmployeeRecord[]>(cached?.records ?? []);
  const [dictionary, setDictionary] = useState<DataDictionaryEntry[]>(
    cached?.dictionary ?? DEFAULT_DATA_DICTIONARY
  );
  const [notes, setNotes] = useState<string[]>(cached?.notes ?? DEFAULT_DATASET_NOTES);
  const [metadata, setMetadata] = useState<DatasetMetadata>(cached?.metadata ?? EMPTY_METADATA);

  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const [filters, setFilters] = useState<GlobalFilters>(DEFAULT_FILTERS);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!records.length) return;
    try {
      const payload: StoredDatasetState = { records, dictionary, notes, metadata };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [records, dictionary, notes, metadata]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 6000);
  };

  // Unique filter option lists from active dataset
  const filterOptions = useMemo(() => {
    const depts = Array.from(new Set(records.map((r) => r.Department))).sort();
    const levelOrder = ['Junior', 'Mid', 'Senior', 'Lead', 'Manager'];
    const levels = Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) => {
      const ia = levelOrder.indexOf(a);
      const ib = levelOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    const locs = Array.from(new Set(records.map((r) => r.Location))).sort();
    const modes = Array.from(new Set(records.map((r) => r.Work_Mode))).sort();
    return { depts, levels, locs, modes };
  }, [records]);

  const filteredRecords = useMemo(
    () => applyGlobalFilters(records, filters),
    [records, filters]
  );

  const analytics = useMemo(
    () => computeAnalytics(filteredRecords),
    [filteredRecords]
  );

  const handleUploadFile = async (file: File) => {
    const parsed = await parseUploadedFile(file);
    const nextDict = parsed.dictionary?.length ? parsed.dictionary : DEFAULT_DATA_DICTIONARY;
    const nextNotes = parsed.notes?.length ? parsed.notes : DEFAULT_DATASET_NOTES;

    const exitDates = parsed.records
      .map((r) => r.Exit_Date)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort();
    const periodLabel =
      exitDates.length >= 2
        ? `${exitDates[0]} to ${exitDates[exitDates.length - 1]}`
        : '1 April 2025 – 31 March 2026';

    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const isFirstBaseline = !baselineDataset || file.name.includes('HR_Attrition_Dataset');
    const nextMetadata: DatasetMetadata = {
      sourceName: `${file.name} (Sheet: ${parsed.sheetUsed})`,
      isDefault: isFirstBaseline,
      recordCount: parsed.records.length,
      periodLabel,
      lastUpdated: today,
    };

    const nextState: StoredDatasetState = {
      records: parsed.records,
      dictionary: nextDict,
      notes: nextNotes,
      metadata: nextMetadata,
    };

    if (isFirstBaseline) {
      setBaselineDataset({
        ...nextState,
        metadata: { ...nextMetadata, isDefault: true },
      });
    }

    setRecords(parsed.records);
    setDictionary(nextDict);
    setNotes(nextNotes);
    setMetadata(nextMetadata);
    setFilters(DEFAULT_FILTERS);

    showToast(
      'success',
      `Loaded "${file.name}" (${parsed.records.length.toLocaleString()} records from ${parsed.sheetUsed}). All calculations updated.`
    );
  };

  const handleRestoreDefault = () => {
    if (!baselineDataset) {
      showToast('error', `No baseline workbook loaded yet. Please upload ${EXPECTED_WORKBOOK_NAME}.`);
      return;
    }
    setRecords(baselineDataset.records);
    setDictionary(baselineDataset.dictionary);
    setNotes(baselineDataset.notes);
    setMetadata(baselineDataset.metadata);
    setFilters(DEFAULT_FILTERS);
    showToast(
      'success',
      `Restored original workbook "${baselineDataset.metadata.sourceName}" (${baselineDataset.records.length.toLocaleString()} records).`
    );
  };

  const handleExportCSV = (targetRecords: EmployeeRecord[] = filteredRecords) => {
    try {
      const file = exportFilteredCSV(targetRecords);
      showToast('success', `Exported ${file} (${targetRecords.length.toLocaleString()} rows).`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to export CSV.');
    }
  };

  const handleExportExcel = (targetRecords: EmployeeRecord[] = filteredRecords) => {
    try {
      const targetAnalytics =
        targetRecords === filteredRecords ? analytics : computeAnalytics(targetRecords);
      const file = exportFilteredExcel(targetRecords, targetAnalytics, filters, metadata);
      showToast('success', `Exported Excel workbook ${file}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to export Excel workbook.');
    }
  };

  const handleExportStoryPDF = () => {
    try {
      const file = exportBusinessStoryPDF(analytics, filters, metadata);
      showToast('success', `Generated Business Story PDF (${file}).`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to generate Story PDF.');
    }
  };

  const handleExportFullPDF = () => {
    try {
      const file = exportCompleteReportPDF(analytics, filters, metadata);
      showToast('success', `Generated Complete Dashboard Report PDF (${file}).`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to generate Dashboard PDF.');
    }
  };

  const hasDataset = records.length > 0;
  const canRestoreBaseline = Boolean(baselineDataset && !metadata.isDefault);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-[#101A35]">
      {/* Sticky Top Header + Permanent Horizontal 8-Tab Navigation */}
      <div className="sticky top-0 z-30 shadow-xs">
        <header className="bg-[#101A35] text-white border-b border-[#172746]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
            {/* Brand Zone */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3478F6] rounded-md"
              >
                <div className="w-9 h-9 rounded-lg bg-[#3478F6] flex items-center justify-center font-bold text-sm tracking-tight text-white shrink-0">
                  AL
                </div>
                <div className="min-w-0">
                  <span className="block text-base font-bold tracking-tight text-white whitespace-nowrap">
                    AttritionLens
                  </span>
                  <span className="block text-[11px] text-slate-300 whitespace-nowrap">
                    HR Attrition Story Desk
                  </span>
                </div>
              </button>

              <div className="hidden lg:block h-7 w-px bg-[#172746] mx-1" aria-hidden="true" />

              <div className="hidden lg:block min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate max-w-md">
                  {metadata.sourceName}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {metadata.periodLabel} · {metadata.recordCount.toLocaleString()} records
                </p>
              </div>
            </div>

            {/* Action Controls */}
            <div className="flex items-center gap-2.5 shrink-0">
              {canRestoreBaseline && (
                <button
                  type="button"
                  onClick={handleRestoreDefault}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-600 bg-[#172746] hover:bg-[#1E3259] text-xs font-medium text-slate-100 whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Restore Default</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#3478F6] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Dataset</span>
              </button>

              <button
                type="button"
                onClick={handleExportFullPDF}
                disabled={!hasDataset}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white text-[#101A35] hover:bg-[#EAF2FF] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <FileBarChart2 className="w-3.5 h-3.5 text-[#3478F6]" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Dataset Status Line */}
          <div className="lg:hidden border-t border-[#172746] px-4 sm:px-6 py-1.5 text-[11px] text-slate-300 flex items-center justify-between gap-2">
            <span className="truncate">{metadata.sourceName}</span>
            <span className="shrink-0 font-mono">{metadata.recordCount.toLocaleString()} rows</span>
          </div>
        </header>

        {/* Permanent Horizontal 8-Tab Bar */}
        <HorizontalNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-xs sm:text-sm ${
              toast.type === 'success'
                ? 'bg-[#20A779]/10 border-[#20A779]/30 text-[#115E43]'
                : 'bg-[#E35D6A]/10 border-[#E35D6A]/30 text-[#9E2430]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#20A779] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#E35D6A] shrink-0" />
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Container */}
      <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-[1440px] w-full mx-auto">
        {hasDataset && (
          <FilterBar
            appliedFilters={filters}
            onApplyFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            departments={filterOptions.depts}
            jobLevels={filterOptions.levels}
            locations={filterOptions.locs}
            workModes={filterOptions.modes}
            totalCount={records.length}
            filteredCount={filteredRecords.length}
          />
        )}

        {!hasDataset && activeTab !== 'methodology' ? (
          <UploadRequiredCard onUploadFile={handleUploadFile} />
        ) : hasDataset && filteredRecords.length === 0 && activeTab !== 'methodology' ? (
          <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3 shadow-xs">
            <p className="text-base font-semibold text-[#101A35]">
              No Employee Records Match the Active Filters
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Adjust one or more filter dimensions above, or reset all filters to restore the full {records.length.toLocaleString()}-employee view.
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3478F6] text-white text-xs font-semibold hover:bg-[#2563EB]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </section>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewTab
                analytics={analytics}
                metadata={metadata}
                filters={filters}
                onNavigateTab={setActiveTab}
                onExportCSV={() => handleExportCSV(filteredRecords)}
                onExportExcel={() => handleExportExcel(filteredRecords)}
                onExportStoryPDF={handleExportStoryPDF}
                onExportFullPDF={handleExportFullPDF}
              />
            )}

            {activeTab === 'workforce' && <WorkforceTab analytics={analytics} />}

            {activeTab === 'attrition' && <AttritionTab analytics={analytics} />}

            {activeTab === 'drivers' && <DriversTab analytics={analytics} />}

            {activeTab === 'high-performers' && <HighPerformersTab analytics={analytics} />}

            {activeTab === 'action-plan' && <ActionPlanTab analytics={analytics} />}

            {activeTab === 'data-explorer' && (
              <DataExplorerTab
                filteredRecords={filteredRecords}
                onExportCSV={handleExportCSV}
                onExportExcel={handleExportExcel}
              />
            )}

            {activeTab === 'methodology' && (
              <MethodologyTab
                dictionary={dictionary}
                metadata={metadata}
                notes={notes}
              />
            )}
          </>
        )}
      </main>

      {/* Required Academic Project Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-xs text-slate-500">
        AttritionLens | Business Storytelling Project | Bennett University | BBA Semester 5
      </footer>

      {/* Upload Dataset Modal */}
      <UploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadFile={handleUploadFile}
        onRestoreDefault={handleRestoreDefault}
        canRestoreBaseline={canRestoreBaseline}
        baselineName={baselineDataset?.metadata.sourceName}
        metadata={metadata}
      />
    </div>
  );
}
