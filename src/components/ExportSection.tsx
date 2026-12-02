import React from 'react';
import { Download, FileSpreadsheet, FileText, FileBarChart2 } from 'lucide-react';

interface ExportSectionProps {
  onExportCSV: () => void;
  onExportExcel: () => void;
  onExportStoryPDF: () => void;
  onExportFullPDF: () => void;
  filteredCount: number;
}

export const ExportSection: React.FC<ExportSectionProps> = ({
  onExportCSV,
  onExportExcel,
  onExportStoryPDF,
  onExportFullPDF,
  filteredCount,
}) => {
  return (
    <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-[#101A35]">Export Data & Executive Reports</h3>
          <p className="text-xs text-slate-500 mt-1">
            All exports reflect your currently active filters ({filteredCount.toLocaleString()} employee records).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={onExportCSV}
          className="flex items-center gap-3 p-3.5 rounded-lg border border-slate-200 bg-[#F4F6FA]/70 hover:bg-[#EAF2FF] hover:border-[#3478F6]/50 text-left transition-colors group"
        >
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#3478F6] shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#101A35] truncate">Filtered Data (CSV)</p>
            <p className="text-xs text-slate-500 truncate">Raw table export (.csv)</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onExportExcel}
          className="flex items-center gap-3 p-3.5 rounded-lg border border-slate-200 bg-[#F4F6FA]/70 hover:bg-[#EAF2FF] hover:border-[#3478F6]/50 text-left transition-colors group"
        >
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#20A779] shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#101A35] truncate">Filtered Workbook (.xlsx)</p>
            <p className="text-xs text-slate-500 truncate">Records + KPI summary sheet</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onExportStoryPDF}
          className="flex items-center gap-3 p-3.5 rounded-lg border border-slate-200 bg-[#F4F6FA]/70 hover:bg-[#EAF2FF] hover:border-[#3478F6]/50 text-left transition-colors group"
        >
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#F3A83B] shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#101A35] truncate">Business Story (PDF)</p>
            <p className="text-xs text-slate-500 truncate">Context → Insight → Action brief</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onExportFullPDF}
          className="flex items-center gap-3 p-3.5 rounded-lg border border-[#172746] bg-[#101A35] hover:bg-[#172746] text-left transition-colors group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#3478F6] flex items-center justify-center text-white shrink-0">
            <FileBarChart2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Complete Report (PDF)</p>
            <p className="text-xs text-slate-300 truncate">KPIs, charts summary & action plan</p>
          </div>
        </button>
      </div>
    </section>
  );
};
