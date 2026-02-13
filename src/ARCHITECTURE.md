# Architecture Documentation

## System Overview

The AI-Powered System Design Platform is a modern React application that allows users to generate and visualize system architecture diagrams using AI. The frontend communicates with a Spring Boot backend via REST APIs and WebSocket for real-time updates.

## Technology Stack

### Frontend
- **React 18**: UI framework with hooks and functional components
- **TypeScript**: Type-safe development
- **Vite**: Build tool and dev server
- **React Router**: Client-side routing
- **React Flow**: Interactive diagram rendering
- **Zustand**: Lightweight state management
- **TailwindCSS v4**: Utility-first styling
- **SockJS + STOMP**: WebSocket communication
- **jsPDF + html2canvas**: Export functionality

### Backend Integration
- **Spring Boot**: REST API server
- **WebSocket**: Real-time updates via STOMP protocol
- **PostgreSQL**: (Backend) Data persistence

## Application Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Browser (Client)                   │
│                                                       │
│  ┌───────────────────────────────────────────────┐  │
│  │              React Application                 │  │
│  │                                                │  │
│  │  ┌──────────┐  ┌──────────┐  ┌─────────────┐ │  │
│  │  │  Pages   │  │Components│  │   Store     │ │  │
│  │  │          │  │          │  │  (Zustand)  │ │  │
│  │  │ Create   │  │ Diagram  │  │             │ │  │
│  │  │ Workspace│  │ Details  │  │ - Design ID │ │  │
│  │  │          │  │ Timeline │  │ - Progress  │ │  │
│  │  └────┬─────┘  └────┬─────┘  │ - Stages    │ │  │
│  │       │             │         │ - Nodes     │ │  │
│  │       └─────────────┴────────►│ - Edges     │ │  │
│  │                                └─────────────┘ │  │
│  │                                                │  │
│  │  ┌──────────────────────────────────────────┐ │  │
│  │  │           Services Layer                  │ │  │
│  │  │                                           │ │  │
│  │  │  ┌────────────┐      ┌────────────────┐ │ │  │
│  │  │  │ API Client │      │ WebSocket Svc  │ │ │  │
│  │  │  │            │      │                │ │ │  │
│  │  │  │ - POST     │      │ - Connect      │ │ │  │
│  │  │  │ - GET      │      │ - Subscribe    │ │ │  │
│  │  │  └────────────┘      │ - Disconnect   │ │ │  │
│  │  │                      └────────────────┘ │ │  │
│  │  └──────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────┘  │
└──────────────┬───────────────────┬───────────────────┘
               │                   │
         REST  │                   │  WebSocket
         (HTTPS)                   │  (WSS)
               │                   │
┌──────────────▼───────────────────▼───────────────────┐
│              Spring Boot Backend                      │
│                                                       │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │ REST API    │  │  WebSocket   │  │  AI Engine │  │
│  │ Controller  │  │  Handler     │  │            │  │
│  └─────────────┘  └──────────────┘  └────────────┘  │
│                                                       │
│  ┌───────────────────────────────────────────────┐  │
│  │              PostgreSQL Database               │  │
│  └───────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Design Creation Flow

```
User fills form
    ↓
Submit → POST /api/design/generate
    ↓
Backend creates designId
    ↓
Frontend receives designId
    ↓
Navigate to /workspace/:designId
    ↓
Connect to WebSocket
    ↓
Subscribe to /topic/design/:designId
```

### 2. Real-Time Update Flow

```
Backend processes design
    ↓
Backend publishes to WebSocket topic
    ↓
Frontend receives message
    ↓
Update Zustand store
    ↓
React components re-render
    ↓
UI reflects new state
```

### 3. Diagram Interaction Flow

```
User clicks node
    ↓
onClick handler fired
    ↓
Update selectedNode in store
    ↓
NodeDetailsPanel subscribes to selectedNode
    ↓
Panel opens with node details
```

## State Management (Zustand)

### Store Structure

```typescript
{
  designId: string | null
  productName: string
  progress: number
  currentStage: string
  stages: Stage[]
  diagramMetadata: DiagramMetadata | null
  selectedNode: NodeData | null
  isAnimating: boolean
}
```

### Store Actions

- `setDesignId(id)`: Set current design ID
- `setProductName(name)`: Set product name
- `setProgress(progress)`: Update progress percentage
- `setCurrentStage(stage)`: Update current stage name
- `updateStage(name, status, payload)`: Update specific stage
- `setDiagramMetadata(metadata)`: Set diagram nodes and edges
- `setSelectedNode(node)`: Set selected node for details panel
- `setIsAnimating(bool)`: Set animation state
- `reset()`: Reset to initial state

## Component Hierarchy

```
App
└── RouterProvider
    ├── CreateDesign (/)
    │   └── Form
    │       ├── Input fields
    │       ├── Textarea fields
    │       └── Submit button
    │
    └── Workspace (/workspace/:designId)
        ├── Header
        │   ├── Back button
        │   └── Design info
        ├── StageTimeline
        │   └── Stage items (×5)
        ├── Content Area
        │   ├── DiagramCanvas
        │   │   ├── ReactFlow
        │   │   │   ├── CustomNode (×N)
        │   │   │   ├── Edge (×M)
        │   │   │   ├── Background
        │   │   │   └── Controls
        │   │   └── Panel (buttons)
        │   │       ├── Simulate Flow
        │   │       ├── Export PNG
        │   │       └── Export PDF
        │   └── NodeDetailsPanel
        │       ├── Header
        │       └── Content sections
        └── ProgressBar
```

