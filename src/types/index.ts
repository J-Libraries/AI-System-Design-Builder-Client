export type DesignScale = 'SMALL' | 'MEDIUM' | 'LARGE' | 'HYPERSCALE';

export interface DesignRequestForm {
  productName: string;
  functionalRequirements: string;
  nonFunctionalRequirements: string;
  expectedDAU: number;
  region: string;
  scale: string;
}

export interface DesignRequest {
  productName: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  expectedDAU: number;
  region: string;
  scale: DesignScale;
}

export interface DesignResponse {
  designId: string;
  status: string;
}

export interface Stage {
  name: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  completedAt?: string;
  payload?: any;
}

export interface NodeData {
  id: string;
  type: string;
  label: string;
  description?: string;
  hld?: string;
  lld?: string;
  scaling?: string;
  failureHandling?: string;
  technology?: string;
  capacity?: string;
}

export interface DiagramMetadata {
  nodes: Array<{
    id: string;
    type?: string;
    position?: { x: number; y: number };
    data?: NodeData;
  }>;
  edges: Array<{
    id?: string;
    source?: string;
    target?: string;
    from?: string;
    to?: string;
    label?: string;
    animated?: boolean;
  }>;
}

export interface DesignState {
  designId: string | null;
  productName: string;
  progress: number;
  currentStage: string;
  stages: Stage[];
  diagramMetadata: DiagramMetadata | null;
  selectedNode: NodeData | null;
  isAnimating: boolean;
}

export interface WebSocketMessage {
  type: 'STAGE_UPDATE' | 'PROGRESS_UPDATE' | 'DIAGRAM_UPDATE';
  stage?: string;
  status?: string;
  progress?: number;
  payload?: any;
  diagramMetadata?: DiagramMetadata;
  stageName?: string;
  progressPercentage?: number;
}
