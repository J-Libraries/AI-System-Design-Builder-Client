import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, TrendingUp, Globe, Users, LayoutTemplate, Smartphone, ServerCog, RefreshCw, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { DesignDomain, DesignRequest, DesignRequestForm, DesignSummary, TargetPlatform } from '../types';
import { useDesignStore } from '../store/designStore';

const NONE_OPTION = 'None (Not used)';

const STACK_OPTIONS: Record<DesignDomain, string[]> = {
  MOBILE: [
    'Android (Kotlin)',
    'iOS (Swift)',
    'Flutter',
    'React Native',
    'Kotlin Multiplatform',
    'Ionic + Capacitor',
    NONE_OPTION
  ],
  BACKEND: [
    'Java Spring Boot',
    'Kotlin Ktor',
    'Python FastAPI',
    'Python Django',
    'Python Flask',
    'Node.js Express',
    'Node.js NestJS',
    'Go Fiber',
    'Go Gin',
    '.NET ASP.NET Core',
    'Rust Actix Web',
    NONE_OPTION
  ],
  FRONTEND: [
    'React',
    'Next.js',
    'Vue.js',
    'Nuxt.js',
    'Angular',
    'SvelteKit',
    'Remix',
    'Astro',
    NONE_OPTION
  ],
  SERVER_ARCHITECTURE: [
    'Monolith',
    'Modular Monolith',
    'Microservices',
    'Event-Driven Architecture',
    'Hexagonal / Clean Architecture',
    'Serverless',
    NONE_OPTION
  ],
  DEVOPS: [
    'Docker',
    'Kubernetes',
    'Terraform',
    'AWS ECS / Fargate',
    'GitHub Actions',
    'GitLab CI',
    'ArgoCD',
    'Prometheus + Grafana',
    'ELK / OpenSearch',
    'Istio Service Mesh',
    NONE_OPTION
  ]
};

const DATABASE_OPTIONS = [
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'DynamoDB',
  'Cassandra',
  'CockroachDB',
  'SQLite',
  'Redis (Primary KV)',
  'Firebase Firestore',
  'Supabase PostgreSQL',
  NONE_OPTION
];

const SERVER_TYPE_OPTIONS = [
  'Virtual Machines (EC2/Compute Engine)',
  'Managed Kubernetes Cluster',
  'Bare Metal Servers',
  'Serverless Compute (Lambda/Cloud Functions)',
  'Managed PaaS (App Service/Cloud Run)',
  'Hybrid Edge + Cloud',
  NONE_OPTION
];

const CONTAINER_STRATEGY_OPTIONS = [
  'Docker Compose',
  'Docker + Kubernetes',
  'Docker + ECS/Fargate',
  'Containerless (No Docker)',
  'Docker + Nomad',
  'Mixed (Docker for core services only)',
  NONE_OPTION
];

const DOMAIN_OPTIONS: Record<DesignDomain, string> = {
  MOBILE: 'Mobile',
  BACKEND: 'Backend',
  FRONTEND: 'Frontend',
  SERVER_ARCHITECTURE: 'Server Architecture',
  DEVOPS: 'DevOps',
};

const PLATFORM_DOMAIN_MAP: Record<TargetPlatform, DesignDomain[]> = {
  WEB: ['BACKEND', 'FRONTEND', 'SERVER_ARCHITECTURE', 'DEVOPS'],
  MOBILE: ['MOBILE', 'BACKEND', 'SERVER_ARCHITECTURE', 'DEVOPS'],
  BOTH: ['MOBILE', 'BACKEND', 'FRONTEND', 'SERVER_ARCHITECTURE', 'DEVOPS'],
};

const normalizeChoice = (value: string | undefined, options: string[]): string => {
  if (!value) {
    return options[0];
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'none' || normalized === 'none (not used)' || normalized === 'not used' || normalized === 'n/a') {
    return NONE_OPTION;
  }
  return options.includes(value) ? value : options[0];
};

