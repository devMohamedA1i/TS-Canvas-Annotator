import { describe, expect, it, vi } from "vitest";
import {
  boundingBox,
  containsPoint,
  createArrow,
  createBox,
  drawAnnotations,
  exportDocument,
  hitTest,
  importDocument,
  moveAnnotation,
} from "../src/annotator";

describe("annotations", () => {
  it("creates boxes and hit-tests topmost first", () => {
    const a = createBox("a", 10, 20, 30, 40, "car");
    const b = createBox("b", 15, 25, 10, 10);
    expect(boundingBox(a)).toEqual({ x: 10, y: 20, width: 30, height: 40 });
    expect(containsPoint(a, { x: 20, y: 30 })).toBe(true);
    expect(hitTest([a, b], { x: 20, y: 30 })?.id).toBe("b");
  });

  it("moves points and round-trips JSON", () => {
    const arrow = createArrow("arr", { x: 0, y: 0 }, { x: 10, y: 5 }, "look");
    expect(moveAnnotation(arrow, 2, 3).points[1]).toEqual({ x: 12, y: 8 });
    const doc = { imageWidth: 100, imageHeight: 50, annotations: [arrow] };
    expect(importDocument(exportDocument(doc))).toEqual(doc);
  });

  it("draws to a canvas context", () => {
    const ctx = {
      strokeStyle: "", fillStyle: "", lineWidth: 0, font: "",
      strokeRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), fillText: vi.fn(), fillRect: vi.fn(),
    };
    drawAnnotations(ctx as any, [createBox("a", 0, 0, 10, 10, "x"), createArrow("b", { x: 0, y: 0 }, { x: 5, y: 5 })]);
    expect(ctx.strokeRect).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalledWith("x", 0, 14);
  });
});
