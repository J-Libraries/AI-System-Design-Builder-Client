import React, { useMemo } from 'react';
import { ClipboardList, Layers, MonitorSmartphone, Network, Route, ScrollText } from 'lucide-react';
import { useDesignStore } from '../store/designStore';
import { SystemDesignDocument } from '../types';
import { ComponentStudio } from './ComponentStudio';
import { MermaidDiagram } from './MermaidDiagram';

interface DocumentTabsProps {
  designId: string | null;
  document: SystemDesignDocument | null;
  loading: boolean;
  onDocumentSaved: (document: SystemDesignDocument) => void;
  showAllSections?: boolean;
  className?: string;
}

const methodClass = (method?: string): string => {
  switch ((method || '').toUpperCase()) {
    case 'GET':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'POST':
      return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
    case 'PUT':
    case 'PATCH':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'DELETE':
      return 'bg-red-500/15 text-red-300 border-red-500/30';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  }
};

function DocumentSkeleton() {
  return (
    <div className="space-y-4 p-5">
      <div className="h-10 w-full animate-pulse rounded-lg bg-slate-800" />
      <div className="h-32 w-full animate-pulse rounded-xl bg-slate-800" />
      <div className="h-32 w-full animate-pulse rounded-xl bg-slate-800" />
    </div>
  );
}

