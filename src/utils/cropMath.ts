export interface CropTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface PixelRect {
  width: number;
  height: number;
  left: number;
  top: number;
}

export function baseCoverScale(frameW: number, frameH: number, imgW: number, imgH: number): number {
  if ([frameW, frameH, imgW, imgH].some((value) => !Number.isFinite(value) || value <= 0)) return 1;
  return Math.max(frameW / imgW, frameH / imgH);
}

export function clampCrop(
  frameW: number,
  frameH: number,
  imgW: number,
  imgH: number,
  crop: CropTransform,
): CropTransform {
  const scale = Math.max(1, Number.isFinite(crop.scale) ? crop.scale : 1);
  const renderW = imgW * baseCoverScale(frameW, frameH, imgW, imgH) * scale;
  const renderH = imgH * baseCoverScale(frameW, frameH, imgW, imgH) * scale;
  const maxOffsetX = Math.max(0, (renderW - frameW) / 2 / frameW);
  const maxOffsetY = Math.max(0, (renderH - frameH) / 2 / frameH);
  return {
    scale,
    offsetX: Math.min(maxOffsetX, Math.max(-maxOffsetX, Number.isFinite(crop.offsetX) ? crop.offsetX : 0)),
    offsetY: Math.min(maxOffsetY, Math.max(-maxOffsetY, Number.isFinite(crop.offsetY) ? crop.offsetY : 0)),
  };
}

export function cropToPixels(
  frameW: number,
  frameH: number,
  imgW: number,
  imgH: number,
  crop: CropTransform,
): PixelRect {
  const safeCrop = clampCrop(frameW, frameH, imgW, imgH, crop);
  const baseScale = baseCoverScale(frameW, frameH, imgW, imgH);
  const width = imgW * baseScale * safeCrop.scale;
  const height = imgH * baseScale * safeCrop.scale;
  return {
    width,
    height,
    left: (frameW - width) / 2 + safeCrop.offsetX * frameW,
    top: (frameH - height) / 2 + safeCrop.offsetY * frameH,
  };
}

export function dragPixelsToNormalized(
  frameW: number,
  frameH: number,
  current: CropTransform,
  deltaX: number,
  deltaY: number,
): CropTransform {
  return {
    ...current,
    offsetX: current.offsetX + deltaX / frameW,
    offsetY: current.offsetY + deltaY / frameH,
  };
}
