import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardList, Code2, Layers, Monitor, MonitorSmartphone, Network, PlayCircle, Route, ScrollText, SlidersHorizontal, Smartphone, Sparkles, X } from 'lucide-react';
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

const slugifyRoute = (value?: string): string =>
  (value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const escapeHtmlText = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isMobilePlatform = (platform?: string): boolean => {
  const normalized = (platform || '').toLowerCase();
  return normalized.includes('mobile') || normalized.includes('android') || normalized.includes('ios') || normalized.includes('flutter');
};

const getFrameDimensions = (platform?: string): { width: number; height: number; label: 'Mobile' | 'Web' } =>
  isMobilePlatform(platform)
    ? { width: 390, height: 844, label: 'Mobile' }
    : { width: 1440, height: 920, label: 'Web' };

const buildScreenSrcDoc = (screen: any): string => {
  const baseCss = `
    :root {
      color-scheme: light;
      --wf-bg: #eef2ff;
      --wf-surface: #ffffff;
      --wf-surface-alt: #f8fafc;
      --wf-border: #d8dfe9;
      --wf-border-strong: #b6c2d4;
      --wf-text: #0f172a;
      --wf-muted: #526176;
      --wf-primary: #0b67f5;
      --wf-primary-strong: #0755cc;
      --wf-success: #0f9f6e;
      --wf-radius: 16px;
      --wf-shadow: 0 22px 45px -28px rgba(15, 23, 42, 0.48);
    }
    * {
      box-sizing: border-box;
      font-family: "Manrope", "Plus Jakarta Sans", Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    html, body { margin: 0; min-height: 100%; }
    body {
      color: var(--wf-text);
      background:
        radial-gradient(circle at 10% 10%, #dbeafe 0%, transparent 30%),
        radial-gradient(circle at 85% 78%, #ddd6fe 0%, transparent 35%),
        linear-gradient(180deg, #f8faff 0%, #eef4ff 100%);
      position: relative;
    }
    body:before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(to right, rgba(148, 163, 184, 0.11) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(148, 163, 184, 0.11) 1px, transparent 1px);
      background-size: 26px 26px;
      opacity: .6;
      z-index: 0;
    }
    body > * {
      position: relative;
      z-index: 1;
    }
    h1, h2, h3, h4, h5 { margin: 0; line-height: 1.2; letter-spacing: -0.01em; }
    p { margin: 0; color: var(--wf-muted); line-height: 1.55; }
    ul, ol { margin: 0; padding-left: 18px; }
    li { color: #243447; line-height: 1.45; }
    .wf-app {
      min-height: 100vh;
      width: min(1280px, 96vw);
      margin: 0 auto;
      padding: 24px 20px;
      display: grid;
      gap: 16px;
      align-content: start;
    }
    .wf-header {
      border: 1px solid var(--wf-border);
      background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
      border-radius: 18px;
      padding: 18px 20px;
      box-shadow: var(--wf-shadow);
    }
    .wf-header h1 { margin-bottom: 10px; font-size: 28px; }
    .wf-header p { max-width: 920px; }
    .wf-main {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .wf-card,
    section,
    article,
    aside,
    nav {
      border: 1px solid var(--wf-border);
      background: linear-gradient(180deg, #ffffff 0%, #fcfdff 100%);
      border-radius: var(--wf-radius);
      padding: 14px 16px;
      box-shadow: 0 10px 28px -22px rgba(15, 23, 42, 0.35);
    }
    .wf-card h2,
    section > h2,
    article > h2 {
      margin: 0 0 10px 0;
      font-size: 12px;
      color: #3b4c63;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-weight: 800;
    }
    .wf-grid {
      display: grid;
      gap: 14px;
      grid-template-columns: repeat(12, minmax(0, 1fr));
    }
    .wf-col-12 { grid-column: span 12; }
    .wf-col-8 { grid-column: span 8; }
    .wf-col-6 { grid-column: span 6; }
    .wf-col-4 { grid-column: span 4; }
    .wf-col-3 { grid-column: span 3; }
    .wf-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border: 1px solid var(--wf-border);
      background: #ffffff;
      border-radius: 12px;
      padding: 10px 12px;
    }
    .wf-toolbar .wf-title {
      font-weight: 700;
      color: #14233a;
      font-size: 13px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .wf-stats {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .wf-stat {
      border: 1px solid #c7d6ea;
      border-radius: 10px;
      padding: 7px 10px;
      font-size: 12px;
      color: #244265;
      background: #f5f9ff;
      font-weight: 600;
    }
    .wf-footer {
      margin-top: auto;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      border: 1px solid var(--wf-border);
      background: #f8fbff;
      border-radius: var(--wf-radius);
      padding: 12px;
    }
    .wf-chip {
      border: 1px solid #bdd8ff;
      color: #1553a1;
      background: #ebf3ff;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-transform: uppercase;
      letter-spacing: .04em;
    }
    .wf-btn, .wf-footer button, .wf-footer a, button[data-nav-screen], a[data-nav-screen], button, a[data-nav-screen] {
      cursor: pointer;
      border: 1px solid var(--wf-primary);
      background: linear-gradient(180deg, #1b7eff 0%, #0b67f5 100%);
      color: #ffffff;
      border-radius: 10px;
      padding: 9px 13px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: .01em;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all .18s ease;
      box-shadow: 0 10px 18px -14px rgba(11, 103, 245, 0.85);
    }
    .wf-btn:hover, button[data-nav-screen]:hover, a[data-nav-screen]:hover {
      background: linear-gradient(180deg, #0f6df7 0%, #0857d2 100%);
      transform: translateY(-1px);
    }
    .wf-btn.secondary {
      background: #ffffff;
      color: var(--wf-primary);
      border-color: #9ec5ff;
      box-shadow: none;
    }
    button[disabled], .wf-btn:disabled {
      opacity: .55;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
    input, select, textarea {
      width: 100%;
      border: 1px solid var(--wf-border);
      border-radius: 10px;
      padding: 10px 12px;
      background: #ffffff;
      color: var(--wf-text);
      outline: none;
      font-size: 14px;
    }
    input:focus, select:focus, textarea:focus {
      border-color: #5da0ff;
      box-shadow: 0 0 0 4px rgba(93, 160, 255, .2);
    }
    table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      overflow: hidden;
      border: 1px solid var(--wf-border);
      border-radius: 12px;
      background: #ffffff;
    }
    th, td {
      border-bottom: 1px solid var(--wf-border);
      padding: 10px 12px;
      text-align: left;
      font-size: 13px;
    }
    th {
      background: #f3f7ff;
      font-weight: 700;
      color: #36506f;
    }
    tr:last-child td { border-bottom: 0; }
    .wf-callout {
      border: 1px solid #cde0ff;
      background: #f4f8ff;
      border-radius: 12px;
      padding: 10px 12px;
      color: #234365;
      font-size: 12px;
    }
    .wf-success {
      border-color: #94e1c4;
      background: #ecfff7;
      color: #0e6a4f;
    }
    code {
      background: #f3f6fc;
      border: 1px solid #d9e3f1;
      border-radius: 6px;
      padding: 1px 5px;
      font-size: 12px;
      color: #1f3d61;
    }
    @media (max-width: 980px) {
      .wf-app {
        width: min(100%, 760px);
        padding: 14px 10px 16px;
      }
      .wf-main {
        grid-template-columns: 1fr;
      }
      .wf-header h1 {
        font-size: 22px;
      }
      .wf-col-8, .wf-col-6, .wf-col-4, .wf-col-3 {
        grid-column: span 12;
      }
      .wf-toolbar {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `;

  const navScript = `
    <script>
      window.addEventListener('click', function (event) {
        const target = event.target && event.target.closest ? event.target.closest('[data-nav-screen]') : null;
        if (!target) return;
        event.preventDefault();
        const screenId = target.getAttribute('data-nav-screen');
        if (!screenId) return;
        window.parent.postMessage({ type: 'wireframe:navigate', screenId }, '*');
      }, true);
    </script>
  `;

  const html = (screen?.screenHtml || '').trim();
  if (!html) {
    const title = escapeHtmlText(screen?.screenName || 'Screen');
    const purpose = escapeHtmlText(screen?.purpose || 'Primary user workflow.');
    const components = (screen?.uiComponents || []).length
      ? (screen.uiComponents as string[]).map((item) => `<li>${escapeHtmlText(item)}</li>`).join('')
      : '<li>Header</li><li>Primary content</li><li>Action controls</li>';
    const apiBindings = (screen?.apiBindings || []).length
      ? (screen.apiBindings as string[]).map((item) => `<li><code>${escapeHtmlText(item)}</code></li>`).join('')
      : '<li><code>GET /api/v1/health</code></li><li><code>POST /api/v1/actions</code></li>';
    const nextButtons = (screen?.nextScreenIds || []).length
      ? (screen.nextScreenIds as string[])
          .map((routeId) => `<button type="button" class="wf-btn" data-nav-screen="${escapeHtmlText(routeId)}">Go to ${escapeHtmlText(routeId)}</button>`)
          .join('')
      : '<button type="button" class="wf-btn secondary" disabled>End of flow</button>';
    const layoutDescription = escapeHtmlText(screen?.layoutDescription || 'Structured UI layout based on design context.');
    return `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>${baseCss}</style>
        </head>
        <body>
          <div class="wf-app">
            <header class="wf-header">
              <span class="wf-chip">Prototype Screen</span>
              <h1>${title}</h1>
              <p>${purpose}</p>
            </header>
            <div class="wf-toolbar">
              <span class="wf-title">Screen Context</span>
              <div class="wf-stats">
                <span class="wf-stat">Platform: ${escapeHtmlText(screen?.platform || 'Web')}</span>
                <span class="wf-stat">Connected: ${(screen?.nextScreenIds || []).length}</span>
              </div>
            </div>
            <main class="wf-main">
              <section class="wf-card">
                <h2>UI Components</h2>
                <ul>${components}</ul>
              </section>
              <section class="wf-card">
                <h2>Layout Notes</h2>
                <p>${layoutDescription}</p>
              </section>
              <section class="wf-card">
                <h2>API Bindings</h2>
                <ul>${apiBindings}</ul>
              </section>
              <section class="wf-card wf-callout">
                <h2>Interaction Hint</h2>
                <p>Use the primary actions to navigate between screens. This preview behaves like a clickable prototype.</p>
              </section>
            </main>
            <footer class="wf-footer">
              ${nextButtons}
            </footer>
          </div>
          ${navScript}
        </body>
      </html>`;
  }

  if (/<html[\s>]/i.test(html)) {
    const withStyles = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `<style>${baseCss}</style></head>`) : html;
    return /<\/body>/i.test(withStyles)
      ? withStyles.replace(/<\/body>/i, `${navScript}</body>`)
      : `${withStyles}${navScript}`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>${html}${navScript}</body></html>`;
};

function WireframePanel({ document: designDocument }: { document: SystemDesignDocument | null }) {
  const screens = useMemo(() => {
    const raw = designDocument?.wireframeScreens || [];
    return raw.map((screen, index) => {
      const name = screen.screenName || `Screen ${index + 1}`;
      const routeId = slugifyRoute(screen.routeId || screen.screenName || `screen-${index + 1}`) || `screen-${index + 1}`;
      return {
        ...screen,
        screenName: name,
        routeId,
        nextScreenIds: (screen.nextScreenIds || []).map((item) => slugifyRoute(item)).filter(Boolean),
      };
    });
  }, [designDocument]);

  const screenMap = useMemo(() => {
    const map = new Map<string, any>();
    screens.forEach((screen) => map.set(screen.routeId, screen));
    return map;
  }, [screens]);

  const [selectedScreenId, setSelectedScreenId] = useState<string>('');
  const [previewZoom, setPreviewZoom] = useState<number>(80);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerScreenId, setPlayerScreenId] = useState<string>('');
  const [playerHistory, setPlayerHistory] = useState<string[]>([]);
  const fullscreenRef = useRef<HTMLDivElement | null>(null);
  const zoomPresets = [65, 80, 95, 100];

  useEffect(() => {
    if (!screens.length) {
      setSelectedScreenId('');
      return;
    }
    if (!selectedScreenId || !screenMap.has(selectedScreenId)) {
      setSelectedScreenId(screens[0].routeId);
    }
  }, [screenMap, screens, selectedScreenId]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPlaying(false);
      }
    };

    const onFullscreenChange = () => {
      if (!window.document.fullscreenElement) {
        setIsPlaying(false);
      }
    };

    const onMessage = (event: MessageEvent) => {
      const payload = event.data;
      if (!payload || payload.type !== 'wireframe:navigate' || !payload.screenId) {
        return;
      }
      const nextId = slugifyRoute(String(payload.screenId));
      if (!screenMap.has(nextId)) {
        return;
      }
      setPlayerScreenId(nextId);
      setPlayerHistory((prev) => (prev[prev.length - 1] === nextId ? prev : [...prev, nextId]));
    };

    window.document.addEventListener('keydown', onKeyDown);
    window.document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('message', onMessage);
    return () => {
      window.document.removeEventListener('keydown', onKeyDown);
      window.document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('message', onMessage);
    };
  }, [isPlaying, screenMap]);

  const selectedScreen = selectedScreenId ? screenMap.get(selectedScreenId) : null;
  const selectedScreenIndex = selectedScreen ? screens.findIndex((screen) => screen.routeId === selectedScreen.routeId) + 1 : 0;
  const playerScreen = playerScreenId ? screenMap.get(playerScreenId) : null;
  const playerScreenIndex = playerScreen ? screens.findIndex((screen) => screen.routeId === playerScreen.routeId) + 1 : 0;
  const selectedFrame = getFrameDimensions(selectedScreen?.platform);
  const playerFrame = getFrameDimensions(playerScreen?.platform);

  const previewSrcDoc = useMemo(() => buildScreenSrcDoc(selectedScreen), [selectedScreen]);
  const playerSrcDoc = useMemo(() => buildScreenSrcDoc(playerScreen), [playerScreen]);

  const resolveScreenName = (routeId: string): string => {
    const target = screenMap.get(routeId);
    return target?.screenName || routeId;
  };

  const openPlayer = (screenId: string) => {
    if (!screenMap.has(screenId)) {
      return;
    }
    setPlayerScreenId(screenId);
    setPlayerHistory([screenId]);
    setIsPlaying(true);

    setTimeout(() => {
      if (fullscreenRef.current?.requestFullscreen) {
        fullscreenRef.current.requestFullscreen().catch(() => undefined);
      }
    }, 0);
  };

  const closePlayer = () => {
    if (window.document.fullscreenElement) {
      window.document.exitFullscreen().catch(() => undefined);
    }
    setIsPlaying(false);
  };

  const goBackInPlayer = () => {
    setPlayerHistory((prev) => {
      if (prev.length <= 1) {
        return prev;
      }
      const next = prev.slice(0, -1);
      setPlayerScreenId(next[next.length - 1]);
      return next;
    });
  };

  if (!designDocument) {
    return <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">Wireframes will appear after generation.</div>;
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-fuchsia-200">
              <Sparkles className="h-3.5 w-3.5" />
              Prototype Studio
            </div>
            <h3 className="text-base font-semibold text-slate-100">Figma-style interactive wireframe flow</h3>
            <p className="text-xs text-slate-400">
              Click any screen to preview. Use Play mode to run the full clickable prototype flow.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-2 py-1 text-xs text-fuchsia-200">
              {screens.length} Screens
            </span>
            <button
              type="button"
              disabled={!selectedScreen}
              onClick={() => selectedScreen && openPlayer(selectedScreen.routeId)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Play UI
            </button>
          </div>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
          {designDocument.wireframeSummary || 'Wireframe summary is not available yet.'}
        </p>
      </section>

      {screens.length ? (
        <section className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_300px]">
          <aside className="max-h-[78vh] overflow-auto rounded-xl border border-slate-700 bg-slate-900/70 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Screens</p>
            <div className="space-y-2">
              {screens.map((screen, index) => {
                const isActive = selectedScreenId === screen.routeId;
                return (
                  <button
                    key={screen.routeId}
                    type="button"
                    onClick={() => setSelectedScreenId(screen.routeId)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                      isActive
                        ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-700 bg-slate-900/60 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-wide text-slate-400">#{index + 1}</span>
                      <span className="rounded border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-slate-300">
                        {screen.platform || 'Web'}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-sm font-semibold">{screen.screenName}</p>
                    <p className="line-clamp-1 text-[11px] text-slate-400">{screen.routeId}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="space-y-4">
            <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900/70">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-3 py-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MonitorSmartphone className="h-3.5 w-3.5 text-cyan-300" />
                  <span className="font-semibold uppercase tracking-wide">Canvas</span>
                  <span className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                    {selectedFrame.label} Frame
                  </span>
                  <span className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                    {selectedScreenIndex || 0}/{screens.length}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Zoom
                  </span>
                  <input
                    type="range"
                    min={55}
                    max={100}
                    step={1}
                    value={previewZoom}
                    onChange={(event) => setPreviewZoom(Number(event.target.value))}
                    className="h-2 w-28 cursor-pointer accent-cyan-400"
                  />
                  <span className="w-9 text-right text-[11px] text-slate-300">{previewZoom}%</span>
                  {zoomPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPreviewZoom(preset)}
                      className={`rounded border px-2 py-1 text-[11px] ${
                        previewZoom === preset
                          ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-100'
                          : 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {preset}%
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={!selectedScreen}
                    onClick={() => selectedScreen && openPlayer(selectedScreen.routeId)}
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Play
                  </button>
                </div>
              </div>
              <div className="max-h-[78vh] min-h-[580px] overflow-auto bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.26)_1px,transparent_0)] [background-size:20px_20px]">
                <div className="mx-auto w-fit px-8 py-8">
                  <div className="rounded-2xl border border-slate-600 bg-slate-800/90 p-3 shadow-[0_24px_70px_-30px_rgba(2,6,23,0.95)]">
                    <div className="mb-2 flex items-center justify-between rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-rose-400" />
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      </div>
                      <div className="inline-flex items-center gap-1 rounded border border-slate-600 bg-slate-800 px-2 py-0.5">
                        {selectedFrame.label === 'Mobile' ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                        <span>{selectedScreen?.screenName || 'Screen Preview'}</span>
                      </div>
                    </div>
                    <div
                      className="relative overflow-hidden rounded-xl border border-slate-500 bg-white"
                      style={{
                        width: `${selectedFrame.width * (previewZoom / 100)}px`,
                        height: `${selectedFrame.height * (previewZoom / 100)}px`,
                      }}
                    >
                      <iframe
                        title="Wireframe preview"
                        srcDoc={previewSrcDoc}
                        sandbox="allow-scripts"
                        className="absolute left-0 top-0 border-0 bg-white"
                        style={{
                          width: `${selectedFrame.width}px`,
                          height: `${selectedFrame.height}px`,
                          transform: `scale(${previewZoom / 100})`,
                          transformOrigin: 'top left',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="max-h-[78vh] space-y-4 overflow-auto rounded-xl border border-slate-700 bg-slate-900/70 p-3">
            <section className="rounded-lg border border-slate-700 bg-slate-900/80 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
                <Layers className="h-3.5 w-3.5 text-cyan-300" />
                Screen Inspector
              </div>
              <h4 className="text-sm font-semibold text-slate-100">{selectedScreen?.screenName || 'Select a screen'}</h4>
              <p className="mt-1 text-[11px] text-slate-400">{selectedScreen?.routeId || '-'}</p>
              <p className="mt-2 text-xs text-slate-300">{selectedScreen?.purpose || 'Purpose not provided.'}</p>
              <p className="mt-2 text-[11px] text-slate-400">{selectedScreen?.layoutDescription || 'Layout description not provided.'}</p>
            </section>

            <section className="rounded-lg border border-slate-700 bg-slate-900/80 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
                <Route className="h-3.5 w-3.5 text-violet-300" />
                Screen Flow
              </div>
              {(selectedScreen?.nextScreenIds || []).length ? (
                <div className="space-y-2">
                  {(selectedScreen?.nextScreenIds || []).map((nextId: string) => (
                    <button
                      key={nextId}
                      type="button"
                      onClick={() => setSelectedScreenId(nextId)}
                      className="flex w-full items-center justify-between rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-left text-xs text-slate-200 hover:border-blue-400"
                    >
                      <span>{resolveScreenName(nextId)}</span>
                      <span className="text-[10px] text-slate-400">{nextId}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">End of flow. No linked next screens.</p>
              )}
            </section>

            <section className="rounded-lg border border-slate-700 bg-slate-900/80 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Components</p>
              <div className="flex flex-wrap gap-1.5">
                {(selectedScreen?.uiComponents || []).length ? (
                  (selectedScreen?.uiComponents || []).map((component: string, index: number) => (
                    <span key={`${component}-${index}`} className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                      {component}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No components listed.</span>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-slate-700 bg-slate-900/80 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Interactions + APIs</p>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Interactions</p>
                  {(selectedScreen?.interactions || []).length ? (
                    <ul className="list-disc space-y-1 pl-4 text-slate-300">
                      {(selectedScreen?.interactions || []).map((interaction: string, index: number) => (
                        <li key={`${interaction}-${index}`}>{interaction}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">No interaction notes.</p>
                  )}
                </div>
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">API Bindings</p>
                  {(selectedScreen?.apiBindings || []).length ? (
                    <ul className="space-y-1 text-slate-300">
                      {(selectedScreen?.apiBindings || []).map((api: string, index: number) => (
                        <li key={`${api}-${index}`} className="rounded border border-slate-600 bg-slate-800 px-2 py-1 font-mono text-[11px]">{api}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">No API bindings listed.</p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-slate-700 bg-slate-900/80 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
                <Code2 className="h-3.5 w-3.5 text-cyan-300" />
                Screen HTML
              </div>
              <pre className="max-h-[220px] overflow-auto rounded-md border border-slate-700 bg-slate-950 p-2 text-[10.5px] leading-relaxed text-slate-200">
                {selectedScreen?.screenHtml || 'No HTML generated for this screen yet.'}
              </pre>
            </section>
          </aside>
        </section>
      ) : (
        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">
          Wireframe screens are not available yet.
        </div>
      )}

      {isPlaying && playerScreen ? (
        <div ref={fullscreenRef} className="fixed inset-0 z-50 bg-slate-950 text-slate-100">
          <div className="flex h-12 items-center justify-between border-b border-slate-700 bg-slate-900/95 px-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5">{playerScreen.routeId}</span>
              <span className="font-semibold">{playerScreen.screenName}</span>
              <span className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                {playerScreenIndex}/{screens.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goBackInPlayer}
                disabled={playerHistory.length <= 1}
                className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs hover:bg-slate-700 disabled:opacity-50"
              >
                Back
              </button>
              {(playerScreen.nextScreenIds || []).map((nextId: string) => (
                <button
                  key={nextId}
                  type="button"
                  onClick={() => {
                    if (!screenMap.has(nextId)) return;
                    setPlayerScreenId(nextId);
                    setPlayerHistory((prev) => [...prev, nextId]);
                  }}
                  className="rounded border border-blue-500/40 bg-blue-500/10 px-2 py-1 text-xs text-blue-100 hover:bg-blue-500/20"
                >
                  {resolveScreenName(nextId)}
                </button>
              ))}
              <button
                type="button"
                onClick={closePlayer}
                className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-xs text-red-100 hover:bg-red-500/20"
              >
                <X className="h-3.5 w-3.5" />
                Close
              </button>
            </div>
          </div>
          <div className="h-[calc(100vh-48px)] overflow-auto bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.22)_1px,transparent_0)] [background-size:24px_24px] px-6 py-5">
            <div className="mx-auto w-fit rounded-2xl border border-slate-600 bg-slate-800/90 p-3 shadow-[0_28px_80px_-30px_rgba(2,6,23,0.95)]">
              <div className="mb-2 flex items-center justify-between rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div className="inline-flex items-center gap-1 rounded border border-slate-600 bg-slate-800 px-2 py-0.5">
                  {playerFrame.label === 'Mobile' ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                  <span>{playerScreen.screenName}</span>
                </div>
              </div>
              <div
                className="overflow-hidden rounded-xl border border-slate-500 bg-white"
                style={{
                  width: `${playerFrame.width}px`,
                  height: `${playerFrame.height}px`,
                }}
              >
                <iframe
                  title="Wireframe player"
                  srcDoc={playerSrcDoc}
                  sandbox="allow-scripts"
                  className="h-full w-full border-0 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}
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