## WebSocket Protocol

### Message Types

#### 1. PROGRESS_UPDATE
```json
{
  "type": "PROGRESS_UPDATE",
  "progress": 50,
  "stage": "HLD Generation"
}
```

#### 2. STAGE_UPDATE
```json
{
  "type": "STAGE_UPDATE",
  "stage": "Diagram Generation",
  "status": "COMPLETED",
  "payload": {
    "diagramMetadata": { ... }
  }
}
```

#### 3. DIAGRAM_UPDATE
```json
{
  "type": "DIAGRAM_UPDATE",
  "diagramMetadata": {
    "nodes": [ ... ],
    "edges": [ ... ]
  }
}
```

## React Flow Integration

### Node Types

Custom node component with dynamic styling based on type:
- `database`: Purple theme
- `server`/`service`: Blue theme
- `client`/`frontend`: Green theme
- `api`: Yellow theme
- `cache`: Orange theme
- `queue`: Pink theme
- `loadbalancer`: Cyan theme

### Edge Configuration

- Type: `smoothstep`
- Animated: Toggle per edge
- Marker: Arrow closed
- Label: Optional text

### Canvas Features

- Draggable nodes
- Zoom controls (0.1x - 4x)
- Pan functionality
- Background grid
- Fit view on load

## Export Functionality

### PNG Export
1. Get diagram element by ID
2. Use html2canvas to capture
3. Convert to PNG dataURL
4. Trigger download

### PDF Export
1. Get diagram element by ID
2. Use html2canvas to capture
3. Create jsPDF instance
4. Add image to PDF
5. Trigger download

Both exports preserve the dark theme background.

## Routing Strategy

Using React Router Data mode with `createBrowserRouter`:

```typescript
[
  { path: '/', Component: CreateDesign },
  { path: '/workspace/:designId', Component: Workspace }
]
```

### Route Parameters
- `:designId`: Unique identifier for the design session

### Navigation
- Form submission → `/workspace/:designId`
- Back button → `/`
- Invalid designId → redirect to `/`

## Error Handling

### API Errors
- Caught in try-catch blocks
- Display error message to user
- Log to console for debugging

### WebSocket Errors
- Connection failure shows error screen
- Automatic reconnection (5s delay)
- Graceful degradation

### Validation Errors
- Form validation on submit
- Required field indicators
- Type validation for numbers

## Performance Optimizations

### React Optimizations
- Functional components
- React.memo for expensive components
- useCallback for event handlers
- Zustand subscriptions (only re-render on change)

### Bundle Optimizations
- Vite code splitting
- Tree shaking
- Dynamic imports for large libraries

### Diagram Optimizations
- React Flow built-in virtualization
- Debounced updates
- Lazy rendering of details panel

## Security Considerations

### Frontend Security
- No sensitive data in localStorage
- Environment variables for API URLs
- HTTPS only in production
- XSS protection via React's escaping

### API Communication
- CORS configuration required on backend
- JWT tokens (if authentication added)
- Rate limiting on backend
- Input validation on both sides

## Scalability

### Frontend Scalability
- Stateless components
- CDN for static assets
- Service workers (future enhancement)
- Progressive enhancement

### Diagram Scalability
- Tested with 50+ nodes
- Pagination for very large diagrams (future)
- Virtual scrolling for node list (future)

## Future Enhancements

1. **Authentication**: User login and design history
2. **Collaboration**: Real-time multi-user editing
3. **Versioning**: Save multiple versions of designs
4. **Templates**: Pre-built architecture templates
5. **AI Chat**: Interactive Q&A about the design
6. **Sharing**: Public URLs for designs
7. **Comments**: Annotations on nodes/edges
8. **Custom Nodes**: User-defined node types
9. **Import/Export**: JSON format for designs
10. **Mobile App**: React Native version

## Development Workflow

### Setup
1. Clone repository
2. Run `npm install`
3. Copy `.env.example` to `.env`
4. Configure backend URLs
5. Run `npm run dev`

### Code Style
- TypeScript strict mode
- Functional components
- Props interfaces
- Descriptive naming
- Comments for complex logic

### Testing Strategy
- Manual testing checklist (TESTING.md)
- Browser compatibility testing
- Performance profiling
- WebSocket message validation

## Deployment

### Build
```bash
npm run build
```

### Output
- `dist/` directory
- Optimized bundles
- Source maps (optional)

### Hosting Options
- Vercel (recommended)
- Netlify
- AWS S3 + CloudFront
- nginx

### Environment Variables
- `VITE_API_BASE_URL`: Backend API URL
- `VITE_WS_BASE_URL`: WebSocket URL

### Backend Requirements
- Spring Boot server running
- WebSocket endpoint exposed
- CORS configured for frontend origin
- Database migrations applied

## Monitoring & Debugging

### Frontend Monitoring
- Browser DevTools
- React DevTools
- Network tab for API calls
- Console logs for WebSocket

### Error Tracking
- Console.error for all errors
- User-friendly error messages
- Error boundaries (future)

### Performance Monitoring
- Lighthouse scores
- Bundle size analysis
- React Profiler
- Network waterfall

## Maintenance

### Dependencies
- Regular updates via `npm update`
- Security audits with `npm audit`
- Breaking changes in release notes

### Browser Support
- Modern browsers (ES2020+)
- No IE11 support
- Mobile browsers (limited)

### Documentation
- Code comments
- README.md
- TESTING.md
- This ARCHITECTURE.md
