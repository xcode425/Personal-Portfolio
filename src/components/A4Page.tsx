import type { CSSProperties, ReactNode } from 'react';
import type { GridConfig, MarginsMm, PageSide } from '../types/portfolio';
import '../styles/a4-page.css';

export interface GuideVisibility {
  bleed: boolean;
  safe: boolean;
  margins: boolean;
  grid: boolean;
}

interface A4PageProps {
  side: PageSide;
  margins: MarginsMm;
  grid: GridConfig;
  guides: GuideVisibility;
  zoom: number;
  children: ReactNode;
  className?: string;
}

export function A4Page({ side, margins, grid, guides, zoom, children, className = '' }: A4PageProps) {
  const mirroredMargins = {
    top: margins.top,
    bottom: margins.bottom,
    left: side === 'even' ? margins.outside : margins.inside,
    right: side === 'even' ? margins.inside : margins.outside,
  };
  const pageStyle = {
    '--page-zoom': zoom,
    '--margin-top': `${mirroredMargins.top}mm`,
    '--margin-bottom': `${mirroredMargins.bottom}mm`,
    '--margin-left': `${mirroredMargins.left}mm`,
    '--margin-right': `${mirroredMargins.right}mm`,
    '--safe-inset': '6mm',
    '--grid-columns': grid.columns,
    '--grid-gutter': `${grid.gutterMm}mm`,
    '--grid-rows': grid.rowCount,
  } as CSSProperties;

  return (
    <div className={`page-shell ${className}`} style={pageStyle}>
      {guides.bleed && <div className="bleed-guide" aria-hidden="true" />}
      <article className={`a4-page ${side}`} data-side={side}>
        {guides.safe && <div className="guide-safe" aria-hidden="true" />}
        {guides.margins && <div className="guide-margins" aria-hidden="true" />}
        {guides.grid && <div className="guide-grid" aria-hidden="true" />}
        <div className="page-content">{children}</div>
      </article>
    </div>
  );
}
