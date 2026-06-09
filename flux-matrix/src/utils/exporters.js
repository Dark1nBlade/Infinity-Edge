import * as XLSX from 'xlsx';

export const exportToExcel = (elements) => {
  const nodes = elements.filter(el => !el.data.source).map(el => el.data);
  const edges = elements.filter(el => el.data.source).map(el => el.data);

  const wb = XLSX.utils.book_new();

  const wsNodes = XLSX.utils.json_to_sheet(nodes);
  XLSX.utils.book_append_sheet(wb, wsNodes, "Services");

  const wsEdges = XLSX.utils.json_to_sheet(edges);
  XLSX.utils.book_append_sheet(wb, wsEdges, "API Flows");

  XLSX.writeFile(wb, "flux-matrix-export.xlsx");
};

export const generateMermaid = (elements) => {
  let mermaid = "graph TD\n";
  const edges = elements.filter(el => el.data.source);

  edges.forEach(e => {
    mermaid += `    ${e.data.source} -->|${e.data.method} ${e.data.endpoint || ''}| ${e.data.target}\n`;
  });

  return mermaid;
};

export const generatePlantUML = (elements) => {
  let puml = "@startuml\n";
  const nodes = elements.filter(el => !el.data.source);
  const edges = elements.filter(el => el.data.source);

  nodes.forEach(n => {
    puml += `component [${n.data.label}] as ${n.data.id}\n`;
  });

  edges.forEach(e => {
    puml += `${e.data.source} --> ${e.data.target} : ${e.data.method} ${e.data.endpoint || ''}\n`;
  });

  puml += "@enduml";
  return puml;
};
