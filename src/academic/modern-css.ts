// ─────────────────────────────────────────────────────────────────────────────
// F11: the "Modern" look, a contemporary report. It comes after the LaTeX
// stylesheet, the block styles and the structure styles, and restyles the
// same markup: what is not mentioned here (code of the paginator's fragments,
// column alignment, hidden Obsidian controls, …) stays as it is there.
//
// Design: mockups/modern. Ragged right unless "Justify text" is on, space
// between paragraphs, one accent colour, hairlines in grey.
// Lengths are in em of the body size, as in latex-css.ts.
//
// No `text-wrap: pretty` on paragraphs: the paginator splits them by line, and
// the halves must break where the whole did.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * What the Modern preset changes in the academic blocks: the variables that
 * blocks.css reads with the LaTeX value as fallback. Set on `.mpdf-doc` in the
 * export and on `body` in live preview, so the two cannot drift apart.
 */
export const MODERN_BLOCK_VARS: Record<string, string> = {
  "--apdf-hair-mix": "20%",
  "--apdf-algo-foot": "0.4pt",
  "--apdf-name-caps": "normal",
  "--apdf-name-weight": "700",
  "--apdf-name-spacing": "0",
  "--apdf-comment-style": "normal",
  "--apdf-note-weight": "700",
  "--apdf-thm-style": "normal",
  "--apdf-thm-pad": "0.8em 1em 0.85em",
  "--apdf-thm-radius": "4px",
  "--apdf-thm-tint": "5%",
  "--apdf-remark-weight": "700",
  "--apdf-remark-style": "normal",
  "--apdf-box-pad": "0.8em 1em 0.85em",
  "--apdf-box-rule": "0",
  "--apdf-box-radius": "4px",
};

export interface ModernCssInput {
  accent: string;
  ink: string;
}

/** Heading sizes and spaces by depth, in the heading's own em. */
const HEADINGS = [
  { size: "1.5em", before: "1.35em", after: "0.5em", lh: 1.2, tracking: "-0.014em" },
  { size: "1.17em", before: "1.5em", after: "0.4em", lh: 1.3, tracking: "-0.006em" },
  { size: "1em", before: "1.4em", after: "0.25em", lh: 1.4, tracking: "0" },
  { size: "1em", before: "1.2em", after: "0.2em", lh: 1.4, tracking: "0" },
];

