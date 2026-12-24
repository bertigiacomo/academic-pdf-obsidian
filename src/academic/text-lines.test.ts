// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import "./__tests__/setup";
import { lineStarts, splitTextByLines } from "./text-lines";
import { markContinuedParagraphs } from "./typography";

(globalThis as unknown as { activeDocument: Document }).activeDocument = document;

describe("lineStarts", () => {
  const box = (offset: number, centre: number, height = 16) => ({ offset, top: centre - height / 2, bottom: centre + height / 2 });

  it("opens a line at each step down", () => {
    expect(lineStarts([box(0, 10), box(5, 10), box(9, 30), box(14, 30), box(20, 50)])).toEqual([0, 9, 20]);
  });

  it("keeps superscripts and tall formulas on their line", () => {
    expect(lineStarts([box(0, 10), box(4, 4, 11), box(6, 10), box(9, 12, 30), box(12, 10), box(15, 34)])).toEqual([0, 15]);
  });

  it("counts a word broken over two lines", () => {
    expect(lineStarts([box(0, 10), box(5, 10), box(5, 30), box(9, 30)])).toEqual([0, 5]);
  });

  it("is empty without layout", () => {
    expect(lineStarts([])).toEqual([]);
  });
});

describe("splitTextByLines", () => {
  // happy-dom has no layout: lines of 10 characters, 20 px each.
  const native = Range.prototype.getClientRects;
  const layout = () => {
    Range.prototype.getClientRects = function (this: Range) {
      const top = Math.floor(this.startOffset / 10) * 20;
      return [{ width: 10, height: 16, top, bottom: top + 16 }] as unknown as DOMRectList;
    };
  };
  afterEach(() => { Range.prototype.getClientRects = native; });

  const para = (lines: number) => {
    const p = document.createElement("p");
    p.textContent = Array.from({ length: lines }, (_, i) => `aaaa bbb${i}`).join(" ");
    return p;
  };
  /** Stand-in for the upstream splitter: the last space that fits. */
  const cut = (el: HTMLElement, fits: (n: HTMLElement) => boolean): [HTMLElement, HTMLElement] | null => {
    const text = el.textContent ?? "";
    for (let k = text.length - 1; k > 0; k--) {
      if (text[k] !== " ") continue;
      const a = el.cloneNode(false) as HTMLElement, b = el.cloneNode(false) as HTMLElement;
      a.textContent = text.slice(0, k);
      b.textContent = text.slice(k + 1);
      if (fits(a)) return [a, b];
    }
    return null;
  };
  /** Lines on each side when `room` lines fit the page; null for no split. */
  const sides = (lines: number, room: number, mustCut = false) => {
    const split = splitTextByLines(para(lines), (n) => (n.textContent ?? "").length <= room * 10, mustCut, mustCut, cut);
    return split && split.map((n) => Math.ceil((n.textContent ?? "").length / 10));
  };

  it("cuts where the page ends when both sides have two lines", () => {
    layout();
    expect(sides(6, 3)).toEqual([3, 3]);
  });

  it("takes a line back rather than leave the last one alone", () => {
    layout();
    expect(sides(6, 5)).toEqual([4, 2]);
  });

  it("moves the paragraph whole rather than leave its first line alone", () => {
    layout();
    expect(sides(6, 1)).toBeNull();
  });

  it("never splits two or three lines", () => {
    layout();
    expect(sides(2, 1)).toBeNull();
    expect(sides(3, 1)).toBeNull();
    expect(sides(3, 2)).toBeNull();
    expect(sides(4, 3)).toEqual([2, 2]);
  });

  it("always cuts a paragraph taller than the page", () => {
    layout();
    expect(sides(6, 5, true)).toEqual([4, 2]);
    expect(sides(3, 2, true)).toEqual([1, 2]);
  });

  it("marks the second part as continued", () => {
    layout();
    const split = splitTextByLines(para(6), (n) => (n.textContent ?? "").length <= 30, false, false, cut);
    expect(split?.[1].classList.contains("apdf-cont")).toBe(true);
    expect(split?.[0].classList.contains("apdf-cont")).toBe(false);
  });

  it("leaves an element without layout to the upstream splitter", () => {
    Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
    expect(sides(3, 2)).toEqual([2, 1]);
  });
});

describe("markContinuedParagraphs", () => {
  const p = (attrs: Record<string, string>) => {
    const el = document.createElement("p");
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  it("marks the second part of a split paragraph only", () => {
    const rest = p({ "data-apdf-child": "4" }), next = p({ "data-apdf-child": "6" });
    markContinuedParagraphs([[p({ "data-apdf-child": "4" })], [rest, p({ "data-apdf-child": "5" })], [next]]);
    expect(rest.classList.contains("apdf-cont")).toBe(true);
    expect(next.classList.contains("apdf-cont")).toBe(false);
  });
});
