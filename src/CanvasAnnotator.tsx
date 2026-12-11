import React, { useRef, useState } from "react";
import {
  createBox,
  drawAnnotations,
  exportDocument,
  hitTest,
  moveAnnotation,
  type Annotation,
  type AnnotationDocument,
} from "./annotator.js";

export function CanvasAnnotator({
  imageUrl,
  width = 800,
  height = 450,
  onChange,
}: {
  imageUrl?: string;
  width?: number;
  height?: number;
  onChange?: (doc: AnnotationDocument) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [label, setLabel] = useState("");

  function emit(next: Annotation[]) {
    setAnnotations(next);
    onChange?.({ imageWidth: width, imageHeight: height, annotations: next });
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) drawAnnotations(ctx, next);
  }

  function pos(event: React.MouseEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  return (
    <div>
      <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label for next box" />
      <button
        type="button"
        onClick={() => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawAnnotations(ctx, annotations);
          }
        }}
      >
        Redraw
      </button>
      <button type="button" onClick={() => void navigator.clipboard?.writeText(exportDocument({ imageWidth: width, imageHeight: height, annotations }))}>
        Copy JSON
      </button>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : undefined, background: imageUrl ? undefined : "#111827", display: "block" }}
        onMouseDown={(event) => setStart(pos(event))}
        onMouseUp={(event) => {
          if (!start) return;
          const end = pos(event);
          const hit = hitTest(annotations, end);
          if (!hit) {
            emit([...annotations, createBox(`a${annotations.length + 1}`, start.x, start.y, end.x - start.x, end.y - start.y, label || undefined)]);
          } else {
            emit(annotations.map((a) => (a.id === hit.id ? moveAnnotation(a, end.x - start.x, end.y - start.y) : a)));
          }
          setStart(null);
        }}
      />
    </div>
  );
}