function SowPanel({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">SOW will appear once generation is completed.</div>;
  }

  const sowText = document.sow || '';
  const sections = sowText
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .map((block) => {
      const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
      const first = lines[0] || '';
      const hasHeading = first.endsWith(':') || /^\d+\./.test(first);
      const heading = hasHeading ? first.replace(/:$/, '') : 'Section';
      const contentLines = hasHeading ? lines.slice(1) : lines;
      const bullets = contentLines.filter((line) => line.startsWith('- ')).map((line) => line.replace(/^- /, '').trim());
      const paragraphs = contentLines.filter((line) => !line.startsWith('- '));
      return { heading, bullets, paragraphs };
    });

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-3 flex items-center gap-2 text-slate-200">
          <ScrollText className="h-4 w-4 text-violet-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wide">Scope Of Work</h3>
        </div>
        {!sowText ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">SOW is not available yet.</p>
        ) : (
          <div className="space-y-3">
            {sections.map((section, index) => (
              <article key={`${section.heading}-${index}`} className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-violet-200">{section.heading}</h4>
                {section.paragraphs.length ? (
                  <div className="mt-2 space-y-2">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={`${index}-p-${paragraphIndex}`} className="text-sm leading-relaxed text-slate-200">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : null}
                {section.bullets.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-200">
                    {section.bullets.map((bullet, bulletIndex) => (
                      <li key={`${index}-b-${bulletIndex}`}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function DesignPanel({ designId, document, onDocumentSaved }: { designId: string | null; document: SystemDesignDocument | null; onDocumentSaved: (document: SystemDesignDocument) => void }) {
  if (!document) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">Design will appear once generation is completed.</div>;
  }

  const orderedComponents = [...(document.components || [])].sort((a, b) => (a.buildOrder || 999) - (b.buildOrder || 999));

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-3 flex items-center gap-2 text-slate-200">
          <Layers className="h-4 w-4 text-blue-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wide">Design Summary</h3>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
          {document.overview || document.summary || document.hld || 'Design summary is not available yet.'}
        </p>
      </section>

      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-3 flex items-center gap-2 text-slate-200">
          <Route className="h-4 w-4 text-cyan-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wide">Module Build Sequence (When + How)</h3>
        </div>
        {orderedComponents.length ? (
          <div className="space-y-3">
            {orderedComponents.map((component, index) => (
              <div key={`${component.id || component.name}-${index}`} className="rounded-lg border border-slate-700 bg-slate-900/80 p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h4 className="text-sm font-semibold text-slate-100">
                    {component.buildOrder ? `#${component.buildOrder} ` : ''}{component.name}
                  </h4>
                  <span className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-[11px] text-slate-300">
                    {component.type || 'module'}
                  </span>
                </div>
                <p className="text-sm text-slate-300">{component.implementationApproach || component.responsibility || 'Implementation details are being prepared.'}</p>
                {component.dependencies?.length ? (
                  <p className="mt-2 text-xs text-slate-400">Depends on: {component.dependencies.join(', ')}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Module build plan is not available yet.</p>
        )}
      </section>

      <MermaidDiagram title="Architecture Diagram" metadata={document.diagramMetadata} />

      <ComponentStudio designId={designId} document={document} onDocumentSaved={onDocumentSaved} />
    </div>
  );
}

function ApiPanel({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">API list will appear after generation.</div>;
  }

  const apiContracts = document.apiContracts || [];

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-100">
            <Network className="h-4 w-4 text-blue-300" />
            <h3 className="text-sm font-semibold uppercase tracking-wide">Application API Blueprint</h3>
          </div>
          <span className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-2 py-1 text-xs text-blue-200">
            {apiContracts.length} APIs
          </span>
        </div>
        <p className="text-xs text-slate-400">
          This list includes core, integration, admin, and operational APIs needed to build the complete application.
        </p>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900/70">
        <div className="max-h-[60vh] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-slate-800 text-slate-300">
              <tr>
                <th className="px-4 py-3 text-left">Method</th>
                <th className="px-4 py-3 text-left">Path</th>
                <th className="px-4 py-3 text-left">Purpose</th>
                <th className="px-4 py-3 text-left">Errors</th>
              </tr>
            </thead>
            <tbody>
              {apiContracts.length ? (
                apiContracts.map((api, index) => (
                  <tr key={`${api.method}-${api.path}-${index}`} className="border-t border-slate-700 text-slate-200">
                    <td className="px-4 py-3">
                      <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${methodClass(api.method)}`}>
                        {api.method || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">{api.path || 'N/A'}</td>
                    <td className="px-4 py-3">{api.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{api.errorCodes?.join(', ') || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-slate-400">
                    API blueprint is not available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TaskBreakdownPanel({ document }: { document: SystemDesignDocument | null }) {
  const items = document?.taskBreakdown || [];

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, item) => ({
          exp: acc.exp + (item.hoursExperiencedDeveloper || 0),
          mid: acc.mid + (item.hoursMidLevelDeveloper || 0),
          fresher: acc.fresher + (item.hoursFresher || 0),
        }),
        { exp: 0, mid: 0, fresher: 0 }
      ),
    [items]
  );

  if (!document) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">Task breakdown will appear after generation.</div>;
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-100">
            <ClipboardList className="h-4 w-4 text-emerald-300" />
            <h3 className="text-sm font-semibold uppercase tracking-wide">Task Breakdown with Hour Estimates</h3>
          </div>
          <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200">
            {items.length} Modules
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
          <div className="rounded-lg border border-slate-700 bg-slate-900/80 p-3 text-slate-300">Experienced: <span className="font-semibold text-slate-100">{totals.exp}h</span></div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/80 p-3 text-slate-300">Mid Level: <span className="font-semibold text-slate-100">{totals.mid}h</span></div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/80 p-3 text-slate-300">Fresher: <span className="font-semibold text-slate-100">{totals.fresher}h</span></div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900/70">
        <div className="max-h-[60vh] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-slate-800 text-slate-300">
              <tr>
                <th className="px-4 py-3 text-left">Module</th>
                <th className="px-4 py-3 text-left">How to Build</th>
                <th className="px-4 py-3 text-left">Experienced (h)</th>
                <th className="px-4 py-3 text-left">Mid Level (h)</th>
                <th className="px-4 py-3 text-left">Fresher (h)</th>
              </tr>
            </thead>
            <tbody>
              {items.length ? (
                items.map((item, index) => (
                  <tr key={`${item.moduleName}-${index}`} className="border-t border-slate-700 text-slate-200 align-top">
                    <td className="px-4 py-3 font-semibold text-slate-100">{item.moduleName || `Module ${index + 1}`}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-300">{item.implementationApproach || 'Implementation approach not specified.'}</p>
                      {item.tasks?.length ? (
                        <div className="mt-2 space-y-2">
                          {item.tasks.map((task: any, taskIndex: number) => {
                            const taskName = typeof task === 'string' ? task : task.taskName || `Task ${taskIndex + 1}`;
                            const description = typeof task === 'string' ? '' : task.description || '';
                            const experienced = typeof task === 'string' ? null : task.hoursExperiencedDeveloper;
                            const mid = typeof task === 'string' ? null : task.hoursMidLevelDeveloper;
                            const fresher = typeof task === 'string' ? null : task.hoursFresher;

                            return (
                              <div key={`${item.moduleName}-${taskIndex}`} className="rounded-md border border-slate-700 bg-slate-900/60 p-2 text-xs">
                                <p className="font-semibold text-slate-200">{taskName}</p>
                                {description ? <p className="mt-1 text-slate-400">{description}</p> : null}
                                {experienced !== null && mid !== null && fresher !== null ? (
                                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-300">
                                    <span className="rounded border border-slate-600 px-1.5 py-0.5">Exp: {experienced}h</span>
                                    <span className="rounded border border-slate-600 px-1.5 py-0.5">Mid: {mid}h</span>
                                    <span className="rounded border border-slate-600 px-1.5 py-0.5">Fresher: {fresher}h</span>
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-200">{item.hoursExperiencedDeveloper || 0}</td>
                    <td className="px-4 py-3 text-slate-200">{item.hoursMidLevelDeveloper || 0}</td>
                    <td className="px-4 py-3 text-slate-200">{item.hoursFresher || 0}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">
                    Task breakdown is not available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function WireframePanel({ document }: { document: SystemDesignDocument | null }) {
  if (!document) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">Wireframes will appear after generation.</div>;
  }

  const screens = document.wireframeScreens || [];
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-100">
            <MonitorSmartphone className="h-4 w-4 text-fuchsia-300" />
            <h3 className="text-sm font-semibold uppercase tracking-wide">Wireframe Summary</h3>
          </div>
          <span className="rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-2 py-1 text-xs text-fuchsia-200">
            {screens.length} Screens
          </span>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
          {document.wireframeSummary || 'Wireframe summary is not available yet.'}
        </p>
      </section>

      {screens.length ? (
        <div className="space-y-4">
          {screens.map((screen, index) => (
            <section key={`${screen.screenName || 'screen'}-${index}`} className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-100">{screen.screenName || `Screen ${index + 1}`}</h4>
                  <p className="mt-1 text-xs text-slate-400">Platform: {screen.platform || 'Web'}</p>
                  <p className="mt-3 text-sm text-slate-300">{screen.purpose || 'Purpose not provided.'}</p>
                  <p className="mt-2 text-xs text-slate-400">{screen.layoutDescription || 'Layout description not provided.'}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-300">
                    <p><span className="font-semibold text-slate-200">UI:</span> {(screen.uiComponents || []).join(', ') || 'N/A'}</p>
                    <p><span className="font-semibold text-slate-200">Interactions:</span> {(screen.interactions || []).join(', ') || 'N/A'}</p>
                    <p><span className="font-semibold text-slate-200">APIs:</span> {(screen.apiBindings || []).join(', ') || 'N/A'}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900 px-3 py-2">
                    <div className="h-2 w-14 rounded-full bg-slate-700" />
                    <div className="h-2 w-8 rounded-full bg-slate-700" />
                  </div>
                  <div className="mb-2 h-10 rounded-lg border border-slate-800 bg-slate-900" />
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-16 rounded-lg border border-slate-800 bg-slate-900" />
                    <div className="h-16 rounded-lg border border-slate-800 bg-slate-900" />
                    <div className="h-16 rounded-lg border border-slate-800 bg-slate-900" />
                  </div>
                  <div className="mt-2 h-20 rounded-lg border border-slate-800 bg-slate-900" />
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="h-9 rounded-lg border border-blue-700/40 bg-blue-900/20" />
                    <div className="h-9 rounded-lg border border-emerald-700/40 bg-emerald-900/20" />
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">
          Wireframe screens are not available yet.
        </div>
      )}
    </div>
  );
}

export function DocumentTabs({
  designId,
  document,
  loading,
  onDocumentSaved,
  showAllSections = false,
  className
}: DocumentTabsProps) {
  const activeTab = useDesignStore((state) => state.activeTab);
  const heading = activeTab === 'sow'
    ? 'Scope Of Work'
    : activeTab === 'design'
      ? 'Design Workspace'
      : activeTab === 'api'
        ? 'API Blueprint'
        : activeTab === 'wireframe'
          ? 'Wireframe Studio'
          : 'Task Breakdown';

  return (
    <section
      className={
        showAllSections
          ? `min-w-0 rounded-xl border border-slate-700 bg-slate-950/60 backdrop-blur-sm ${className || ''}`
          : `h-full min-w-0 border-l border-slate-700 bg-slate-950/60 backdrop-blur-sm ${className || ''}`
      }
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-slate-700/80 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-200">
            {showAllSections ? 'Design Document' : heading}
          </h2>
        </div>

        <div className={showAllSections ? 'p-4' : 'flex-1 overflow-y-auto p-4'}>
          {loading ? (
            <DocumentSkeleton />
          ) : showAllSections ? (
            <div className="space-y-5">
              <SowPanel document={document} />
              <DesignPanel designId={designId} document={document} onDocumentSaved={onDocumentSaved} />
              <ApiPanel document={document} />
              <TaskBreakdownPanel document={document} />
              <WireframePanel document={document} />
            </div>
          ) : activeTab === 'sow' ? (
            <SowPanel document={document} />
          ) : activeTab === 'design' ? (
            <DesignPanel designId={designId} document={document} onDocumentSaved={onDocumentSaved} />
          ) : activeTab === 'api' ? (
            <ApiPanel document={document} />
          ) : activeTab === 'wireframe' ? (
            <WireframePanel document={document} />
          ) : (
            <TaskBreakdownPanel document={document} />
          )}
        </div>
      </div>
    </section>
  );
}
