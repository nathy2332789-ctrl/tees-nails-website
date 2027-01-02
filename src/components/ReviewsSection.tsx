import { Camera, MessageCircle, Plus, Star } from 'lucide-react';
import type { DesignMediaItem, ReviewItem, StudioSettings } from '../types';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { StudioPlaceholder } from './StudioPlaceholder';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
  reviewMediaMap: Record<string, DesignMediaItem>;
  settings: StudioSettings;
  isOwner: boolean;
  onManageReviews: () => void;
}

export function ReviewsSection({
  reviews,
  reviewMediaMap,
  settings,
  isOwner,
  onManageReviews,
}: ReviewsSectionProps) {
  const sharePhotoWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}, I'd love to share a real picture and review of my nail set!`,
  );

  return (
    <section
      id="reviews"
      className="bg-[#F7ECEA]/55 border-t border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 md:mb-12">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
              Genuine Client Notes
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
              Real clients, real nail sets
            </h2>
            <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
              Every note and photograph shared here comes strictly from real {settings.brandName}{' '}
              clients—never stock photos or invented reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {sharePhotoWaUrl && (
              <a
                href={sharePhotoWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#DFCEC9] text-[#2B1B1E] text-[13px] font-medium hover:border-[#6D2433] hover:text-[#6D2433] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#6D2433]" />
                Share your nail photo
              </a>
            )}
            {isOwner && (
              <button
                type="button"
                onClick={onManageReviews}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#6D2433] text-white text-[13px] font-medium hover:bg-[#561B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add client review
              </button>
            )}
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Verified Client Review',
                subtitle: 'Awaiting your first genuine client quote and optional nail photo.',
              },
              {
                title: 'Customer Nail Photo',
                subtitle: isOwner
                  ? 'Real client manicure and toe-nail photos uploaded in Studio Manager appear here.'
                  : 'Real client manicure and toe-nail photographs will appear here as they are shared.',
              },
              {
                title: 'Client Fit & Delivery Note',
                subtitle: 'Authentic feedback from Nigeria & worldwide clients goes in this spot.',
              },
            ].map((slot, idx) => (
              <div
                key={slot.title}
                className="bg-white border border-[#E6D6D3] flex flex-col overflow-hidden"
              >
                <div className="aspect-[4/3] border-b border-[#EFE3E0] bg-[#F5ECE9]">
                  <StudioPlaceholder
                    title={slot.title}
                    subtitle={
                      idx === 1
                        ? 'Authentic client photo awaiting upload'
                        : 'Clean placeholder — no invented testimonials'
                    }
                    swatches={['#F3E6E4', '#E4CFC9', '#6D2433']}
                    compact
                    isOwner={isOwner}
                    onUploadClick={onManageReviews}
                    className="w-full h-full"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] text-[#8A7376] mb-2">Studio Placeholder</p>
                    <p className="text-[14px] text-[#5A4448] leading-relaxed">{slot.subtitle}</p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={onManageReviews}
                      className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6D2433] hover:underline self-start cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Publish real review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {reviews.map((review) => {
              const media = reviewMediaMap[review.id];
              const hasPhoto = Boolean(media && isSafeImageDataUrl(media.dataUrl));

              return (
                <article
                  key={review.id}
                  className="bg-white border border-[#E6D6D3] flex flex-col overflow-hidden"
                >
                  {hasPhoto && media ? (
                    <div className="aspect-[4/4] w-full border-b border-[#EFE3E0] bg-[#F5ECE9] overflow-hidden">
                      <img
                        src={media.dataUrl}
                        alt={
                          review.photoAlt ||
                          `${review.customerName}'s real nail set from ${settings.brandName}`
                        }
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-2 bg-[#F3E6E4]" aria-hidden="true" />
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div
                        className="flex items-center gap-1 text-[#6D2433] mb-3"
                        aria-label={`${review.rating} out of 5`}
                      >
                        {Array.from({ length: Math.min(5, Math.max(1, Math.round(review.rating))) }).map(
                          (_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ),
                        )}
                      </div>
                      <blockquote className="text-[14.5px] leading-[1.7] text-[#2B1B1E] mb-5">
                        &ldquo;{review.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="pt-4 border-t border-[#EFE3E0]">
                      <p className="font-medium text-[14px] text-[#2B1B1E]">
                        {review.customerName}
                        {review.location ? (
                          <span className="font-normal text-[#7A6266]"> · {review.location}</span>
                        ) : null}
                      </p>
                      {review.setWorn && (
                        <p className="text-[12px] text-[#6D2433] mt-0.5">Set worn: {review.setWorn}</p>
                      )}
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
