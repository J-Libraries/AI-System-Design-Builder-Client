import { DesignRequest, DesignResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://10.10.1.56:8080';

export const api = {
  generateDesign: async (request: DesignRequest): Promise<DesignResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/design/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    
    if (!response.ok) {
      let message = 'Failed to generate design';
      try {
        const body = await response.json();
        if (body?.message) {
          message = body.message as string;
        }
      } catch {
        // Ignore parse failures and use default message.
      }
      throw new Error(message);
    }
    
    return response.json();
  },
  
  getDesign: async (designId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch design');
    }
    
    return response.json();
  },
};
