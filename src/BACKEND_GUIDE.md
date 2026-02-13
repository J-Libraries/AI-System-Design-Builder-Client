# Backend Configuration Guide

This guide helps backend developers understand what the frontend expects.

## Spring Boot Configuration

### 1. WebSocket Configuration

```java
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOrigins("http://localhost:3000", "https://yourdomain.com")
                .withSockJS();
    }
}
```

### 2. CORS Configuration

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.addAllowedOrigin("http://localhost:3000");
        config.addAllowedOrigin("https://yourdomain.com");
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}
```

### 3. REST Controller

```java
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/design")
public class DesignController {

    @Autowired
    private DesignService designService;

    @PostMapping("/generate")
    public DesignResponse generateDesign(@RequestBody DesignRequest request) {
        String designId = designService.createDesign(request);
        
        // Start async design generation
        designService.generateDesignAsync(designId);
        
        return new DesignResponse(designId, "PROCESSING");
    }

    @GetMapping("/{designId}")
    public Design getDesign(@PathVariable String designId) {
        return designService.getDesign(designId);
    }
}
```

### 4. WebSocket Message Service

```java
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class DesignWebSocketService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void sendProgressUpdate(String designId, int progress, String stage) {
        Map<String, Object> message = new HashMap<>();
        message.put("type", "PROGRESS_UPDATE");
        message.put("progress", progress);
        message.put("stage", stage);
        
        messagingTemplate.convertAndSend("/topic/design/" + designId, message);
    }

    public void sendStageUpdate(String designId, String stage, String status, Object payload) {
        Map<String, Object> message = new HashMap<>();
        message.put("type", "STAGE_UPDATE");
        message.put("stage", stage);
        message.put("status", status);
        message.put("payload", payload);
        
        messagingTemplate.convertAndSend("/topic/design/" + designId, message);
    }

    public void sendDiagramUpdate(String designId, DiagramMetadata diagramMetadata) {
        Map<String, Object> message = new HashMap<>();
        message.put("type", "DIAGRAM_UPDATE");
        message.put("diagramMetadata", diagramMetadata);
        
        messagingTemplate.convertAndSend("/topic/design/" + designId, message);
    }
}
```

### 5. Design Generation Service Example

```java
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class DesignService {

    @Autowired
    private DesignWebSocketService webSocketService;

    @Async
    public void generateDesignAsync(String designId) {
        try {
            // Stage 1: Requirements Analysis
            webSocketService.sendStageUpdate(designId, "Requirements Analysis", "IN_PROGRESS", null);
            webSocketService.sendProgressUpdate(designId, 10, "Requirements Analysis");
            
            // AI processing...
            Thread.sleep(2000);
            
            webSocketService.sendStageUpdate(designId, "Requirements Analysis", "COMPLETED", null);
            webSocketService.sendProgressUpdate(designId, 20, "Requirements Analysis");

            // Stage 2: HLD Generation
            webSocketService.sendStageUpdate(designId, "HLD Generation", "IN_PROGRESS", null);
            webSocketService.sendProgressUpdate(designId, 30, "HLD Generation");
            
            // AI processing...
            Thread.sleep(3000);
            
            webSocketService.sendStageUpdate(designId, "HLD Generation", "COMPLETED", null);
            webSocketService.sendProgressUpdate(designId, 50, "HLD Generation");

            // Stage 3: LLD Generation
            webSocketService.sendStageUpdate(designId, "LLD Generation", "IN_PROGRESS", null);
            webSocketService.sendProgressUpdate(designId, 60, "LLD Generation");
            
            // AI processing...
            Thread.sleep(3000);
            
            webSocketService.sendStageUpdate(designId, "LLD Generation", "COMPLETED", null);
            webSocketService.sendProgressUpdate(designId, 70, "LLD Generation");

            // Stage 4: Diagram Generation
            webSocketService.sendStageUpdate(designId, "Diagram Generation", "IN_PROGRESS", null);
            webSocketService.sendProgressUpdate(designId, 80, "Diagram Generation");
            
            // Generate diagram
            DiagramMetadata diagram = generateDiagram(designId);
            
            Map<String, Object> payload = new HashMap<>();
            payload.put("diagramMetadata", diagram);
            
            webSocketService.sendStageUpdate(designId, "Diagram Generation", "COMPLETED", payload);
            webSocketService.sendDiagramUpdate(designId, diagram);
            webSocketService.sendProgressUpdate(designId, 90, "Diagram Generation");

            // Stage 5: Optimization
            webSocketService.sendStageUpdate(designId, "Optimization", "IN_PROGRESS", null);
            webSocketService.sendProgressUpdate(designId, 95, "Optimization");
            
            // Optimize...
            Thread.sleep(2000);
            
            webSocketService.sendStageUpdate(designId, "Optimization", "COMPLETED", null);
            webSocketService.sendProgressUpdate(designId, 100, "Optimization");

        } catch (Exception e) {
            webSocketService.sendStageUpdate(designId, "Error", "FAILED", null);
        }
    }
}
```

## Data Models

### DesignRequest
```java
public class DesignRequest {
    private String productName;
    private String functionalRequirements;
    private String nonFunctionalRequirements;
    private Integer expectedDAU;
    private String region;
    private String scale;
    
