// FILE:        frontend/src/components/ui.tsx
// PURPOSE:     The small building blocks every screen shares: Panel, PanelHeader, PageHeader, Badge,
//              Avatar, Empty and ErrorNote. They give all screens one look (white panels with a
//              hairline border, tinted badges, round initials) instead of each page styling itself.
// OWNER:       Tonni (board row T2)
// DEPENDS ON:  src/components/Icon.tsx; the class names in src/styles.css ("ui blocks")
// USED BY:     every page and component in frontend/src/
// STATUS:      REAL
// DATA:        Shows only what the caller passes in. Names are synthetic demo names.
// AI NOTE:     The Badge tones carry fixed meanings (the "Three Signals" of the Congress design):
//              crimson = act here or blocked, leaf = passes or confirmed, gold = waits for a person.
//              Do not use a tone for another meaning, and do not add a fourth colour.

import type { ReactNode } from "react";

import { Icon } from "./Icon";

export type Tone = "neutral" | "crimson" | "gold" | "leaf";

/** A white content surface with a hairline border. `className` adds layout classes only. */
export function Panel({ children, className, testId }: { children: ReactNode; className?: string; testId?: string }) {
  return (
    <section className={className === undefined ? "panel" : `panel ${className}`} data-testid={testId}>
      {children}
    </section>
  );
}

/** The top strip of a Panel: a title, an optional muted description and optional right-hand actions. */
export function PanelHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="panel-head">
      <div className="panel-head-text">
        <h2 className="panel-title">{title}</h2>
        {description !== undefined && <p className="panel-desc">{description}</p>}
      </div>
      {actions !== undefined && <div className="panel-actions">{actions}</div>}
    </header>
  );
}

/** The page title, one per page. `title` is the only h1 on the screen. */
export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="page-head-text">
        <h1 className="page-title">{title}</h1>
        {description !== undefined && <p className="page-desc">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** A small tinted label. The text must carry the meaning; the colour only reinforces it. */
export function Badge({ tone = "neutral", children, testId }: { tone?: Tone; children: ReactNode; testId?: string }) {
  return (
    <span className={`badge badge-${tone}`} data-testid={testId}>
      {children}
    </span>
  );
}

/** Up to two initials from a name, for the round avatar. Falls back to "?" for an empty name. */
export function initials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("");
  return letters === "" ? "?" : letters;
}

/** A round avatar with the person's initials. Decorative: the name is always written next to it. */
export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

/** A friendly "nothing here" block for an empty list or table. */
export function Empty({ title, children, testId }: { title: string; children?: ReactNode; testId?: string }) {
  return (
    <div className="empty" data-testid={testId}>
      <p className="empty-title">{title}</p>
      {children !== undefined && <div className="empty-body">{children}</div>}
    </div>
  );
}

/** A blush error line with an alert icon. Renders nothing when there is no message. */
export function ErrorNote({ message, testId }: { message: string | null | undefined; testId?: string }) {
  if (message === null || message === undefined || message === "") return null;
  return (
    <p className="error-note" role="alert" data-testid={testId}>
      <Icon name="alert-circle" />
      <span>{message}</span>
    </p>
  );
}
