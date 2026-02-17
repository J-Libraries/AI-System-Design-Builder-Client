# AI-Powered System Design Platform

A modern, interactive web application for generating and visualizing AI-powered system architecture diagrams.

## Features

- **AI-Powered Design Generation**: Submit requirements and generate comprehensive system designs
- **Interactive Diagrams**: Explore your architecture with React Flow-powered interactive diagrams
- **Real-time Updates**: WebSocket integration for live progress tracking
- **Node Details**: Click any component to view detailed HLD, LLD, scaling, and failure handling information
- **Request Flow Animation**: Simulate data flow through your system architecture
- **Export Capabilities**: Download designs as PNG or PDF
- **Dark Theme**: Professional SaaS UI with dark mode

## Tech Stack

- **React 18** with TypeScript
- **Vite** for blazing fast development
- **React Router** for navigation
- **React Flow** for diagram rendering
- **Zustand** for state management
- **TailwindCSS** for styling
- **SockJS + STOMP** for WebSocket communication
- **jsPDF + html2canvas** for export functionality

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables (create `.env` file):
```env
VITE_API_BASE_URL=http://10.10.1.75:8080
VITE_WS_BASE_URL=http://10.10.1.75:8080
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Backend Integration

The frontend expects the following backend endpoints:

### REST API
- `POST /api/design/generate` - Generate new design
- `GET /api/design/{designId}` - Fetch design by ID

### WebSocket
- WebSocket endpoint: `/ws`
- Topic subscription: `/topic/design/{designId}`

### WebSocket Message Format

```typescript
{
  type: 'STAGE_UPDATE' | 'PROGRESS_UPDATE' | 'DIAGRAM_UPDATE',
  stage?: string,
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED',
  progress?: number,
  payload?: {
    diagramMetadata?: {
      nodes: Array<{
        id: string;
        type: string;
        position: { x: number; y: number };
        data: {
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
        };
      }>;
      edges: Array<{
        id: string;
        source: string;
        target: string;
        label?: string;
        animated?: boolean;
      }>;
    }
  }
}
```

## Example WebSocket Messages

### Progress Update
```json
{
  "type": "PROGRESS_UPDATE",
  "progress": 25,
  "stage": "Requirements Analysis"
}
```

### Stage Update
```json
{
  "type": "STAGE_UPDATE",
  "stage": "HLD Generation",
  "status": "COMPLETED",
  "payload": {}
}
```

### Diagram Update
```json
{
  "type": "DIAGRAM_UPDATE",
  "diagramMetadata": {
    "nodes": [
      {
        "id": "client",
        "type": "client",
        "position": { "x": 100, "y": 200 },
        "data": {
          "id": "client",
          "type": "client",
          "label": "Mobile/Web Client",
          "description": "User-facing application",
          "technology": "React/React Native",
          "hld": "Client applications handle user interactions...",
          "lld": "Implements REST API calls, local caching...",
          "scaling": "CDN distribution for static assets",
          "failureHandling": "Offline mode with local storage"
        }
      },
      {
        "id": "loadbalancer",
        "type": "loadbalancer",
        "position": { "x": 400, "y": 200 },
        "data": {
          "id": "loadbalancer",
          "type": "loadbalancer",
          "label": "Load Balancer",
          "technology": "AWS ALB",
          "hld": "Distributes traffic across server instances",
          "lld": "Health checks, SSL termination",
          "scaling": "Auto-scaling based on traffic",
          "failureHandling": "Multi-AZ deployment"
        }
      }
    ],
    "edges": [
      {
        "id": "e1",
        "source": "client",
        "target": "loadbalancer",
        "label": "HTTPS",
        "animated": false
      }
    ]
  }
}
```

## Project Structure

```
/
├── App.tsx                   # Main app component
├── routes.tsx                # React Router configuration
├── package.json              # Dependencies
├── types/
│   └── index.ts              # TypeScript types
├── store/
│   └── designStore.ts        # Zustand state management
├── services/
│   ├── api.ts                # REST API client
│   └── websocket.ts          # WebSocket service
├── utils/
│   └── export.ts             # Export utilities
├── components/
│   ├── DiagramCanvas.tsx     # React Flow diagram
│   ├── NodeDetailsPanel.tsx  # Node details sidebar
│   ├── StageTimeline.tsx     # Progress timeline
│   └── ProgressBar.tsx       # Bottom progress bar
└── pages/
    ├── CreateDesign.tsx      # Design creation form
    └── Workspace.tsx         # Main workspace view
```

## Component Overview

### CreateDesign Page
Form for submitting system design requirements:
- Product name
- Functional requirements
- Non-functional requirements
- Expected DAU
- Region
- Scale

### Workspace Page
Main design workspace with:
- Stage timeline showing progress
- Interactive diagram canvas
- Node details panel
- Real-time WebSocket updates
- Export functionality

### DiagramCanvas
React Flow-based diagram with:
- Draggable nodes
- Type-based styling
- Click to select nodes
- Request flow animation
- Export to PNG/PDF

### NodeDetailsPanel
Sidebar showing:
- Node description
- Technology stack
- HLD section
- LLD section
- Scaling strategy
- Failure handling

## Node Types

The system supports various node types with automatic styling:
- `database` - Purple theme
- `server`/`service` - Blue theme
- `client`/`frontend` - Green theme
- `api` - Yellow theme
- `cache` - Orange theme
- `queue` - Pink theme
- `loadbalancer` - Cyan theme

## License

MIT
