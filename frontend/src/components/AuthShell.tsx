import type { ReactNode } from 'react';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md py-4">
      <div className="mb-6 text-center">
        <span className="text-4xl" aria-hidden="true">
          🍜
        </span>
        <p className="mb-0 mt-2 font-heading text-xl font-extrabold">Maem</p>
        <p className="mb-0 text-sm text-text-muted">Review kantin &amp; warung kampus</p>
      </div>
      <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
        {children}
      </section>
    </div>
  );
}
