import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, TrendingUp, Globe, Users, LayoutTemplate, Smartphone, ServerCog, RefreshCw, Pencil, Trash2, ExternalLink, Cpu, Layers, Zap } from 'lucide-react';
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

const splitRequirements = (value: string): string[] =>
  value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

const scaleMap: Record<string, DesignRequest['scale']> = {
  small: 'SMALL',
  medium: 'MEDIUM',
  large: 'LARGE',
  massive: 'HYPERSCALE',
};

const buildPayloadFromForm = (formData: DesignRequestForm): DesignRequest => ({
  productName: formData.productName.trim(),
  functionalRequirements: splitRequirements(formData.functionalRequirements),
  expectedDAU: formData.expectedDAU,
  region: formData.region,
  scale: scaleMap[formData.scale] ?? 'MEDIUM',
  targetPlatform: formData.targetPlatform,
  designDomain: formData.designDomain,
  techStackChoice: formData.techStackChoice,
  databaseChoice: formData.databaseChoice,
  serverType: formData.serverType,
  containerStrategy: formData.containerStrategy,
});

const requestFingerprint = (request: DesignRequest): string => JSON.stringify({
  productName: request.productName,
  functionalRequirements: request.functionalRequirements,
  expectedDAU: request.expectedDAU,
  region: request.region,
  scale: request.scale,
  targetPlatform: request.targetPlatform,
  designDomain: request.designDomain,
  techStackChoice: request.techStackChoice,
  databaseChoice: request.databaseChoice,
  serverType: request.serverType,
  containerStrategy: request.containerStrategy,
});

const inputClass = 'premium-input w-full';

