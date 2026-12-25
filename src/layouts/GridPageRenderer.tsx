import { useEffect, useState } from 'react';
import type { CropData, ImageSlot, PageSchema, PortfolioDocument } from '../types/portfolio';
import { InteractiveCropFrame } from '../components/InteractiveCropFrame';
import type { GuideVisibility } from '../components/A4Page';
import { A4Page } from '../components/A4Page';

interface GridPageRendererProps {
  page: PageSchema;
  document: PortfolioDocument;
  guides: GuideVisibility;
  zoom: number;
  crops: CropData[];
  onCropChange: (crop: CropData) => void;
}

export function GridPageRenderer({ page, document, guides, zoom, crops, onCropChange }: GridPageRendererProps) {
  const [temporaryUrls, setTemporaryUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ slotId: string; file: File }>).detail;
      setTemporaryUrls((current) => {
        if (current[detail.slotId]) URL.revokeObjectURL(current[detail.slotId]);
        return { ...current, [detail.slotId]: URL.createObjectURL(detail.file) };
      });
    };
    window.addEventListener('portfolio:temp-image', handler);
    return () => window.removeEventListener('portfolio:temp-image', handler);
    return () => window.removeEventListener('portfolio:temp-image', handler);
  }, []);

  const defaultCrop = (slot: ImageSlot): CropData => crops.find((item) => item.slotId === slot.slotId) ?? { slotId: slot.slotId, scale: 1, offsetX: 0, offsetY: 0 };

  return (
    <A4Page side={page.side} margins={document.marginsMm} grid={page.grid} guides={guides} zoom={zoom} className="print-page">
      <div className="schema-grid" style={{ gridTemplateColumns: `repeat(${page.grid.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${page.grid.rowCount}, minmax(0, 1fr))`, gap: page.grid.gutterMm + 'mm' }}>
        {page.textSlots.map((slot) => (
          <div key={slot.slotId} className="text-placeholder" style={{ gridColumn: `${slot.grid.column} / span ${slot.grid.columnSpan}`, gridRow: `${slot.grid.row} / span ${slot.grid.rowSpan}` }}>
            <strong>{slot.slotId}</strong><span>{slot.label}</span>
          </div>
        ))}
        {page.imageSlots.map((slot) => (
          <InteractiveCropFrame key={slot.slotId} slot={slot} crop={defaultCrop(slot)} imageUrl={temporaryUrls[slot.slotId] ?? (slot.assetPath ? `/assets/${slot.assetPath}` : undefined)} onCropChange={onCropChange} />
        ))}
      </div>
    </A4Page>
  );
}
