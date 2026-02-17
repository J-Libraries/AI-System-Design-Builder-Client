import React from 'react';

interface TextBlockProps {
  title: string;
  content?: string;
}

interface ListBlockProps {
  title: string;
  items?: string[];
}

export function EmptyTabState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-400">
      {message}
    </div>
  );
}

export function TextBlock({ title, content }: TextBlockProps) {
  if (!content?.trim()) {
    return null;
  }

  const segments = content.split('```');

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5 backdrop-blur-sm">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">{title}</h3>
      <div className="space-y-3 text-sm leading-relaxed text-slate-200">
        {segments.map((segment, index) => {
          if (index % 2 === 1) {
            return (
              <pre
                key={`${title}-code-${index}`}
                className="overflow-x-auto rounded-lg border border-slate-700 bg-slate-950 p-4 text-xs text-cyan-200"
              >
                <code>{segment.trim()}</code>
              </pre>
            );
          }

          const normalized = segment.trim();
          if (!normalized) {
            return null;
          }

          return (
            <p key={`${title}-text-${index}`} className="whitespace-pre-wrap">
              {normalized}
            </p>
          );
        })}
      </div>
    </section>
  );
}

export function ListBlock({ title, items }: ListBlockProps) {
  if (!items?.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-5 backdrop-blur-sm">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-300">{title}</h3>
      <ul className="space-y-2 text-sm text-slate-200">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="rounded-md border border-slate-700/70 bg-slate-800/50 px-3 py-2">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
