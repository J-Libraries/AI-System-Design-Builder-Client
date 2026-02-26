export type DesignScale = 'SMALL' | 'MEDIUM' | 'LARGE' | 'HYPERSCALE';
export type TargetPlatform = 'WEB' | 'MOBILE' | 'BOTH';
export type DesignDomain = 'MOBILE' | 'BACKEND' | 'FRONTEND' | 'SERVER_ARCHITECTURE' | 'DEVOPS';

export interface DesignRequestForm {
  productName: string;
  functionalRequirements: string;
  expectedDAU: number;
  region: string;
  scale: string;
  targetPlatform: TargetPlatform;
  designDomain: DesignDomain;
  techStackChoice: string;
  databaseChoice: string;
  serverType: string;
  containerStrategy: string;
}

export interface DesignRequest {
  productName: string;
  functionalRequirements: string[];
  nonFunctionalRequirements?: string[];
  expectedDAU: number;
  region: string;
  scale: DesignScale;
  targetPlatform: TargetPlatform;
  designDomain: DesignDomain;
  techStackChoice: string;
  databaseChoice: string;
  serverType: string;
  containerStrategy: string;
}

export interface DesignResponse {
  designId: string;
  status: string;
}

export interface DesignSummary {
  id: string;
  productName: string;
  version: number;
  createdAt: string;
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
  layer?: string;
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
  mermaid?: string;
}

export type DocumentTab =
  | 'diagram'
  | 'sow'
  | 'design'
  | 'api'
  | 'taskBreakdown'
  | 'wireframe'
  | 'screens';

export interface WireframeScreen {
  screenName?: string;
  routeId?: string;
  platform?: string;
  purpose?: string;
  layoutDescription?: string;
  uiComponents?: string[];
  interactions?: string[];
  apiBindings?: string[];
  requirementCoverage?: string[];
  nextScreenIds?: string[];
  screenHtml?: string;
}

export interface DesignComponent {
  id?: string;
  name: string;
  type: string;
  responsibility?: string;
  buildOrder?: number;
  implementationApproach?: string;
  description?: string;
  responsibilities?: string[];
  technologies?: string[];
  dependencies?: string[];
}

export interface ApiEndpoint {
  name?: string;
  method: string;
  path: string;
  description?: string;
  request?: string;
  response?: string;
  auth?: string;
}

export interface DatabaseEntity {
  name: string;
  type?: string;
  description?: string;
  fields?: Array<{
    name: string;
    type: string;
    nullable?: boolean;
    indexed?: boolean;
    description?: string;
  }>;
}

export interface DataFlowStep {
  step: number;
  title?: string;
  from?: string;
  to?: string;
  description: string;
}

export interface ScalingStrategyItem {
  title: string;
  strategy: string;
  threshold?: string;
}

export interface FailureScenario {
  failure: string;
  mitigation: string;
  impact?: string;
}

export interface TradeoffItem {
  decision: string;
  pros: string[];
  cons: string[];
}

export interface SystemDesignDocument {
  designId?: string;
  productName?: string;
  summary?: string;
  sow?: string;
  assumptions?: string[];
  overview?: string;
  hld?: string;
  lld?: Array<{
    componentName?: string;
    moduleDescription?: string;
    classes?: string[];
    interfaces?: string[];
    sequence?: string[];
  }>;
  apiContracts?: Array<{
    name?: string;
    method?: string;
    path?: string;
    requestSchema?: string;
    responseSchema?: string;
    errorCodes?: string[];
  }>;
  databaseSchemas?: Array<{
    entityName?: string;
    fields?: string[];
    indexes?: string[];
  }>;
  dataFlowScenarios?: Array<{
    name?: string;
    trigger?: string;
    steps?: string[];
    expectedOutcome?: string;
  }>;
  highLevelDesign?: string;
  lowLevelDesign?: string;
  apiDesign?: string;
  databaseDesign?: string;
  dataFlow?: string;
  scalingStrategy?: string;
  failureHandling?: string;
  tradeoffs?: string;
  components?: DesignComponent[];
  apiEndpoints?: ApiEndpoint[];
  databaseSchema?: DatabaseEntity[];
  dataFlowSteps?: DataFlowStep[];
  scalingStrategies?: ScalingStrategyItem[];
  failureScenarios?: FailureScenario[];
  tradeoffDecisions?: TradeoffItem[];
  taskBreakdown?: Array<{
    moduleName?: string;
    implementationApproach?: string;
    tasks?: Array<{
      taskName?: string;
      description?: string;
      hoursExperiencedDeveloper?: number;
      hoursMidLevelDeveloper?: number;
      hoursFresher?: number;
    }>;
    hoursExperiencedDeveloper?: number;
    hoursMidLevelDeveloper?: number;
    hoursFresher?: number;
  }>;
  wireframeSummary?: string;
  wireframeScreens?: WireframeScreen[];
  diagramMetadata?: DiagramMetadata | null;
}

export interface DesignState {
  designId: string | null;
  productName: string;
  progress: number;
  currentStage: string;
  stages: Stage[];
  diagramMetadata: DiagramMetadata | null;
  document: SystemDesignDocument | null;
  activeTab: DocumentTab;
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
