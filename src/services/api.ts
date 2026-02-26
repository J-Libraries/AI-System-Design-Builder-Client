import { DesignRequest, DesignResponse, DesignSummary, SystemDesignDocument } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://10.10.1.75:8080';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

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

  regenerateDesign: async (designId: string, request: DesignRequest): Promise<DesignResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/regenerate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      let message = 'Failed to regenerate design';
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

  listDesigns: async (): Promise<DesignSummary[]> => {
    const response = await fetch(`${API_BASE_URL}/api/design`);
    if (!response.ok) {
      throw new Error('Failed to load existing designs');
    }
    return response.json();
  },

  getDesignRequest: async (designId: string): Promise<DesignRequest> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/request`);
    if (!response.ok) {
      let message = 'Failed to fetch design prompt';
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

  deleteDesign: async (designId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      let message = 'Failed to delete design';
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
  },
  
  getDesign: async (designId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch design');
    }
    
    return response.json();
  },

  getDesignDocument: async (designId: string): Promise<SystemDesignDocument> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/document`);

    if (!response.ok) {
      let message = 'Failed to fetch system design document';
      try {
        const body = await response.json();
        if (body?.message) {
          message = body.message as string;
        }
      } catch {
        // Ignore parse failures and use default message.
      }
      throw new ApiError(message, response.status);
    }

    const rawDocument = await response.json();
    return normalizeDocument(rawDocument);
  },

  fetchDesignPDFBlob: async (designId: string): Promise<Blob> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/export/pdf`);

    if (!response.ok) {
      throw new Error('Failed to export PDF');
    }

    return response.blob();
  },

  downloadDesignPDF: async (designId: string, filename: string): Promise<void> => {
    const blob = await api.fetchDesignPDFBlob(designId);
    downloadBlob(blob, `${filename}.pdf`);
  },

  fetchSowPDFBlob: async (designId: string): Promise<Blob> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/export/sow/pdf`);

    if (!response.ok) {
      throw new Error('Failed to export SOW PDF');
    }

    return response.blob();
  },

  downloadSowPDF: async (designId: string, filename: string): Promise<void> => {
    const blob = await api.fetchSowPDFBlob(designId);
    downloadBlob(blob, `${filename}.pdf`);
  },

  fetchTaskBreakdownCsvBlob: async (designId: string): Promise<Blob> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/export/task-breakdown/csv`);

    if (!response.ok) {
      throw new Error('Failed to export task breakdown CSV');
    }

    return response.blob();
  },

  downloadTaskBreakdownCsv: async (designId: string, filename: string): Promise<void> => {
    const blob = await api.fetchTaskBreakdownCsvBlob(designId);
    downloadBlob(blob, `${filename}.csv`);
  },

  updateDesignDocument: async (designId: string, document: SystemDesignDocument): Promise<SystemDesignDocument> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/document`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(document),
    });

    if (!response.ok) {
      let message = 'Failed to update system design document';
      try {
        const body = await response.json();
        if (body?.message) {
          message = body.message as string;
        }
      } catch {
        // Ignore parse failures and use default message.
      }
      throw new ApiError(message, response.status);
    }

    const rawDocument = await response.json();
    return normalizeDocument(rawDocument);
  },
  
  iterateWireframe: async (designId: string, prompt: string): Promise<DesignResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/design/${designId}/wireframe/iterate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      let message = 'Failed to request wireframe iteration';
      try {
        const body = await response.json();
        if (body?.message) {
          message = body.message as string;
        }
      } catch {
        // Ignore parse failures
      }
      throw new Error(message);
    }

    return response.json();
  },
};

const downloadBlob = (blob: Blob, filename: string): void => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
};

