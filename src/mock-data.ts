// Mock WebSocket Messages for Testing
// Use these in your backend to test the frontend

export const mockProgressUpdates = [
  { type: 'PROGRESS_UPDATE', progress: 10, stage: 'Requirements Analysis' },
  { type: 'STAGE_UPDATE', stage: 'Requirements Analysis', status: 'IN_PROGRESS' },
  { type: 'PROGRESS_UPDATE', progress: 20, stage: 'Requirements Analysis' },
  { type: 'STAGE_UPDATE', stage: 'Requirements Analysis', status: 'COMPLETED' },
  
  { type: 'PROGRESS_UPDATE', progress: 30, stage: 'HLD Generation' },
  { type: 'STAGE_UPDATE', stage: 'HLD Generation', status: 'IN_PROGRESS' },
  { type: 'PROGRESS_UPDATE', progress: 50, stage: 'HLD Generation' },
  { type: 'STAGE_UPDATE', stage: 'HLD Generation', status: 'COMPLETED' },
  
  { type: 'PROGRESS_UPDATE', progress: 60, stage: 'LLD Generation' },
  { type: 'STAGE_UPDATE', stage: 'LLD Generation', status: 'IN_PROGRESS' },
  { type: 'PROGRESS_UPDATE', progress: 70, stage: 'LLD Generation' },
  { type: 'STAGE_UPDATE', stage: 'LLD Generation', status: 'COMPLETED' },
  
  { type: 'PROGRESS_UPDATE', progress: 80, stage: 'Diagram Generation' },
  { type: 'STAGE_UPDATE', stage: 'Diagram Generation', status: 'IN_PROGRESS' },
];

