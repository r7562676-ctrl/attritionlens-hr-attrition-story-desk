import React from 'react';
import { BookOpen, Calculator, ShieldAlert, FileSpreadsheet } from 'lucide-react';
import { DataDictionaryEntry, DatasetMetadata } from '../../types/hr';

interface MethodologyTabProps {
  dictionary: DataDictionaryEntry[];
  metadata: DatasetMetadata;
  notes: string[];
}

export const MethodologyTab: React.FC<MethodologyTabProps> = ({
  dictionary,
  metadata,
  notes,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#101A35]">Methodology & Data Guide</h1>
        <p className="text-sm text-slate-600 mt-1">
          Transparent documentation of dataset structure, KPI definitions, filtering logic, and ethical interpretation rules.
        </p>
      </div>

      {/* Dataset Overview & Classroom Synthetic Disclosure */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-[#101A35]">
          <FileSpreadsheet className="w-5 h-5 text-[#3478F6]" />
          <h2 className="text-lg font-bold">Dataset Description & Reporting Period</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/70">
            <p className="text-xs font-semibold text-slate-500">Active Source</p>
            <p className="font-semibold text-[#101A35] mt-1">{metadata.sourceName}</p>
          </div>
          <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/70">
            <p className="text-xs font-semibold text-slate-500">Reporting Period</p>
            <p className="font-semibold text-[#101A35] mt-1">{metadata.periodLabel}</p>
          </div>
          <div className="p-4 rounded-lg bg-[#F4F6FA] border border-slate-200/70">
            <p className="text-xs font-semibold text-slate-500">Record Count</p>
            <p className="font-semibold text-[#101A35] mt-1 font-mono tabular-nums">
              {metadata.recordCount.toLocaleString()} Employee Records
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#EAF2FF] border border-[#3478F6]/25 text-xs sm:text-sm text-[#101A35] leading-relaxed">
          <strong>Dataset Integrity Policy:</strong> AttritionLens operates strictly on the actual workbook you upload (<span className="font-mono">HR_Attrition_Dataset_6781f1c7c967a8d6b3163973b45c84c7.xlsx</span> or a compatible CSV/Excel file). No generated, demo, or synthetic fallback records are ever substituted. Note that the classroom project workbook itself contains synthetic academic data designed for Bennett University, School of Management (BBA Semester 5).
        </div>

        {notes.length > 0 && (
          <div className="pt-2">
            <p className="text-xs font-semibold text-slate-600 mb-2">Workbook & Operational Notes</p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
              {notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Calculation Formulas & Filter Methodology */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-[#101A35]">
          <Calculator className="w-5 h-5 text-[#20A779]" />
          <h2 className="text-lg font-bold">KPI Formulas & Filter Methodology</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-lg border border-slate-200">
            <h3 className="font-semibold text-[#101A35]">Overall Attrition Rate</h3>
            <p className="font-mono text-xs text-[#3478F6] mt-1.5">
              (Count of Employees with Attrition = Yes ÷ Total Filtered Headcount) × 100
            </p>
            <p className="text-xs text-slate-600 mt-2">
              All denominators are guarded against zero division. Subgroups (Department, Job Level, Location, Work Mode, Overtime) apply the identical ratio within each subgroup.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-slate-200">
            <h3 className="font-semibold text-[#101A35]">Voluntary Attrition Percentage</h3>
            <p className="font-mono text-xs text-[#3478F6] mt-1.5">
              (Count of Voluntary Exits ÷ Total Exits) × 100
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Expresses what proportion of total separations were employee-initiated resignations rather than involuntary separations.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-slate-200">
            <h3 className="font-semibold text-[#101A35]">High-Performer Definition & Rate</h3>
            <p className="font-mono text-xs text-[#3478F6] mt-1.5">
              (High Performers [Rating 4 or 5] with Attrition = Yes ÷ Total High Performers) × 100
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Isolates regrettable turnover among top-appraised contributors without targeting any individual record.
            </p>
          </div>

          <div className="p-4 rounded-lg border border-slate-200">
            <h3 className="font-semibold text-[#101A35]">Global Filter Methodology</h3>
            <p className="font-mono text-xs text-[#3478F6] mt-1.5">
              Filtered Base = Employee_Data ∩ (Dept ∧ Level ∧ Location ∧ Mode ∧ Status)
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Every KPI card, Chart.js visualization, Business Story paragraph, Action Plan metric, Data Explorer table, and PDF/Excel export recalculates dynamically from the exact filtered subset.
            </p>
          </div>
        </div>
      </section>

      {/* Column Explanations (Data Dictionary) */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-[#101A35] mb-4">
          <BookOpen className="w-5 h-5 text-[#3478F6]" />
          <h2 className="text-lg font-bold">Data Dictionary (21 Columns)</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Column Name</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 pl-4">Allowed / Typical Values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dictionary.map((entry) => (
                <tr key={entry.column} className="hover:bg-[#F4F6FA]/70">
                  <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-[#101A35] whitespace-nowrap">
                    {entry.column}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-slate-600">{entry.type}</td>
                  <td className="py-2.5 px-4 text-slate-700 leading-relaxed">{entry.description}</td>
                  <td className="py-2.5 pl-4 text-xs text-slate-500">{entry.allowedValues}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Data Limitations & Interpretation Guidelines */}
      <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#101A35]">
          <ShieldAlert className="w-5 h-5 text-[#F3A83B]" />
          <h2 className="text-lg font-bold">Data Limitations & Ethical Interpretation Guidelines</h2>
        </div>

        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 leading-relaxed">
          <li>
            <strong>Association vs. Causation:</strong> Observed patterns (such as higher exit rates among employees logging overtime or lower manager ratings) reflect statistical associations in cross-sectional/annual HR snapshots and do not establish sole causal proof.
          </li>
          <li>
            <strong>No Individual Targeting:</strong> Analytics are designed strictly for structural HR policy improvements (workload balancing, manager coaching, compensation parity). Never use model or rating scores to penalize or evaluate individual employees.
          </li>
          <li>
            <strong>Demographic Neutrality:</strong> Attributes such as Gender and Age are retained in the schema solely for dataset completeness and are deliberately excluded from attrition narratives, driver claims, and HR recommendations.
          </li>
          <li>
            <strong>Exit Reason Self-Reporting:</strong> Documented exit reasons reflect primary reasons captured during separation workflows and may omit secondary external market factors.
          </li>
        </ul>
      </section>
    </div>
  );
};
