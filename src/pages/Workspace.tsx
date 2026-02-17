import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Download, FileJson, FileSpreadsheet, FileText, Pencil } from 'lucide-react';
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
  const [leftPaneWidth, setLeftPaneWidth] = useState(58);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isResizingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);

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

  const stopResize = () => {
    isResizingRef.current = false;
    activePointerIdRef.current = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const updateWidthFromPointer = (clientX: number) => {
    if (!splitContainerRef.current) {
      return;
    }
    const rect = splitContainerRef.current.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }
    const pointerPercent = ((clientX - rect.left) / rect.width) * 100;
    const boundedPercent = Math.min(75, Math.max(28, pointerPercent));
    setLeftPaneWidth(boundedPercent);
  };

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    activePointerIdRef.current = event.pointerId;
    isResizingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    updateWidthFromPointer(event.clientX);
  };

  const onResizeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isResizingRef.current || activePointerIdRef.current !== event.pointerId) {
      return;
    }
    updateWidthFromPointer(event.clientX);
  };

  const onResizeEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== event.pointerId) {
      return;
    }
    stopResize();
  };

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
    { id: 'sow', label: 'SOW' },
    { id: 'design', label: 'Design' },
    { id: 'api', label: 'API' },
    { id: 'taskBreakdown', label: 'Task Breakdown' },
    { id: 'wireframe', label: 'Wireframe' },
  ];

  if (isConnecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-lg text-slate-300">Connecting to design workspace...</p>
        </div>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <div className="max-w-md text-center">
          <AlertCircle className="mx-auto mb-4 h-16 w-16 text-red-400" />
          <h2 className="mb-2 text-2xl font-bold text-slate-100">Connection Error</h2>
          <p className="mb-6 text-slate-400">{connectionError}</p>
          <button
            onClick={() => navigate('/')}
            className="rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceErrorBoundary>
      <div className="flex h-screen flex-col bg-slate-900">
        <header className="border-b border-slate-700 bg-slate-800 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/')} className="rounded-lg p-2 transition-colors hover:bg-slate-700">
                <ArrowLeft className="h-5 w-5 text-slate-400" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-slate-100">{productName || 'System Design Workspace'}</h1>
                <p className="text-sm text-slate-400">Design ID: {designId}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {headerTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                        activeTab === tab.id
                          ? 'border-blue-500 bg-blue-500/20 text-blue-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(`/?editDesignId=${designId}`)}
                className="flex items-center gap-2 rounded-lg border border-indigo-500/50 bg-indigo-500/10 px-3 py-2 text-sm text-indigo-100 transition hover:bg-indigo-500/20"
              >
                <Pencil className="h-4 w-4" />
                Modify Prompt
              </button>
              <div className="mr-2 hidden items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 md:flex">
                <span className="text-xs text-slate-300">Layout</span>
                <input
                  type="range"
                  min={28}
                  max={75}
                  value={Math.round(leftPaneWidth)}
                  onChange={(event) => setLeftPaneWidth(Number(event.target.value))}
                  className="w-24 accent-blue-500"
                />
              </div>
              <button
                onClick={handleExportSowPdf}
                disabled={isExporting}
                className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileText className="h-4 w-4" />
                Export SOW PDF
              </button>
              <button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileText className="h-4 w-4" />
                Export PDF
              </button>
              <button
                onClick={handleExportTaskCsv}
                disabled={isExporting}
                className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export Task CSV
              </button>
              <button
                onClick={handleExportDiagramPng}
                disabled={isExporting}
                className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                Export Diagram PNG
              </button>
              <button
                onClick={handleExportJson}
                disabled={!designDocument}
                className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileJson className="h-4 w-4" />
                Export JSON
              </button>
            </div>
          </div>
        </header>

        <StageTimeline />

        <div ref={splitContainerRef} className="flex min-h-0 flex-1 overflow-hidden">
          <div className="h-full min-w-0 overflow-hidden" style={{ flex: `0 0 ${leftPaneWidth}%` }}>
            <div className="h-full overflow-auto">
              <DiagramCanvas />
            </div>
          </div>
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize workspace panels"
            tabIndex={0}
            onPointerDown={startResize}
            onPointerMove={onResizeMove}
            onPointerUp={onResizeEnd}
            onPointerCancel={onResizeEnd}
            onLostPointerCapture={onResizeEnd}
            onDoubleClick={() => setLeftPaneWidth(58)}
            className="group flex w-2 touch-none cursor-col-resize items-center justify-center border-l border-r border-slate-700 bg-slate-800/80 transition-colors hover:bg-blue-500/20"
          >
            <div className="h-16 w-1 rounded-full bg-slate-500 transition-colors group-hover:bg-blue-400" />
          </div>
          <DocumentTabs
            designId={designId || null}
            document={designDocument}
            loading={isDocumentLoading}
            onDocumentSaved={setDocument}
            className="flex-1"
          />
        </div>

        <ProgressBar />
      </div>
    </WorkspaceErrorBoundary>
  );
}
