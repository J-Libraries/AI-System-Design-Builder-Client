import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Trash2, Wand2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { DesignComponent, SystemDesignDocument } from '../types';

interface ComponentStudioProps {
  designId: string | null;
  document: SystemDesignDocument | null;
  onDocumentSaved: (document: SystemDesignDocument) => void;
}

const emptyComponent = (index: number): DesignComponent => ({
  id: `component-${Date.now()}-${index}`,
  name: '',
  type: 'service',
  responsibility: '',
  dependencies: [],
});

export function ComponentStudio({ designId, document, onDocumentSaved }: ComponentStudioProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [components, setComponents] = useState<DesignComponent[]>([]);

  useEffect(() => {
    if (!isEditing) {
      setComponents(document?.components || []);
    }
  }, [document, isEditing]);

  const hasComponents = useMemo(() => components.length > 0, [components.length]);

  const updateComponent = (index: number, patch: Partial<DesignComponent>) => {
    setComponents((current) =>
      current.map((component, currentIndex) =>
        currentIndex === index ? { ...component, ...patch } : component
      )
    );
  };

  const removeComponent = (index: number) => {
    setComponents((current) => current.filter((_, currentIndex) => currentIndex !== index));
  };

  const addComponent = () => {
    setComponents((current) => [...current, emptyComponent(current.length)]);
  };

  const handleSave = async () => {
    if (!designId || !document) {
      return;
    }
    const sanitizedComponents = components
      .map((component, index) => ({
        id: component.id || `component-${index}`,
        name: component.name.trim(),
        type: component.type.trim(),
        responsibility: (component.responsibility || '').trim(),
        dependencies: (component.dependencies || []).filter(Boolean),
      }))
      .filter((component) => component.name && component.type);

    if (!sanitizedComponents.length) {
      toast.error('Add at least one valid component before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await api.updateDesignDocument(designId, {
        ...document,
        components: sanitizedComponents,
      });
      onDocumentSaved(updated);
      setIsEditing(false);
      toast.success('Components updated successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update components';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="mb-4 rounded-xl border border-blue-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 p-4 shadow-lg shadow-blue-950/20">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-blue-300" />
          <h3 className="text-sm font-semibold uppercase tracking-wide text-blue-200">Component Studio</h3>
        </div>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-lg border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-semibold text-blue-100 transition hover:bg-blue-500/30"
          >
            Edit Components
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setComponents(document?.components || []);
              }}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              <X className="mr-1 inline h-3 w-3" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="mr-1 inline h-3 w-3" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {!hasComponents && !isEditing ? (
        <p className="text-xs text-slate-400">No components available yet.</p>
      ) : null}

      <div className="space-y-3">
        {components.map((component, index) => (
          <div key={component.id || `${component.name}-${index}`} className="rounded-lg border border-slate-700 bg-slate-900/70 p-3">
            {isEditing ? (
              <div className="grid grid-cols-1 gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={component.name}
                    onChange={(event) => updateComponent(index, { name: event.target.value })}
                    placeholder="Component name"
                    className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                  />
                  <input
                    value={component.type || ''}
                    onChange={(event) => updateComponent(index, { type: event.target.value })}
                    placeholder="Component type"
                    className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                  />
                </div>
                <textarea
                  value={component.responsibility || ''}
                  onChange={(event) => updateComponent(index, { responsibility: event.target.value })}
                  placeholder="Responsibility"
                  rows={2}
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                />
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={(component.dependencies || []).join(', ')}
                    onChange={(event) =>
                      updateComponent(index, {
                        dependencies: event.target.value
                          .split(',')
                          .map((dep) => dep.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Dependencies (comma separated)"
                    className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeComponent(index)}
                    className="rounded border border-rose-500/40 bg-rose-500/20 px-2 py-1 text-xs text-rose-100 transition hover:bg-rose-500/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-100">{component.name}</p>
                  <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-blue-200">
                    {component.type}
                  </span>
                </div>
                {component.responsibility ? <p className="text-xs text-slate-300">{component.responsibility}</p> : null}
                {component.dependencies?.length ? (
                  <p className="mt-1 text-[11px] text-slate-400">Depends on: {component.dependencies.join(', ')}</p>
                ) : null}
              </div>
            )}
          </div>
        ))}
      </div>

      {isEditing ? (
        <button
          type="button"
          onClick={addComponent}
          className="mt-3 rounded-lg border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-semibold text-blue-100 transition hover:bg-blue-500/30"
        >
          <Plus className="mr-1 inline h-3.5 w-3.5" />
          Add Component
        </button>
      ) : null}
    </section>
  );
}
