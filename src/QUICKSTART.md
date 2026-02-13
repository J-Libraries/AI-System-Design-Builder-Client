# Quick Start Guide

Get the AI System Design Platform running in 5 minutes!

## Prerequisites

- Node.js 18+ and npm
- Spring Boot backend running (or use the test server)

## Option 1: With Full Backend

If you have the Spring Boot backend:

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your backend URLs

# 3. Start development server
npm run dev

# 4. Open browser
# Navigate to http://localhost:3000
```

## Option 2: With Test Server (Quick Demo)

Test the frontend without the full backend:

```bash
# 1. Install frontend dependencies
npm install

# 2. Create test server
cat > test-server.js << 'EOF'
const express = require('express');
const http = require('http');
const sockjs = require('sockjs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const sockjsServer = sockjs.createServer({ prefix: '/ws' });
const connections = new Map();

sockjsServer.on('connection', (conn) => {
  connections.set(conn.id, conn);
  conn.on('close', () => connections.delete(conn.id));
});

sockjsServer.installHandlers(server);

app.post('/api/design/generate', (req, res) => {
  const designId = 'design-' + Date.now();
  res.json({ designId, status: 'PROCESSING' });
  setTimeout(() => simulateDesignGeneration(designId), 1000);
});

app.get('/api/design/:designId', (req, res) => {
  res.json({ designId: req.params.designId, status: 'COMPLETED' });
});

function simulateDesignGeneration(designId) {
  const stages = ['Requirements Analysis', 'HLD Generation', 'LLD Generation', 'Diagram Generation', 'Optimization'];
  let progress = 0;
  
  stages.forEach((stage, i) => {
    setTimeout(() => {
      broadcast({ type: 'STAGE_UPDATE', stage, status: 'IN_PROGRESS' });
      progress += 20;
      broadcast({ type: 'PROGRESS_UPDATE', progress, stage });
      
      setTimeout(() => {
        const payload = stage === 'Diagram Generation' ? { diagramMetadata: getMockDiagram() } : {};
        broadcast({ type: 'STAGE_UPDATE', stage, status: 'COMPLETED', payload });
        if (stage === 'Diagram Generation') {
          broadcast({ type: 'DIAGRAM_UPDATE', diagramMetadata: getMockDiagram() });
        }
      }, 1500);
    }, i * 3000);
  });
}

function broadcast(message) {
  connections.forEach(conn => conn.write(JSON.stringify(message)));
}

function getMockDiagram() {
  return {
    nodes: [
      { id: 'client', type: 'client', position: { x: 100, y: 200 }, data: { id: 'client', type: 'client', label: 'Web/Mobile Client', technology: 'React', hld: 'Client layer handles UI', lld: 'REST API calls, WebSocket', scaling: 'CDN', failureHandling: 'Offline mode' }},
      { id: 'lb', type: 'loadbalancer', position: { x: 400, y: 200 }, data: { id: 'lb', type: 'loadbalancer', label: 'Load Balancer', technology: 'AWS ALB', hld: 'Routes traffic', lld: 'Health checks, SSL', scaling: 'Auto-scales', failureHandling: 'Multi-AZ' }},
      { id: 'api', type: 'server', position: { x: 700, y: 200 }, data: { id: 'api', type: 'server', label: 'API Server', technology: 'Spring Boot', hld: 'Business logic', lld: 'REST APIs', scaling: 'Horizontal', failureHandling: 'Circuit breakers' }},
      { id: 'cache', type: 'cache', position: { x: 1000, y: 100 }, data: { id: 'cache', type: 'cache', label: 'Redis', technology: 'Redis', hld: 'Caching layer', lld: 'Cluster mode', scaling: 'Sharding', failureHandling: 'Failover' }},
      { id: 'db', type: 'database', position: { x: 1000, y: 300 }, data: { id: 'db', type: 'database', label: 'PostgreSQL', technology: 'PostgreSQL', hld: 'Data storage', lld: 'Normalized schema', scaling: 'Read replicas', failureHandling: 'Backups' }}
    ],
    edges: [
      { id: 'e1', source: 'client', target: 'lb', label: 'HTTPS' },
      { id: 'e2', source: 'lb', target: 'api', label: 'Route' },
      { id: 'e3', source: 'api', target: 'cache', label: 'Cache' },
      { id: 'e4', source: 'api', target: 'db', label: 'Query' }
    ]
  };
}

server.listen(8080, () => console.log('Test server running on http://localhost:8080'));
EOF

# 3. Install test server dependencies
npm install express sockjs cors

# 4. Start test server (in one terminal)
node test-server.js

# 5. Start frontend (in another terminal)
npm run dev

# 6. Open browser
# Navigate to http://localhost:3000
```

## Using the Application

### Step 1: Create a Design

1. Fill in the form:
   - **Product Name**: e.g., "Instagram Clone"
   - **Functional Requirements**: "Photo upload, user feed, comments, likes"
   - **Non-Functional Requirements**: "99.9% availability, low latency"
   - **Expected DAU**: 1000000
   - **Region**: Select from dropdown
   - **Scale**: Select from dropdown

2. Click "Generate System Design"

### Step 2: View Your Design

Watch as the AI generates your system design:
- ✅ Stage timeline shows progress
- 📊 Progress bar updates in real-time
- 🎨 Diagram appears after generation

### Step 3: Explore the Diagram

- **Zoom**: Use controls or scroll wheel
- **Pan**: Click and drag background
- **Select Node**: Click any component
- **View Details**: Details panel opens on right

### Step 4: Simulate Request Flow

Click "Simulate Request Flow" to see data flowing through your system!

### Step 5: Export Your Design

- Click "Export PNG" for image
- Click "Export PDF" for document

## Troubleshooting

### "Failed to connect to the server"
- Check backend is running on port 8080
- Verify .env has correct URLs
- Check CORS configuration

### "Failed to generate design"
- Check backend REST API is accessible
- Verify POST /api/design/generate endpoint
- Check network tab for errors

### Diagram not showing
- Wait for "Diagram Generation" stage to complete
- Check WebSocket connection
- Verify diagramMetadata format

### Export not working
- Try a different browser
- Check console for errors
- Verify diagram is visible before export

## Next Steps

- Read ARCHITECTURE.md for technical details
- Check TESTING.md for testing guide
- Review mock-data.ts for backend integration examples
- Customize node types in DiagramCanvas.tsx
- Add authentication (future enhancement)

## Support

For issues or questions:
1. Check console logs
2. Review Network tab
3. Verify backend logs
4. Check TESTING.md
5. Review ARCHITECTURE.md

## Environment Variables

Required in `.env`:
```env
VITE_API_BASE_URL=http://10.10.1.56:8080
VITE_WS_BASE_URL=http://10.10.1.56:8080
```

## Build for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview

# Deploy dist/ folder
```

## Tech Stack Recap

- ⚛️ React 18 + TypeScript
- 🎨 TailwindCSS for styling
- 🔄 React Flow for diagrams
- 🗄️ Zustand for state
- 🔌 SockJS + STOMP for WebSocket
- 📄 jsPDF + html2canvas for export

Enjoy building amazing system designs! 🚀
