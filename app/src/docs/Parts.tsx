import type { ReactNode } from "react";

/** A plate: one idea, one block. */
export const Plate = ({ title, children, tone }: { title?: string; children: ReactNode; tone?: "dark" | "alarm" }) => (
  <section className={`docs-plate ${tone ?? ""}`}>
    {title && <h2>{title}</h2>}
    {children}
  </section>
);

/** Technical detail for readers who want it. Collapsed by default. */
export const UnderTheHood = ({ children }: { children: ReactNode }) => (
  <details className="docs-hatch">
    <summary>Under the hood</summary>
    <div>{children}</div>
  </details>
);

/** A row of compartments, drawn like the hull row: name, what it holds, its wall. */
export const Compartments = ({ items }: { items: { name: string; holds: string; wall: string; flooded?: boolean }[] }) => (
  <div className="docs-hullrow" role="list">
    {items.map((c) => (
      <div key={c.name} role="listitem" className={`docs-cell ${c.flooded ? "flooded" : ""}`}>
        <strong>{c.name}</strong>
        <span>{c.holds}</span>
        <span className="docs-cell-wall">{c.wall}</span>
      </div>
    ))}
  </div>
);

/** Can and can't, side by side. */
export const CanCant = ({ can, cant }: { can: ReactNode[]; cant: ReactNode[] }) => (
  <div className="docs-cancant">
    <div><span className="docs-chip">Can</span><ul>{can.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
    <div><span className="docs-chip no">Can't</span><ul>{cant.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  </div>
);

export const Tx = ({ hash, label }: { hash: string; label: string }) => (
  <a className="docs-tx mono" href={`/api/tx?h=${hash}`} target="_blank" rel="noreferrer">{label}</a>
);


/** Numbered steps, each with a short title and a plain sentence or two. */
export const Steps = ({ items }: { items: { title: string; body: ReactNode }[] }) => (
  <ol className="docs-numbered">
    {items.map((s, i) => (
      <li key={i}>
        <span className="docs-num mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
        <div><strong>{s.title}</strong><div className="docs-num-body">{s.body}</div></div>
      </li>
    ))}
  </ol>
);

/** Labelled rows: a heading, then short labelled lines (Why / Fix, or Proves / Doesn't prove). */
export const Rows = ({ items }: { items: { head: ReactNode; lines: [string, ReactNode][] }[] }) => (
  <div className="docs-rows">
    {items.map((r, i) => (
      <div key={i} className="docs-row">
        <div className="docs-row-head">{r.head}</div>
        <dl>
          {r.lines.map(([k, v], j) => (
            <div key={j}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    ))}
  </div>
);
