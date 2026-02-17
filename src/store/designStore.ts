import { create } from 'zustand';
import { DesignState, NodeData, DiagramMetadata, DocumentTab, Stage, SystemDesignDocument } from '../types';

interface DesignStore extends DesignState {
  setDesignId: (id: string) => void;
  setProductName: (name: string) => void;
  setProgress: (progress: number) => void;
  setCurrentStage: (stage: string) => void;
  updateStage: (stageName: string, status: string, payload?: any) => void;
  setDiagramMetadata: (metadata: DiagramMetadata) => void;
  setDocument: (document: SystemDesignDocument | null) => void;
  setActiveTab: (tab: DocumentTab) => void;
  setSelectedNode: (node: NodeData | null) => void;
  setIsAnimating: (isAnimating: boolean) => void;
  reset: () => void;
}

const initialState: DesignState = {
  designId: null,
  productName: '',
  progress: 0,
  currentStage: '',
  stages: [
    { name: 'SOW', status: 'PENDING' },
    { name: 'HLD', status: 'PENDING' },
    { name: 'COMPONENT_BREAKDOWN', status: 'PENDING' },
    { name: 'LLD', status: 'PENDING' },
    { name: 'DATA_FLOW', status: 'PENDING' },
    { name: 'SCALING_STRATEGY', status: 'PENDING' },
    { name: 'FAILURE_HANDLING', status: 'PENDING' },
    { name: 'DIAGRAM_METADATA', status: 'PENDING' },
    { name: 'TASK_BREAKDOWN', status: 'PENDING' },
    { name: 'WIREFRAME', status: 'PENDING' },
  ],
  diagramMetadata: null,
  document: null,
  activeTab: 'sow',
  selectedNode: null,
  isAnimating: false,
};

export const useDesignStore = create<DesignStore>((set) => ({
  ...initialState,
  
  setDesignId: (id) => set({ designId: id }),
  
  setProductName: (name) => set({ productName: name }),
  
  setProgress: (progress) => set({ progress }),
  
  setCurrentStage: (stage) => set({ currentStage: stage }),
  
  updateStage: (stageName, status, payload) =>
    set((state) => {
      const normalizedStatus: Stage['status'] =
        status === 'STARTED' ? 'IN_PROGRESS' : (status as Stage['status']);
      const existing = state.stages.find((stage) => stage.name === stageName);

      if (existing) {
        return {
          stages: state.stages.map((stage) =>
            stage.name === stageName
              ? {
                  ...stage,
                  status: normalizedStatus,
                  completedAt: normalizedStatus === 'COMPLETED' ? new Date().toISOString() : stage.completedAt,
                  payload
                }
              : stage
          )
        };
      }

      return {
        stages: [
          ...state.stages,
          {
            name: stageName,
            status: normalizedStatus,
            completedAt: normalizedStatus === 'COMPLETED' ? new Date().toISOString() : undefined,
            payload
          }
        ]
      };
    }),
  
  setDiagramMetadata: (metadata) => set({ diagramMetadata: metadata }),

  setDocument: (document) => set({ document }),

  setActiveTab: (tab) => set({ activeTab: tab }),
  
  setSelectedNode: (node) => set({ selectedNode: node }),
  
  setIsAnimating: (isAnimating) => set({ isAnimating }),
  
  reset: () => set(initialState),
}));