    // Getters and setters
}
```

### DesignResponse
```java
public class DesignResponse {
    private String designId;
    private String status;
    
    // Constructor, getters, setters
}
```

### DiagramMetadata
```java
public class DiagramMetadata {
    private List<Node> nodes;
    private List<Edge> edges;
    
    // Getters and setters
}

public class Node {
    private String id;
    private String type;
    private Position position;
    private NodeData data;
    
    // Getters and setters
}

public class Position {
    private Integer x;
    private Integer y;
    
    // Constructor, getters, setters
}

public class NodeData {
    private String id;
    private String type;
    private String label;
    private String description;
    private String hld;
    private String lld;
    private String scaling;
    private String failureHandling;
    private String technology;
    private String capacity;
    
    // Getters and setters
}

public class Edge {
    private String id;
    private String source;
    private String target;
    private String label;
    private Boolean animated;
    
    // Getters and setters
}
```

## Example JSON Responses

### POST /api/design/generate
```json
{
  "designId": "design-1707840000000",
  "status": "PROCESSING"
}
```

### GET /api/design/{designId}
```json
{
  "designId": "design-1707840000000",
  "productName": "Instagram Clone",
  "status": "COMPLETED",
  "functionalRequirements": "Photo upload, user feed, comments, likes",
  "nonFunctionalRequirements": "99.9% availability, low latency",
  "expectedDAU": 1000000,
  "region": "US",
  "scale": "medium",
  "createdAt": "2026-02-13T10:00:00Z",
  "completedAt": "2026-02-13T10:05:00Z"
}
```

### WebSocket Message Examples

#### Progress Update
```json
{
  "type": "PROGRESS_UPDATE",
  "progress": 50,
  "stage": "HLD Generation"
}
```

#### Stage Update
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

#### Diagram Update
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
          "label": "Web/Mobile Client",
          "description": "User-facing application",
          "technology": "React",
          "hld": "High-level design description...",
          "lld": "Low-level design description...",
          "scaling": "Horizontal scaling strategy...",
          "failureHandling": "Failure handling approach..."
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

## Application Properties

```properties
# Server
server.port=8080

# WebSocket
spring.websocket.allowed-origins=http://localhost:3000,https://yourdomain.com

# Database (if needed)
spring.datasource.url=jdbc:postgresql://localhost:5432/systemdesign
spring.datasource.username=postgres
spring.datasource.password=password

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Async
spring.task.execution.pool.core-size=2
spring.task.execution.pool.max-size=10
```

## Testing the Integration

### Using cURL

```bash
# Test POST endpoint
curl -X POST http://localhost:8080/api/design/generate \
  -H "Content-Type: application/json" \
  -d '{
    "productName": "Test Product",
    "functionalRequirements": "User registration, login",
    "nonFunctionalRequirements": "High availability",
    "expectedDAU": 100000,
    "region": "US",
    "scale": "medium"
  }'

# Test GET endpoint
curl http://localhost:8080/api/design/design-1707840000000
```

### Using WebSocket Test Client

```javascript
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
    console.log('Connected: ' + frame);
    
    stompClient.subscribe('/topic/design/design-1707840000000', function(message) {
        console.log('Received:', JSON.parse(message.body));
    });
});
```

## Important Notes

1. **Stage Names**: Must match exactly (case-sensitive):
   - "Requirements Analysis"
   - "HLD Generation"
   - "LLD Generation"
   - "Diagram Generation"
   - "Optimization"

2. **Status Values**: Must be one of:
   - "PENDING"
   - "IN_PROGRESS"
   - "COMPLETED"
   - "FAILED"

3. **Node Types**: Frontend supports:
   - database
   - server
   - service
   - client
   - frontend
   - api
   - cache
   - queue
   - loadbalancer

4. **Position Values**: x and y must be integers (pixels)

5. **Message Ordering**: Send messages in this order:
   - Progress update
   - Stage IN_PROGRESS
   - Stage COMPLETED
   - Next stage...

## Troubleshooting

### CORS Issues
- Ensure allowed origins include frontend URL
- Check for trailing slashes
- Verify credentials are allowed

### WebSocket Connection Fails
- Check SockJS endpoint is accessible
- Verify STOMP configuration
- Ensure firewall allows WebSocket

### Messages Not Received
- Verify topic name format: `/topic/design/{designId}`
- Check message format matches examples
- Ensure JSON is valid

### Performance Issues
- Use @Async for long-running operations
- Don't block WebSocket threads
- Consider Redis for pub/sub scaling

## Support

For frontend integration questions, refer to:
- README.md - Frontend setup
- TESTING.md - Testing guide
- ARCHITECTURE.md - Technical details
