import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ClipboardList, Code2, Hand, Layers, Loader2, Maximize2, Monitor, MonitorSmartphone, MousePointer2, Network, PlayCircle, Route, ScrollText, Search, Send, Settings, SlidersHorizontal, Smartphone, Sparkles, X } from 'lucide-react';
import { useDesignStore } from '../store/designStore';
import { SystemDesignDocument } from '../types';
import { api } from '../services/api';
import { toast } from 'sonner';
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
    return <div className="glass-card flex items-center justify-center p-8 text-sm text-slate-400">
      <span className="animate-pulse">SOW will appear once generation is completed...</span>
    </div>;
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
      <section className="glass-card p-6">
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
    return <div className="glass-card flex items-center justify-center p-8 text-sm text-slate-400">
      <span className="animate-pulse">Design details will appear here shortly...</span>
    </div>;
  }

  const orderedComponents = [...(document.components || [])].sort((a, b) => (a.buildOrder || 999) - (b.buildOrder || 999));

  return (
    <div className="space-y-4">
      <section className="glass-card p-6">
        <div className="mb-3 flex items-center gap-2 text-slate-200">
          <Layers className="h-4 w-4 text-blue-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wide">Design Summary</h3>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
          {document.overview || document.summary || document.hld || 'Design summary is not available yet.'}
        </p>
      </section>

      <section className="glass-card p-6">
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
    return <div className="glass-card flex items-center justify-center p-8 text-sm text-slate-400">
      <span className="animate-pulse">Analyzing API requirements...</span>
    </div>;
  }

  const apiContracts = document.apiContracts || [];

  return (
    <div className="space-y-4">
      <section className="glass-card p-6">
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

      <section className="glass-card overflow-hidden">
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
    return <div className="glass-card flex items-center justify-center p-8 text-sm text-slate-400">
      <span className="animate-pulse">Calculating task breakdown...</span>
    </div>;
  }

  return (
    <div className="space-y-4">
      <section className="glass-card p-6">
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

      <section className="glass-card overflow-hidden">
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
      --wf-bg: #fdfdff;
      --wf-surface: #ffffff;
      --wf-surface-soft: #f4f7fb;
      --wf-border: #e6ebf1;
      --wf-border-focus: #3b82f6;
      --wf-text-main: #1e293b;
      --wf-text-muted: #64748b;
      --wf-primary: #3b82f6;
      --wf-accent: #8b5cf6;
      --wf-success: #10b981;
      --wf-radius-xl: 24px;
      --wf-radius-lg: 16px;
      --wf-shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
      --wf-shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      --wf-shadow-lg: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
      --wf-glass: rgba(255, 255, 255, 0.7);
      --wf-glass-border: rgba(255, 255, 255, 0.3);
    }
    * {
      box-sizing: border-box;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, system-ui, sans-serif;
      color: var(--wf-text-main);
      background-color: var(--wf-bg);
      background-image: 
        radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.03) 0, transparent 50%), 
        radial-gradient(at 50% 0%, rgba(139, 92, 246, 0.02) 0, transparent 50%);
      line-height: 1.5;
    }
    .wf-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 24px;
    }
    .wf-glass-card {
      background: var(--wf-surface);
      border: 1px solid var(--wf-border);
      border-radius: var(--wf-radius-xl);
      box-shadow: var(--wf-shadow-lg);
      overflow: hidden;
      margin-bottom: 24px;
    }
    .wf-header {
      padding: 32px;
      border-bottom: 1px solid var(--wf-border);
      background: linear-gradient(135deg, #ffffff 0%, #f9fbff 100%);
    }
    .wf-tag {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 99px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: rgba(59, 130, 246, 0.1);
      color: var(--wf-primary);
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

function ScreensPanel({ document: designDocument, designId }: { document: SystemDesignDocument | null; designId: string | null }) {
  const [iterationPrompt, setIterationPrompt] = useState('');
  const [isIterating, setIsIterating] = useState(false);
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null);
  const [canvasZoom, setCanvasZoom] = useState(0.85);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'I can help you refine these designs. Select a screen to target specific changes, or just tell me what to update globally.' }
  ]);

  const screens = useMemo(() => {
    const raw = designDocument?.wireframeScreens || [];
    return raw.map((screen, index) => {
      const name = screen.screenName || `Screen ${index + 1}`;
      const routeId = slugifyRoute(screen.routeId || screen.screenName || `screen-${index + 1}`) || `screen-${index + 1}`;
      return {
        ...screen,
        screenName: name,
        routeId,
      };
    });
  }, [designDocument]);

  const screenMap = useMemo(() => {
    const map = new Map<string, any>();
    screens.forEach((screen) => map.set(screen.routeId, screen));
    return map;
  }, [screens]);

  const selectedScreen = selectedScreenId ? screenMap.get(selectedScreenId) : null;

  const handleIterate = async () => {
    if (!designId || !iterationPrompt.trim() || isIterating) return;

    const userText = iterationPrompt;
    setIterationPrompt('');
    setChatHistory(prev => [...prev, { role: 'user', text: userText }]);
    setIsIterating(true);

    const contextPrompt = selectedScreen
      ? `Focusing on screen: ${selectedScreen.screenName}. Request: ${userText}`
      : userText;

    try {
      await api.iterateWireframe(designId, contextPrompt);
      setChatHistory(prev => [...prev, { role: 'assistant', text: "Iteration started! I'm refining the designs based on your request. The screens will update automatically once the generation is complete." }]);
      toast.success('Iteration started!');
    } catch (error: any) {
      setChatHistory(prev => [...prev, { role: 'assistant', text: `Sorry, I encountered an error: ${error.message}` }]);
      toast.error(error.message || 'Failed to iterate');
    } finally {
      setIsIterating(false);
    }
  };

  if (!designDocument) {
    return <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-sm text-slate-500">Generating screens...</div>;
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#020617] text-slate-200">
      {/* Top Header/Toolbar */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-800 bg-[#020617]/50 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-100">{designDocument.productName || 'Project'} Screens</span>
          <div className="h-4 w-px bg-slate-800 mx-1" />
          <div className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/50 px-2.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live Workspace</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/50 p-1">
            <button className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100">
              <MousePointer2 className="h-3.5 w-3.5" />
            </button>
            <button className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100">
              <Hand className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            onClick={() => setShowExportMenu(true)}
            className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/20 transition-all"
          >
            Export
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Export Sidebar Menu */}
        {showExportMenu && (
          <div className="absolute right-0 top-0 bottom-0 z-50 w-80 translate-x-0 border-l border-slate-800 bg-[#020617] shadow-2xl transition-transform duration-300">
            <div className="flex h-12 items-center justify-between border-b border-slate-800 px-5">
              <h3 className="text-sm font-bold text-slate-100">Export</h3>
              <button onClick={() => setShowExportMenu(false)} className="text-slate-500 hover:text-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">Format</h4>
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="radio" name="export-format" defaultChecked className="h-4 w-4 border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-200 group-hover:text-blue-400">Figma (Professional)</span>
                </label>
                <div className="ml-7 rounded-lg bg-blue-500/5 p-3 border border-blue-500/10">
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Optimized for <b>code.to.design</b>. This will export high-fidelity HTML/CSS layers that Figma can import as editable designs.
                  </p>
                </div>
                <label className="flex items-center gap-3 cursor-pointer group opacity-50">
                  <input type="radio" name="export-format" disabled className="h-4 w-4 border-slate-700 bg-slate-900 text-blue-600" />
                  <span className="text-sm font-medium text-slate-200">React Components</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group opacity-50">
                  <input type="radio" name="export-format" disabled className="h-4 w-4 border-slate-700 bg-slate-900 text-blue-600" />
                  <span className="text-sm font-medium text-slate-200">SVG Package</span>
                </label>
              </div>

              <button
                onClick={() => {
                  if (selectedScreen) {
                    const html = buildScreenSrcDoc(selectedScreen);
                    navigator.clipboard.writeText(html);
                    toast.success('Screen HTML copied! You can now import this into Figma using code.to.design.');
                  } else {
                    toast.error('Please select a screen to export.');
                  }
                  setShowExportMenu(false);
                }}
                className="mt-8 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-all hover:bg-blue-500 active:scale-95"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        )}

        {/* Left Sidebar - Refinement & Context */}
        <aside className="relative flex w-80 shrink-0 flex-col border-r border-slate-800 bg-[#020617]/60 backdrop-blur-xl">
          <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
            {/* Assistant Chat Section */}
            <div className="mb-8">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-6 w-6 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Assistant</h3>
              </div>
              <div className="space-y-4 mb-4">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed shadow-sm ${msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-bl-none'
                      }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Screen Navigator Section */}
            <div className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Screens</h3>
                <span className="text-[10px] font-medium text-slate-600 bg-slate-800/50 px-2 py-0.5 rounded">{screens.length}</span>
              </div>
              <div className="space-y-1">
                {screens.map(screen => (
                  <button
                    key={screen.routeId}
                    onClick={() => setSelectedScreenId(screen.routeId)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-all ${selectedScreenId === screen.routeId
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      : 'text-slate-500 hover:bg-slate-800/40 hover:text-slate-300 border border-transparent'
                      }`}
                  >
                    <div className={`h-1.5 w-1.5 rounded-full transition-colors ${selectedScreenId === screen.routeId ? 'bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 'bg-slate-700 group-hover:bg-slate-500'}`} />
                    <span className="truncate text-xs font-semibold">{screen.screenName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Persistent Prompt Input Area */}
          <div className="border-t border-slate-800 bg-[#020617]/80 p-5">
            <div className="relative">
              {selectedScreen && (
                <div className="mb-3 flex items-center gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 p-2 animate-in fade-in slide-in-from-bottom-2">
                  <div className="h-10 w-8 rounded border border-slate-700 bg-slate-900 overflow-hidden flex-shrink-0">
                    <div className="w-full h-full bg-slate-800 opacity-50 flex items-center justify-center text-[8px] text-slate-500">UI</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-blue-300 truncate">Targeting Screen</p>
                    <p className="text-[9px] text-blue-400/70 truncate">{selectedScreen.screenName}</p>
                  </div>
                  <button onClick={() => setSelectedScreenId(null)} className="text-blue-400/50 hover:text-blue-400">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <textarea
                value={iterationPrompt}
                onChange={(e) => setIterationPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleIterate();
                  }
                }}
                placeholder={selectedScreen ? `What should I change in ${selectedScreen.screenName}?` : "Add a dashboard, change theme..."}
                className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-900/50 p-4 pb-12 text-xs text-slate-200 placeholder:text-slate-600 focus:border-blue-500/50 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                rows={3}
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <button
                  onClick={handleIterate}
                  disabled={!iterationPrompt.trim() || isIterating}
                  className="rounded-xl bg-blue-600 p-2 text-white shadow-lg transition-all hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 active:scale-95"
                >
                  {isIterating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <p className="mt-3 text-center text-[10px] text-slate-600 font-medium">Stitch AI can make mistakes. Please verify designs.</p>
          </div>
        </aside>

        {/* Main Canvas Area */}
        <main className="relative flex-1 bg-[#020617] overflow-hidden">
          {/* Infinite Canvas Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(30,41,59,1)_1px,transparent_1px)] [background-size:32px_32px]" />

          <div className="h-full overflow-auto">
            <div
              className="relative flex gap-12 p-24"
              style={{ transformOrigin: 'top left', minWidth: 'max-content' }}
            >
              {screens.map((screen) => {
                const isSelected = selectedScreenId === screen.routeId;
                const dims = getFrameDimensions(screen.platform);
                return (
                  <div
                    key={screen.routeId}
                    id={`screen-${screen.routeId}`}
                    className="flex flex-col items-center gap-4"
                  >
                    {/* Screen card */}
                    <div
                      onClick={(e) => { e.stopPropagation(); setSelectedScreenId(screen.routeId); }}
                      className={`relative flex flex-col overflow-hidden rounded-[24px] border transition-all duration-300 cursor-pointer ${isSelected
                        ? 'border-blue-500 bg-[#020617] ring-[8px] ring-blue-500/10 scale-[1.02] shadow-[0_45px_100px_-20px_rgba(30,58,138,0.6)]'
                        : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:scale-[1.01]'
                        }`}
                      style={{
                        width: `${dims.width * canvasZoom}px`,
                      }}
                    >
                      {/* Screen Header */}
                      <div className="flex items-center justify-between px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold tracking-tight text-slate-400 group-hover:text-slate-200">{screen.screenName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-800 hover:text-slate-100">
                            <Code2 className="h-3.5 w-3.5" />
                          </button>
                          <button className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-800 hover:text-slate-100">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Screen Content Iframe Container */}
                      <div
                        className="overflow-hidden bg-white"
                        style={{ height: `${dims.height * canvasZoom}px` }}
                      >
                        <iframe
                          srcDoc={buildScreenSrcDoc(screen)}
                          title={screen.screenName}
                          className="h-full w-full pointer-events-none transform origin-top-left"
                          style={{
                            width: `${dims.width}px`,
                            height: `${dims.height}px`,
                            transform: `scale(${canvasZoom})`
                          }}
                        />
                      </div>

                      {/* Tag at bottom for selected */}
                      {isSelected && (
                        <div className="absolute -bottom-0 left-1/2 -translate-x-1/2 translate-y-full pt-3">
                          <div className="flex items-center gap-2 rounded-full bg-blue-500 px-3 py-1 text-[10px] font-bold text-white shadow-lg">
                            {dims.width} × {dims.height}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="text-center opacity-0 transition-opacity group-hover:opacity-100">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{screen.routeId}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Canvas Controls - Floating Bottom */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <div className="flex items-center gap-2 rounded-[20px] border border-slate-700/50 bg-slate-900/80 p-1.5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-1 border-r border-slate-800 pr-1.5">
                <button className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100">
                  <MousePointer2 className="h-4 w-4" />
                </button>
                <button className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100">
                  <Hand className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 px-3">
                <button
                  onClick={() => setCanvasZoom(z => Math.max(0.2, z - 0.1))}
                  className="text-lg font-bold text-slate-500 transition-colors hover:text-slate-200"
                >
                  −
                </button>
                <span className="min-w-[40px] text-center text-xs font-bold text-slate-300">{Math.round(canvasZoom * 100)}%</span>
                <button
                  onClick={() => setCanvasZoom(z => Math.min(1.5, z + 0.1))}
                  className="text-lg font-bold text-slate-500 transition-colors hover:text-slate-200"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-1 border-l border-slate-800 pl-1.5">
                <button className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100">
                  <Search className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCanvasZoom(1.0)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function WireframePanel({ document: designDocument, designId }: { document: SystemDesignDocument | null; designId: string | null }) {
  const [iterationPrompt, setIterationPrompt] = useState('');
  const [isIterating, setIsIterating] = useState(false);

  const handleIterate = async () => {
    if (!designId || !iterationPrompt.trim() || isIterating) return;

    setIsIterating(true);
    const toastId = toast.loading('AI is refining your wireframes...');
    try {
      await api.iterateWireframe(designId, iterationPrompt);
      toast.success('Iteration started! Your wireframes will be updated shortly.', { id: toastId });
      setIterationPrompt('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to iterate wireframes', { id: toastId });
    } finally {
      setIsIterating(false);
    }
  };

  const screens = useMemo(() => {
    const raw = designDocument?.wireframeScreens || [];
    return raw.map((screen, index) => {
      const name = screen.screenName || `Screen ${index + 1}`;
      const routeId = slugifyRoute(screen.routeId || screen.screenName || `screen-${index + 1}`) || `screen-${index + 1}`;
      return {
        ...screen,
        screenName: name,
        routeId,
        requirementCoverage: (screen.requirementCoverage || []).filter(Boolean),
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
      setPlayerHistory((prev) => [...prev, nextId]);
    };

    window.addEventListener('keydown', onKeyDown);
    window.document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('message', onMessage);
    };
  }, [isPlaying, screenMap]);

  const selectedScreenIndex = screens.findIndex((s) => s.routeId === selectedScreenId) + 1;
  const playerScreenIndex = screens.findIndex((s) => s.routeId === playerScreenId) + 1;

  const selectedScreen = selectedScreenId ? screenMap.get(selectedScreenId) : null;
  const playerScreen = playerScreenId ? screenMap.get(playerScreenId) : null;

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
                    className={`w-full rounded-lg border px-3 py-2 text-left transition ${isActive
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
                      className={`rounded border px-2 py-1 text-[11px] ${previewZoom === preset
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
            {/* AI Refinement Section */}
            <section className="rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/5 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-fuchsia-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI Refinement
              </div>
              <div className="relative">
                <textarea
                  value={iterationPrompt}
                  onChange={(e) => setIterationPrompt(e.target.value)}
                  placeholder="Ask AI to change theme, add screens, or modify layout..."
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-fuchsia-500/50 focus:outline-none focus:ring-1 focus:ring-fuchsia-500/50"
                  rows={3}
                />
                <button
                  type="button"
                  onClick={handleIterate}
                  disabled={isIterating || !iterationPrompt.trim() || !designId}
                  className="absolute bottom-2 right-2 rounded-md bg-fuchsia-600 p-1.5 text-white hover:bg-fuchsia-500 disabled:opacity-50"
                >
                  {isIterating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                Example: "Make all buttons blue", "Add a login screen", "Refine the dashboard layout"
              </p>
            </section>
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
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Requirement Coverage
              </div>
              {(selectedScreen?.requirementCoverage || []).length ? (
                <div className="flex flex-wrap gap-1.5">
                  {(selectedScreen?.requirementCoverage || []).map((requirement: string, index: number) => (
                    <span
                      key={`${requirement}-${index}`}
                      className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-100"
                    >
                      {requirement}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No explicit requirement mapping available for this screen yet.</p>
              )}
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
        <div className="glass-card flex items-center justify-center p-8 text-sm text-slate-400">
          <span className="animate-pulse">Wireframes are being generated...</span>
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
          : activeTab === 'screens'
            ? 'Screens'
            : 'Task Breakdown';

  return (
    <section
      className={
        showAllSections
          ? `min-w-0 glass-card backdrop-blur-md ${className || ''}`
          : `h-full min-w-0 border-l border-slate-700/60 bg-slate-950/60 backdrop-blur-md ${className || ''}`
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
              <WireframePanel document={document} designId={designId} />
              <ScreensPanel document={document} designId={designId} />
            </div>
          ) : activeTab === 'sow' ? (
            <SowPanel document={document} />
          ) : activeTab === 'design' ? (
            <DesignPanel designId={designId} document={document} onDocumentSaved={onDocumentSaved} />
          ) : activeTab === 'api' ? (
            <ApiPanel document={document} />
          ) : activeTab === 'wireframe' ? (
            <WireframePanel document={document} designId={designId} />
          ) : activeTab === 'screens' ? (
            <div className="absolute inset-0 top-[4.5rem]">
              <ScreensPanel document={document} designId={designId} />
            </div>
          ) : (
            <TaskBreakdownPanel document={document} />
          )}
        </div>
      </div>
    </section>
  );
}
