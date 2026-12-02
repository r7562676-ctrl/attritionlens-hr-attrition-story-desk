import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { EXPECTED_WORKBOOK_NAME } from '../data/defaultDataset';

interface UploadRequiredCardProps {
  onUploadFile: (file: File) => Promise<void>;
}

export const UploadRequiredCard: React.FC<UploadRequiredCardProps> = ({ onUploadFile }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      await onUploadFile(file);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to parse the selected file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3478F6]">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Original Workbook Required</span>
          </div>
          <h1 className="text-2xl font-bold text-[#101A35]">
            Upload Your HR Attrition Excel Workbook to Begin
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The original workbook (<span className="font-mono text-xs font-semibold text-[#101A35]">{EXPECTED_WORKBOOK_NAME}</span>) is not bundled on the server. To preserve 100% data accuracy, AttritionLens never substitutes generated, demo, or synthetic employee records.
          </p>
        </div>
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
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          dragging
            ? 'border-[#3478F6] bg-[#EAF2FF]/60'
            : 'border-slate-300 bg-[#F4F6FA]/50 hover:border-[#3478F6] hover:bg-[#EAF2FF]/35'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Upload className="w-10 h-10 mx-auto text-[#3478F6] mb-3" />
        <p className="text-base font-semibold text-[#101A35]">
          {loading
            ? 'Reading Employee_Data sheet and computing analytics...'
            : `Drop ${EXPECTED_WORKBOOK_NAME} here, or click to select file`}
        </p>
        <p className="text-xs text-slate-500 mt-1.5">
          Supports Excel (.xlsx / .xls with Employee_Data, Data_Dictionary, and Notes sheets) and CSV (.csv).
        </p>
        <div className="mt-4">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#3478F6] text-white text-xs font-semibold">
            <Upload className="w-3.5 h-3.5" />
            <span>Select Excel / CSV File</span>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 p-4 rounded-lg bg-[#E35D6A]/10 border border-[#E35D6A]/30 text-xs sm:text-sm text-[#9E2430]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E35D6A]" />
          <div>
            <p className="font-semibold">Dataset Validation Error</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#20A779]" />
          Reads actual Employee_Data records directly in your browser
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#20A779]" />
          100% client-side processing — zero external data transmission
        </span>
      </div>
    </section>
  );
};
