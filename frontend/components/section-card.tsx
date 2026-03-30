import type { PropsWithChildren, ReactNode } from 'react';

interface SectionCardProps extends PropsWithChildren {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionCard({ title, description, action, children }: SectionCardProps) {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-soft backdrop-blur sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-forest-900">{title}</h2>
          {description ? <p className="mt-1 text-sm text-forest-700">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
