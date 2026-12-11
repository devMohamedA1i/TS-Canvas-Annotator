export type AnnotationKind = "box" | "arrow" | "label" | "blur";

export interface Point { x: number; y: number }

export interface Annotation {
  id: string;
  kind: AnnotationKind;
  points: Point[];
  label?: string;
  color?: string;
}

export interface AnnotationDocument {
  imageWidth: number;
  imageHeight: number;
  annotations: Annotation[];
}

export function boundingBox(annotation: Annotation): { x: number; y: number; width: number; height: number } {
  const xs = annotation.points.map((p) => p.x);
  const ys = annotation.points.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return {
    x: minX,
    y: minY,
    width: Math.max(...xs) - minX,
    height: Math.max(...ys) - minY,
  };
}

export function containsPoint(annotation: Annotation, point: Point): boolean {
  const box = boundingBox(annotation);
  return point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y && point.y <= box.y + box.height;
}

export function createBox(id: string, x: number, y: number, width: number, height: number, label?: string): Annotation {
  return {
    id,
    kind: "box",
    points: [{ x, y }, { x: x + width, y: y + height }],
    ...(label ? { label } : {}),
  };
}

export function createArrow(id: string, from: Point, to: Point, label?: string): Annotation {
  return { id, kind: "arrow", points: [from, to], ...(label ? { label } : {}) };
}

export function hitTest(annotations: Annotation[], point: Point): Annotation | undefined {
  for (let i = annotations.length - 1; i >= 0; i -= 1) {
    if (containsPoint(annotations[i]!, point)) return annotations[i];
  }
  return undefined;
}

export function moveAnnotation(annotation: Annotation, dx: number, dy: number): Annotation {
  return {
    ...annotation,
    points: annotation.points.map((p) => ({ x: p.x + dx, y: p.y + dy })),
  };
}

export function exportDocument(doc: AnnotationDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function importDocument(text: string): AnnotationDocument {
  const parsed = JSON.parse(text) as AnnotationDocument;
  if (!Array.isArray(parsed.annotations)) throw new Error("annotation document must contain an annotations array");
  return parsed;
}

interface CanvasContextLike {
  strokeStyle: string | CanvasGradient | CanvasPattern;
  fillStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  font: string;
  strokeRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
  fillText(text: string, x: number, y: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
}

export function drawAnnotations(ctx: CanvasContextLike, annotations: Annotation[]) {
  for (const annotation of annotations) {
    const color = annotation.color ?? "#ff0000";
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    if (annotation.kind === "box" || annotation.kind === "blur") {
      const box = boundingBox(annotation);
      if (annotation.kind === "blur") ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    } else if (annotation.kind === "arrow" && annotation.points.length >= 2) {
      const [from, to] = annotation.points as [Point, Point];
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    if (annotation.label && annotation.points[0]) {
      ctx.font = "14px sans-serif";
      ctx.fillText(annotation.label, annotation.points[0].x, Math.max(14, annotation.points[0].y - 6));
    }
  }
}
