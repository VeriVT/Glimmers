import type { ReactNode } from "react";

interface ShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function Shell({ eyebrow, title, description, children }: ShellProps) {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-4 sm:px-6 sm:py-6">
      <div className="glass-panel frost-line relative overflow-hidden p-4 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(69,182,255,0.18),transparent_35%)]" />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-[0.4em] text-faith/70">
            {eyebrow}
          </p>
          <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                {description}
              </p>
            </div>
          </div>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
