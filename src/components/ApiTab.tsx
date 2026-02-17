import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function ApiTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="API details are not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="API Design" content={document.apiDesign} />
      {(document.apiContracts?.length || document.apiEndpoints?.length) ? (
        <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900/70">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-800 text-slate-300">
                <tr>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Path</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-left">Auth</th>
                </tr>
              </thead>
              <tbody>
                {(document.apiContracts || document.apiEndpoints || []).map((endpoint: any, index: number) => (
                  <tr key={`${endpoint.method}-${endpoint.path}-${index}`} className="border-t border-slate-700 text-slate-200">
                    <td className="px-4 py-3 font-semibold text-cyan-300">{endpoint.method || '-'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">{endpoint.path || '-'}</td>
                    <td className="px-4 py-3">{endpoint.name || endpoint.description || '-'}</td>
                    <td className="px-4 py-3 text-slate-400">{endpoint.auth || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
      {!document.apiDesign && !document.apiContracts?.length && !document.apiEndpoints?.length && (
        <EmptyTabState message="No API metadata was returned for this design." />
      )}
    </div>
  );
}
