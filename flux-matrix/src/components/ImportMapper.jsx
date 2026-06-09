import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, ArrowRight } from 'lucide-react';

const ImportMapper = ({ rawData, onComplete, onCancel }) => {
  const [mapping, setMapping] = useState({
    source: '',
    target: '',
    method: '',
    endpoint: '',
    protocol: '',
    auth: '',
    status: '',
    latency: '',
    notes: ''
  });

  const columns = rawData.length > 0 ? Object.keys(rawData[0]) : [];

  useEffect(() => {
    // Auto-map based on common names
    const newMapping = { ...mapping };
    columns.forEach(col => {
      const lower = col.toLowerCase();
      if (lower.includes('source') || lower.includes('from')) newMapping.source = col;
      if (lower.includes('target') || lower.includes('to')) newMapping.target = col;
      if (lower.includes('method')) newMapping.method = col;
      if (lower.includes('endpoint') || lower.includes('path')) newMapping.endpoint = col;
      if (lower.includes('protocol')) newMapping.protocol = col;
      if (lower.includes('auth')) newMapping.auth = col;
      if (lower.includes('status')) newMapping.status = col;
      if (lower.includes('latency')) newMapping.latency = col;
      if (lower.includes('notes')) newMapping.notes = col;
    });
    setMapping(newMapping);
  }, [columns]);

  const isValid = mapping.source && mapping.target;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Check className="text-green-500" /> Map Your Data
          </h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 flex flex-col md:flex-row gap-8">
          <div className="flex-1 space-y-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Column Mapping</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(mapping).map((key) => (
                <div key={key} className="space-y-1">
                  <label className="text-xs font-medium text-slate-500 capitalize">
                    {key} {['source', 'target'].includes(key) && <span className="text-red-500">*</span>}
                  </label>
                  <select
                    value={mapping[key]}
                    onChange={(e) => setMapping({ ...mapping, [key]: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    <option value="">-- Ignore --</option>
                    {columns.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>
                </div>
              ))}
            </div>
            {!isValid && (
              <div className="flex items-center gap-2 text-amber-500 text-xs mt-4 bg-amber-500/10 p-3 rounded-md border border-amber-500/20">
                <AlertCircle size={14} />
                Source and Target columns are required to generate a graph.
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Data Preview</h3>
            <div className="flex-1 border border-slate-800 rounded-lg overflow-auto bg-slate-950/50">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-900 border-b border-slate-800">
                  <tr>
                    {columns.map(col => (
                      <th key={col} className="p-2 text-left font-mono text-slate-500">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rawData.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                      {columns.map(col => (
                        <td key={col} className="p-2 truncate max-w-[150px]">{String(row[col] || '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rawData.length > 10 && (
                <div className="p-2 text-center text-slate-600 italic">
                  Showing first 10 of {rawData.length} rows
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
          >
            Cancel
          </button>
          <button
            disabled={!isValid}
            onClick={() => onComplete(mapping)}
            className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${
              isValid
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Generate Diagram <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportMapper;
