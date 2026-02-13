import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useDesignStore } from '../store/designStore';
import { wsService } from '../services/websocket';
import { WebSocketMessage } from '../types';
import { StageTimeline } from '../components/StageTimeline';
import { ProgressBar } from '../components/ProgressBar';
import { DiagramCanvas } from '../components/DiagramCanvas';
import { NodeDetailsPanel } from '../components/NodeDetailsPanel';

export function Workspace() {
  const { designId } = useParams<{ designId: string }>();
  const navigate = useNavigate();
  const productName = useDesignStore((state) => state.productName);
  const setDesignId = useDesignStore((state) => state.setDesignId);
  const setProgress = useDesignStore((state) => state.setProgress);
  const setCurrentStage = useDesignStore((state) => state.setCurrentStage);
  const updateStage = useDesignStore((state) => state.updateStage);
  const setDiagramMetadata = useDesignStore((state) => state.setDiagramMetadata);
  
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  
  useEffect(() => {
    if (!designId) {
      navigate('/');
      return;
    }
    
    setDesignId(designId);
    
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
      console.log('WebSocket message:', message);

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
    };
    
    const connectWebSocket = async () => {
      try {
        setIsConnecting(true);
        await wsService.connect(designId, handleWebSocketMessage);
        setConnectionError(null);
      } catch (error) {
        console.error('WebSocket connection error:', error);
        setConnectionError('Failed to connect to the server. Please try again.');
      } finally {
        setIsConnecting(false);
      }
    };
    
    connectWebSocket();
    
    return () => {
      wsService.disconnect();
    };
  }, [designId, navigate, setDesignId, setProgress, setCurrentStage, updateStage, setDiagramMetadata]);
  
  if (isConnecting) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-300 text-lg">Connecting to design workspace...</p>
        </div>
      </div>
    );
  }
  
  if (connectionError) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-100 mb-2">Connection Error</h2>
          <p className="text-slate-400 mb-6">{connectionError}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-slate-100">
                {productName || 'System Design Workspace'}
              </h1>
              <p className="text-sm text-slate-400">Design ID: {designId}</p>
            </div>
          </div>
        </div>
      </header>
      
      {/* Stage Timeline */}
      <StageTimeline />
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Diagram Canvas */}
        <DiagramCanvas />
        
        {/* Node Details Panel */}
        <NodeDetailsPanel />
      </div>
      
      {/* Progress Bar */}
      <ProgressBar />
    </div>
  );
}
