export const graphStyles = [
  {
    selector: 'node',
    style: {
      'label': 'data(label)',
      'background-color': '#334155',
      'color': '#f8fafc',
      'text-valign': 'center',
      'text-halign': 'center',
      'font-size': '12px',
      'width': '120px',
      'height': '60px',
      'shape': 'round-rectangle',
      'border-width': 2,
      'border-color': '#64748b'
    }
  },
  {
    selector: 'node[type="client"]',
    style: {
      'background-color': '#1e293b',
      'shape': 'ellipse',
      'width': '80px',
      'height': '80px'
    }
  },
  {
    selector: 'node[type="database"]',
    style: {
      'background-color': '#064e3b',
      'shape': 'barrel',
      'border-color': '#059669'
    }
  },
  {
    selector: 'node[type="third-party"]',
    style: {
      'background-color': '#450a0a',
      'border-color': '#dc2626'
    }
  },
  {
    selector: 'node[type="mq"]',
    style: {
      'background-color': '#3f2b00',
      'shape': 'diamond',
      'width': '100px',
      'height': '100px',
      'border-color': '#d97706'
    }
  },
  {
    selector: 'edge',
    style: {
      'width': 2,
      'label': 'data(label)',
      'line-color': '#64748b',
      'target-arrow-color': '#64748b',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      'font-size': '10px',
      'color': '#94a3b8',
      'text-rotation': 'autorotate',
      'text-margin-y': -10
    }
  },
  {
    selector: 'edge[method="GET"]',
    style: { 'line-color': '#22c55e', 'target-arrow-color': '#22c55e' }
  },
  {
    selector: 'edge[method="POST"]',
    style: { 'line-color': '#3b82f6', 'target-arrow-color': '#3b82f6' }
  },
  {
    selector: 'edge[method="DELETE"]',
    style: { 'line-color': '#ef4444', 'target-arrow-color': '#ef4444' }
  },
  {
    selector: 'edge[method="WS"]',
    style: { 'line-style': 'dashed', 'line-color': '#a855f7', 'target-arrow-color': '#a855f7' }
  },
  {
    selector: 'edge[method="SUB"]',
    style: { 'line-style': 'dashed', 'line-color': '#f59e0b', 'target-arrow-color': '#f59e0b' }
  }
];
