import { useMemo, useState } from 'react';
import { Heart, Settings2, SlidersHorizontal } from 'lucide-react';
import type {
  CollectionItem,
  DesignItem,
  DesignMediaItem,
  NailLength,
  NailShape,
  StudioSettings,
} from '../types';
import { NAIL_LENGTHS, NAIL_SHAPES } from '../data/defaults';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { formatPrice } from '../lib/whatsapp';
import { StudioPlaceholder } from './StudioPlaceholder';

interface GallerySectionProps {
  designs: DesignItem[];
  collections: CollectionItem[];
  mediaMap: Record<string, DesignMediaItem>;
  settings: StudioSettings;
  selectedCollectionId: string;
  onSelectCollectionId: (id: string) => void;
  savedIds: string[];
  onToggleSave: (designId: string) => void;
  onOpenDesign: (design: DesignItem) => void;
  onOpenStudio: () => void;
  isOwner: boolean;
  onOwnerUploadPhoto: (design: DesignItem) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function GallerySection({
  designs,
  collections,
  mediaMap,
  settings,
  selectedCollectionId,
  onSelectCollectionId,
  savedIds,
  onToggleSave,
  onOpenDesign,
  onOpenStudio,
  isOwner,
  onOwnerUploadPhoto,
}: GallerySectionProps) {
  const [selectedShape, setSelectedShape] = useState<NailShape | 'all'>('all');
  const [selectedLength, setSelectedLength] = useState<NailLength | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [onlyPhotos, setOnlyPhotos] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const realPhotoCount = useMemo(
    () => designs.filter((d) => mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl)).length,
    [designs, mediaMap],
  );

  const filtered = useMemo(() => {
    const list = designs.filter((d) => {
      if (selectedCollectionId !== 'all' && d.collectionId !== selectedCollectionId) return false;
      if (selectedShape !== 'all' && d.shape !== selectedShape) return false;
      if (selectedLength !== 'all' && d.length !== selectedLength) return false;
      if (onlyPhotos && !(mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl))) return false;
      if (onlySaved && !savedIds.includes(d.id)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      const aFeatured = a.featured ? 0 : 1;
      const bFeatured = b.featured ? 0 : 1;
      if (aFeatured !== bFeatured) return aFeatured - bFeatured;
      return a.sortOrder - b.sortOrder;
    });
  }, [designs, selectedCollectionId, selectedShape, selectedLength, onlyPhotos, onlySaved, sortMode, mediaMap, savedIds]);

  const getCollectionName = (collectionId: string) =>
    collections.find((c) => c.id === collectionId)?.name || 'Signature';

  const resetFilters = () => {
    onSelectCollectionId('all');
    setSelectedShape('all');
    setSelectedLength('all');
    setOnlyPhotos(false);
    setOnlySaved(false);
    setSortMode('featured');
  };

