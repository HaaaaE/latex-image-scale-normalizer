export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessedImage {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  naturalWidth: number;
  naturalHeight: number;
  selection: Rect | null; // The selection in natural image coordinates (pixels)
  calculatedLatexWidth?: number; // The result
}

export interface CalculationParams {
  baseLatexWidth: number; // e.g., 0.8
  baseImageIndex: number; // Usually 0
}
