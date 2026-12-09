import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({ title, hint, className, children }: PanelProps) {
  return (
    <section className={`panel ${className ?? ""}`}>
      <header className="panel-head">
        <h2>{title}</h2>
        {hint ? <span className="panel-hint">{hint}</span> : null}
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}
