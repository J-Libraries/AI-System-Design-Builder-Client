import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Download, FileJson, FileText, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useDesignStore } from '../store/designStore';
import { wsService } from '../services/websocket';
import { DocumentTab, WebSocketMessage } from '../types';
import { StageTimeline } from '../components/StageTimeline';
import { ProgressBar } from '../components/ProgressBar';
import { DiagramCanvas } from '../components/DiagramCanvas';
import { DocumentTabs } from '../components/DocumentTabs';
import { ApiError, api, normalizeDocument } from '../services/api';
import { exportToPNG } from '../utils/export';
import { WorkspaceErrorBoundary } from '../components/WorkspaceErrorBoundary';
import { SystemDesignDocument } from '../types';

const toStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
};

const formatSowSection = (section: any): string => {
  if (!section || typeof section !== 'object') {
    return '';
  }

  const lines: string[] = [];
  if (typeof section.project_summary === 'string' && section.project_summary.trim()) {
    lines.push(`Project Summary:\n${section.project_summary.trim()}`);
  }

  const addList = (title: string, key: string) => {
    const items = toStringArray(section[key]);
    if (!items.length) {
      return;
    }
    lines.push(`${title}:\n${items.map((item) => `- ${item}`).join('\n')}`);
  };

  addList('In Scope', 'in_scope');
  addList('Out Of Scope', 'out_of_scope');
  addList('Deliverables', 'deliverables');
  addList('Milestones', 'milestones');
  addList('Acceptance Criteria', 'acceptance_criteria');
  addList('Risks', 'risks');
  addList('Assumptions', 'assumptions');

  return lines.join('\n\n');
};

const mergeStagePayloadIntoDocument = (
  currentDocument: SystemDesignDocument | null,
  stageName: string | undefined,
  payload: any
): SystemDesignDocument => {
  const stage = (stageName || '').toUpperCase();
  const merged: any = { ...(currentDocument || {}) };

  if (stage === 'SOW') {
    merged.sow = payload?.sow ? formatSowSection(payload.sow) : (payload?.sow || merged.sow || '');
  } else if (stage === 'HLD') {
    merged.overview = payload?.overview ?? merged.overview;
    merged.hld = payload?.hld ?? merged.hld;
    merged.assumptions = payload?.assumptions ?? merged.assumptions;
    merged.api_contracts = payload?.api_contracts ?? payload?.apiContracts ?? merged.api_contracts ?? merged.apiContracts;
    merged.database_schemas = payload?.database_schemas ?? payload?.databaseSchemas ?? merged.database_schemas ?? merged.databaseSchemas;
    merged.tradeoffs = payload?.tradeoffs ?? merged.tradeoffs;
  } else if (stage === 'COMPONENT_BREAKDOWN') {
    merged.components = payload?.components ?? merged.components;
  } else if (stage === 'LLD') {
    merged.lld = payload?.lld ?? merged.lld;
  } else if (stage === 'DATA_FLOW') {
    merged.data_flow_scenarios = payload?.data_flow_scenarios ?? payload?.dataFlowScenarios ?? merged.data_flow_scenarios ?? merged.dataFlowScenarios;
  } else if (stage === 'SCALING_STRATEGY') {
    merged.scaling_strategy = payload?.scaling_strategy ?? payload?.scalingStrategy ?? merged.scaling_strategy ?? merged.scalingStrategy;
  } else if (stage === 'FAILURE_HANDLING') {
    merged.failure_handling = payload?.failure_handling ?? payload?.failureHandling ?? merged.failure_handling ?? merged.failureHandling;
  } else if (stage === 'DIAGRAM_METADATA') {
    merged.diagram_metadata = payload?.diagram_metadata ?? payload?.diagramMetadata ?? payload;
  } else if (stage === 'TASK_BREAKDOWN') {
    merged.task_breakdown = payload?.task_breakdown ?? payload?.taskBreakdown ?? merged.task_breakdown ?? merged.taskBreakdown;
  } else if (stage === 'WIREFRAME') {
    merged.wireframe_summary = payload?.wireframe_summary ?? payload?.wireframeSummary ?? merged.wireframe_summary ?? merged.wireframeSummary;
    merged.wireframe_screens = payload?.screens ?? payload?.wireframe_screens ?? payload?.wireframeScreens ?? merged.wireframe_screens ?? merged.wireframeScreens;
  } else if (stage === 'ORCHESTRATION') {
    return normalizeDocument(payload);
  }

  return normalizeDocument(merged);
};

const hasUsefulText = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }
  const normalized = value.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return !normalized.includes('pending generation') && !normalized.includes('not available');
};

const documentRichness = (document: SystemDesignDocument | null): number => {
  if (!document) {
    return 0;
  }

  let score = 0;
  if (hasUsefulText(document.sow)) score += 2;
  if (hasUsefulText(document.overview) || hasUsefulText(document.hld)) score += 2;
  if ((document.components || []).length > 0) score += 2;
  if ((document.apiContracts || []).length > 0) score += 3;
  if ((document.taskBreakdown || []).length > 0) score += 3;
  if ((document.wireframeScreens || []).length > 0) score += 2;
  if (document.diagramMetadata?.nodes?.length) score += 2;
  return score;
};

