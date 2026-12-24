// ─────────────────────────────────────────────────────────────────────────────
// Live-preview context of the block styles: the block font, the "paper"
// option and the marker class that turns on the Obsidian-only rules of
// blocks.css. Re-applied whenever the settings are saved, removed on unload.
// ─────────────────────────────────────────────────────────────────────────────

import { resolveCodeFont, resolveFont } from "../css-builder";
import type { PDFExportSettings } from "../settings";
import { ensureBundledFonts } from "./font-loader";
import { MODERN_BLOCK_VARS } from "./modern-css";
import { isModern } from "./presets";

const MODERN_VARS = ["--apdf-accent", ...Object.keys(MODERN_BLOCK_VARS)];
const VARS = ["--apdf-block-font", "--apdf-block-mono", ...MODERN_VARS];

export function applyLiveStyles(s: PDFExportSettings): void {
  const body = activeDocument.body;
  const font = resolveFont(s);
  const mono = resolveCodeFont(s);
  body.addClass("apdf-live");
  body.toggleClass("apdf-paper", s.blockPaper);
  body.setCssProps({ "--apdf-block-font": font, "--apdf-block-mono": mono });
  // Unset, blocks.css falls back to the LaTeX look.
  body.setCssProps(isModern(s)
    ? { "--apdf-accent": s.accentColor, ...MODERN_BLOCK_VARS }
    : Object.fromEntries(MODERN_VARS.map((v) => [v, ""])));
  void ensureBundledFonts([font, mono]);
}

export function clearLiveStyles(): void {
  const body = activeDocument.body;
  body.removeClass("apdf-live");
  body.removeClass("apdf-paper");
  body.setCssProps(Object.fromEntries(VARS.map((v) => [v, ""])));
}
