import { useEffect, useRef, useState } from 'react';
import { clampCrop, cropToPixels, dragPixelsToNormalized, type CropTransform } from '../utils/cropMath';
import type { CropData, ImageSlot } from '../types/portfolio';

interface InteractiveCropFrameProps {
  slot: ImageSlot;
  crop: CropData;
  imageUrl?: string;
  onCropChange: (crop: CropData) => void;
}

export function InteractiveCropFrame({ slot, crop, imageUrl, onCropChange }: InteractiveCropFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [imageSize, setImageSize] = useState({ width: 1, height: 1 });
  const [isDragging, setIsDragging] = useState(false);

  const apply = (next: CropTransform) => {
    const frame = frameRef.current?.getBoundingClientRect();
    if (!frame) return;
    const safe = clampCrop(frame.width, frame.height, imageSize.width, imageSize.height, next);
    onCropChange({ slotId: slot.slotId, ...safe });
  };

  useEffect(() => {
    const frameElement = frameRef.current;
    const frame = frameElement?.getBoundingClientRect();
    if (!frameElement || !frame) return;
    const rect = cropToPixels(frame.width, frame.height, imageSize.width, imageSize.height, crop);
    const image = frameElement.querySelector<HTMLImageElement>('.crop-image');
    if (image) {
      image.style.width = `${rect.width}px`;
      image.style.height = `${rect.height}px`;
      image.style.left = `${rect.left}px`;
      image.style.top = `${rect.top}px`;
    }
  }, [crop, imageSize, imageUrl]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!imageUrl) return;
    dragRef.current = { x: event.clientX, y: event.clientY };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !frameRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current = { x: event.clientX, y: event.clientY };
    const rect = frameRef.current.getBoundingClientRect();
    apply(dragPixelsToNormalized(rect.width, rect.height, crop, dx, dy));
  };

  const endDrag = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const chooseImage = (file?: File) => {
    if (file) window.dispatchEvent(new CustomEvent('portfolio:temp-image', { detail: { slotId: slot.slotId, file } }));
  };

  return (
    <div
      className={`crop-frame ${isDragging ? 'dragging' : ''}`}
      ref={frameRef}
      style={{ gridColumn: `${slot.grid.column} / span ${slot.grid.columnSpan}`, gridRow: `${slot.grid.row} / span ${slot.grid.rowSpan}` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); chooseImage(event.dataTransfer.files[0]); }}
      onWheel={(event) => {
        if (!imageUrl) return;
        event.preventDefault();
        apply({ ...crop, scale: Math.max(1, Math.min(4, crop.scale * (event.deltaY < 0 ? 1.05 : 0.95))) });
      }}
    >
      {imageUrl ? (
        <>
          <img className="crop-image" src={imageUrl} alt="" draggable={false} onLoad={(event) => setImageSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} />
          <div className="crop-tools screen-only" onPointerDown={(event) => event.stopPropagation()}>
            <span>缩放</span>
            <input aria-label={`${slot.slotId} 缩放`} type="range" min="1" max="4" step="0.01" value={crop.scale} onChange={(event) => apply({ ...crop, scale: Number(event.target.value) })} />
            <span>{crop.scale.toFixed(2)}×</span>
            <button type="button" onClick={() => apply({ scale: 1, offsetX: 0, offsetY: 0 })}>重置</button>
          </div>
        </>
      ) : (
        <div className="placeholder-content">
          <strong>{slot.slotId}</strong>
          <span>{slot.label}</span>
          <span className="slot-mm-size">{slot.grid.columnSpan} 栏 × {slot.grid.rowSpan} 行</span>
          <label className="local-image-button">
            选择本地图片
            <input type="file" accept="image/*" onChange={(event) => chooseImage(event.target.files?.[0])} />
          </label>
        </div>
      )}
    </div>
  );
}
