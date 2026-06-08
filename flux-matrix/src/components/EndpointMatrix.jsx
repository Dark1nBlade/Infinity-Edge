import React from 'react';

const EndpointMatrix = ({ elements }) => {
  const nodes = elements.filter(el => el.data.source === undefined);
  const edges = elements.filter(el => el.data.source !== undefined);
  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
  const services = nodes.filter(n => n.data.type === 'rest');

  return (
    <div className="p-6 bg-slate-900 h-full overflow-auto">
      <h2 className="text-xl font-bold mb-4">Endpoint Matrix</h2>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="p-2 border border-slate-700 bg-slate-800 text-left">Service</th>
            {methods.map(m => (
              <th key={m} className="p-2 border border-slate-700 bg-slate-800">{m}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {services.map(s => (
            <tr key={s.data.id}>
              <td className="p-2 border border-slate-700 font-medium">{s.data.label}</td>
              {methods.map(m => {
                const count = edges.filter(e => (e.data.target === s.data.id || e.data.source === s.data.id) && e.data.method === m).length;
                return (
                  <td key={m} className={`p-2 border border-slate-700 text-center ${count > 0 ? 'bg-blue-900/20 text-blue-400' : 'text-slate-600'}`}>
                    {count > 0 ? count : '-'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EndpointMatrix;