export function CreateDesign() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const setDesignId = useDesignStore((state) => state.setDesignId);
  const setProductName = useDesignStore((state) => state.setProductName);

  const [formData, setFormData] = useState<DesignRequestForm>({
    productName: '',
    functionalRequirements: '',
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
  const [loadedRequestFingerprint, setLoadedRequestFingerprint] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'targetPlatform') {
      const platform = value as TargetPlatform;
      setFormData((prev: DesignRequestForm) => {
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
      setFormData((prev: DesignRequestForm) => ({
        ...prev,
        designDomain: domain,
        techStackChoice: STACK_OPTIONS[domain][0],
      }));
      return;
    }

    setFormData((prev: DesignRequestForm) => ({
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
      const mappedForm = toFormData(request);
      setFormData(mappedForm);
      setLoadedRequestFingerprint(requestFingerprint(buildPayloadFromForm(mappedForm)));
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
    setLoadedRequestFingerprint(null);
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
      const payload: DesignRequest = buildPayloadFromForm(formData);

      if (payload.functionalRequirements.length === 0) {
        throw new Error('Please provide at least one functional requirement.');
      }

      if (editingDesignId && loadedRequestFingerprint === requestFingerprint(payload)) {
        setDesignId(editingDesignId);
        setProductName(formData.productName);
        navigate(`/workspace/${editingDesignId}`);
        return;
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
    <div className="min-h-screen bg-slate-950 relative overflow-hidden page-enter">
      {/* Animated Background Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Dot pattern overlay */}
      <div className="fixed inset-0 figma-dots pointer-events-none" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-12">
        {/* Hero Header */}
        <div className="mb-12 text-center fade-in-up">
          <div className="hero-pill mb-6 inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            <span className="relative z-10 text-xs font-semibold uppercase tracking-widest text-cyan-200">AI System Design Studio</span>
          </div>
          <h1 className="mb-4 text-5xl font-extrabold tracking-tight gradient-text leading-tight" style={{ lineHeight: 1.15 }}>
            Build production-ready<br />system designs
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-400 font-light">
            Add your requirements once, then generate architecture, APIs, task breakdowns,
            wireframes, and scope of work — all in one workspace.
          </p>
        </div>

        {/* Main Form Card */}
        <div className="mx-auto max-w-4xl fade-in-up" style={{ animationDelay: '0.15s' }}>
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-7 md:p-9">
            <div className="space-y-7">

              {/* Existing Designs Panel */}
              <div className="designs-panel">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="premium-label" style={{ marginBottom: 0 }}>
                    <Layers className="h-3.5 w-3.5 text-cyan-400" />
                    Existing Designs
                  </h3>
                  <button
                    type="button"
                    onClick={refreshDesigns}
                    disabled={isLoadingDesigns}
                    className="mini-action-btn border-slate-600/50 bg-slate-800/50 text-slate-300 hover:bg-slate-700/60 hover:text-white"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingDesigns ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 0%', minWidth: '200px' }}>
                    <select
                      value={selectedDesignId}
                      onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setSelectedDesignId(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select an existing design</option>
                      {existingDesigns.map((design: DesignSummary) => (
                        <option key={design.id} value={design.id}>
                          {design.productName} (v{design.version}) - {new Date(design.createdAt).toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadDesignPrompt(selectedDesignId)}
                    disabled={!selectedDesignId || isLoadingPrompt}
                    className="mini-action-btn border-cyan-400 bg-cyan-600 text-white font-semibold hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {isLoadingPrompt ? 'Loading...' : 'Load'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectedDesignId && navigate(`/workspace/${selectedDesignId}`)}
                    disabled={!selectedDesignId}
                    className="mini-action-btn border-emerald-400 bg-emerald-600 text-white font-semibold hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteDesign}
                    disabled={!selectedDesignId || isDeleting}
                    className="mini-action-btn border-red-400 bg-red-600 text-white font-semibold hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isDeleting ? '...' : 'Delete'}
                  </button>
                </div>
                {editingDesignId ? (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/8 px-4 py-2.5 text-xs text-cyan-200">
                    <span className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      Editing design: <span className="font-mono text-[11px] text-cyan-300">{editingDesignId}</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearEditMode}
                      className="rounded-lg border border-cyan-400/30 px-2.5 py-1 font-medium transition hover:bg-cyan-500/15"
                    >
                      Clear
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="section-divider" />

              {/* Product Name */}
              <div>
                <label htmlFor="productName" className="premium-label">
                  <Cpu className="h-3.5 w-3.5 text-violet-400" />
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
                  className={inputClass}
                />
              </div>

              {/* Design Scope */}
              <div className="scope-section">
                <h3 className="premium-label mb-4">
                  <LayoutTemplate className="h-3.5 w-3.5 text-cyan-400" />
                  Design Scope
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="targetPlatform" className="premium-label">
                      <Smartphone className="h-3.5 w-3.5 text-pink-400" />
                      Target Platform *
                    </label>
                    <select
                      id="targetPlatform"
                      name="targetPlatform"
                      required
                      value={formData.targetPlatform}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="WEB">Web</option>
                      <option value="MOBILE">Mobile</option>
                      <option value="BOTH">Web + Mobile</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="designDomain" className="premium-label">
                      <LayoutTemplate className="h-3.5 w-3.5 text-amber-400" />
                      System Design Type *
                    </label>
                    <select
                      id="designDomain"
                      name="designDomain"
                      required
                      value={formData.designDomain}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {availableDesignDomains.map((domain: DesignDomain) => (
                        <option key={domain} value={domain}>
                          {DOMAIN_OPTIONS[domain]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="techStackChoice" className="premium-label">
                      <ServerCog className="h-3.5 w-3.5 text-emerald-400" />
                      Stack / Focus *
                    </label>
                    <select
                      id="techStackChoice"
                      name="techStackChoice"
                      required
                      value={formData.techStackChoice}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {STACK_OPTIONS[formData.designDomain].map((option: string) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="section-divider" style={{ margin: '16px 0' }} />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="databaseChoice" className="premium-label">
                      Database *
                    </label>
                    <select
                      id="databaseChoice"
                      name="databaseChoice"
                      required
                      value={formData.databaseChoice}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {DATABASE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="serverType" className="premium-label">
                      Server Type *
                    </label>
                    <select
                      id="serverType"
                      name="serverType"
                      required
                      value={formData.serverType}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {SERVER_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="containerStrategy" className="premium-label">
                      Container Strategy *
                    </label>
                    <select
                      id="containerStrategy"
                      name="containerStrategy"
                      required
                      value={formData.containerStrategy}
                      onChange={handleChange}
                      className={inputClass}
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
                <label htmlFor="functionalRequirements" className="premium-label">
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
                  className={`${inputClass} min-h-[132px] resize-y`}
                />
              </div>

              {/* Grid for smaller inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="expectedDAU" className="premium-label">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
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
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="region" className="premium-label">
                    <Globe className="w-3.5 h-3.5 text-teal-400" />
                    Region *
                  </label>
                  <select
                    id="region"
                    name="region"
                    required
                    value={formData.region}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="US">United States</option>
                    <option value="EU">Europe</option>
                    <option value="ASIA">Asia</option>
                    <option value="GLOBAL">Global</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="scale" className="premium-label">
                    <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
                    Scale *
                  </label>
                  <select
                    id="scale"
                    name="scale"
                    required
                    value={formData.scale}
                    onChange={handleChange}
                    className={inputClass}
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
                <div className="rounded-2xl border border-red-500/25 bg-red-500/8 p-4 backdrop-blur-sm">
                  <p className="text-sm text-red-300 font-medium">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-glow flex w-full items-center justify-center gap-3"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span className="relative z-10">{editingDesignId ? 'Regenerating Design...' : 'Generating Design...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">{editingDesignId ? 'Regenerate Existing Design' : 'Generate System Design'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Info Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="glass-card float-card rounded-2xl p-5 fade-in-up fade-in-up-delay-1">
              <div className="feature-icon mb-4">
                <Cpu className="h-5 w-5 text-cyan-300" />
              </div>
              <h3 className="mb-2 text-sm font-semibold text-slate-100">AI-Guided Architecture</h3>
              <p className="text-sm leading-relaxed text-slate-400 font-light">
                Our AI analyzes your requirements and generates optimal, scalable system architectures.
              </p>
            </div>
            <div className="glass-card float-card rounded-2xl p-5 fade-in-up fade-in-up-delay-2">
              <div className="feature-icon mb-4" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.1))', borderColor: 'rgba(139, 92, 246, 0.2)' }}>
                <Layers className="h-5 w-5 text-violet-300" />
              </div>
              <h3 className="mb-2 text-sm font-semibold text-slate-100">Interactive Diagrams</h3>
              <p className="text-sm leading-relaxed text-slate-400 font-light">
                Explore your design with interactive, zoomable diagrams and animated data flows.
              </p>
            </div>
            <div className="glass-card float-card rounded-2xl p-5 fade-in-up fade-in-up-delay-3">
              <div className="feature-icon mb-4" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(6, 182, 212, 0.1))', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                <Zap className="h-5 w-5 text-emerald-300" />
              </div>
              <h3 className="mb-2 text-sm font-semibold text-slate-100">Export Ready</h3>
              <p className="text-sm leading-relaxed text-slate-400 font-light">
                Download your designs as PDF, PNG, CSV, or JSON for presentations and handoffs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
