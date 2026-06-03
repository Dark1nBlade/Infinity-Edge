import React, { useState } from 'react';
import FluxMatrix from './components/FluxMatrix';
import EndpointMatrix from './components/EndpointMatrix';
import DependencyMatrix from './components/DependencyMatrix';
import { demoData } from './data/demoData';
import { parseOpenAPI, parseExcel, parseCSV } from './utils/importers';
import {
  Activity, Layout, Layers, Search, Settings, FileJson, Download, Info, ChevronRight, ChevronLeft, Upload
} from 'lucide-react';

function App() {
  const [elements, setElements] = useState([...demoData.nodes, ...demoData.edges]);
  const [layout, setLayout] = useState({ name: 'cose', animate: true });
  const [selectedItem, setSelectedItem] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('canvas'); // 'canvas', 'matrix', 'dependency'
  const [cy, setCy] = useState(null);
  const [versionIndex, setVersionIndex] = useState(2); // 0, 1, 2 (v1.0, v1.1, v1.2)
  const [environment, setEnvironment] = useState('Staging'); // 'Development', 'Staging', 'Production'
  const [selectedDomains, setSelectedDomains] = useState([]);

  const domains = Array.from(new Set(elements.filter(el => el.data.domain).map(el => el.data.domain)));

  const versions = [
    { label: 'v1.0.0', date: '2023-01-01' },
    { label: 'v1.1.0', date: '2023-06-01' },
    { label: 'v1.2.0 (Latest)', date: '2024-02-01' }
  ];

  const filteredElements = elements.filter(el => {
    // Filter by domain
    if (selectedDomains.length > 0) {
      if (el.data.domain && !selectedDomains.includes(el.data.domain)) return false;
      if (el.data.source) {
        const sourceNode = elements.find(n => n.data.id === el.data.source);
        const targetNode = elements.find(n => n.data.id === el.data.target);
        if (sourceNode?.data.domain && !selectedDomains.includes(sourceNode.data.domain)) return false;
        if (targetNode?.data.domain && !selectedDomains.includes(targetNode.data.domain)) return false;
      }
    }

    // Mock environment filtering
    if (environment === 'Production') {
      if (el.data.domain === 'Internal' || el.data.domain === 'Infrastructure') {
        // Just an example, maybe hide infrastructure in prod view for simplicity
      }
    }

    // Mock version filtering: hide some nodes/edges in older versions
    if (versionIndex === 0) {
      if (el.data.id === 'notification-service' || el.data.target === 'notification-service' || el.data.source === 'notification-service') return false;
      if (el.data.id === 'message-queue' || el.data.target === 'message-queue' || el.data.source === 'message-queue') return false;
    }
    if (versionIndex <= 1) {
      if (el.data.id === 'payment-gateway' || el.data.target === 'payment-gateway' || el.data.source === 'payment-gateway') return false;
    }

    if (!searchTerm) return true;
    const label = el.data.label?.toLowerCase() || '';
    const id = el.data.id?.toLowerCase() || '';
    return label.includes(searchTerm.toLowerCase()) || id.includes(searchTerm.toLowerCase());
  });

  const layouts = [
    { name: 'cose', label: 'Organic', icon: <Activity size={18} /> },
    { name: 'grid', label: 'Grid', icon: <Layout size={18} /> },
    { name: 'circle', label: 'Circle', icon: <Layers size={18} /> },
    { name: 'breadthfirst', label: 'Tree', icon: <ChevronRight size={18} className="rotate-90" /> }
  ];

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden">
      <aside className="w-64 border-r border-slate-800 bg-slate-900 flex flex-col z-20">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg"><Activity size={20} className="text-white" /></div>
          <h1 className="font-bold text-xl tracking-tight">Flux Matrix</h1>
        </div>
        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">View Mode</label>
            <div className="mt-2 flex flex-col gap-2">
              <button onClick={() => setViewMode('canvas')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'canvas' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Activity size={18} /> Canvas View</button>
              <button onClick={() => setViewMode('matrix')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'matrix' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Layout size={18} /> Endpoint Matrix</button>
              <button onClick={() => setViewMode('dependency')} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${viewMode === 'dependency' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}><Layers size={18} /> Dependency Matrix</button>
            </div>
          </div>
          {viewMode === 'canvas' && (
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Layout Engine</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {layouts.map((l) => (
                  <button key={l.name} onClick={() => setLayout({ name: l.name, animate: true })} className={`flex items-center gap-2 p-2 rounded-md transition-all text-sm ${layout.name === l.name ? 'bg-blue-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}>{l.icon}{l.label}</button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Discovery</label>
            <div className="mt-2 space-y-2">
              <label className="w-full flex items-center gap-3 p-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm text-slate-300 cursor-pointer">
                <FileJson size={18} /> Import OpenAPI
                <input type="file" accept=".json,.yaml,.yml" className="hidden" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (file) { const text = await file.text(); const result = parseOpenAPI(text); if (result) setElements([...result.nodes, ...result.edges]); }
                }} />
              </label>
              <label className="w-full flex items-center gap-3 p-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm text-slate-300 cursor-pointer">
                <Upload size={18} /> Import CSV/Excel
                <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={async (e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const result = file.name.endsWith('.csv') ? await parseCSV(file) : await parseExcel(file);
                    if (result) setElements([...result.nodes, ...result.edges]);
                  }
                }} />
              </label>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filters</label>
            <div className="mt-2 space-y-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 text-slate-500" size={16} />
                <input type="text" placeholder="Search endpoints..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-800 border-none rounded-md py-2 pl-8 pr-2 text-sm focus:ring-1 focus:ring-blue-500" />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 uppercase">Domains</label>
                <div className="mt-1 flex flex-wrap gap-1">
                  {domains.map(d => (
                    <button
                      key={d}
                      onClick={() => {
                        setSelectedDomains(prev =>
                          prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
                        )
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] border transition-colors ${
                        selectedDomains.includes(d)
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-800 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Evolution Timeline</label>
            <div className="mt-4 px-2">
              <input
                type="range"
                min="0"
                max="2"
                value={versionIndex}
                onChange={(e) => setVersionIndex(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-mono">
                <span>v1.0</span>
                <span>v1.1</span>
                <span>v1.2</span>
              </div>
              <p className="text-center text-xs mt-2 text-blue-400 font-medium">{versions[versionIndex].label}</p>
            </div>
          </div>
          <div className="flex justify-between items-center text-slate-500 pt-4 border-t border-slate-800">
            <Settings size={20} className="hover:text-slate-300 cursor-pointer" /><Info size={20} className="hover:text-slate-300 cursor-pointer" />
          </div>
        </div>
      </aside>
      <main className="relative flex-1 flex flex-col">
        <header className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex items-center px-4 justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="appearance-none bg-slate-800 border border-slate-700 rounded-full px-8 py-1 text-xs focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer"
              >
                <option>Development</option>
                <option>Staging</option>
                <option>Production</option>
              </select>
              <div className={`absolute left-3 top-2.5 w-2 h-2 rounded-full animate-pulse ${
                environment === 'Production' ? 'bg-red-500' : environment === 'Staging' ? 'bg-green-500' : 'bg-blue-500'
              }`} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { if (cy) { const svgContent = cy.svg({ full: true }); const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'flux-matrix-arch.svg'; link.click(); } }} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-sm font-medium">Export SVG</button>
            <button onClick={() => { const data = JSON.stringify(elements); const blob = new Blob([data], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'flux-matrix-data.json'; link.click(); }} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm font-medium">Export JSON</button>
          </div>
        </header>
        <div className="flex-1">
          {viewMode === 'canvas' ? (
            <FluxMatrix elements={filteredElements} layout={layout} setCy={setCy} onNodeSelect={(node) => { setSelectedItem({ type: 'node', data: node }); setShowSidebar(true); }} onEdgeSelect={(edge) => { setSelectedItem({ type: 'edge', data: edge }); setShowSidebar(true); }} />
          ) : viewMode === 'matrix' ? (
            <EndpointMatrix elements={filteredElements} />
          ) : (
            <DependencyMatrix elements={filteredElements} />
          )}
        </div>
      </main>
      {showSidebar && selectedItem && (
        <aside className="w-80 border-l border-slate-800 bg-slate-900 z-20 flex flex-col">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center"><h2 className="font-semibold">{selectedItem.type === 'node' ? 'Service Details' : 'Endpoint Details'}</h2><button onClick={() => setSelectedItem(null)} className="text-slate-500 hover:text-white"><ChevronRight size={20} /></button></div>
          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <div><h3 className="text-xs font-bold text-slate-500 uppercase">Label</h3><p className="text-lg font-medium">{selectedItem.data.label}</p></div>
            <div><h3 className="text-xs font-bold text-slate-500 uppercase">ID</h3><p className="text-sm font-mono bg-slate-800 p-1 rounded inline-block">{selectedItem.data.id}</p></div>
            {selectedItem.data.domain && (<div><h3 className="text-xs font-bold text-slate-500 uppercase">Domain</h3><span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded-full text-xs border border-blue-800/50">{selectedItem.data.domain}</span></div>)}
            {selectedItem.data.method && (<div><h3 className="text-xs font-bold text-slate-500 uppercase">Method</h3><span className={`px-2 py-0.5 rounded-full text-xs font-bold ${selectedItem.data.method === 'GET' ? 'bg-green-900/30 text-green-400 border border-green-800/50' : selectedItem.data.method === 'POST' ? 'bg-blue-900/30 text-blue-400 border border-blue-800/50' : 'bg-slate-800 text-slate-300 border border-slate-700'}`}>{selectedItem.data.method}</span></div>)}
            <div className="mt-8 pt-8 border-t border-slate-800"><h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Auto-Documentation</h3><pre className="bg-slate-950 p-3 rounded text-[10px] font-mono text-slate-400 overflow-x-auto">{selectedItem.type === 'edge' ? `curl -X ${selectedItem.data.method} \\ \n  "https://api.example.com${selectedItem.data.label.split(' ')[1] || ''}"` : `# ${selectedItem.data.label} docs\n\nBase URL: http://${selectedItem.data.id}.internal\nStatus: Healthy`}</pre></div>
          </div>
        </aside>
      )}
    </div>
  );
}

export default App;