export function CreateDesign() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const setDesignId = useDesignStore((state) => state.setDesignId);
  const setProductName = useDesignStore((state) => state.setProductName);
  
  const [formData, setFormData] = useState<DesignRequestForm>({
    productName: '',
    functionalRequirements: '',
    nonFunctionalRequirements: '',
    expectedDAU: 0,
    region: 'US',
    scale: 'medium',
    targetPlatform: 'WEB',
    designDomain: 'BACKEND',
    techStackChoice: STACK_OPTIONS.BACKEND[0],
    databaseChoice: DATABASE_OPTIONS[0],
    serverType: SERVER_TYPE_OPTIONS[0],
    containerStrategy: CONTAINER_STRATEGY_OPTIONS[0],
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDesigns, setIsLoadingDesigns] = useState(false);
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingDesigns, setExistingDesigns] = useState<DesignSummary[]>([]);
  const [selectedDesignId, setSelectedDesignId] = useState<string>('');
  const [editingDesignId, setEditingDesignId] = useState<string | null>(null);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'targetPlatform') {
      const platform = value as TargetPlatform;
      setFormData((prev) => {
        const validDomains = PLATFORM_DOMAIN_MAP[platform];
        const nextDomain = validDomains.includes(prev.designDomain) ? prev.designDomain : validDomains[0];
        const validStacks = STACK_OPTIONS[nextDomain];
        const nextStack = validStacks.includes(prev.techStackChoice) ? prev.techStackChoice : validStacks[0];

        return {
          ...prev,
          targetPlatform: platform,
          designDomain: nextDomain,
          techStackChoice: nextStack,
        };
      });
      return;
    }

    if (name === 'designDomain') {
      const domain = value as DesignDomain;
      setFormData((prev) => ({
        ...prev,
        designDomain: domain,
        techStackChoice: STACK_OPTIONS[domain][0],
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: name === 'expectedDAU' ? parseInt(value) || 0 : value,
    }));
  };

  const availableDesignDomains = PLATFORM_DOMAIN_MAP[formData.targetPlatform];
  const editDesignIdFromQuery = searchParams.get('editDesignId');

  const toFormData = (request: DesignRequest): DesignRequestForm => {
    const scaleReverseMap: Record<DesignRequest['scale'], string> = {
      SMALL: 'small',
      MEDIUM: 'medium',
      LARGE: 'large',
      HYPERSCALE: 'massive',
    };
    return {
      productName: request.productName || '',
      functionalRequirements: (request.functionalRequirements || []).join('\n'),
      nonFunctionalRequirements: (request.nonFunctionalRequirements || []).join('\n'),
      expectedDAU: request.expectedDAU || 0,
      region: request.region || 'US',
      scale: scaleReverseMap[request.scale] || 'medium',
      targetPlatform: request.targetPlatform || 'WEB',
      designDomain: request.designDomain || 'BACKEND',
      techStackChoice: normalizeChoice(request.techStackChoice, STACK_OPTIONS[request.designDomain || 'BACKEND']),
      databaseChoice: normalizeChoice(request.databaseChoice, DATABASE_OPTIONS),
      serverType: normalizeChoice(request.serverType, SERVER_TYPE_OPTIONS),
      containerStrategy: normalizeChoice(request.containerStrategy, CONTAINER_STRATEGY_OPTIONS),
    };
  };

  const refreshDesigns = async () => {
    setIsLoadingDesigns(true);
    try {
      const list = await api.listDesigns();
      setExistingDesigns(list);
      if (!selectedDesignId && list.length > 0) {
        setSelectedDesignId(list[0].id);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load existing designs.';
      setError(message);
    } finally {
      setIsLoadingDesigns(false);
    }
  };

  const loadDesignPrompt = async (designId: string, syncQuery = true) => {
    if (!designId) {
      return;
    }
    setIsLoadingPrompt(true);
    setError(null);
    try {
      const request = await api.getDesignRequest(designId);
      setFormData(toFormData(request));
      setEditingDesignId(designId);
      setSelectedDesignId(designId);
      if (syncQuery) {
        setSearchParams({ editDesignId: designId });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load selected design prompt.';
      setError(message);
    } finally {
      setIsLoadingPrompt(false);
    }
  };

  const clearEditMode = () => {
    setEditingDesignId(null);
    setSearchParams({});
  };

  const handleDeleteDesign = async () => {
    if (!selectedDesignId) {
      return;
    }
    if (!window.confirm('Delete the selected design permanently?')) {
      return;
    }
    setIsDeleting(true);
    setError(null);
    try {
      await api.deleteDesign(selectedDesignId);
      if (editingDesignId === selectedDesignId) {
        clearEditMode();
      }
      await refreshDesigns();
      setSelectedDesignId('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete selected design.';
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    refreshDesigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (editDesignIdFromQuery) {
      loadDesignPrompt(editDesignIdFromQuery, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editDesignIdFromQuery]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      const normalizedFunctional = formData.functionalRequirements
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
      const normalizedNonFunctional = formData.nonFunctionalRequirements
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);

      const scaleMap: Record<string, DesignRequest['scale']> = {
        small: 'SMALL',
        medium: 'MEDIUM',
        large: 'LARGE',
        massive: 'HYPERSCALE',
      };

      const payload: DesignRequest = {
        productName: formData.productName.trim(),
        functionalRequirements: normalizedFunctional,
        nonFunctionalRequirements: normalizedNonFunctional.length ? normalizedNonFunctional : undefined,
        expectedDAU: formData.expectedDAU,
        region: formData.region,
        scale: scaleMap[formData.scale] ?? 'MEDIUM',
        targetPlatform: formData.targetPlatform,
        designDomain: formData.designDomain,
        techStackChoice: formData.techStackChoice,
        databaseChoice: formData.databaseChoice,
        serverType: formData.serverType,
        containerStrategy: formData.containerStrategy,
      };

      if (payload.functionalRequirements.length === 0) {
        throw new Error('Please provide at least one functional requirement.');
      }

      const response = editingDesignId
        ? await api.regenerateDesign(editingDesignId, payload)
        : await api.generateDesign(payload);
      setDesignId(response.designId);
      setProductName(formData.productName);
      navigate(`/workspace/${response.designId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate design. Please try again.';
      setError(message);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-400">AI-Powered System Design</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-100 mb-4">
            Design Your System Architecture
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Provide your requirements and let our AI generate a comprehensive system design
            with high-level and low-level architecture diagrams.
          </p>
        </div>
        
        {/* Form */}
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl shadow-2xl p-8 border border-slate-700">
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Existing Designs</h3>
                  <button
                    type="button"
                    onClick={refreshDesigns}
                    disabled={isLoadingDesigns}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingDesigns ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto]">
                  <select
                    value={selectedDesignId}
                    onChange={(event) => setSelectedDesignId(event.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select an existing design</option>
                    {existingDesigns.map((design) => (
                      <option key={design.id} value={design.id}>
                        {design.productName} (v{design.version}) - {new Date(design.createdAt).toLocaleString()}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => loadDesignPrompt(selectedDesignId)}
                    disabled={!selectedDesignId || isLoadingPrompt}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-blue-500/50 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/20 disabled:opacity-60"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {isLoadingPrompt ? 'Loading...' : 'Load To Form'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectedDesignId && navigate(`/workspace/${selectedDesignId}`)}
                    disabled={!selectedDesignId}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-60"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteDesign}
                    disabled={!selectedDesignId || isDeleting}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
                {editingDesignId ? (
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-100">
                    <span>Editing existing design: {editingDesignId}</span>
                    <button
                      type="button"
                      onClick={clearEditMode}
                      className="rounded border border-blue-400/40 px-2 py-1 hover:bg-blue-500/20"
                    >
                      Clear Edit Mode
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Product Name */}
              <div>
                <label htmlFor="productName" className="block text-sm font-medium text-slate-300 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  id="productName"
                  name="productName"
                  required
                  value={formData.productName}
                  onChange={handleChange}
                  placeholder="e.g., Instagram, Netflix, Uber"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">Design Scope</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="targetPlatform" className="mb-2 block text-sm font-medium text-slate-300">
                      <Smartphone className="mr-1 inline h-4 w-4" />
                      Target Platform *
                    </label>
                    <select
                      id="targetPlatform"
                      name="targetPlatform"
                      required
                      value={formData.targetPlatform}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="WEB">Web</option>
                      <option value="MOBILE">Mobile</option>
                      <option value="BOTH">Web + Mobile</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="designDomain" className="mb-2 block text-sm font-medium text-slate-300">
                      <LayoutTemplate className="mr-1 inline h-4 w-4" />
                      System Design Type *
                    </label>
                    <select
                      id="designDomain"
                      name="designDomain"
                      required
                      value={formData.designDomain}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {availableDesignDomains.map((domain) => (
                        <option key={domain} value={domain}>
                          {DOMAIN_OPTIONS[domain]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="techStackChoice" className="mb-2 block text-sm font-medium text-slate-300">
                      <ServerCog className="mr-1 inline h-4 w-4" />
                      Stack / Focus *
                    </label>
                    <select
                      id="techStackChoice"
                      name="techStackChoice"
                      required
                      value={formData.techStackChoice}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {STACK_OPTIONS[formData.designDomain].map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="databaseChoice" className="mb-2 block text-sm font-medium text-slate-300">
                      Database *
                    </label>
                    <select
                      id="databaseChoice"
                      name="databaseChoice"
                      required
                      value={formData.databaseChoice}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {DATABASE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="serverType" className="mb-2 block text-sm font-medium text-slate-300">
                      Server Type *
                    </label>
                    <select
                      id="serverType"
                      name="serverType"
                      required
                      value={formData.serverType}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {SERVER_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="containerStrategy" className="mb-2 block text-sm font-medium text-slate-300">
                      Docker / Container Strategy *
                    </label>
                    <select
                      id="containerStrategy"
                      name="containerStrategy"
                      required
                      value={formData.containerStrategy}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {CONTAINER_STRATEGY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              {/* Functional Requirements */}
              <div>
                <label htmlFor="functionalRequirements" className="block text-sm font-medium text-slate-300 mb-2">
                  Functional Requirements *
                </label>
                <textarea
                  id="functionalRequirements"
                  name="functionalRequirements"
                  required
                  value={formData.functionalRequirements}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe what your system should do (e.g., user authentication, photo upload, real-time chat)"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              {/* Non-Functional Requirements */}
              <div>
                <label htmlFor="nonFunctionalRequirements" className="block text-sm font-medium text-slate-300 mb-2">
                  Non-Functional Requirements (Optional)
                </label>
                <textarea
                  id="nonFunctionalRequirements"
                  name="nonFunctionalRequirements"
                  value={formData.nonFunctionalRequirements}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe quality attributes (e.g., 99.9% availability, low latency, high consistency)"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              {/* Grid for smaller inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Expected DAU */}
                <div>
                  <label htmlFor="expectedDAU" className="block text-sm font-medium text-slate-300 mb-2">
                    <Users className="w-4 h-4 inline mr-1" />
                    Expected DAU *
                  </label>
                  <input
                    type="number"
                    id="expectedDAU"
                    name="expectedDAU"
                    required
                    min="0"
                    value={formData.expectedDAU}
                    onChange={handleChange}
                    placeholder="1000000"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                {/* Region */}
                <div>
                  <label htmlFor="region" className="block text-sm font-medium text-slate-300 mb-2">
                    <Globe className="w-4 h-4 inline mr-1" />
                    Region *
                  </label>
                  <select
                    id="region"
                    name="region"
                    required
                    value={formData.region}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="US">United States</option>
                    <option value="EU">Europe</option>
                    <option value="ASIA">Asia</option>
                    <option value="GLOBAL">Global</option>
                  </select>
                </div>
                
                {/* Scale */}
                <div>
                  <label htmlFor="scale" className="block text-sm font-medium text-slate-300 mb-2">
                    <TrendingUp className="w-4 h-4 inline mr-1" />
                    Scale *
                  </label>
                  <select
                    id="scale"
                    name="scale"
                    required
                    value={formData.scale}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                    <option value="massive">Massive</option>
                  </select>
                </div>
              </div>
              
              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {editingDesignId ? 'Regenerating Design...' : 'Generating Design...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    {editingDesignId ? 'Regenerate Existing Design' : 'Generate System Design'}
                  </>
                )}
              </button>
            </div>
          </form>
          
          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">AI-Powered</h3>
              <p className="text-sm text-slate-400">
                Our AI analyzes your requirements and generates optimal system architectures
              </p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Interactive Diagrams</h3>
              <p className="text-sm text-slate-400">
                Explore your design with interactive, zoomable diagrams
              </p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Export Ready</h3>
              <p className="text-sm text-slate-400">
                Download your designs as PNG or PDF for presentations
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
