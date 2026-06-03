import yaml from 'js-yaml';
import Papa from 'papaparse';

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
