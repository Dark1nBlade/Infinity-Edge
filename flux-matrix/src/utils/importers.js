import yaml from 'js-yaml';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const parseOpenAPI = (content) => {
  try {
    const spec = typeof content === 'string' ? yaml.load(content) : content;
    const nodes = [];
    const edges = [];
    const serviceId = spec.info?.title?.toLowerCase().replace(/\s+/g, '-') || 'api-service';
    nodes.push({ data: { id: serviceId, label: spec.info?.title || 'Imported API', type: 'rest', domain: 'Imported' } });
    if (spec.paths) {
      Object.keys(spec.paths).forEach((path) => {
        Object.keys(spec.paths[path]).forEach((method) => {
          const endpointId = `${serviceId}-${method}-${path.replace(/\//g, '-')}`;
          edges.push({
            data: { id: endpointId, source: 'client-placeholder', target: serviceId, label: `${method.toUpperCase()} ${path}`, method: method.toUpperCase(), status: 200 }
          });
        });
      });
    }
    if (edges.length > 0) {
      nodes.push({ data: { id: 'client-placeholder', label: 'Client', type: 'client', domain: 'UI' } });
    }
    return { nodes, edges };
  } catch (e) {
    console.error('Failed to parse OpenAPI', e);
    return null;
  }
};

export const parseExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const nodes = [];
        const edges = [];
        const nodeSet = new Set();

        workbook.SheetNames.forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(worksheet);

          if (sheetName.toLowerCase().includes('node')) {
            json.forEach(row => {
              if (row.id) {
                nodes.push({ data: { ...row, id: String(row.id), label: row.label || String(row.id), type: row.type || 'rest', domain: row.domain || 'Imported' } });
                nodeSet.add(String(row.id));
              }
            });
          } else if (sheetName.toLowerCase().includes('edge') || sheetName.toLowerCase().includes('flow')) {
            json.forEach((row, index) => {
              if (row.source && row.target) {
                edges.push({
                  data: {
                    id: `e-${sheetName}-${index}`,
                    source: String(row.source),
                    target: String(row.target),
                    label: row.label || row.endpoint || '',
                    method: row.method || 'GET',
                    status: parseInt(row.status) || 200,
                    latency: parseInt(row.latency) || 0
                  }
                });
                if (!nodeSet.has(String(row.source))) { nodeSet.add(String(row.source)); nodes.push({ data: { id: String(row.source), label: String(row.source), type: 'rest', domain: 'Imported' } }); }
                if (!nodeSet.has(String(row.target))) { nodeSet.add(String(row.target)); nodes.push({ data: { id: String(row.target), label: String(row.target), type: 'rest', domain: 'Imported' } }); }
              }
            });
          } else {
            // Default behavior for single-sheet or mixed sheets: try to find source/target
            json.forEach((row, index) => {
              if (row.source && row.target) {
                edges.push({
                  data: {
                    id: `e-gen-${index}`,
                    source: String(row.source),
                    target: String(row.target),
                    label: row.label || row.endpoint || '',
                    method: row.method || 'GET'
                  }
                });
                if (!nodeSet.has(String(row.source))) { nodeSet.add(String(row.source)); nodes.push({ data: { id: String(row.source), label: String(row.source), type: 'rest', domain: 'Imported' } }); }
                if (!nodeSet.has(String(row.target))) { nodeSet.add(String(row.target)); nodes.push({ data: { id: String(row.target), label: String(row.target), type: 'rest', domain: 'Imported' } }); }
              }
            });
          }
        });

        resolve({ nodes, edges });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const nodes = new Set();
        const edges = [];
        results.data.forEach((row, index) => {
          if (row.source && row.target) {
            nodes.add(row.source);
            nodes.add(row.target);
            edges.push({
              data: { id: `e-${index}`, source: row.source, target: row.target, label: row.label || row.endpoint || '', method: row.method || 'GET', status: parseInt(row.status) || 200, latency: parseInt(row.latency) || 0 }
            });
          }
        });
        const nodeElements = Array.from(nodes).map(id => ({ data: { id, label: id, type: 'rest', domain: 'Imported' } }));
        resolve({ nodes: nodeElements, edges });
      },
      error: (err) => reject(err)
    });
  });
};
