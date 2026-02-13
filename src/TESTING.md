# Testing Guide

## Backend Mock Implementation for Testing

If you want to test the frontend without the full backend, here's a simple Node.js WebSocket server you can run:

### Quick Test Server (test-server.js)

```javascript
const express = require('express');
const http = require('http');
const sockjs = require('sockjs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// SockJS server
const sockjsServer = sockjs.createServer({ prefix: '/ws' });
const connections = new Map();

sockjsServer.on('connection', (conn) => {
  console.log('Client connected:', conn.id);
  connections.set(conn.id, conn);

  conn.on('close', () => {
    console.log('Client disconnected:', conn.id);
    connections.delete(conn.id);
  });
});

sockjsServer.installHandlers(server);

// REST API: Generate Design
app.post('/api/design/generate', (req, res) => {
  const designId = 'design-' + Date.now();
  console.log('Generated design:', designId);
  
  res.json({
    designId: designId,
    status: 'PROCESSING'
  });
  
  // Simulate design generation with WebSocket updates
  setTimeout(() => simulateDesignGeneration(designId), 1000);
});

// REST API: Get Design
app.get('/api/design/:designId', (req, res) => {
  res.json({
    designId: req.params.designId,
    status: 'COMPLETED',
    productName: 'Test Product'
  });
});

// Simulate design generation process
function simulateDesignGeneration(designId) {
  const stages = [
    { name: 'Requirements Analysis', duration: 2000 },
    { name: 'HLD Generation', duration: 3000 },
    { name: 'LLD Generation', duration: 3000 },
    { name: 'Diagram Generation', duration: 2000 },
    { name: 'Optimization', duration: 2000 },
  ];
  
  let currentProgress = 0;
  let stageIndex = 0;
  
  const interval = setInterval(() => {
    if (stageIndex >= stages.length) {
      clearInterval(interval);
      return;
    }
    
    const stage = stages[stageIndex];
    
    // Stage started
    broadcast(designId, {
      type: 'STAGE_UPDATE',
      stage: stage.name,
      status: 'IN_PROGRESS'
    });
    
    // Progress update
    currentProgress += 20;
    broadcast(designId, {
      type: 'PROGRESS_UPDATE',
      progress: currentProgress,
      stage: stage.name
    });
    
    // Stage completed
    setTimeout(() => {
      const payload = stage.name === 'Diagram Generation' ? { diagramMetadata: getMockDiagram() } : {};
      
      broadcast(designId, {
        type: 'STAGE_UPDATE',
        stage: stage.name,
        status: 'COMPLETED',
        payload: payload
      });
      
      if (stage.name === 'Diagram Generation') {
        broadcast(designId, {
          type: 'DIAGRAM_UPDATE',
          diagramMetadata: getMockDiagram()
        });
      }
    }, stage.duration);
    
    stageIndex++;
  }, 3000);
}

function broadcast(designId, message) {
  const topic = `/topic/design/${designId}`;
  console.log('Broadcasting to', topic, ':', message.type);
  
  connections.forEach((conn) => {
    conn.write(JSON.stringify(message));
  });
}

function getMockDiagram() {
  return {
    nodes: [
      {
        id: 'client',
        type: 'client',
        position: { x: 100, y: 200 },
        data: {
          id: 'client',
          type: 'client',
          label: 'Web/Mobile Client',
          technology: 'React',
          description: 'User-facing applications',
          hld: 'Client layer handles user interactions and renders UI',
          lld: 'Implements REST API calls, WebSocket connections, and local state management',
          scaling: 'CDN for static assets, code splitting',
          failureHandling: 'Offline mode with local storage'
        }
      },
      {
        id: 'lb',
        type: 'loadbalancer',
        position: { x: 400, y: 200 },
        data: {
          id: 'lb',
          type: 'loadbalancer',
          label: 'Load Balancer',
          technology: 'AWS ALB',
          description: 'Distributes traffic',
          hld: 'Routes requests to available server instances',
          lld: 'Health checks, SSL termination, sticky sessions',
          scaling: 'Auto-scales with traffic',
          failureHandling: 'Multi-AZ deployment'
        }
      },
      {
        id: 'api',
        type: 'server',
        position: { x: 700, y: 200 },
        data: {
          id: 'api',
          type: 'server',
          label: 'API Server',
          technology: 'Spring Boot',
          description: 'Application server',
          hld: 'Handles business logic and data processing',
          lld: 'REST APIs, authentication, rate limiting',
          scaling: 'Horizontal auto-scaling (2-50 instances)',
          failureHandling: 'Circuit breakers, graceful shutdown'
        }
      },
      {
        id: 'cache',
        type: 'cache',
        position: { x: 1000, y: 100 },
        data: {
          id: 'cache',
          type: 'cache',
          label: 'Redis Cache',
          technology: 'Redis',
          description: 'In-memory cache',
          hld: 'Caches frequently accessed data',
          lld: 'Redis Cluster with replication',
          scaling: 'Vertical + horizontal sharding',
          failureHandling: 'Automatic failover'
        }
      },
      {
        id: 'db',
        type: 'database',
        position: { x: 1000, y: 300 },
        data: {
          id: 'db',
          type: 'database',
          label: 'PostgreSQL',
          technology: 'PostgreSQL',
          description: 'Primary database',
          hld: 'Stores all persistent data',
          lld: 'Normalized schema, indexes, partitioning',
          scaling: 'Vertical + read replicas',
          failureHandling: 'Multi-AZ replication, automated backups'
        }
      }
    ],
    edges: [
      { id: 'e1', source: 'client', target: 'lb', label: 'HTTPS' },
      { id: 'e2', source: 'lb', target: 'api', label: 'Route' },
      { id: 'e3', source: 'api', target: 'cache', label: 'Cache' },
      { id: 'e4', source: 'api', target: 'db', label: 'Query' }
    ]
  };
}

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
  console.log('WebSocket endpoint: /ws');
  console.log('REST endpoints:');
  console.log('  POST /api/design/generate');
  console.log('  GET  /api/design/:designId');
});
```

