import { describe, expect, it } from "vitest";
import { buildDocCSS } from "../css-builder";
import { DEFAULT_SETTINGS, PDFExportSettings, PRESETS, extractDocStyle } from "../settings";
import { BLOCKS_CSS } from "./blocks-css";
import { bundledFamiliesIn, GOOGLE_SANS_CODE_FAMILY, GOOGLE_SANS_FAMILY } from "./fonts";
import { MODERN_BLOCK_VARS } from "./modern-css";
import { DEFAULT_PRESET, isModern } from "./presets";

const modern = (): PDFExportSettings => ({ ...DEFAULT_SETTINGS, ...PRESETS.modern, preset: "modern" });

describe("Modern preset", () => {
  it("is offered next to LaTeX, which stays the default", () => {
    expect(Object.keys(PRESETS)).toEqual(["latex", "modern"]);
    expect(DEFAULT_PRESET).toBe("latex");
    expect(isModern(DEFAULT_SETTINGS)).toBe(false);
  });

  it("uses the bundled fonts, so the PDF is the same on every computer", () => {
    const { fontFamily, codeFontFamily } = PRESETS.modern;
    expect(bundledFamiliesIn([fontFamily, codeFontFamily])).toEqual([GOOGLE_SANS_FAMILY, GOOGLE_SANS_CODE_FAMILY]);
  });

  it("adds its stylesheet only when chosen", () => {
    expect(buildDocCSS({ ...DEFAULT_SETTINGS })).not.toContain("--apdf-accent: #");
    const css = buildDocCSS(modern());
    expect(css).toContain("--apdf-accent: #0d6353;");
    // The base stylesheet is still there, unchanged, before it.
    expect(css.indexOf("\\parindent")).toBeLessThan(css.indexOf("--apdf-accent: #"));
  });

  it("sets only variables that blocks.css reads, each with a LaTeX fallback", () => {
    for (const name of Object.keys(MODERN_BLOCK_VARS)) expect(BLOCKS_CSS).toContain(`var(${name}, `);
  });

  it("every preset sets every key of the look, so switching leaves nothing behind", () => {
    const keys = Object.keys(extractDocStyle(DEFAULT_SETTINGS)).sort();
    for (const p of Object.values(PRESETS)) expect(Object.keys(p).sort()).toEqual(keys);
    const s = modern();
    Object.assign(s, PRESETS.latex, { preset: "latex" });
    expect(s).toEqual(DEFAULT_SETTINGS);
    expect(buildDocCSS(s)).toBe(buildDocCSS({ ...DEFAULT_SETTINGS }));
  });
});
