const XLSX = require('xlsx');
const wb = XLSX.utils.book_new();
const data = [
  ["id", "label", "type"],
  ["node1", "Excel Service", "REST API"],
  ["node2", "Database", "Database"]
];
const ws = XLSX.utils.aoa_to_sheet(data);
XLSX.utils.book_append_sheet(wb, ws, "Nodes");

const edges = [
  ["source", "target", "method", "endpoint"],
  ["node1", "node2", "POST", "/save"]
];
const ws2 = XLSX.utils.aoa_to_sheet(edges);
XLSX.utils.book_append_sheet(wb, ws2, "Edges");

XLSX.writeFile(wb, "test.xlsx");
