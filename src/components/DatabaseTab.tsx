import React from 'react';
import { SystemDesignDocument } from '../types';
import { EmptyTabState, TextBlock } from './DocumentTabLayout';

export function DatabaseTab({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <EmptyTabState message="Database design is not available yet." />;
  }

  return (
    <div className="space-y-4">
      <TextBlock title="Database Design" content={document.databaseDesign} />
      {(document.databaseSchemas?.length || document.databaseSchema?.length) ? (
        <div className="space-y-3">
          {(document.databaseSchemas || document.databaseSchema || []).map((entity: any, index: number) => (
            <section key={`${entity.entityName || entity.name}-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <div className="mb-2 flex items-center gap-3">
                <h4 className="font-semibold text-slate-100">{entity.entityName || entity.name}</h4>
                {entity.type ? <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">{entity.type}</span> : null}
              </div>
              {entity.description ? <p className="mb-3 text-sm text-slate-300">{entity.description}</p> : null}
              {(entity.fields?.length || entity.indexes?.length) ? (
                <div className="overflow-x-auto rounded-lg border border-slate-700">
                  <table className="min-w-full text-xs">
                    <thead className="bg-slate-800 text-slate-300">
                      <tr>
                        <th className="px-3 py-2 text-left">Field / Index</th>
                        <th className="px-3 py-2 text-left">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(entity.fields || []).map((field: any, fieldIndex: number) => (
                        <tr key={`field-${fieldIndex}`} className="border-t border-slate-700 text-slate-200">
                          <td className="px-3 py-2 font-mono">{typeof field === 'string' ? field : field.name}</td>
                          <td className="px-3 py-2 text-cyan-300">{typeof field === 'string' ? '-' : field.type}</td>
                        </tr>
                      ))}
                      {(entity.indexes || []).map((indexValue: any, indexIndex: number) => (
                        <tr key={`index-${indexIndex}`} className="border-t border-slate-700 text-slate-200">
                          <td className="px-3 py-2 font-mono">{typeof indexValue === 'string' ? indexValue : indexValue.name}</td>
                          <td className="px-3 py-2 text-blue-300">INDEX</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}
        </div>
      ) : null}
      {!document.databaseDesign && !document.databaseSchemas?.length && !document.databaseSchema?.length && (
        <EmptyTabState message="No database metadata was returned for this design." />
      )}
    </div>
  );
}
