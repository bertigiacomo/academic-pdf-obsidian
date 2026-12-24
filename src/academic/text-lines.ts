// ─────────────────────────────────────────────────────────────────────────────
// No single line of a paragraph or list item alone at the bottom or top of a
// page (LaTeX's \clubpenalty and \widowpenalty). The upstream text splitter
// cuts at the last word that fits; here the laid-out lines are counted and
// the cut moves back to a line that leaves enough of them on each side.
// ─────────────────────────────────────────────────────────────────────────────

import { chooseLineSplit } from "./line-split";

type Fits = (node: HTMLElement) => boolean;
type Split = [HTMLElement, HTMLElement] | null;

/** Fewest lines of text on either side of a page break. */
export const MIN_TEXT_LINES = 2;

/** One laid-out piece of text: where its word starts, and its box. */
export interface TextBox { offset: number; top: number; bottom: number }

/**
 * Text offset where each line starts, from the boxes in reading order. A box
 * opens a line when its centre is more than half its height below the lowest
 * centre of the current one, so superscripts and formulas stay on their line.
 * A word broken over two lines counts as the start of the second: a cut there
 * takes the whole word to the next page.
 */
export function lineStarts(boxes: TextBox[]): number[] {
  const starts: number[] = [];
  let centre = -Infinity;
  for (const b of boxes) {
    const c = (b.top + b.bottom) / 2;
    if (starts.length === 0 || c - centre > (b.bottom - b.top) / 2) {
      starts.push(b.offset);
      centre = c;
    } else centre = Math.max(centre, c);
  }
  return starts;
}

/** The boxes of the words and formulas of a laid-out element. */
function textBoxes(el: HTMLElement): TextBox[] {
  const boxes: TextBox[] = [];
  const range = activeDocument.createRange();
  let offset = 0;
  const add = (at: number, rects: Iterable<DOMRect>) => {
    for (const r of Array.from(rects)) if (r.width > 0 && r.height > 0) boxes.push({ offset: at, top: r.top, bottom: r.bottom });
  };
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      for (const m of text.matchAll(/\S+/g)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        add(offset + m.index, range.getClientRects());
      }
      offset += text.length;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const child = node as HTMLElement;
      if (child.tagName === "MJX-CONTAINER" || child.tagName === "IMG") {
        add(offset, [child.getBoundingClientRect()]);
        offset += (child.textContent ?? "").length;
      } else child.childNodes.forEach(walk);
    }
  };
  el.childNodes.forEach(walk);
  return boxes;
}

/**
 * `cut` (the upstream text splitter) with at least MIN_TEXT_LINES on each
 * side, or null to move `el` whole. `mustCut` when `el` opens the page: it is
 * taller than one, so it is cut whatever is left. An element without layout
 * is left to `cut`.
 */
export function splitTextByLines(
  el: HTMLElement, fits: Fits, force: boolean, mustCut: boolean,
  cut: (el: HTMLElement, fits: Fits, force: boolean) => Split,
): Split {
  const first = cut(el, fits, force);
  if (!first) return null;
  const starts = lineStarts(textBoxes(el));
  if (starts.length === 0) return first;
  const length = (first[0].textContent ?? "").trimEnd().length;
  const fit = starts.filter((s) => s < length).length;
  const n = chooseLineSplit(starts.length, fit, MIN_TEXT_LINES, mustCut);
  // One line taller than a page: the upstream cut is the only progress.
  if (n === null) return mustCut ? first : null;
  const split = n === fit ? first
    : cut(el, (node) => (node.textContent ?? "").length <= starts[n] && fits(node), force);
  // The second part has no \parindent: measured as it will be shown.
  if (split && el.tagName === "P") split[1].addClass("apdf-cont");
  return split;
}