export function buildModernCSS(i: ModernCssInput): string {
  const vars = Object.entries(MODERN_BLOCK_VARS).map(([k, v]) => `${k}: ${v};`).join(" ");
  const headings = HEADINGS.map((h, d) => `
  .mpdf-doc [data-apdf-depth="${d}"] {
    font-size: ${h.size}; line-height: ${h.lh}; letter-spacing: ${h.tracking}; margin: ${h.before} 0 ${h.after};
  }`).join("");

  return `
  /* ── Modern ────────────────────────────────────────────────────────────── */
  .mpdf-doc {
    --m-accent: ${i.accent};
    --m-muted: #5d636c;
    --m-line: #d5d8dc;
    --m-panel: #f4f5f6;
    --text-muted: var(--m-muted);
    --apdf-accent: ${i.accent};
    ${vars}
    color: ${i.ink};
  }
  ${headings}
  .mpdf-doc .apdf-secnum { color: var(--m-accent); font-variant-numeric: tabular-nums; }
  /* A page starts at the top of the text block, whatever opens it. */
  .mpdf-doc > :first-child,
  .mpdf-doc > :first-child > .apdf-block:first-child,
  .mpdf-doc > :first-child > .apdf-sheet:first-child > .apdf-block { margin-top: 0; }

  /* Paragraphs: space between them, no indent. */
  .mpdf-doc > p, .mpdf-doc blockquote > p + p, .mpdf-doc .callout-content > p + p { text-indent: 0; }
  .mpdf-doc > p { margin: 0 0 0.75em; }
  .mpdf-doc blockquote > p + p, .mpdf-doc .callout-content > p + p,
  .mpdf-doc li > p + p, .mpdf-doc .apdf-abstract-body > p + p { margin-top: 0.6em; }
  .mpdf-doc > p:has(> .math-block:only-child) .math-block { margin: 0.2em 0 0.95em; }
  /* A panel that ends with a formula has its own padding below it. */
  .mpdf-doc .apdf-block > p:last-child > .math-block:last-child { margin-bottom: 0; }

  /* Title block and title page: left aligned. */
  .mpdf-doc .apdf-titlepage, .mpdf-doc .apdf-maketitle { text-align: start; }
  .mpdf-doc .apdf-maketitle { margin-bottom: 1.7em; }
  .mpdf-doc [data-apdf-title], .mpdf-doc .apdf-doc-title {
    font-size: 2.15em; line-height: 1.12; font-weight: 700; letter-spacing: -0.022em; text-align: start;
  }
  .mpdf-doc [data-apdf-title] { margin: 0 0 0.7em; }
  .mpdf-doc .apdf-titlepage .apdf-doc-title { font-size: 2.6em; }
  .mpdf-doc .apdf-doc-subtitle { font-size: 1.22em; line-height: 1.35; margin-top: 0.35em; color: var(--m-muted); }
  .mpdf-doc .apdf-doc-authors {
    justify-content: flex-start; gap: 0 1.5em; font-size: 1em; font-weight: 700; margin-top: 1.5em;
  }
  .mpdf-doc .apdf-doc-affiliation { margin-top: 0; font-style: normal; color: var(--m-muted); }
  .mpdf-doc .apdf-doc-date, .mpdf-doc .apdf-titlepage .apdf-doc-date { font-size: 1em; margin-top: 0; color: var(--m-muted); }
  .mpdf-doc .apdf-abstract {
    margin: 0 0 2em; padding: 1.1em 0 1.15em; font-size: 1em;
    border-top: 0.8pt solid currentColor; border-bottom: 0.4pt solid var(--m-line);
  }
  .mpdf-doc .apdf-abstract-title { text-align: start; margin-bottom: 0.2em; }

  /* Contents: no leaders, page numbers on the right edge. */
  .mpdf-doc .apdf-toc-title { font-size: 1.5em; line-height: 1.2; letter-spacing: -0.014em; }
  .mpdf-doc .apdf-toc-dots { visibility: hidden; }
  .mpdf-doc .apdf-toc-num { color: var(--m-accent); font-variant-numeric: tabular-nums; }
  .mpdf-doc .apdf-toc-page { color: var(--m-muted); font-weight: 400; font-variant-numeric: tabular-nums; }

  /* Lists and quotes. */
  .mpdf-doc ul, .mpdf-doc ol:not(.apdf-algo-body) { margin: 0 0 0.75em; padding-inline-start: 1.35em; }
  .mpdf-doc li { margin: 0.22em 0; }
  .mpdf-doc li > ul, .mpdf-doc li > ol { margin: 0.22em 0; }
  .mpdf-doc li::marker { color: var(--m-accent); font-variant-numeric: tabular-nums; }
  .mpdf-doc li.task-list-item > input { accent-color: var(--m-accent); }
  .mpdf-doc blockquote { margin: 1em 0 1em 1.35em; color: var(--m-muted); }

  /* Links and references. */
  .mpdf-doc a:not(.apdf-toc-link), .mpdf-doc .apdf-ref { color: var(--m-accent); }
  .mpdf-doc .apdf-ref--missing { color: inherit; }

  /* Code. */
  .mpdf-doc :not(pre) > code { font-size: 0.89em; background: var(--m-panel); border-radius: 3px; padding: 0.1em 0.2em; }
  .mpdf-doc :is(h1, h2, h3, h4, h5, h6, .apdf-toc-entry, .apdf-doc-title) code { background: none; padding: 0; }
  .mpdf-doc pre { margin: 1em 0; padding: 0.85em 1em; background: var(--m-panel); border-radius: 4px; }
  .mpdf-doc pre code { font-size: 0.86em; line-height: 1.5; }
  .mpdf-doc pre code .token.keyword, .mpdf-doc pre code .token.builtin,
  .mpdf-doc pre code .token.important, .mpdf-doc pre code .token.selector,
  .mpdf-doc pre code .token.tag { color: var(--m-accent); }
  .mpdf-doc pre code .token.comment, .mpdf-doc pre code .token.prolog,
  .mpdf-doc pre code .token.doctype, .mpdf-doc pre code .token.cdata { color: var(--m-muted); font-style: normal; }

  /* Tables: the full line, a rule under the head, hairlines between rows. */
  .mpdf-doc table {
    width: 100%; margin: 1em 0 1.2em; border-top: 0; border-bottom: 0;
    line-height: 1.4; font-variant-numeric: tabular-nums;
  }
  .mpdf-doc thead { border-bottom: 0.8pt solid currentColor; }
  .mpdf-doc tbody tr { border-bottom: 0.4pt solid var(--m-line); }
  .mpdf-doc th, .mpdf-doc td,
  .mpdf-doc tbody tr:first-child td, .mpdf-doc tbody tr:last-child td { padding-top: 0.42em; padding-bottom: 0.42em; }

  .mpdf-doc hr { border-top: 0.4pt solid var(--m-line); margin: 1.6em 0; }
  .mpdf-doc .footnotes { color: var(--m-muted); }
  .mpdf-doc .apdf-figure-caption { color: var(--m-muted); }

  /* Callouts: the same panel as a theorem, the title in the accent. */
  .mpdf-doc .callout {
    border: 0 !important; border-radius: 4px !important; background: var(--m-panel) !important;
    margin: 1.05em 0 !important; padding: 0.8em 1em 0.85em !important;
  }
  .mpdf-doc .callout-title { color: var(--m-accent) !important; }
  .mpdf-doc .callout-content > :last-child { margin-bottom: 0; }
`;
}
