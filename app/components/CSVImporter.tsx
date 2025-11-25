// ABOUTME: CSV import component with column mapping UI
// ABOUTME: Allows users to upload CSV files and map columns to schedule fields

'use client';

import { useState, useRef } from 'react';

interface CSVImporterProps {
  onImportComplete: () => void;
  targetDate: string;
}

interface ColumnMapping {
  studentColumn: string;
  activityColumn: string;
  taColumn: string;
  startTimeColumn: string;
  endTimeColumn: string;
  dateColumn: string;
}

interface PreviewData {
  columns: string[];
  detected: {
    possibleStudentColumns: string[];
    possibleActivityColumns: string[];
    possibleTAColumns: string[];
    possibleTimeColumns: string[];
    possibleDateColumns: string[];
  };
  rowCount: number;
  preview: Record<string, string>[];
}

export default function CSVImporter({ onImportComplete, targetDate }: CSVImporterProps) {
  const [step, setStep] = useState<'upload' | 'mapping' | 'importing' | 'complete'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({
    studentColumn: '',
    activityColumn: '',
    taColumn: '',
    startTimeColumn: '',
    endTimeColumn: '',
    dateColumn: '',
  });
  const [clearExisting, setClearExisting] = useState(false);
  const [result, setResult] = useState<{ imported: number; errors: string[]; warnings: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to parse CSV');
        return;
      }

      setPreviewData(data);

      // Auto-detect column mappings
      const detected = data.detected;
      setMapping({
        studentColumn: detected.possibleStudentColumns[0] || data.columns[0] || '',
        activityColumn: detected.possibleActivityColumns[0] || data.columns[1] || '',
        taColumn: detected.possibleTAColumns[0] || '',
        startTimeColumn: detected.possibleTimeColumns[0] || data.columns[2] || '',
        endTimeColumn: detected.possibleTimeColumns[1] || '',
        dateColumn: detected.possibleDateColumns[0] || data.columns[3] || '',
      });

      setStep('mapping');
    } catch (err) {
      setError('Failed to upload file');
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setStep('importing');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('config', JSON.stringify(mapping));
    formData.append('clearExisting', clearExisting.toString());
    formData.append('targetDate', targetDate);

    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok && !data.imported) {
        setError(data.error || 'Import failed');
        setStep('mapping');
        return;
      }

      setResult({
        imported: data.imported || 0,
        errors: data.errors || [],
        warnings: data.warnings || [],
      });
      setStep('complete');
    } catch (err) {
      setError('Failed to import schedules');
      setStep('mapping');
    }
  };

  const handleClose = () => {
    if (result?.imported) {
      onImportComplete();
    }
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4">📥 Import from CSV</h3>

      {step === 'upload' && (
        <div>
          <div
            className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-teal-500 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-4xl mb-3">📄</div>
            <p className="text-slate-300 mb-2">Click to select a CSV file</p>
            <p className="text-sm text-slate-500">or drag and drop</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
          />
          {error && (
            <p className="mt-3 text-red-400 text-sm">{error}</p>
          )}
        </div>
      )}

      {step === 'mapping' && previewData && (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Found {previewData.rowCount} rows. Map the columns below:
          </p>

          <div className="grid grid-cols-2 gap-4">
            <ColumnSelect
              label="Student Name *"
              value={mapping.studentColumn}
              onChange={(v) => setMapping({ ...mapping, studentColumn: v })}
              columns={previewData.columns}
            />
            <ColumnSelect
              label="Activity *"
              value={mapping.activityColumn}
              onChange={(v) => setMapping({ ...mapping, activityColumn: v })}
              columns={previewData.columns}
            />
            <ColumnSelect
              label="Start Time *"
              value={mapping.startTimeColumn}
              onChange={(v) => setMapping({ ...mapping, startTimeColumn: v })}
              columns={previewData.columns}
            />
            <ColumnSelect
              label="End Time"
              value={mapping.endTimeColumn}
              onChange={(v) => setMapping({ ...mapping, endTimeColumn: v })}
              columns={previewData.columns}
              optional
            />
            <ColumnSelect
              label="Date *"
              value={mapping.dateColumn}
              onChange={(v) => setMapping({ ...mapping, dateColumn: v })}
              columns={previewData.columns}
            />
            <ColumnSelect
              label="Teaching Assistant"
              value={mapping.taColumn}
              onChange={(v) => setMapping({ ...mapping, taColumn: v })}
              columns={previewData.columns}
              optional
            />
          </div>

          <div className="flex items-center gap-2 mt-4">
            <input
              type="checkbox"
              id="clearExisting"
              checked={clearExisting}
              onChange={(e) => setClearExisting(e.target.checked)}
              className="rounded border-slate-600"
            />
            <label htmlFor="clearExisting" className="text-sm text-slate-300">
              Clear existing schedules for the import date(s)
            </label>
          </div>

          {/* Preview Table */}
          <div className="mt-4">
            <h4 className="text-sm font-medium text-slate-400 mb-2">Preview (first 5 rows)</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-700">
                    {previewData.columns.slice(0, 6).map((col) => (
                      <th key={col} className="p-2 text-left text-slate-300">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.preview.map((row, idx) => (
                    <tr key={idx} className="border-t border-slate-700">
                      {previewData.columns.slice(0, 6).map((col) => (
                        <td key={col} className="p-2 text-slate-400 truncate max-w-32">
                          {row[col]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!mapping.studentColumn || !mapping.activityColumn || !mapping.startTimeColumn || !mapping.dateColumn}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
            >
              Import
            </button>
          </div>
        </div>
      )}

      {step === 'importing' && (
        <div className="text-center py-8">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Importing schedules...</p>
        </div>
      )}

      {step === 'complete' && result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl">✅</span>
            <div>
              <h4 className="text-lg font-semibold text-white">Import Complete</h4>
              <p className="text-slate-400">{result.imported} schedules imported</p>
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="bg-yellow-900/30 border border-yellow-600/30 rounded-lg p-3">
              <h5 className="text-sm font-medium text-yellow-400 mb-2">Warnings ({result.warnings.length})</h5>
              <ul className="text-xs text-yellow-300/80 space-y-1 max-h-32 overflow-y-auto">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="bg-red-900/30 border border-red-600/30 rounded-lg p-3">
              <h5 className="text-sm font-medium text-red-400 mb-2">Errors ({result.errors.length})</h5>
              <ul className="text-xs text-red-300/80 space-y-1 max-h-32 overflow-y-auto">
                {result.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={handleClose}
            className="w-full px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

function ColumnSelect({
  label,
  value,
  onChange,
  columns,
  optional = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  columns: string[];
  optional?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm"
      >
        {optional && <option value="">-- None --</option>}
        {columns.map((col) => (
          <option key={col} value={col}>
            {col}
          </option>
        ))}
      </select>
    </div>
  );
}





