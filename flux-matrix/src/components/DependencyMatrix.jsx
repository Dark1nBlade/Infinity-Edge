import React from 'react';

const DependencyMatrix = ({ elements }) => {
  const nodes = elements.filter(el => el.data.source === undefined);
  const edges = elements.filter(el => el.data.source !== undefined);

  const services = nodes.filter(n => ['rest', 'websocket', 'third-party', 'database', 'mq'].includes(n.data.type));

  return (
    <div className="p-6 bg-slate-900 h-full overflow-auto">
      <h2 className="text-xl font-bold mb-4">Dependency Matrix</h2>
      <p className="text-sm text-slate-400 mb-6">Rows represent source services, columns represent target services.</p>
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="p-2 border border-slate-700 bg-slate-800 text-left min-w-[150px]">Source \ Target</th>
            {services.map(s => (
              <th key={s.data.id} className="p-2 border border-slate-700 bg-slate-800 text-xs rotate-45 h-32 align-bottom pb-4">
                {s.data.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {services.map(source => (
            <tr key={source.data.id}>
              <td className="p-2 border border-slate-700 font-medium bg-slate-800/50 text-sm">{source.data.label}</td>
              {services.map(target => {
                const calls = edges.filter(e => e.data.source === source.data.id && e.data.target === target.data.id);
                const isSelf = source.data.id === target.data.id;
                return (
                  <td
                    key={target.data.id}
                    className={`p-2 border border-slate-700 text-center w-12 h-12 ${
                      calls.length > 0 ? 'bg-blue-600/40 text-white font-bold' : isSelf ? 'bg-slate-800/20' : 'text-slate-700'
                    }`}
                    title={`${source.data.label} -> ${target.data.label}: ${calls.length} calls`}
                  >
                    {calls.length > 0 ? calls.length : ''}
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

export default DependencyMatrix;