  return (
    <section id="gallery" className="bg-[#FCF9F7] py-16 md:py-24 scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        {/* Heading row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
              Studio Portfolio
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
              Real nail work, curated by mood
            </h2>
            <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
              {realPhotoCount > 0
                ? `Showing ${realPhotoCount} uploaded studio ${realPhotoCount === 1 ? 'photograph' : 'photographs'} alongside upcoming design slots.`
                : isOwner
                  ? 'Clean studio placeholders are ready for your real photographs. Upload your work anytime in Studio Manager.'
                  : 'Clean studio placeholders reserved for authentic nail photographs as new sets are released.'}
            </p>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D8C2BE] bg-white text-[#2B1B1E] text-[13px] font-medium hover:border-[#6D2433] hover:text-[#6D2433] transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
              Manage Studio
            </button>
          )}
        </div>

        {/* Collection filter bar + secondary toggles */}
        <div className="border-y border-[#E6D6D3] py-4 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => onSelectCollectionId('all')}
                className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCollectionId === 'all'
                    ? 'bg-[#6D2433] text-white'
                    : 'text-[#5A4448] hover:bg-[#F3E6E4] hover:text-[#2B1B1E]'
                }`}
              >
                All sets
              </button>
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectCollectionId(col.id)}
                  className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCollectionId === col.id
                      ? 'bg-[#6D2433] text-white'
                      : 'text-[#5A4448] hover:bg-[#F3E6E4] hover:text-[#2B1B1E]'
                  }`}
                >
                  {col.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowMoreFilters((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showMoreFilters || selectedShape !== 'all' || selectedLength !== 'all'
                    ? 'border-[#6D2433] text-[#6D2433] bg-[#F8EDEB]'
                    : 'border-[#DFCEC9] text-[#5A4448] bg-white hover:border-[#6D2433]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>

              <button
                type="button"
                onClick={() => setOnlySaved((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlySaved
                    ? 'border-[#6D2433] text-[#6D2433] bg-[#F8EDEB]'
                    : 'border-[#DFCEC9] text-[#5A4448] bg-white hover:border-[#6D2433]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" fill={onlySaved ? 'currentColor' : 'none'} />
                Saved ({savedIds.length})
              </button>

              <label className="sr-only" htmlFor="gallery-sort">
                Sort gallery
              </label>
              <select
                id="gallery-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="px-3 py-2 text-[13px] bg-white border border-[#DFCEC9] text-[#2B1B1E] focus:outline-none focus:border-[#6D2433] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {showMoreFilters && (
            <div className="pt-4 border-t border-[#EFE3E0] grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
              <div>
                <p className="text-[12px] text-[#6B5558] mb-2">Shape</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedShape('all')}
                    className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      selectedShape === 'all'
                        ? 'border-[#6D2433] bg-[#6D2433] text-white'
                        : 'border-[#DFCEC9] bg-white text-[#5A4448] hover:border-[#6D2433]'
                    }`}
                  >
                    Any
                  </button>
                  {NAIL_SHAPES.map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setSelectedShape(shape)}
                      className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                        selectedShape === shape
                          ? 'border-[#6D2433] bg-[#6D2433] text-white'
                          : 'border-[#DFCEC9] bg-white text-[#5A4448] hover:border-[#6D2433]'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[12px] text-[#6B5558] mb-2">Length</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLength('all')}
                    className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      selectedLength === 'all'
                        ? 'border-[#6D2433] bg-[#6D2433] text-white'
                        : 'border-[#DFCEC9] bg-white text-[#5A4448] hover:border-[#6D2433]'
                    }`}
                  >
                    Any
                  </button>
                  {NAIL_LENGTHS.map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setSelectedLength(len)}
                      className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                        selectedLength === len
                          ? 'border-[#6D2433] bg-[#6D2433] text-white'
                          : 'border-[#DFCEC9] bg-white text-[#5A4448] hover:border-[#6D2433]'
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4">
                <label className="inline-flex items-center gap-2 text-[13px] text-[#2B1B1E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyPhotos}
                    onChange={(e) => setOnlyPhotos(e.target.checked)}
                    className="accent-[#6D2433] w-4 h-4"
                  />
                  Uploaded photos only
                </label>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[13px] text-[#6D2433] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Gallery grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#E6D6D3] bg-white py-16 px-6 text-center">
            <h3 className="font-display text-2xl text-[#2B1B1E] mb-2">No matching sets found</h3>
            <p className="text-sm text-[#6B5558] mb-5">
              {onlyPhotos
                ? 'No authentic nail photographs have been uploaded for these filters yet.'
                : onlySaved
                  ? 'Tap the heart on any design to build your shortlist.'
                  : 'Try adjusting your collection, shape, or length filters.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
            >
              Show all designs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((design) => {
              const media = mediaMap[design.id];
              const hasPhoto = Boolean(media && isSafeImageDataUrl(media.dataUrl));
              const saved = savedIds.includes(design.id);

              return (
                <article
                  key={design.id}
                  className="group flex flex-col bg-white border border-[#E6D6D3] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div
                    onClick={() => onOpenDesign(design)}
                    className="aspect-[4/5] w-full overflow-hidden border-b border-[#EFE3E0] bg-[#F5ECE9] cursor-pointer relative"
                  >
                    {hasPhoto && media ? (
                      <img
                        src={media.dataUrl}
                        alt={design.photoAlt || design.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <StudioPlaceholder
                        title={design.title}
                        subtitle="Authentic nail photo awaiting upload"
                        swatches={design.swatchHexes}
                        isOwner={isOwner}
                        onUploadClick={() => onOwnerUploadPhoto(design)}
                        className="w-full h-full"
                      />
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#7A6266] mb-1.5">
                      <span className="truncate">
                        {getCollectionName(design.collectionId)} · {design.shape} · {design.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSave(design.id)}
                        aria-label={saved ? `Remove ${design.title} from saved` : `Save ${design.title}`}
                        className={`p-1 transition-colors cursor-pointer ${
                          saved ? 'text-[#6D2433]' : 'text-[#9B8588] hover:text-[#6D2433]'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDesign(design)}
                      className="text-left font-display text-[25px] font-medium leading-snug text-[#2B1B1E] group-hover:text-[#6D2433] transition-colors mb-1.5 cursor-pointer"
                    >
                      {design.title}
                    </button>

                    <p className="text-[13.5px] text-[#6B5558] leading-relaxed line-clamp-2 mb-4">
                      {design.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-[#EFE3E0] flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[15px] font-medium text-[#2B1B1E] tabular-nums">
                          {formatPrice(design.price, settings.currencySymbol)}
                        </span>
                        <span className="text-[12px] text-[#8A7376]">{design.availability}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDesign(design)}
                        className="text-[13px] font-medium text-[#6D2433] hover:text-[#561B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View details
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
