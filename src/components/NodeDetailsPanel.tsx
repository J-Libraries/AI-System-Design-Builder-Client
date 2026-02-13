import React from 'react';
import { X, Database, Server, Globe, Code, Box } from 'lucide-react';
import { useDesignStore } from '../store/designStore';
import { NodeData } from '../types';

export function NodeDetailsPanel() {
  const selectedNode = useDesignStore((state) => state.selectedNode);
  const setSelectedNode = useDesignStore((state) => state.setSelectedNode);
  
  if (!selectedNode) {
    return null;
  }
  
  const getNodeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'database':
        return <Database className="w-6 h-6" />;
      case 'server':
      case 'service':
        return <Server className="w-6 h-6" />;
      case 'client':
      case 'frontend':
        return <Globe className="w-6 h-6" />;
      case 'api':
        return <Code className="w-6 h-6" />;
      default:
        return <Box className="w-6 h-6" />;
    }
  };
  
  return (
    <div className="w-96 bg-slate-800 border-l border-slate-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-700 rounded-lg text-blue-400">
            {getNodeIcon(selectedNode.type)}
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">{selectedNode.label}</h3>
            <p className="text-xs text-slate-400">{selectedNode.type}</p>
          </div>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {selectedNode.description && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Description</h4>
            <p className="text-sm text-slate-400 leading-relaxed">{selectedNode.description}</p>
          </div>
        )}
        
        {selectedNode.technology && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Technology</h4>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-700 rounded-md">
              <span className="text-sm text-blue-400">{selectedNode.technology}</span>
            </div>
          </div>
        )}
        
        {selectedNode.capacity && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Capacity</h4>
            <p className="text-sm text-slate-400">{selectedNode.capacity}</p>
          </div>
        )}
        
        {selectedNode.hld && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">High-Level Design</h4>
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {selectedNode.hld}
              </p>
            </div>
          </div>
        )}
        
        {selectedNode.lld && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Low-Level Design</h4>
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {selectedNode.lld}
              </p>
            </div>
          </div>
        )}
        
        {selectedNode.scaling && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Scaling Strategy</h4>
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {selectedNode.scaling}
              </p>
            </div>
          </div>
        )}
        
        {selectedNode.failureHandling && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Failure Handling</h4>
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
              <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                {selectedNode.failureHandling}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
