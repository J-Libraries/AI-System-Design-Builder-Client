import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Handle,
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
import { useDesignStore } from '../store/designStore';
import { Play, Square, Download, FileDown } from 'lucide-react';
import { exportToPNG, exportToPDF } from '../utils/export';

// Custom node component
const CustomNode = ({ data }: { data: any }) => {
  const nodeTypeStyles: Record<string, string> = {
    database: 'bg-purple-500/20 border-purple-500 text-purple-300',
    server: 'bg-blue-500/20 border-blue-500 text-blue-300',
    service: 'bg-blue-500/20 border-blue-500 text-blue-300',
    client: 'bg-green-500/20 border-green-500 text-green-300',
    frontend: 'bg-green-500/20 border-green-500 text-green-300',
    api: 'bg-yellow-500/20 border-yellow-500 text-yellow-300',
    cache: 'bg-orange-500/20 border-orange-500 text-orange-300',
    queue: 'bg-pink-500/20 border-pink-500 text-pink-300',
    loadbalancer: 'bg-cyan-500/20 border-cyan-500 text-cyan-300',
  };
  
  const style = nodeTypeStyles[data.type?.toLowerCase()] || 'bg-slate-500/20 border-slate-500 text-slate-300';
  
  return (
    <div className={`px-4 py-3 border-2 rounded-lg shadow-lg ${style} min-w-[150px]`}>
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-slate-400 !border-0" />
      <div className="font-semibold text-sm">{data.label}</div>
      {data.technology && (
        <div className="text-xs mt-1 opacity-75">{data.technology}</div>
      )}
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-slate-400 !border-0" />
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
  const productName = useDesignStore((state) => state.productName);
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isExporting, setIsExporting] = useState(false);
  
  // Update nodes and edges when diagram metadata changes
  useEffect(() => {
    if (diagramMetadata) {
      const flowNodes: Node[] = diagramMetadata.nodes.map((node, index) => ({
        id: node.id,
        type: 'custom',
        position: node.position ?? {
          x: 220 + ((index % 4) * 260),
          y: 120 + (Math.floor(index / 4) * 180),
        },
        data: node.data ?? {
          id: node.id,
          type: node.type ?? 'service',
          label: node.id,
        },
      }));
      
      const flowEdges: Edge[] = diagramMetadata.edges.map((edge, index) => ({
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
          fill: '#94a3b8',
          fontSize: 12,
        },
        labelBgStyle: {
          fill: '#1e293b',
        },
      }));
      
      setNodes(flowNodes);
      setEdges(flowEdges.filter((edge) => Boolean(edge.source && edge.target)));
    }
  }, [diagramMetadata, setNodes, setEdges]);
  
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.data as any);
    },
    [setSelectedNode]
  );
  
  const animateDataFlow = async () => {
    if (isAnimating || edges.length === 0) return;
    
    setIsAnimating(true);
    
    // Animate edges sequentially
    for (let i = 0; i < edges.length; i++) {
      setEdges((eds) =>
        eds.map((edge, index) => ({
          ...edge,
          animated: index === i,
          style: {
            ...edge.style,
            stroke: index === i ? '#3b82f6' : '#64748b',
            strokeWidth: index === i ? 3 : 2,
          },
        }))
      );
      
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    
    // Reset animation
    setEdges((eds) =>
      eds.map((edge) => ({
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
  
  const handleExportPNG = async () => {
    setIsExporting(true);
    try {
      await exportToPNG('diagram-canvas', productName || 'system-design');
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF('diagram-canvas', productName || 'system-design');
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };
  
  if (!diagramMetadata) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Generating system design diagram...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div id="diagram-canvas" className="flex-1 bg-slate-900 relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={4}
        defaultEdgeOptions={{
          type: 'smoothstep',
        }}
      >
        <Background color="#475569" gap={16} />
        <Controls className="bg-slate-800 border border-slate-700" />
        
        <Panel position="top-right" className="flex gap-2">
          <button
            onClick={animateDataFlow}
            disabled={isAnimating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-lg"
          >
            {isAnimating ? (
              <>
                <Square className="w-4 h-4" />
                Animating...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Simulate Request Flow
              </>
            )}
          </button>
          
          <button
            onClick={handleExportPNG}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-lg"
          >
            <Download className="w-4 h-4" />
            Export PNG
          </button>
          
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-lg"
          >
            <FileDown className="w-4 h-4" />
            Export PDF
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
