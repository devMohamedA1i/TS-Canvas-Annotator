# ts-canvas-annotator

HTML5 Canvas image markup tool for boxes, arrows, blur regions, and labels exporting PNG-ready drawings plus clean JSON overlays.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Review workflows need spatial annotations on images without a full editor. This package provides a typed annotation model, hit testing/movement, canvas rendering, and JSON export/import.

## Quickstart

1. Install:

```bash
npm install
```

2. Render the annotator:

```tsx
import { CanvasAnnotator } from 'ts-canvas-annotator';

<CanvasAnnotator imageUrl="/photo.jpg" onChange={(doc) => save(doc)} />
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Annotations are points with a kind (`box`, `arrow`, `label`, `blur`), optional label, and color. Helpers compute bounding boxes, topmost hit tests, and movement. `drawAnnotations` renders to any CanvasRenderingContext2D-shaped object; the component maps mouse drags to boxes and copies JSON to the clipboard.

## Usage

```ts
import { createBox, exportDocument } from 'ts-canvas-annotator';

const doc = { imageWidth: 800, imageHeight: 450, annotations: [createBox('1', 10, 10, 50, 30, 'car')] };
console.log(exportDocument(doc));
```

Exports are `CanvasAnnotator`, `createBox`, `createArrow`, `boundingBox`, `containsPoint`, `hitTest`, `moveAnnotation`, `drawAnnotations`, `exportDocument`, and `importDocument`.

## License

Apache-2.0. See [LICENSE](LICENSE).
