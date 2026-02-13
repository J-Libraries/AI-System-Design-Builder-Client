import SockJS from 'sockjs-client/dist/sockjs.min.js';
import { Client, IMessage } from '@stomp/stompjs';
import { WebSocketMessage } from '../types';

const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'http://10.10.1.56:8080';

export class WebSocketService {
  private client: Client | null = null;
  private designId: string | null = null;
  
  connect(designId: string, onMessage: (message: WebSocketMessage) => void): Promise<void> {
    this.designId = designId;
    
    return new Promise((resolve, reject) => {
      const socket = new SockJS(`${WS_BASE_URL}/ws`);
      
      this.client = new Client({
        webSocketFactory: () => socket as any,
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        
        onConnect: () => {
          console.log('WebSocket connected');
          
          if (this.client && this.designId) {
            this.client.subscribe(
              `/topic/design/${this.designId}`,
              (message: IMessage) => {
                try {
                  const payload = JSON.parse(message.body);
                  onMessage(payload);
                } catch (error) {
                  console.error('Failed to parse WebSocket message:', error);
                }
              }
            );
          }
          
          resolve();
        },
        
        onStompError: (frame) => {
          console.error('STOMP error:', frame);
          reject(new Error('WebSocket connection failed'));
        },
        
        onWebSocketError: (event) => {
          console.error('WebSocket error:', event);
          reject(new Error('WebSocket connection failed'));
        },
      });
      
      this.client.activate();
    });
  }
  
  disconnect(): void {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
  }
  
  isConnected(): boolean {
    return this.client?.connected || false;
  }
}

export const wsService = new WebSocketService();
