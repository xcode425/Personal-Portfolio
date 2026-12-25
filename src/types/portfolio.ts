export type PageSide = 'even' | 'odd';
export type BindingType = 'saddle-stitch' | 'perfect-bound';
export type GridColumns = 3 | 6 | 12;

export interface MmSize {
  width: number;
  height: number;
}

export interface MarginsMm {
  top: number;
  bottom: number;
  outside: number;
  inside: number;
}

export interface GridConfig {
  columns: GridColumns;
  gutterMm: number;
  rowCount: number;
}

export interface Chapter {
  id: string;
  title: string;
  projects: string[];
}

export interface SlotGridPosition {
  column: number;
  columnSpan: number;
  row: number;
  rowSpan: number;
}

export interface TextSlot {
  slotId: string;
  label: string;
  grid: SlotGridPosition;
}

export interface ImageSlot extends TextSlot {
  assetPath: string | null;
}

export interface PageChrome {
  cover: boolean;
  header: boolean;
  footer: boolean;
  pageNumber: boolean;
  footnote: boolean;
  decorativeRules: boolean;
}

export interface PageSchema {
  id: string;
  chapterId: string;
  pageNumber: number;
  side: PageSide;
  grid: GridConfig;
  config: { chrome: PageChrome };
  textSlots: TextSlot[];
  imageSlots: ImageSlot[];
}

export interface PortfolioDocument {
  trimSizeMm: MmSize;
  bleedMm: number;
  safeInsetMm: number;
  binding: BindingType;
  marginsMm: MarginsMm;
  grid: GridConfig;
}

export interface PortfolioData {
  schemaVersion: number;
  document: PortfolioDocument;
  chapters: Chapter[];
  pages: PageSchema[];
}

export interface CropData {
  slotId: string;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface CropsData {
  schemaVersion: number;
  coordinateSpace: 'normalized-frame-center-offset';
  crops: CropData[];
}
