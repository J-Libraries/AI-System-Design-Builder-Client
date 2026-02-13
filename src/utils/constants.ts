// Application constants

export const APP_CONFIG = {
  NAME: 'AI System Design Platform',
  VERSION: '1.0.0',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://10.10.1.56:8080',
  WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL || 'http://10.10.1.56:8080',
};

export const STAGE_NAMES = {
  REQUIREMENTS_ANALYSIS: 'Requirements Analysis',
  HLD_GENERATION: 'HLD Generation',
  LLD_GENERATION: 'LLD Generation',
  DIAGRAM_GENERATION: 'Diagram Generation',
  OPTIMIZATION: 'Optimization',
};

export const STAGE_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

export const NODE_TYPES = {
  DATABASE: 'database',
  SERVER: 'server',
  SERVICE: 'service',
  CLIENT: 'client',
  FRONTEND: 'frontend',
  API: 'api',
  CACHE: 'cache',
  QUEUE: 'queue',
  LOAD_BALANCER: 'loadbalancer',
} as const;

export const NODE_TYPE_COLORS = {
  database: {
    bg: 'bg-purple-500/20',
    border: 'border-purple-500',
    text: 'text-purple-300',
  },
  server: {
    bg: 'bg-blue-500/20',
    border: 'border-blue-500',
    text: 'text-blue-300',
  },
  service: {
    bg: 'bg-blue-500/20',
    border: 'border-blue-500',
    text: 'text-blue-300',
  },
  client: {
    bg: 'bg-green-500/20',
    border: 'border-green-500',
    text: 'text-green-300',
  },
  frontend: {
    bg: 'bg-green-500/20',
    border: 'border-green-500',
    text: 'text-green-300',
  },
  api: {
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500',
    text: 'text-yellow-300',
  },
  cache: {
    bg: 'bg-orange-500/20',
    border: 'border-orange-500',
    text: 'text-orange-300',
  },
  queue: {
    bg: 'bg-pink-500/20',
    border: 'border-pink-500',
    text: 'text-pink-300',
  },
  loadbalancer: {
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-500',
    text: 'text-cyan-300',
  },
} as const;

export const WEBSOCKET_CONFIG = {
  RECONNECT_DELAY: 5000,
  HEARTBEAT_INCOMING: 4000,
  HEARTBEAT_OUTGOING: 4000,
};

export const EXPORT_CONFIG = {
  BACKGROUND_COLOR: '#0f172a',
  SCALE: 2,
  LOGGING: false,
};

export const REGIONS = [
  { value: 'US', label: 'United States' },
  { value: 'EU', label: 'Europe' },
  { value: 'ASIA', label: 'Asia' },
  { value: 'GLOBAL', label: 'Global' },
];

export const SCALES = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'massive', label: 'Massive' },
];

export const ANIMATION_CONFIG = {
  EDGE_ANIMATION_DURATION: 1000, // ms per edge
  STAGE_TRANSITION_DURATION: 500, // ms
};

export const REACT_FLOW_CONFIG = {
  MIN_ZOOM: 0.1,
  MAX_ZOOM: 4,
  DEFAULT_EDGE_TYPE: 'smoothstep',
};
