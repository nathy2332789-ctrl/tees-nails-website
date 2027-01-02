import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import type { CollectionItem, DesignItem, DesignMediaItem, StudioSettings } from '../types';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { buildDesignInquiryMessage, buildWhatsAppUrl, formatPrice } from '../lib/whatsapp';
import { StudioPlaceholder } from './StudioPlaceholder';

interface CollectionsSectionProps {
  collections: CollectionItem[];
  designs: DesignItem[];
  mediaMap: Record<string, DesignMediaItem>;
  settings: StudioSettings;
  isOwner: boolean;
  onSelectCollection: (collectionId: string) => void;
  onOpenDesign: (design: DesignItem) => void;
  onJumpToBooking: (prefillMessage: string) => void;
  onOwnerUploadPhoto: (design: DesignItem) => void;
}

export function CollectionsSection({
  collections,
  designs,
  mediaMap,
  settings,
  isOwner,
  onSelectCollection,
  onOpenDesign,
  onJumpToBooking,
  onOwnerUploadPhoto,
}: CollectionsSectionProps) {
  const nailOfTheMonth = (() => {
    if (settings.nailOfTheMonthDesignId) {
      const explicit = designs.find((d) => d.id === settings.nailOfTheMonthDesignId);
      if (explicit) return explicit;
    }
    const featuredWithPhoto = designs.find(
      (d) => d.featured && mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl),
    );
    if (featuredWithPhoto) return featuredWithPhoto;
    const anyWithPhoto = designs.find(
      (d) => mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl),
    );
    return anyWithPhoto || designs.find((d) => d.featured) || designs[0] || null;
  })();

  const monthlyMedia = nailOfTheMonth ? mediaMap[nailOfTheMonth.id] : null;
  const hasMonthlyPhoto = Boolean(monthlyMedia && isSafeImageDataUrl(monthlyMedia.dataUrl));
  const monthlyCollectionName = nailOfTheMonth
    ? collections.find((c) => c.id === nailOfTheMonth.collectionId)?.name || 'Signature Edit'
    : '';
  const monthlyInquiry = nailOfTheMonth
    ? buildDesignInquiryMessage(settings, {
        designTitle: `${nailOfTheMonth.title} (Nail of the Month)`,
        price: nailOfTheMonth.price,
        shape: nailOfTheMonth.shape,
        length: nailOfTheMonth.length,
      })
    : '';
  const monthlyWaUrl = monthlyInquiry
    ? buildWhatsAppUrl(settings.whatsappNumber, monthlyInquiry)
    : null;

  return (
    <section
      id="collections"
      className="bg-[#F7F1EE] border-y border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        {/* Nail of the Month editorial spotlight */}
        {nailOfTheMonth && (
          <div className="mb-14 bg-white border border-[#E6D6D3] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            <div className="lg:col-span-5 aspect-[4/4] lg:aspect-auto lg:min-h-[360px] bg-[#F5ECE9] border-b lg:border-b-0 lg:border-r border-[#EFE3E0] relative overflow-hidden">
              {hasMonthlyPhoto && monthlyMedia ? (
                <button
                  type="button"
                  onClick={() => onOpenDesign(nailOfTheMonth)}
                  className="w-full h-full block cursor-pointer group"
                >
                  <img
                    src={monthlyMedia.dataUrl}
                    alt={nailOfTheMonth.photoAlt || nailOfTheMonth.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ) : (
                <StudioPlaceholder
                  title={nailOfTheMonth.title}
                  subtitle={
                    isOwner
                      ? "Upload your authentic photo of this month's signature set in Studio Manager."
                      : 'Authentic studio photograph coming soon.'
                  }
                  swatches={nailOfTheMonth.swatchHexes}
                  isOwner={isOwner}
                  onUploadClick={() => onOwnerUploadPhoto(nailOfTheMonth)}
                  className="w-full h-full min-h-[300px]"
                />
              )}
            </div>

            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <div className="inline-flex items-center gap-1.5 text-[12px] tracking-[0.06em] text-[#6D2433] mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nail of the Month</span>
              </div>

              <h2 className="font-display text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-3">
                {nailOfTheMonth.title}
              </h2>

              <p className="text-[13px] text-[#7A6266] mb-4">
                {monthlyCollectionName} · {nailOfTheMonth.shape} · {nailOfTheMonth.length} ·{' '}
                <span className="font-medium text-[#2B1B1E] tabular-nums">
                  {formatPrice(nailOfTheMonth.price, settings.currencySymbol)}
                </span>
              </p>

              <p className="text-[14.5px] leading-[1.7] text-[#5A4448] max-w-[54ch] mb-4">
                {nailOfTheMonth.description}
              </p>

              {nailOfTheMonth.customNote && (
                <p className="text-[13px] text-[#6B5558] bg-[#FCF9F7] border-l-2 border-[#6D2433] pl-3.5 py-2 mb-6">
                  {nailOfTheMonth.customNote}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {monthlyWaUrl ? (
                  <a
                    href={monthlyWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order Nail of the Month
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onJumpToBooking(monthlyInquiry)}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order Nail of the Month
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenDesign(nailOfTheMonth)}
                  className="inline-flex items-center gap-1.5 px-5 py-3 border border-[#DFCEC9] bg-[#FCF9F7] text-[#2B1B1E] text-sm font-medium hover:border-[#6D2433] hover:text-[#6D2433] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View design details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-xl mb-10 md:mb-12">
          <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
            Curated Collections
          </p>
          <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E]">
            Signature colour worlds
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection, idx) => {
            const colDesigns = designs.filter((d) => d.collectionId === collection.id);
            const photoCount = colDesigns.filter(
              (d) => mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl),
            ).length;

            return (
              <button
                key={collection.id}
                type="button"
                onClick={() => onSelectCollection(collection.id)}
                className="group text-left bg-white border border-[#E6D6D3] p-6 flex flex-col justify-between min-h-[228px] hover:border-[#6D2433] transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[12px] text-[#8A7376] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full border border-[#2B1B1E]/10"
                      style={{ backgroundColor: collection.swatchHex }}
                    />
                  </div>
                  <h3 className="font-display text-[26px] font-medium leading-tight text-[#2B1B1E] group-hover:text-[#6D2433] transition-colors mb-2.5">
                    {collection.name}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[#6B5558]">
                    {collection.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFE3E0] flex items-center justify-between text-[12.5px] text-[#5A4448]">
                  <span className="tabular-nums">
                    {colDesigns.length} {colDesigns.length === 1 ? 'design' : 'designs'}
                    {photoCount > 0 ? ` · ${photoCount} real photo${photoCount === 1 ? '' : 's'}` : ''}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6D2433] transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