export const mockDiagramData = {
  type: 'DIAGRAM_UPDATE',
  diagramMetadata: {
    nodes: [
      {
        id: 'client',
        type: 'client',
        position: { x: 50, y: 200 },
        data: {
          id: 'client',
          type: 'client',
          label: 'Mobile/Web Client',
          description: 'User-facing application for iOS, Android, and Web',
          technology: 'React, React Native',
          capacity: '10M+ concurrent users',
          hld: `The client layer consists of mobile apps (iOS/Android) and web applications that provide the user interface. 
          
Key responsibilities:
- User authentication and session management
- Rich media upload and display
- Real-time notifications
- Offline mode with local caching`,
          lld: `Implementation details:
- React/React Native for cross-platform development
- Redux for state management
- WebSocket client for real-time features
- IndexedDB/AsyncStorage for offline support
- Image optimization and lazy loading
- OAuth 2.0 integration`,
          scaling: `Horizontal scaling through:
- CDN distribution for static assets
- Progressive Web App (PWA) capabilities
- Code splitting and lazy loading
- Service workers for offline functionality`,
          failureHandling: `Resilience mechanisms:
- Automatic retry with exponential backoff
- Offline queue for failed requests
- Graceful degradation of features
- Local data persistence`,
        },
      },
      {
        id: 'cdn',
        type: 'cache',
        position: { x: 50, y: 350 },
        data: {
          id: 'cdn',
          type: 'cache',
          label: 'CDN',
          description: 'Content Delivery Network for static assets',
          technology: 'CloudFront',
          capacity: '100TB+ bandwidth',
          hld: 'CDN caches and serves static content (images, videos, CSS, JS) from edge locations closest to users.',
          lld: `Configuration:
- Origin pull from S3
- Cache TTL: 24 hours for static assets
- Invalidation API for updates
- HTTPS only`,
          scaling: 'Auto-scales with edge locations globally',
          failureHandling: 'Multi-region redundancy, automatic failover to origin',
        },
      },
      {
        id: 'lb',
        type: 'loadbalancer',
        position: { x: 350, y: 200 },
        data: {
          id: 'lb',
          type: 'loadbalancer',
          label: 'Load Balancer',
          description: 'Application Load Balancer',
          technology: 'AWS ALB',
          capacity: '1M+ requests/sec',
          hld: 'Distributes incoming traffic across multiple API server instances with health checks and SSL termination.',
          lld: `Features:
- Layer 7 routing
- SSL/TLS termination
- Health checks every 30s
- Connection draining
- Sticky sessions`,
          scaling: 'Auto-scales based on request volume',
          failureHandling: 'Multi-AZ deployment, automatic instance replacement',
        },
      },
      {
        id: 'api-1',
        type: 'server',
        position: { x: 600, y: 100 },
        data: {
          id: 'api-1',
          type: 'server',
          label: 'API Server 1',
          description: 'Application server instance',
          technology: 'Spring Boot',
          capacity: '10K requests/sec',
          hld: 'Stateless API servers handle business logic, authentication, and data processing.',
          lld: `Implementation:
- Spring Boot with embedded Tomcat
- JWT authentication
- Rate limiting per user
- Request validation
- Async processing for heavy tasks`,
          scaling: 'Horizontal auto-scaling (2-50 instances) based on CPU/memory',
          failureHandling: 'Health checks, circuit breakers, graceful shutdown',
        },
      },
      {
        id: 'api-2',
        type: 'server',
        position: { x: 600, y: 250 },
        data: {
          id: 'api-2',
          type: 'server',
          label: 'API Server 2',
          description: 'Application server instance',
          technology: 'Spring Boot',
          capacity: '10K requests/sec',
          hld: 'Stateless API servers handle business logic, authentication, and data processing.',
          lld: `Implementation:
- Spring Boot with embedded Tomcat
- JWT authentication
- Rate limiting per user
- Request validation
- Async processing for heavy tasks`,
          scaling: 'Horizontal auto-scaling (2-50 instances) based on CPU/memory',
          failureHandling: 'Health checks, circuit breakers, graceful shutdown',
        },
      },
      {
        id: 'cache-cluster',
        type: 'cache',
        position: { x: 900, y: 100 },
        data: {
          id: 'cache-cluster',
          type: 'cache',
          label: 'Redis Cluster',
          description: 'Distributed cache layer',
          technology: 'Redis',
          capacity: '100GB memory, 500K ops/sec',
          hld: 'In-memory cache for session data, frequently accessed data, and rate limiting counters.',
          lld: `Configuration:
- Redis Cluster mode (3 masters, 3 replicas)
- LRU eviction policy
- Persistence: AOF + RDB
- TTL: 1 hour for user sessions
- Pub/Sub for real-time features`,
          scaling: 'Vertical scaling + sharding across cluster nodes',
          failureHandling: 'Automatic failover, replica promotion, data replication',
        },
      },
      {
        id: 'db-primary',
        type: 'database',
        position: { x: 900, y: 300 },
        data: {
          id: 'db-primary',
          type: 'database',
          label: 'Primary DB',
          description: 'Primary relational database',
          technology: 'PostgreSQL',
          capacity: '10TB storage, 50K IOPS',
          hld: 'Primary database handles all write operations and serves as source of truth.',
          lld: `Schema design:
- Normalized tables for users, posts, relationships
- Indexes on frequently queried columns
- Partitioning by date for large tables
- Foreign keys for referential integrity
- JSONB columns for flexible metadata`,
          scaling: 'Vertical scaling + read replicas for read traffic',
          failureHandling: 'Multi-AZ synchronous replication, automated backups, point-in-time recovery',
        },
      },
      {
        id: 'db-replica',
        type: 'database',
        position: { x: 900, y: 450 },
        data: {
          id: 'db-replica',
          type: 'database',
          label: 'Read Replica',
          description: 'Read-only database replica',
          technology: 'PostgreSQL',
          capacity: '10TB storage, 50K IOPS',
          hld: 'Read replicas handle all read queries, reducing load on primary database.',
          lld: `Configuration:
- Asynchronous replication from primary
- Read-only access
- Replication lag monitoring
- Same schema as primary`,
          scaling: 'Multiple read replicas (2-10) based on read traffic',
          failureHandling: 'Automatic replica replacement, failover to another replica',
        },
      },
      {
        id: 'queue',
        type: 'queue',
        position: { x: 600, y: 450 },
        data: {
          id: 'queue',
          type: 'queue',
          label: 'Message Queue',
          description: 'Asynchronous task processing',
          technology: 'RabbitMQ',
          capacity: '100K messages/sec',
          hld: 'Message queue for async processing of heavy tasks like image processing, notifications, analytics.',
          lld: `Queue types:
- Image processing queue
- Email notification queue
- Push notification queue
- Analytics events queue
- Dead letter queue for failures`,
          scaling: 'Horizontal scaling with multiple consumers per queue',
          failureHandling: 'Message persistence, acknowledgments, retry logic, DLQ',
        },
      },
      {
        id: 's3',
        type: 'database',
        position: { x: 350, y: 450 },
        data: {
          id: 's3',
          type: 'database',
          label: 'Object Storage',
          description: 'Media files storage',
          technology: 'AWS S3',
          capacity: 'Unlimited, 99.999999999% durability',
          hld: 'Object storage for user-generated media (images, videos, documents).',
          lld: `Organization:
- Bucket per environment
- Lifecycle policies for archival
- Pre-signed URLs for secure upload
- Encryption at rest (AES-256)
- Versioning enabled`,
          scaling: 'Automatically scales with storage needs',
          failureHandling: 'Multi-region replication, versioning, cross-region backup',
        },
      },
    ],
    edges: [
      { id: 'e1', source: 'client', target: 'cdn', label: 'Static Assets' },
      { id: 'e2', source: 'client', target: 'lb', label: 'API Requests' },
      { id: 'e3', source: 'lb', target: 'api-1', label: 'Route' },
      { id: 'e4', source: 'lb', target: 'api-2', label: 'Route' },
      { id: 'e5', source: 'api-1', target: 'cache-cluster', label: 'Cache' },
      { id: 'e6', source: 'api-2', target: 'cache-cluster', label: 'Cache' },
      { id: 'e7', source: 'api-1', target: 'db-primary', label: 'Write' },
      { id: 'e8', source: 'api-2', target: 'db-primary', label: 'Write' },
      { id: 'e9', source: 'api-1', target: 'db-replica', label: 'Read' },
      { id: 'e10', source: 'api-2', target: 'db-replica', label: 'Read' },
      { id: 'e11', source: 'db-primary', target: 'db-replica', label: 'Replicate' },
      { id: 'e12', source: 'api-1', target: 'queue', label: 'Enqueue' },
      { id: 'e13', source: 'api-2', target: 'queue', label: 'Enqueue' },
      { id: 'e14', source: 'api-1', target: 's3', label: 'Upload' },
      { id: 'e15', source: 'api-2', target: 's3', label: 'Upload' },
      { id: 'e16', source: 's3', target: 'cdn', label: 'Origin' },
    ],
  },
};

export const mockFinalUpdate = {
  type: 'STAGE_UPDATE',
  stage: 'Diagram Generation',
  status: 'COMPLETED',
  payload: mockDiagramData,
};

export const mockOptimizationComplete = [
  { type: 'PROGRESS_UPDATE', progress: 90, stage: 'Optimization' },
  { type: 'STAGE_UPDATE', stage: 'Optimization', status: 'IN_PROGRESS' },
  { type: 'PROGRESS_UPDATE', progress: 100, stage: 'Optimization' },
  { type: 'STAGE_UPDATE', stage: 'Optimization', status: 'COMPLETED' },
];