const isDocumentReadyForDisplay = (document: SystemDesignDocument | null): boolean =>
  documentRichness(document) >= 4;

export function Workspace() {
  const { designId } = useParams<{ designId: string }>();
  const navigate = useNavigate();
  const productName = useDesignStore((state) => state.productName);
  const designDocument = useDesignStore((state) => state.document);
  const setDesignId = useDesignStore((state) => state.setDesignId);
  const setProgress = useDesignStore((state) => state.setProgress);
  const setCurrentStage = useDesignStore((state) => state.setCurrentStage);
  const updateStage = useDesignStore((state) => state.updateStage);
  const setDiagramMetadata = useDesignStore((state) => state.setDiagramMetadata);
  const setDocument = useDesignStore((state) => state.setDocument);
  const activeTab = useDesignStore((state) => state.activeTab);
  const setActiveTab = useDesignStore((state) => state.setActiveTab);

  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [isDocumentLoading, setIsDocumentLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isDocumentReady, setIsDocumentReady] = useState(false);

  const loadDocument = useCallback(
    async (silent?: boolean) => {
      if (!designId) {
        return;
      }

      if (!silent) {
        setIsDocumentLoading(true);
      }

      try {
        const fetchedDocument = await api.getDesignDocument(designId);
        const currentDocument = useDesignStore.getState().document;
        const currentScore = documentRichness(currentDocument);
        const fetchedScore = documentRichness(fetchedDocument);

        // Avoid replacing richer stage-streamed data with placeholder or partial DB snapshots.
        if (!currentDocument || fetchedScore >= currentScore) {
          setDocument(fetchedDocument);
        }

        if (isDocumentReadyForDisplay(fetchedDocument) || isDocumentReadyForDisplay(currentDocument)) {
          setIsDocumentReady(true);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          if (!silent) {
            setIsDocumentLoading(true);
          }
          return;
        }
        if (!silent) {
          const message = error instanceof Error ? error.message : 'Unable to load system design document';
          toast.error(message);
        }
      } finally {
        if (!silent) {
          setIsDocumentLoading(false);
        }
      }
    },
    [designId, setDocument]
  );

  useEffect(() => {
    if (!designId) {
      navigate('/');
      return;
    }

    setDesignId(designId);
    loadDocument();

    const tryParsePayload = (value: unknown): any => {
      if (typeof value !== 'string') {
        return value;
      }
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    };

    const handleWebSocketMessage = (message: WebSocketMessage) => {
      const stageName = message.stageName ?? message.stage;
      const status = message.status;
      const progress = message.progressPercentage ?? message.progress;
      const parsedPayload = tryParsePayload(message.payload);

      if (progress !== undefined) {
        setProgress(progress);
      }

      if (stageName) {
        setCurrentStage(stageName);
      }

      if (stageName && status) {
        updateStage(stageName, status, parsedPayload);
      }

      if (message.type === 'DIAGRAM_UPDATE' && message.diagramMetadata) {
        setDiagramMetadata(message.diagramMetadata);
      }

      if (stageName === 'DIAGRAM_METADATA' && status === 'COMPLETED' && parsedPayload) {
        if (parsedPayload.diagramMetadata) {
          setDiagramMetadata(parsedPayload.diagramMetadata);
        } else if (parsedPayload.nodes && parsedPayload.edges) {
          setDiagramMetadata(parsedPayload);
        }
      }

      if (stageName === 'ORCHESTRATION' && status === 'COMPLETED' && parsedPayload && typeof parsedPayload === 'object') {
        setDocument(normalizeDocument(parsedPayload));
        setIsDocumentReady(true);
      }

      if (
        status === 'COMPLETED' &&
        stageName &&
        parsedPayload &&
        typeof parsedPayload === 'object'
      ) {
        const currentDocument = useDesignStore.getState().document;
        const mergedDocument = mergeStagePayloadIntoDocument(currentDocument, stageName, parsedPayload);
        setDocument(mergedDocument);
        setIsDocumentLoading(false);
      }

      if (status === 'COMPLETED') {
        if (stageName === 'ORCHESTRATION') {
          loadDocument(true);
        }
      }
    };

    const connectWebSocket = async () => {
      try {
        setIsConnecting(true);
        await wsService.connect(designId, handleWebSocketMessage);
        setConnectionError(null);
      } catch (error) {
        setConnectionError('Failed to connect to the server. Please try again.');
        console.error('WebSocket connection error:', error);
      } finally {
        setIsConnecting(false);
      }
    };

    connectWebSocket();

    return () => {
      wsService.disconnect();
    };
  }, [designId, loadDocument, navigate, setCurrentStage, setDesignId, setDiagramMetadata, setProgress, updateStage]);

  useEffect(() => {
    if (!designId || isDocumentReady) {
      return;
    }

    const intervalId = window.setInterval(() => {
      loadDocument(true);
    }, 2500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [designId, isDocumentReady, loadDocument]);



  const handleExportPDF = async () => {
    if (!designId) {
      return;
    }

    setIsExporting(true);
    try {
      await api.downloadDesignPDF(designId, `${productName || 'system-design'}-document`);
      toast.success('PDF exported successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export PDF';
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportSowPdf = async () => {
    if (!designId) {
      return;
    }

    setIsExporting(true);
    try {
      await api.downloadSowPDF(designId, `${productName || 'system-design'}-sow`);
      toast.success('SOW PDF exported successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export SOW PDF';
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportTaskCsv = async () => {
    if (!designId) {
      return;
    }

    setIsExporting(true);
    try {
      await api.downloadTaskBreakdownCsv(designId, `${productName || 'system-design'}-task-breakdown`);
      toast.success('Task breakdown CSV exported successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export task breakdown CSV';
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportDiagramPng = async () => {
    setIsExporting(true);
    try {
      await exportToPNG('diagram-canvas', `${productName || 'system-design'}-diagram`);
      toast.success('Diagram PNG exported successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export diagram PNG';
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = () => {
    if (!designDocument) {
      toast.error('No document available to export');
      return;
    }

    const blob = new Blob([JSON.stringify(designDocument, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${productName || 'system-design'}-document.json`;
    link.click();

    URL.revokeObjectURL(url);
    toast.success('JSON exported successfully');
  };

  const headerTabs: Array<{ id: DocumentTab; label: string }> = [
    { id: 'diagram', label: 'System Design' },
    { id: 'sow', label: 'Overview' },
    { id: 'design', label: 'Design Docs' },
    { id: 'api', label: 'API Blueprint' },
    { id: 'taskBreakdown', label: 'Tasks' },
    { id: 'wireframe', label: 'Wireframes' },
    { id: 'screens', label: 'Screens' },
  ];
  if (isConnecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 figma-dots">
        <div className="text-center">
          <div className="mx-auto mb-6 h-16 w-16 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin pulse-ring" />
          <p className="text-base font-medium text-slate-300">Connecting to design workspace...</p>
          <p className="mt-2 text-xs text-slate-500">Establishing real-time connection</p>
        </div>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 figma-dots">
        <div className="glass-card max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/25">
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-100">Connection Error</h2>
          <p className="mb-6 text-sm text-slate-400 leading-relaxed">{connectionError}</p>
          <button
            onClick={() => navigate('/')}
            className="btn-glow w-full"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceErrorBoundary>
      <div className="flex h-screen flex-col bg-slate-950 page-enter">
        <header className="workspace-header-glass px-4 py-3 md:px-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            {/* Left: Branding & Back */}
            <div className="flex items-center gap-4 min-w-0">
              <button
                onClick={() => navigate('/')}
                className="rounded-xl p-2.5 transition-all hover:bg-slate-700/60 border border-transparent hover:border-slate-600/50 text-slate-400 hover:text-cyan-400"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-slate-100">{productName || 'System Design Workspace'}</h1>
                <p className="truncate text-[11px] uppercase tracking-widest text-slate-500 font-medium">
                  ID: <span className="font-mono text-slate-400">{designId}</span>
                </p>
              </div>
            </div>

            {/* Center: Tabs - Scrollable on mobile */}
            <div className="hide-scrollbar flex items-center justify-start xl:justify-center overflow-x-auto gap-1.5 py-1 xl:py-0">
              {headerTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-btn whitespace-nowrap px-4 py-2 text-xs font-semibold tracking-wide transition-all ${activeTab === tab.id
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_-3px_rgba(6,182,212,0.2)] rounded-lg'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg border border-transparent'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Right: Actions */}
            <div className="flex flex-wrap items-center gap-2 xl:justify-end">
              <button
                onClick={() => navigate(`/?editDesignId=${designId}`)}
                className="export-btn border-cyan-500/40 bg-cyan-500/8 text-cyan-200 hover:bg-cyan-500/15"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Prompt
              </button>



              <div className="hidden h-6 w-px bg-slate-700/50 mx-1 md:block" />

              <div className="flex items-center gap-1.5">
                <button onClick={handleExportSowPdf} disabled={isExporting} title="Export SOW PDF" className="export-btn px-2.5">
                  <FileText className="h-4 w-4" />
                </button>
                <button onClick={handleExportPDF} disabled={isExporting} title="Export Full PDF" className="export-btn px-2.5">
                  <Download className="h-4 w-4" />
                </button>
                <button onClick={handleExportJson} disabled={!designDocument} title="Export JSON" className="export-btn px-2.5">
                  <FileJson className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <StageTimeline />

        <div className="flex-1 overflow-hidden relative">
          {activeTab === 'diagram' ? (
            <div className="h-full w-full">
              <DiagramCanvas />
            </div>
          ) : (
            <div className="h-full w-full overflow-hidden">
              <DocumentTabs
                designId={designId || null}
                document={designDocument}
                loading={isDocumentLoading}
                onDocumentSaved={setDocument}
                className="h-full w-full"
                showAllSections={false}
              />
            </div>
          )}
        </div>

        <ProgressBar />
      </div>
    </WorkspaceErrorBoundary>
  );
}
