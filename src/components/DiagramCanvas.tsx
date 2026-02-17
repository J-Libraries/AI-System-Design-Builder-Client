import React, { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
  Panel,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Play,
  Square,
  Database as DatabaseIcon,
  Server,
  ShieldCheck,
  Cloud,
  MessageSquare,
  Activity,
  HardDrive,
  Smartphone,
  Boxes,
} from 'lucide-react';
import { useDesignStore } from '../store/designStore';

type NodeTypeKey = 'gateway' | 'service' | 'database' | 'cache' | 'queue' | 'edge' | 'async' | 'ops' | 'default';

const nodePalette: Record<NodeTypeKey, { border: string; background: string; text: string; legend: string }> = {
  gateway: {
    border: '#a855f7',
    background: 'rgba(168, 85, 247, 0.22)',
    text: '#e9d5ff',
    legend: 'Gateway',
  },
  service: {
    border: '#3b82f6',
    background: 'rgba(59, 130, 246, 0.2)',
    text: '#bfdbfe',
    legend: 'Service',
  },
  database: {
    border: '#fb923c',
    background: 'rgba(251, 146, 60, 0.22)',
    text: '#fed7aa',
    legend: 'Database',
  },
  cache: {
    border: '#22c55e',
    background: 'rgba(34, 197, 94, 0.2)',
    text: '#bbf7d0',
    legend: 'Cache',
  },
  queue: {
    border: '#facc15',
    background: 'rgba(250, 204, 21, 0.2)',
    text: '#fef08a',
    legend: 'Queue',
  },
  edge: {
    border: '#8b5cf6',
    background: 'rgba(139, 92, 246, 0.2)',
    text: '#ddd6fe',
    legend: 'Edge',
  },
  async: {
    border: '#f59e0b',
    background: 'rgba(245, 158, 11, 0.2)',
    text: '#fde68a',
    legend: 'Async',
  },
  ops: {
    border: '#10b981',
    background: 'rgba(16, 185, 129, 0.2)',
    text: '#a7f3d0',
    legend: 'Ops',
  },
  default: {
    border: '#64748b',
    background: 'rgba(100, 116, 139, 0.22)',
    text: '#cbd5e1',
    legend: 'Other',
  },
};

const nodeTypeAliases: Record<string, NodeTypeKey> = {
  gateway: 'gateway',
  ingress: 'gateway',
  loadbalancer: 'gateway',
  proxy: 'gateway',
  server: 'service',
  service: 'service',
  api: 'service',
  backend: 'service',
  database: 'database',
  db: 'database',
  datastore: 'database',
  storage: 'database',
  cache: 'cache',
  redis: 'cache',
  memcached: 'cache',
  queue: 'queue',
  kafka: 'queue',
  rabbitmq: 'queue',
  worker: 'async',
  client: 'edge',
  cdn: 'edge',
  observability: 'ops',
  monitoring: 'ops',
};

const normalizeNodeType = (rawType?: string): NodeTypeKey => {
  if (!rawType) {
    return 'default';
  }

  return nodeTypeAliases[rawType.toLowerCase()] ?? 'default';
};

const nodeIcon: Record<NodeTypeKey, React.ComponentType<{ className?: string }>> = {
  gateway: ShieldCheck,
  service: Server,
  database: DatabaseIcon,
  cache: HardDrive,
  queue: MessageSquare,
  edge: Smartphone,
  async: Boxes,
  ops: Activity,
  default: Cloud,
};

