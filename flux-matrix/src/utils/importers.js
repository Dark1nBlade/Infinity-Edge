import yaml from 'js-yaml';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const parseOpenAPI = (content) => {
  try {
    const spec = typeof content === 'string' ? yaml.load(content) : content;
    const nodes = [];
    const edges = [];
    const serviceId = spec.info?.title?.toLowerCase().replace(/\s+/g, '-') || 'api-service';

    nodes.push({
      data: {
        id: serviceId,
        label: spec.info?.title || 'Imported API',
        type: 'rest',
        domain: 'Imported',
        status: 'Active'
      }
    });

    if (spec.paths) {
      Object.keys(spec.paths).forEach((path) => {
        Object.keys(spec.paths[path]).forEach((method) => {
          const endpointId = `edge-${serviceId}-${method}-${path.replace(/\//g, '-')}`;
          edges.push({
            data: {
              id: endpointId,
              source: 'client-placeholder',
              target: serviceId,
              label: `${method.toUpperCase()} ${path}`,
              method: method.toUpperCase(),
              endpoint: path,
              protocol: 'REST',
              status: 'Active',
              version: 0
            }
          });
        });
      });
    }

    if (edges.length > 0) {
      nodes.push({ data: { id: 'client-placeholder', label: 'Client', type: 'client', domain: 'UI', status: 'Active' } });
    }
    return { nodes, edges };
  } catch (e) {
    console.error('Failed to parse OpenAPI', e);
    return null;
  }
};

export const getRawData = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        if (file.name.endsWith('.csv')) {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => resolve(results.data),
            error: (err) => reject(err)
          });
        } else {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(firstSheet);
          resolve(json);
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
};

export const mapDataToElements = (rawData, mapping) => {
  const nodes = new Map();
  const edges = [];

  rawData.forEach((row, index) => {
    const source = String(row[mapping.source] || '');
    const target = String(row[mapping.target] || '');

    if (source && target) {
      if (!nodes.has(source)) {
        nodes.set(source, { data: { id: source, label: source, type: 'rest', status: 'Active' } });
      }
      if (!nodes.has(target)) {
        nodes.set(target, { data: { id: target, label: target, type: 'rest', status: 'Active' } });
      }

      edges.push({
        data: {
          id: `e-${index}`,
          source,
          target,
          method: row[mapping.method] || 'GET',
          endpoint: row[mapping.endpoint] || '',
          label: `${row[mapping.method] || 'GET'} ${row[mapping.endpoint] || ''}`.trim(),
          protocol: row[mapping.protocol] || 'REST',
          auth: row[mapping.auth] || 'None',
          status: row[mapping.status] || 'Active',
          latency: parseInt(row[mapping.latency]) || 0,
          notes: row[mapping.notes] || '',
          version: 0
        }
      });
    }
  });

  return { nodes: Array.from(nodes.values()), edges };
};

// Legacy support
export const parseExcel = async (file) => {
  const raw = await getRawData(file);
  const defaultMapping = {
    source: 'source',
    target: 'target',
    method: 'method',
    endpoint: 'endpoint',
    protocol: 'protocol',
    auth: 'auth',
    status: 'status',
    latency: 'latency',
    notes: 'notes'
  };
  return mapDataToElements(raw, defaultMapping);
};

export const parseCSV = parseExcel;
