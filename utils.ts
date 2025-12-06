import { ProcessedImage } from './types';

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

export const calculateLatexWidths = (
  images: ProcessedImage[],
  baseLatexWidth: number
): ProcessedImage[] => {
  if (images.length === 0) return images;

  // The first image (or index 0) is the reference
  const referenceImage = images[0];

  // If reference doesn't have a valid selection, we can't calculate others accurately relative to it
  // However, we can return the images as is, or maybe just set the first one.
  if (!referenceImage.selection || referenceImage.selection.height === 0) {
    return images.map((img, index) => ({
      ...img,
      calculatedLatexWidth: index === 0 ? baseLatexWidth : undefined,
    }));
  }

  const h_ref = referenceImage.selection.height;
  const w_orig_ref = referenceImage.naturalWidth;
  const W_ref = baseLatexWidth;

  return images.map((img, index) => {
    // The reference image gets the user-defined base width
    if (index === 0) {
      return { ...img, calculatedLatexWidth: W_ref };
    }

    // For other images, we need a selection to calculate
    if (!img.selection || img.selection.height === 0) {
      return { ...img, calculatedLatexWidth: undefined };
    }

    const h_i = img.selection.height;
    const w_orig_i = img.naturalWidth;

    // Formula: W_i = W_1 * (H_1 / H_i) * (W_orig_i / W_orig_1)
    const latexWidth = W_ref * (h_ref / h_i) * (w_orig_i / w_orig_ref);

    return {
      ...img,
      calculatedLatexWidth: latexWidth,
    };
  });
};