const CustomNode = ({ data }: { data: any }) => {
  const type = normalizeNodeType(data.type);
  const style = nodePalette[type];
  const Icon = nodeIcon[type];

  return (
    <div
      className="group min-w-[190px] rounded-xl border-2 px-4 py-3 shadow-2xl transition-transform duration-200 hover:scale-[1.02]"
      style={{
        borderColor: style.border,
        backgroundColor: style.background,
      }}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-slate-300" />

      {type === 'database' ? (
        <div className="mb-2">
          <div className="mx-auto h-2 w-[92%] rounded-full border border-amber-200/80 bg-amber-100/30" />
          <div className="mx-auto -mt-[1px] h-9 w-[92%] border-x border-amber-200/80 bg-amber-100/10" />
          <div className="mx-auto -mt-[1px] h-2 w-[92%] rounded-full border border-amber-200/80 bg-amber-100/30" />
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">{style.legend}</p>
        <span
          className="inline-flex items-center justify-center rounded-md border px-1.5 py-1"
          style={{ borderColor: style.border, backgroundColor: 'rgba(15,23,42,0.35)' }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color: style.text }} />
        </span>
      </div>

      <div className="mt-1 text-sm font-semibold" style={{ color: style.text }}>
        {data.label}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {data.technology ? (
          <span className="rounded-md border border-slate-500/40 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-200">
            {data.technology}
          </span>
        ) : null}
        {data.layer ? (
          <span className="rounded-md border border-slate-500/40 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-300">
            {data.layer}
          </span>
        ) : null}
      </div>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-slate-300" />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

export function DiagramCanvas() {
  const diagramMetadata = useDesignStore((state) => state.diagramMetadata);
  const setSelectedNode = useDesignStore((state) => state.setSelectedNode);
  const isAnimating = useDesignStore((state) => state.isAnimating);
  const setIsAnimating = useDesignStore((state) => state.setIsAnimating);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!diagramMetadata) {
      return;
    }

    const flowNodes: Node[] = diagramMetadata.nodes.map((node, index) => {
      const nodeType = normalizeNodeType(node.data?.type ?? node.type);

      return {
        id: node.id,
        type: 'custom',
        position: node.position ?? {
          x: 220 + (index % 4) * 280,
          y: 140 + Math.floor(index / 4) * 200,
        },
        data: {
          id: node.id,
          type: node.data?.type ?? node.type ?? nodeType,
          label: node.data?.label ?? node.id,
          technology: node.data?.technology,
          description: node.data?.description,
          layer: node.data?.layer,
        },
      };
    });

    const flowEdges: Edge[] = diagramMetadata.edges
      .map((edge, index) => ({
        id: edge.id ?? `edge-${index}`,
        source: edge.source ?? edge.from,
        target: edge.target ?? edge.to,
        label: edge.label,
        animated: edge.animated || false,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#64748b',
        },
        style: {
          stroke: '#64748b',
          strokeWidth: 2,
        },
        labelStyle: {
          fill: '#cbd5e1',
          fontSize: 12,
        },
        labelBgStyle: {
          fill: '#0f172a',
        },
      }))
      .filter((edge) => Boolean(edge.source && edge.target));

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [diagramMetadata, setEdges, setNodes]);

  const legendItems = useMemo(() => {
    return ['edge', 'gateway', 'service', 'database', 'cache', 'queue', 'async', 'ops'].map((type) => {
      const palette = nodePalette[type as NodeTypeKey];
      return {
        label: palette.legend,
        color: palette.border,
      };
    });
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((existingEdges) => addEdge(params, existingEdges));
    },
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.data as any);
    },
    [setSelectedNode]
  );

  const animateDataFlow = async () => {
    if (isAnimating || edges.length === 0) {
      return;
    }

    setIsAnimating(true);

    for (let index = 0; index < edges.length; index += 1) {
      setEdges((existingEdges) =>
        existingEdges.map((edge, edgeIndex) => ({
          ...edge,
          animated: edgeIndex === index,
          style: {
            ...edge.style,
            stroke: edgeIndex === index ? '#38bdf8' : '#64748b',
            strokeWidth: edgeIndex === index ? 3 : 2,
          },
        }))
      );

      await new Promise((resolve) => setTimeout(resolve, 700));
    }

    setEdges((existingEdges) =>
      existingEdges.map((edge) => ({
        ...edge,
        animated: false,
        style: {
          ...edge.style,
          stroke: '#64748b',
          strokeWidth: 2,
        },
      }))
    );

    setIsAnimating(false);
  };

  if (!diagramMetadata) {
    return (
      <div className="flex flex-1 items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-slate-400">Generating system design diagram...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="diagram-canvas" className="relative h-full min-h-[620px] bg-slate-900">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2.5}
        defaultEdgeOptions={{
          type: 'smoothstep',
        }}
      >
        <Background variant={BackgroundVariant.Dots} color="#334155" gap={24} size={1.5} />
        <MiniMap
          pannable
          zoomable
          className="!rounded-lg !border !border-slate-700 !bg-slate-900/90"
          nodeColor={(node) => nodePalette[normalizeNodeType(node.data?.type)].border}
          maskColor="rgba(15, 23, 42, 0.65)"
        />
        <Controls showInteractive className="!border-slate-700 !bg-slate-900/90 !text-slate-100" />

        <Panel position="top-left" className="rounded-lg border border-slate-700 bg-slate-900/90 p-3 shadow-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Legend</p>
          <div className="space-y-1.5">
            {legendItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel position="top-right" className="flex gap-2">
          <button
            onClick={animateDataFlow}
            disabled={isAnimating}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            {isAnimating ? (
              <>
                <Square className="h-4 w-4" />
                Animating...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Simulate Request Flow
              </>
            )}
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