export const normalizeDocument = (raw: any): SystemDesignDocument => {
  if (!raw || typeof raw !== 'object') {
    return {} as SystemDesignDocument;
  }

  const lldItems = Array.isArray(raw.lld) ? raw.lld : [];
  const apiContracts = Array.isArray(raw.apiContracts) ? raw.apiContracts : (Array.isArray(raw.api_contracts) ? raw.api_contracts : []);
  const databaseSchemas = Array.isArray(raw.databaseSchemas) ? raw.databaseSchemas : (Array.isArray(raw.database_schemas) ? raw.database_schemas : []);
  const dataFlowScenarios = Array.isArray(raw.dataFlowScenarios) ? raw.dataFlowScenarios : (Array.isArray(raw.data_flow_scenarios) ? raw.data_flow_scenarios : []);
  const taskBreakdown = Array.isArray(raw.taskBreakdown) ? raw.taskBreakdown : (Array.isArray(raw.task_breakdown) ? raw.task_breakdown : []);
  const wireframeScreens = Array.isArray(raw.wireframeScreens)
    ? raw.wireframeScreens
    : (Array.isArray(raw.wireframe_screens) ? raw.wireframe_screens : []);

  const lowLevelDesign = raw.lowLevelDesign
    || (lldItems.length
      ? lldItems
          .map((item: any) => `${item.componentName || item.component_name || 'Component'}: ${item.moduleDescription || item.module_description || ''}`)
          .join('\n')
      : '');

  const apiDesign = raw.apiDesign
    || (apiContracts.length
      ? apiContracts
          .map((api: any) => `${api.method || ''} ${api.path || ''}`.trim())
          .join('\n')
      : '');

  const databaseDesign = raw.databaseDesign
    || (databaseSchemas.length
      ? databaseSchemas
          .map((db: any) => db.entityName || db.entity_name || db.name || 'Entity')
          .join('\n')
      : '');

  const dataFlow = raw.dataFlow
    || (dataFlowScenarios.length
      ? dataFlowScenarios
          .map((flow: any) => flow.name || 'Flow')
          .join('\n')
      : '');

  return {
    ...raw,
    sow: raw.sow || raw.scopeOfWork || raw.scope_of_work || '',
    assumptions: raw.assumptions || [],
    overview: raw.overview || raw.summary || '',
    summary: raw.summary || raw.overview || '',
    highLevelDesign: raw.highLevelDesign || raw.hld || '',
    lowLevelDesign,
    apiDesign,
    databaseDesign,
    dataFlow,
    scalingStrategy: raw.scalingStrategy || raw.scaling_strategy || '',
    failureHandling: raw.failureHandling || raw.failure_handling || '',
    tradeoffs: raw.tradeoffs || raw.tradeoff || '',
    apiContracts,
    databaseSchemas,
    dataFlowScenarios,
    components: (raw.components || []).map((component: any, index: number) => ({
      ...component,
      id: component.id || `${(component.name || 'component').toLowerCase().replace(/\s+/g, '-')}-${index}`,
      responsibility: component.responsibility || component.description || '',
      buildOrder: component.buildOrder || component.build_order || index + 1,
      implementationApproach: component.implementationApproach || component.implementation_approach || '',
      dependencies: component.dependencies || [],
    })),
    taskBreakdown: taskBreakdown.map((item: any) => ({
      moduleName: item.moduleName || item.module_name || '',
      implementationApproach: item.implementationApproach || item.implementation_approach || '',
      tasks: Array.isArray(item.tasks)
        ? item.tasks.map((task: any) =>
            typeof task === 'string'
              ? {
                  taskName: task,
                  description: '',
                  hoursExperiencedDeveloper: 0,
                  hoursMidLevelDeveloper: 0,
                  hoursFresher: 0,
                }
              : {
                  taskName: task.taskName || task.task_name || '',
                  description: task.description || '',
                  hoursExperiencedDeveloper: task.hoursExperiencedDeveloper || task.hours_experienced_developer || 0,
                  hoursMidLevelDeveloper: task.hoursMidLevelDeveloper || task.hours_mid_level_developer || 0,
                  hoursFresher: task.hoursFresher || task.hours_fresher || 0,
                }
          )
        : [],
      hoursExperiencedDeveloper: item.hoursExperiencedDeveloper || item.hours_experienced_developer || 0,
      hoursMidLevelDeveloper: item.hoursMidLevelDeveloper || item.hours_mid_level_developer || 0,
      hoursFresher: item.hoursFresher || item.hours_fresher || 0,
    })),
    wireframeSummary: raw.wireframeSummary || raw.wireframe_summary || '',
    wireframeScreens: wireframeScreens.map((screen: any) => ({
      screenName: screen.screenName || screen.screen_name || '',
      routeId: screen.routeId || screen.route_id || '',
      platform: screen.platform || '',
      purpose: screen.purpose || '',
      layoutDescription: screen.layoutDescription || screen.layout_description || '',
      uiComponents: Array.isArray(screen.uiComponents) ? screen.uiComponents : (Array.isArray(screen.ui_components) ? screen.ui_components : []),
      interactions: Array.isArray(screen.interactions) ? screen.interactions : [],
      apiBindings: Array.isArray(screen.apiBindings) ? screen.apiBindings : (Array.isArray(screen.api_bindings) ? screen.api_bindings : []),
      requirementCoverage: Array.isArray(screen.requirementCoverage)
        ? screen.requirementCoverage
        : (Array.isArray(screen.requirement_coverage) ? screen.requirement_coverage : []),
      nextScreenIds: Array.isArray(screen.nextScreenIds)
        ? screen.nextScreenIds
        : (Array.isArray(screen.next_screen_ids) ? screen.next_screen_ids : []),
      screenHtml: screen.screenHtml || screen.screen_html || '',
    })),
    diagramMetadata: raw.diagramMetadata || raw.diagram_metadata || null,
  };
};
