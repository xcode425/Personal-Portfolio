import { useEffect, useMemo, useState } from 'react';
import portfolioJson from '../data/portfolio.json';
import cropsJson from '../data/crops.json';
import type { CropData, CropsData, PortfolioData } from './types/portfolio';
import { GridPageRenderer } from './layouts/GridPageRenderer';
import type { GuideVisibility } from './components/A4Page';

const portfolio = portfolioJson as PortfolioData;
const initialCrops = cropsJson as CropsData;
const storageKey = 'a4-portfolio-crops-v1';

function loadCrops(): CropData[] {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) return (JSON.parse(saved) as CropsData).crops;
  } catch { /* Use source JSON when local cache is unavailable. */ }
  return initialCrops.crops;
}

export default function App() {
  const [selectedChapters, setSelectedChapters] = useState<string[]>(portfolio.chapters.map((chapter) => chapter.id));
  const [crops, setCrops] = useState<CropData[]>(loadCrops);
  const [zoom, setZoom] = useState(0.62);
  const [guides, setGuides] = useState<GuideVisibility>({ bleed: true, safe: true, margins: true, grid: true });

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify({ schemaVersion: 1, coordinateSpace: 'normalized-frame-center-offset', crops } satisfies CropsData)); }, [crops]);

  const visiblePages = useMemo(() => portfolio.pages.filter((page) => selectedChapters.includes(page.chapterId)), [selectedChapters]);
  const updateCrop = (next: CropData) => setCrops((current) => [...current.filter((crop) => crop.slotId !== next.slotId), next]);
  const toggleChapter = (id: string) => setSelectedChapters((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const toggleGuide = (key: keyof GuideVisibility) => setGuides((current) => ({ ...current, [key]: !current[key] }));
  const exportCrops = () => {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, coordinateSpace: 'normalized-frame-center-offset', crops } satisfies CropsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'crops.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <header className="control-panel screen-only">
        <span className="control-title">A4 作品集版式原型</span>
        <div className="control-group"><span>章节</span>{portfolio.chapters.map((chapter) => <label key={chapter.id}><input type="checkbox" checked={selectedChapters.includes(chapter.id)} onChange={() => toggleChapter(chapter.id)} />{chapter.title}</label>)}</div>
        <div className="control-group"><span>辅助线</span>{([['bleed', '出血'], ['safe', '安全区'], ['margins', '页边距'], ['grid', '网格']] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={guides[key]} onChange={() => toggleGuide(key)} />{label}</label>)}</div>
        <div className="control-group"><label htmlFor="zoom">缩放</label><input id="zoom" type="range" min="0.35" max="1" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><span className="zoom-value">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(0.62)}>适应宽度</button></div>
        <div className="control-group"><button onClick={exportCrops}>导出 crops.json</button><button onClick={() => { localStorage.removeItem(storageKey); setCrops(initialCrops.crops); }}>重置本地缓存</button><button onClick={() => window.print()}>打印 / 导出 PDF</button></div>
      </header>
      <main className="workspace">
        <p className="workspace-heading">屏幕预览按比例缩放，页面尺寸仍为 210 × 297 mm。选择章节后，打印输出仅包含勾选章节。</p>
        {visiblePages.map((page) => {
          const chapter = portfolio.chapters.find((item) => item.id === page.chapterId)!;
          return <section className="chapter-group" key={page.id}><div className="chapter-label screen-only">{chapter.id} · {chapter.title}</div><GridPageRenderer page={page} document={portfolio.document} guides={guides} zoom={zoom} crops={crops} onCropChange={updateCrop} /></section>;
        })}
      </main>
    </div>
  );
}
