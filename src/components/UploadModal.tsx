import React, { useRef, useState } from 'react';
import { Upload, X, FileSpreadsheet, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { DatasetMetadata } from '../types/hr';
import { EXPECTED_WORKBOOK_NAME } from '../data/defaultDataset';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploadFile: (file: File) => Promise<void>;
  onRestoreDefault: () => void;
  canRestoreBaseline: boolean;
  baselineName?: string;
  metadata: DatasetMetadata;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
  onUploadFile,
  onRestoreDefault,
  canRestoreBaseline,
  baselineName,
  metadata,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      await onUploadFile(file);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to parse the selected file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A35]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="bg-white w-full max-w-xl rounded-xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#101A35] text-white">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#3478F6]" />
            <h2 id="upload-modal-title" className="text-base font-semibold">
              Upload HR Attrition Dataset
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#172746]"
            aria-label="Close upload modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-xs text-slate-600 bg-[#F4F6FA] border border-slate-200 rounded-lg p-3.5 space-y-1">
            <p className="font-semibold text-[#101A35]">Active Dataset: {metadata.sourceName}</p>
            <p>
              Loaded records: <span className="font-mono font-semibold">{metadata.recordCount.toLocaleString()}</span> ·{' '}
              Period: {metadata.periodLabel}
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              processFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              dragging
                ? 'border-[#3478F6] bg-[#EAF2FF]/60'
                : 'border-slate-300 hover:border-[#3478F6] hover:bg-[#F4F6FA]/70'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                processFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <Upload className="w-9 h-9 mx-auto text-[#3478F6] mb-3" />
            <p className="text-sm font-semibold text-[#101A35]">
              {loading
                ? 'Validating and parsing workbook...'
                : `Drop ${EXPECTED_WORKBOOK_NAME} (.xlsx or .csv) here, or click to browse`}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Reads <span className="font-mono">Employee_Data</span> sheet automatically (or first sheet for CSV/single-sheet Excel).
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#E35D6A]/10 border border-[#E35D6A]/30 text-xs text-[#9E2430]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E35D6A]" />
              <div>
                <p className="font-semibold">File Validation Failed</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          <div className="text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-[#101A35] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20A779]" />
              Expected Schema Columns
            </p>
            <p className="font-mono text-[11px] text-slate-500 leading-relaxed">
              Employee_ID, Department, Job_Level, Location, Gender, Age, Tenure_Years, Annual_CTC_Lakh, Work_Mode, Commute_Minutes, Overtime, Job_Satisfaction, Work_Life_Balance, Manager_Rating, Performance_Rating, Years_Since_Promotion, Training_Hours, Attrition, Exit_Date, Exit_Type, Exit_Reason
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onRestoreDefault();
                onClose();
              }}
              disabled={!canRestoreBaseline || loading}
              title={baselineName ? `Restore ${baselineName}` : 'Upload an original workbook first'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-[#F4F6FA] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Default Dataset</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-[#101A35] hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