### Running the Test Server

1. Install dependencies:
```bash
npm install express sockjs cors
```

2. Run the server:
```bash
node test-server.js
```

3. Start the frontend:
```bash
npm run dev
```

## Manual Testing Checklist

### Create Design Page
- [ ] Form validation works
- [ ] All fields are required
- [ ] Expected DAU accepts numbers only
- [ ] Region dropdown shows all options
- [ ] Scale dropdown shows all options
- [ ] Submit button shows loading state
- [ ] Error handling displays properly
- [ ] Successful submission navigates to workspace

### Workspace Page
- [ ] WebSocket connection establishes
- [ ] Design ID is displayed in header
- [ ] Stage timeline shows all 5 stages
- [ ] Progress bar updates in real-time
- [ ] Stage icons change based on status
- [ ] Connection error shows properly

### Diagram Canvas
- [ ] Diagram renders after "Diagram Generation" stage
- [ ] Nodes are draggable
- [ ] Nodes have correct type-based colors
- [ ] Edges connect nodes correctly
- [ ] Zoom controls work
- [ ] Pan functionality works
- [ ] Background grid displays

### Node Details Panel
- [ ] Panel opens when clicking a node
- [ ] Node information displays correctly
- [ ] All sections (HLD, LLD, Scaling, Failure Handling) render
- [ ] Close button works
- [ ] Panel is scrollable for long content

### Request Flow Animation
- [ ] "Simulate Request Flow" button appears after diagram loads
- [ ] Animation starts when button is clicked
- [ ] Edges animate sequentially
- [ ] Animation color changes to blue
- [ ] Button is disabled during animation
- [ ] Animation resets after completion

### Export Functionality
- [ ] "Export PNG" button works
- [ ] PNG file downloads with correct filename
- [ ] "Export PDF" button works
- [ ] PDF file downloads with correct filename
- [ ] Export buttons are disabled during export
- [ ] Dark theme is preserved in exports

### Responsive Design
- [ ] Layout works on desktop (1920x1080)
- [ ] Layout works on laptop (1366x768)
- [ ] Layout adapts to different screen sizes
- [ ] Node details panel is accessible on smaller screens

### Error Scenarios
- [ ] WebSocket connection failure shows error
- [ ] API request failure shows error message
- [ ] Network timeout is handled gracefully
- [ ] Invalid design ID redirects to home

## Performance Testing

### Expected Performance
- Initial page load: < 2 seconds
- WebSocket connection: < 500ms
- Diagram rendering: < 1 second
- Node selection: < 100ms
- Export generation: < 3 seconds

### Load Testing
Test with varying numbers of nodes:
- Small diagram (5-10 nodes): Should be instant
- Medium diagram (20-30 nodes): < 1 second
- Large diagram (50+ nodes): < 2 seconds

## Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

## Known Limitations

1. WebSocket messages are not queued - if connection drops, messages during disconnection are lost
2. Export quality depends on browser's canvas implementation
3. Very large diagrams (100+ nodes) may impact performance
4. Mobile responsiveness is limited due to complex diagram interactions
