import { ArrowRight, ArrowUpRight, Camera } from 'lucide-react';
import type { DesignItem, DesignMediaItem, StudioSettings } from '../types';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { StudioPlaceholder } from './StudioPlaceholder';

interface HeroSectionProps {
  settings: StudioSettings;
  heroDesign: DesignItem | null;
  heroMedia: DesignMediaItem | null;
  isOwner: boolean;
  onStartQuiz: () => void;
  onOpenDesign: (design: DesignItem) => void;
  onUploadHeroPhoto: (design?: DesignItem) => void;
}

const RIBBON_ITEMS = [
  'Nails by Tee',
  'Find Your Nail Personality',
  'Custom Press-On Sets',
  'Toe Nails & Pedicure',
  'Nationwide Delivery',
];

export function HeroSection({
  settings,
  heroDesign,
  heroMedia,
  isOwner,
  onStartQuiz,
  onOpenDesign,
  onUploadHeroPhoto,
}: HeroSectionProps) {
  const hasAuthenticHeroPhoto = Boolean(heroMedia && isSafeImageDataUrl(heroMedia.dataUrl));

  const headlineParts = settings.heroHeadline.split('.');
  const isThreePartHeadline =
    headlineParts.filter((p) => p.trim().length > 0).length === 3 &&
    settings.heroHeadline.endsWith('.');

  return (
    <section id="top" className="bg-[#FCF9F7]">
      {/* Main Boutique Hero Split */}
      <div className="pt-8 pb-12 md:pt-12 md:pb-16 lg:pt-14">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="bg-[#F7ECEA] border border-[#E6D6D3] rounded-2xl p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left editorial column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Subtle circular studio seal + studio subtitle */}
              <div className="flex items-center gap-3.5 mb-6">
                <div
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full border border-[#6D2433]/35 bg-[#FCF9F7] flex items-center justify-center shrink-0"
                >
                  <span className="font-display italic text-base font-medium text-[#6D2433] tracking-tight">
                    NT
                  </span>
                </div>
                <p className="text-[12.5px] tracking-[0.04em] text-[#5E484C]">
                  {settings.studioSubtitle}
                </p>
              </div>

              <h1 className="font-display font-medium text-[#2B1B1E] text-[clamp(2.6rem,4.8vw,4.25rem)] leading-[1.03] tracking-[-0.02em] text-balance mb-5">
                {isThreePartHeadline ? (
                  <>
                    <span>{headlineParts[0].trim()}.</span>
                    <br />
                    <span>{headlineParts[1].trim()}.</span>
                    <br />
                    <span className="italic font-normal text-[#6D2433]">
                      {headlineParts[2].trim()}.
                    </span>
                  </>
                ) : (
                  settings.heroHeadline
                )}
              </h1>

              <p className="text-[15.5px] leading-[1.7] text-[#5A4448] max-w-[52ch] mb-8">
                {settings.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartQuiz}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6D2433] text-white text-sm font-medium rounded-lg hover:bg-[#561B27] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Find Your Nail Personality
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#gallery"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 bg-white/90 border border-[#DFCEC9] text-[#2B1B1E] text-sm font-medium rounded-lg hover:border-[#6D2433] hover:text-[#6D2433] transition-colors whitespace-nowrap shrink-0"
                >
                  View Real Work
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right showcase arch frame — authentic uploaded photography or clean neutral placeholder */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative w-full aspect-[4/5] max-h-[490px] rounded-t-[160px] rounded-b-2xl border border-[#DFC9C5] bg-[#FCF9F7] overflow-hidden group shadow-sm">
                {hasAuthenticHeroPhoto && heroMedia ? (
                  <button
                    type="button"
                    onClick={() => heroDesign && onOpenDesign(heroDesign)}
                    className="relative w-full h-full block text-left cursor-pointer"
                  >
                    <img
                      src={heroMedia.dataUrl}
                      alt={heroDesign?.photoAlt || heroDesign?.title || 'Authentic nail work by Nails by Tee'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#241317]/80 via-[#241317]/35 to-transparent p-6">
                      <p className="text-[12px] text-white/85 mb-1">
                        Original Studio Work
                        {heroDesign ? ` · ${heroDesign.shape} · ${heroDesign.length}` : ''}
                      </p>
                      {heroDesign && (
                        <p className="font-display text-2xl text-white leading-tight">
                          {heroDesign.title}
                        </p>
                      )}
                    </div>
                  </button>
                ) : (
                  <StudioPlaceholder
                    title={heroDesign ? heroDesign.title : settings.brandName}
                    subtitle="Authentic studio nail photography will be showcased here once you upload your real work."
                    swatches={heroDesign?.swatchHexes || ['#F5E4E3', '#E3C3C6', '#D8C2B5', '#6D2433']}
                    arch
                    isOwner={isOwner}
                    onUploadClick={() => onUploadHeroPhoto(heroDesign || undefined)}
                    className="w-full h-full"
                  />
                )}

                {hasAuthenticHeroPhoto && isOwner && (
                  <button
                    type="button"
                    onClick={() => onUploadHeroPhoto(heroDesign || undefined)}
                    className="absolute top-5 right-5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 text-[#6D2433] text-xs font-medium rounded-md border border-[#E6D6D3] hover:bg-[#6D2433] hover:text-white transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Replace photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delicate boutique marquee divider */}
      <div
        aria-hidden="true"
        className="border-y border-[#E6D6D3] bg-white py-3 overflow-hidden"
      >
        <div className="animate-marquee text-[12.5px] tracking-[0.06em] text-[#6B5558]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 shrink-0">
              {RIBBON_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-[#B98D95]">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Rich subtle burgundy contrast band inspired by boutique studio aesthetic */}
      <div className="bg-[#642230] text-[#FCF9F7] py-14 md:py-16">
        <div className="max-w-[820px] mx-auto px-5 md:px-8 text-center">
          <p className="text-[12px] tracking-[0.08em] text-[#F1D5D8] mb-3">
            Tee&apos;s Nails Studio
          </p>
          <h2 className="font-display text-[clamp(2rem,3.8vw,3.1rem)] font-medium leading-[1.12] text-white text-balance mb-4">
            Your Signature Nail Set Starts Here
          </h2>
          <p className="text-[15px] leading-[1.7] text-[#F4E6E7] max-w-[58ch] mx-auto mb-7">
            From soft everyday blush to rich wine statements, every set is hand-finished to match
            your personal taste, length, and mood — never generic templates or stock photos.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onStartQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FCF9F7] text-[#2B1B1E] text-sm font-medium rounded-lg hover:bg-[#F3E6E4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Take the Personality Quiz
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#pricing"
              className="inline-flex items-center gap-1.5 px-6 py-3 border border-[#E5BFC4]/60 text-white text-sm font-medium rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              See Our Services
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Clean 4-column studio principles strip */}
      <div className="bg-[#FCF9F7] border-b border-[#E6D6D3]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-9 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          <div>
            <p className="font-display text-xl text-[#2B1B1E] mb-1">100% Real Work</p>
            <p className="text-[13px] text-[#6B5558] leading-relaxed">
              Only original nail photographs uploaded directly by the studio.
            </p>
          </div>
          <div>
            <p className="font-display text-xl text-[#2B1B1E] mb-1">Tailored Sizing</p>
            <p className="text-[13px] text-[#6B5558] leading-relaxed">
              Hand-finished sets shaped to your exact measurements and length.
            </p>
          </div>
          <div>
            <p className="font-display text-xl text-[#2B1B1E] mb-1">Nationwide Delivery</p>
            <p className="text-[13px] text-[#6B5558] leading-relaxed">
              Carefully boxed in cushioned keepsake packaging and dispatched.
            </p>
          </div>
          <div>
            <p className="font-display text-xl text-[#2B1B1E] mb-1">Direct Consultation</p>
            <p className="text-[13px] text-[#6B5558] leading-relaxed">
              Personal colour notes, sizing checks, and booking via WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
