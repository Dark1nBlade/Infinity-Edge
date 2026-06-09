import React, { useState, useMemo } from 'react';
import FluxMatrix from './components/FluxMatrix';
import EndpointMatrix from './components/EndpointMatrix';
import DependencyMatrix from './components/DependencyMatrix';
import ImportMapper from './components/ImportMapper';
import { demoData } from './data/demoData';
import { parseOpenAPI, getRawData, mapDataToElements } from './utils/importers';
import { exportToExcel, generateMermaid, generatePlantUML } from './utils/exporters';
import {
  Activity, Layout, Layers, Search, Settings, FileJson, Download, Info, ChevronRight,
  ChevronLeft, Upload, Database, Globe, Cpu, Server, Share2, Undo2, Redo2, Table, Eye, Filter, Code
} from 'lucide-react';

function App() {
  const [elements, setElements] = useState([...demoData.nodes, ...demoData.edges]);
  const [layout, setLayout] = useState({ name: 'cose', animate: true });
  const [selectedItem, setSelectedItem] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('canvas'); // canvas, matrix, dependency, raw
  const [graphView, setGraphView] = useState('architecture'); // architecture, endpoint
  const [cy, setCy] = useState(null);
  const [versionIndex, setVersionIndex] = useState(2);
  const [environment, setEnvironment] = useState('Staging');

  // Advanced Filters
  const [selectedDomains, setSelectedDomains] = useState([]);
  const [selectedProtocols, setSelectedProtocols] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedAuthTypes, setSelectedAuthTypes] = useState([]);

  const [importingData, setImportingData] = useState(null);
  const [history, setHistory] = useState([[...demoData.nodes, ...demoData.edges]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showExportModal, setShowExportModal] = useState(false);

  const domains = useMemo(() => Array.from(new Set(elements.filter(el => el.data.domain).map(el => el.data.domain))), [elements]);
  const protocols = useMemo(() => Array.from(new Set(elements.filter(el => el.data.protocol).map(el => el.data.protocol))), [elements]);
  const statuses = useMemo(() => Array.from(new Set(elements.filter(el => el.data.status).map(el => el.data.status))), [elements]);
  const authTypes = useMemo(() => Array.from(new Set(elements.filter(el => el.data.auth).map(el => el.data.auth))), [elements]);

  const versions = [
    { label: 'v1.0.0', date: '2023-01-01' },
    { label: 'v1.1.0', date: '2023-06-01' },
    { label: 'v1.2.0 (Latest)', date: '2024-02-01' }
  ];

  const nodeMap = useMemo(() => new Map(elements.map(el => [el.data.id, el.data])), [elements]);

  const processedElements = useMemo(() => {
    let filtered = elements.filter(el => {
      // Version filter
      if (el.data.version !== undefined && el.data.version > versionIndex) return false;

      // Domain filter
      if (selectedDomains.length > 0) {
        if (el.data.domain && !selectedDomains.includes(el.data.domain)) return false;
        if (el.data.source) {
          const sourceNodeData = nodeMap.get(el.data.source);
          const targetNodeData = nodeMap.get(el.data.target);
          if (sourceNodeData?.domain && !selectedDomains.includes(sourceNodeData.domain)) return false;
          if (targetNodeData?.domain && !selectedDomains.includes(targetNodeData.domain)) return false;
        }
      }

      // Protocol filter
      if (selectedProtocols.length > 0 && el.data.protocol && !selectedProtocols.includes(el.data.protocol)) return false;

      // Status filter
      if (selectedStatuses.length > 0 && el.data.status && !selectedStatuses.includes(el.data.status)) return false;

      // Auth filter
      if (selectedAuthTypes.length > 0 && el.data.auth && !selectedAuthTypes.includes(el.data.auth)) return false;

      // Search filter
      if (!searchTerm) return true;
      const label = el.data.label?.toLowerCase() || '';
      const id = el.data.id?.toLowerCase() || '';
      const endpoint = el.data.endpoint?.toLowerCase() || '';
      return label.includes(searchTerm.toLowerCase()) || id.includes(searchTerm.toLowerCase()) || endpoint.includes(searchTerm.toLowerCase());
    });

    if (viewMode === 'canvas' && graphView === 'endpoint') {
      const endpointNodes = [];
      const endpointEdges = [];
      const serviceNodes = filtered.filter(el => !el.data.source);
      const apiEdges = filtered.filter(el => el.data.source);

      const compoundNodes = serviceNodes.map(s => ({
        data: { ...s.data, id: s.data.id, label: s.data.label }
      }));

      apiEdges.forEach(e => {
        const endpointNodeId = `ep-${e.data.id}`;
        endpointNodes.push({
          data: {
            id: endpointNodeId,
            label: e.data.endpoint || e.data.label,
            parent: e.data.target,
            type: 'endpoint',
            method: e.data.method,
            protocol: e.data.protocol,
            status: e.data.status
          }
        });
        endpointEdges.push({
          data: {
            id: `edge-${e.data.id}`,
            source: e.data.source,
            target: endpointNodeId,
            label: e.data.method,
            protocol: e.data.protocol
          }
        });
      });

      return [...compoundNodes, ...endpointNodes, ...endpointEdges];
    }

    return filtered;
  }, [elements, versionIndex, selectedDomains, selectedProtocols, selectedStatuses, selectedAuthTypes, searchTerm, viewMode, graphView, nodeMap]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.name.endsWith('.json') || file.name.endsWith('.yaml') || file.name.endsWith('.yml')) {
      const text = await file.text();
      const result = parseOpenAPI(text);
      if (result) updateElements([...result.nodes, ...result.edges]);
    } else {
      const raw = await getRawData(file);
      setImportingData(raw);
    }
  };

  const onMappingComplete = (mapping) => {
    const result = mapDataToElements(importingData, mapping);
    updateElements([...result.nodes, ...result.edges]);
    setImportingData(null);
  };

  const updateElements = (newElements) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setElements(newElements);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements(history[historyIndex + 1]);
    }
  };

  const layouts = [
    { name: 'cose', label: 'Organic', icon: <Activity size={18} /> },
    { name: 'grid', label: 'Grid', icon: <Layout size={18} /> },
    { name: 'circle', label: 'Circle', icon: <Layers size={18} /> },
    { name: 'breadthfirst', label: 'Tree', icon: <ChevronRight size={18} className="rotate-90" /> }
  ];

  const FilterGroup = ({ label, options, selected, onChange }) => (
    <div>
      <label className="text-[9px] font-bold text-slate-600 uppercase mb-2 block">{label}</label>
      <div className="flex flex-wrap gap-1">
        {options.filter(Boolean).map(opt => (
          <button
            key={opt}
            onClick={() => onChange(prev => prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt])}
            className={`px-2 py-0.5 rounded text-[10px] border transition-all ${
              selected.includes(opt) ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {importingData && (
        <ImportMapper
          rawData={importingData}
          onComplete={onMappingComplete}
          onCancel={() => setImportingData(null)}
        />
      )}

      {showExportModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Download /> Export Documentation</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 space-y-3">
                <h3 className="font-bold flex items-center gap-2"><Table size={18} className="text-green-500" /> API Matrix (Excel)</h3>
                <p className="text-xs text-slate-400">Download the current mapping as a structured Excel file for external reporting.</p>
                <button onClick={() => { exportToExcel(elements); setShowExportModal(false); }} className="w-full py-2 bg-green-600 hover:bg-green-500 rounded text-xs font-bold transition-all">Download .xlsx</button>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 space-y-3">
                <h3 className="font-bold flex items-center gap-2"><Code size={18} className="text-blue-500" /> Mermaid Diagram</h3>
                <p className="text-xs text-slate-400">Generate Mermaid.js code for your markdown documentation or GitHub READMEs.</p>
                <button onClick={() => { navigator.clipboard.writeText(generateMermaid(elements)); alert('Mermaid code copied!'); setShowExportModal(false); }} className="w-full py-2 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold transition-all">Copy to Clipboard</button>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 space-y-3">
                <h3 className="font-bold flex items-center gap-2"><Cpu size={18} className="text-amber-500" /> PlantUML</h3>
                <p className="text-xs text-slate-400">Standard UML notation for Enterprise Architect, IntelliJ, or VS Code plugins.</p>
                <button onClick={() => { navigator.clipboard.writeText(generatePlantUML(elements)); alert('PlantUML code copied!'); setShowExportModal(false); }} className="w-full py-2 bg-amber-600 hover:bg-amber-500 rounded text-xs font-bold transition-all">Copy to Clipboard</button>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 space-y-3">
                <h3 className="font-bold flex items-center gap-2"><Globe size={18} className="text-purple-500" /> API Collection</h3>
                <p className="text-xs text-slate-400">Export as an OpenAPI-compatible JSON structure for import into Postman.</p>
                <button className="w-full py-2 bg-purple-600/50 text-purple-200 rounded text-xs font-bold cursor-not-allowed">Coming Soon</button>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setShowExportModal(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      <aside className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col z-20">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-900/20">
            <Activity size={20} className="text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Flux Matrix
          </h1>
        </div>

        <div className="p-4 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">View Mode</label>
            <div className="mt-2 flex flex-col gap-1">
              <button onClick={() => setViewMode('canvas')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'canvas' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}><Activity size={16} /> Canvas View</button>
              <button onClick={() => setViewMode('matrix')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'matrix' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}><Layout size={16} /> Endpoint Matrix</button>
              <button onClick={() => setViewMode('dependency')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'dependency' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}><Layers size={16} /> Dependency Matrix</button>
              <button onClick={() => setViewMode('raw')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'raw' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}><Table size={16} /> Raw Data</button>
            </div>
          </div>

          {viewMode === 'canvas' && (
            <>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Topology Depth</label>
                <div className="mt-2 flex gap-1 bg-slate-800 p-1 rounded-lg">
                  <button
                    onClick={() => setGraphView('architecture')}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-bold transition-all ${graphView === 'architecture' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Service
                  </button>
                  <button
                    onClick={() => setGraphView('endpoint')}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-bold transition-all ${graphView === 'endpoint' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Endpoint
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Layout Engine</label>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {layouts.map((l) => (
                    <button
                      key={l.name}
                      onClick={() => setLayout({ name: l.name, animate: true })}
                      className={`flex items-center gap-2 p-2 rounded-md transition-all text-xs ${layout.name === l.name ? 'bg-slate-800 text-blue-400 border border-blue-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                    >
                      {l.icon}{l.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Discovery</label>
            <div className="mt-2 space-y-1">
              <label className="w-full flex items-center gap-3 p-2 hover:bg-slate-800 rounded-md text-sm text-slate-400 hover:text-slate-200 cursor-pointer transition-colors border border-transparent hover:border-slate-700">
                <FileJson size={16} className="text-blue-500" /> OpenAPI
                <input type="file" accept=".json,.yaml,.yml" className="hidden" onChange={handleFileUpload} />
              </label>
              <label className="w-full flex items-center gap-3 p-2 hover:bg-slate-800 rounded-md text-sm text-slate-400 hover:text-slate-200 cursor-pointer transition-colors border border-transparent hover:border-slate-700">
                <Upload size={16} className="text-green-500" /> Excel/CSV
                <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Filters</label>
              <Filter size={12} className="text-slate-600" />
            </div>
            <div className="space-y-4">
              <div className="relative group">
                <Search className="absolute left-2 top-2.5 text-slate-600 group-focus-within:text-blue-500 transition-colors" size={14} />
                <input
                  type="text"
                  placeholder="Service, endpoint..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-md py-2 pl-8 pr-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <FilterGroup label="Domains" options={domains} selected={selectedDomains} onChange={setSelectedDomains} />
              <FilterGroup label="Protocol" options={protocols} selected={selectedProtocols} onChange={setSelectedProtocols} />
              <FilterGroup label="Status" options={statuses} selected={selectedStatuses} onChange={setSelectedStatuses} />
              <FilterGroup label="Auth Type" options={authTypes} selected={selectedAuthTypes} onChange={setSelectedAuthTypes} />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="flex justify-between items-center mb-4">
            <button onClick={undo} title="Undo Layout" disabled={historyIndex === 0} className={`p-1.5 rounded hover:bg-slate-800 transition-colors ${historyIndex === 0 ? 'text-slate-700' : 'text-slate-400'}`}><Undo2 size={18} /></button>
            <button onClick={redo} title="Redo Layout" disabled={historyIndex === history.length - 1} className={`p-1.5 rounded hover:bg-slate-800 transition-colors ${historyIndex === history.length - 1 ? 'text-slate-700' : 'text-slate-400'}`}><Redo2 size={18} /></button>
            <div className="h-4 w-px bg-slate-800" />
            <button className="p-1.5 rounded hover:bg-slate-800 text-slate-400 transition-colors"><Settings size={18} /></button>
            <button className="p-1.5 rounded hover:bg-slate-800 text-slate-400 transition-colors"><Share2 size={18} /></button>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Evolution Timeline</label>
            <div className="mt-4 px-1">
              <input type="range" min="0" max="2" value={versionIndex} onChange={(e) => setVersionIndex(parseInt(e.target.value))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600" />
              <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-mono"><span>v1.0</span><span>v1.1</span><span>v1.2</span></div>
              <p className="text-center text-[10px] mt-1 text-blue-500 font-bold uppercase tracking-tighter">{versions[versionIndex].label}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="relative flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center px-4 justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="appearance-none bg-slate-800/50 border border-slate-700 hover:border-slate-600 rounded-full px-8 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer transition-all pr-10"
              >
                <option>Development</option>
                <option>Staging</option>
                <option>Production</option>
              </select>
              <div className={`absolute left-3 top-3 w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)] ${
                environment === 'Production' ? 'bg-red-500' : environment === 'Staging' ? 'bg-green-500' : 'bg-blue-500'
              }`} />
              <ChevronRight size={14} className="absolute right-3 top-3 rotate-90 text-slate-500" />
            </div>

            <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/30 rounded-full border border-slate-800/50">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">System Healthy</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => { if (cy) { const svgContent = cy.svg({ full: true }); const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'flux-matrix-arch.svg'; link.click(); } }} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-bold transition-all border border-slate-700 flex items-center gap-2">
              <Eye size={14} /> Export SVG
            </button>
            <button onClick={() => setShowExportModal(true)} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2">
              <Download size={14} /> Export Data
            </button>
          </div>
        </header>

        <div className="flex-1 min-h-0">
          {viewMode === 'canvas' ? (
            <FluxMatrix
              elements={processedElements}
              layout={layout}
              setCy={setCy}
              viewMode={graphView}
              onNodeSelect={(node) => { setSelectedItem({ type: 'node', data: node }); setShowSidebar(true); }}
              onEdgeSelect={(edge) => { setSelectedItem({ type: 'edge', data: edge }); setShowSidebar(true); }}
            />
          ) : viewMode === 'matrix' ? (
            <EndpointMatrix elements={processedElements} />
          ) : viewMode === 'dependency' ? (
            <DependencyMatrix elements={processedElements} />
          ) : (
            <div className="h-full bg-slate-950 overflow-auto p-4 custom-scrollbar">
               <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-900 border-b border-slate-800">
                  <tr>
                    <th className="p-2 text-left text-slate-500">ID</th>
                    <th className="p-2 text-left text-slate-500">Label</th>
                    <th className="p-2 text-left text-slate-500">Source</th>
                    <th className="p-2 text-left text-slate-500">Target</th>
                    <th className="p-2 text-left text-slate-500">Protocol</th>
                    <th className="p-2 text-left text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {elements.map((el, i) => (
                    <tr key={i} className="border-b border-slate-900 hover:bg-slate-900/30">
                      <td className="p-2 font-mono text-blue-400">{el.data.id}</td>
                      <td className="p-2">{el.data.label}</td>
                      <td className="p-2 text-slate-500">{el.data.source || '-'}</td>
                      <td className="p-2 text-slate-500">{el.data.target || '-'}</td>
                      <td className="p-2"><span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px]">{el.data.protocol || '-'}</span></td>
                      <td className="p-2"><span className={`px-1.5 py-0.5 rounded-full text-[10px] ${el.data.status === 'Active' ? 'bg-green-900/30 text-green-500' : 'bg-slate-800'}`}>{el.data.status || '-'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {showSidebar && selectedItem && (
        <aside className="w-80 border-l border-slate-800 bg-slate-900 z-20 flex flex-col shadow-2xl">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/20">
            <h2 className="font-bold text-sm uppercase tracking-widest text-slate-400">
              {selectedItem.data.type === 'endpoint' ? 'Endpoint Details' : 'Service Details'}
            </h2>
            <button onClick={() => setSelectedItem(null)} className="text-slate-500 hover:text-white transition-colors p-1 hover:bg-slate-800 rounded">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto space-y-6 custom-scrollbar">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl shadow-inner ${selectedItem.data.type === 'endpoint' ? 'bg-blue-600/20 text-blue-400 border border-blue-900/20' : 'bg-slate-800 text-slate-400 border border-slate-700/50'}`}>
                {selectedItem.data.type === 'endpoint' ? <Globe size={24} /> : <Server size={24} />}
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Display Name</p>
                <h3 className="text-xl font-bold leading-tight">{selectedItem.data.label}</h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800/50">
              <div>
                <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-1">ID</h4>
                <p className="text-xs font-mono bg-slate-950 p-1.5 rounded border border-slate-800 truncate" title={selectedItem.data.id}>{selectedItem.data.id}</p>
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-1">Domain</h4>
                <span className="inline-block px-2 py-1 bg-blue-900/20 text-blue-400 rounded text-[10px] font-bold border border-blue-900/50">
                  {selectedItem.data.domain || 'Core'}
                </span>
              </div>
            </div>

            {selectedItem.data.method && (
              <div className="flex gap-4 items-center p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                <div className="flex-1">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-1">Method / Protocol</h4>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      selectedItem.data.method === 'GET' ? 'bg-green-600 text-white' :
                      selectedItem.data.method === 'POST' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-white'
                    }`}>
                      {selectedItem.data.method}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{selectedItem.data.protocol || 'REST'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-1">Status</h4>
                  <span className={`text-xs font-bold ${selectedItem.data.status === 'Active' ? 'text-green-500' : 'text-amber-500'}`}>
                    {selectedItem.data.status || 'Active'}
                  </span>
                </div>
              </div>
            )}

            {selectedItem.data.latency > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-2">Performance Metrics</h4>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${selectedItem.data.latency > 500 ? 'bg-amber-500' : 'bg-green-500'}`} style={{width: `${Math.min(100, selectedItem.data.latency / 10)}%`}} />
                </div>
                <p className="text-[10px] mt-1 text-slate-500">Avg. Latency: <span className="text-slate-300 font-bold">{selectedItem.data.latency}ms</span></p>
              </div>
            )}

            <div className="pt-6 border-t border-slate-800">
              <h4 className="text-[10px] font-bold text-slate-600 uppercase mb-3">Implementation Details</h4>
              <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden shadow-inner">
                <div className="bg-slate-900 px-3 py-1 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] font-mono text-slate-500">snippet.sh</span>
                  <button className="text-[10px] text-blue-500 font-bold hover:text-blue-400 transition-colors">Copy</button>
                </div>
                <pre className="p-3 text-[10px] font-mono text-slate-400 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {selectedItem.data.type === 'endpoint'
                    ? `curl -X ${selectedItem.data.method} \\ \n  "https://api.internal${selectedItem.data.label}" \\ \n  -H "Authorization: Bearer $TOKEN"`
                    : `# Service Infrastructure\n\nHealth Check: /health\nMetrics: /metrics\nReplica Count: 3\nMemory Limit: 512Mi`
                  }
                </pre>
              </div>
            </div>

            {selectedItem.data.notes && (
              <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10">
                <h4 className="text-[10px] font-bold text-amber-500 uppercase mb-1 flex items-center gap-1">
                  <Info size={10} /> Metadata Notes
                </h4>
                <p className="text-xs text-slate-400 italic font-medium leading-normal">"{selectedItem.data.notes}"</p>
              </div>
            )}

            {selectedItem.data.auth && selectedItem.data.auth !== 'None' && (
              <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/10">
                <h4 className="text-[10px] font-bold text-blue-400 uppercase mb-1 flex items-center gap-1">
                  <Cpu size={10} /> Security / Auth
                </h4>
                <p className="text-xs text-slate-300 font-bold">{selectedItem.data.auth}</p>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

export default App;
