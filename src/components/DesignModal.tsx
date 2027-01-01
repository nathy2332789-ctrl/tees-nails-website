import { useEffect, useState } from 'react';
import { Check, Copy, Heart, MessageCircle, X } from 'lucide-react';
import type {
  DesignItem,
  DesignMediaItem,
  NailLength,
  NailShape,
  SetPlacement,
  StudioSettings,
} from '../types';
import { NAIL_LENGTHS, NAIL_SHAPES } from '../data/defaults';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { buildDesignInquiryMessage, buildWhatsAppUrl, formatPrice } from '../lib/whatsapp';
import { StudioPlaceholder } from './StudioPlaceholder';

interface DesignModalProps {
  design: DesignItem;
  collectionName: string;
  media: DesignMediaItem | null;
  settings: StudioSettings;
  personalityLabel?: string;
  isSaved: boolean;
  isOwner: boolean;
  onToggleSave: () => void;
  onClose: () => void;
  onOwnerUploadPhoto: () => void;
  onJumpToBooking: (prefillNotes: string) => void;
}

export function DesignModal({
  design,
  collectionName,
  media,
  settings,
  personalityLabel,
  isSaved,
  isOwner,
  onToggleSave,
  onClose,
  onOwnerUploadPhoto,
  onJumpToBooking,
}: DesignModalProps) {
  const isToeDefault =
    design.collectionId === 'col-toe-nails' ||
    design.title.toLowerCase().includes('toe');
  const isComboDefault = design.title.toLowerCase().includes('combo');

  const [selectedPlacement, setSelectedPlacement] = useState<SetPlacement>(
    isComboDefault
      ? 'Finger & Toe Matching Set'
      : isToeDefault
        ? 'Toe Nails'
        : 'Fingernails',
  );
  const [selectedShape, setSelectedShape] = useState<NailShape>(design.shape);
  const [selectedLength, setSelectedLength] = useState<NailLength>(design.length);
  const [customNotes, setCustomNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hasPhoto = Boolean(media && isSafeImageDataUrl(media.dataUrl));
  const message = buildDesignInquiryMessage(settings, {
    designTitle: design.title,
    price: design.price,
    shape: selectedShape,
    length: selectedLength,
    placement: selectedPlacement,
    personality: personalityLabel,
    notes: customNotes,
  });
  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={design.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231417]/60 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FCF9F7] border border-[#E6D6D3] shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close design details"
          className="absolute top-4 right-4 z-20 w-10 h-10 bg-white/95 border border-[#E6D6D3] text-[#2B1B1E] hover:text-[#6D2433] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Real photograph or clean neutral placeholder */}
        <div className="md:col-span-6 bg-[#F5ECE9] border-b md:border-b-0 md:border-r border-[#E6D6D3] min-h-[300px] md:min-h-[520px] flex">
          {hasPhoto && media ? (
            <img
              src={media.dataUrl}
              alt={design.photoAlt || design.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <StudioPlaceholder
              title={design.title}
              subtitle="Authentic studio photography will appear here once uploaded."
              swatches={design.swatchHexes}
              isOwner={isOwner}
              onUploadClick={onOwnerUploadPhoto}
              className="w-full h-full"
            />
          )}
        </div>

        {/* Right: Contiguous detail & WhatsApp booking module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
          <p className="text-[12px] tracking-[0.04em] text-[#7A6266] mb-1.5 pr-10">
            {collectionName} · {design.availability}
          </p>

          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2B1B1E] leading-tight mb-2 pr-8">
            {design.title}
          </h2>

          <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-[#E6D6D3]">
            <p className="text-xl font-medium text-[#2B1B1E] tabular-nums">
              {formatPrice(design.price, settings.currencySymbol)}
            </p>
            <button
              type="button"
              onClick={onToggleSave}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5A4448] hover:text-[#6D2433] transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4 text-[#6D2433]" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save look'}
            </button>
          </div>

          <p className="text-[14.5px] leading-relaxed text-[#4E3B3E] mb-4">{design.description}</p>
          {design.customNote && (
            <p className="text-[13px] text-[#6B5558] italic mb-5">{design.customNote}</p>
          )}

          {/* Palette & personality tags as clean unboxed text */}
          <div className="space-y-2 text-[13px] text-[#5A4448] pb-5 mb-5 border-b border-[#EFE3E0]">
            {design.colors.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[#8A7376] w-20 shrink-0">Palette</span>
                <span>{design.colors.join(' · ')}</span>
              </div>
            )}
            {design.aesthetics.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[#8A7376] w-20 shrink-0">Finish</span>
                <span>{design.aesthetics.join(' · ')}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-[#8A7376] w-20 shrink-0">Turnaround</span>
              <span>{settings.customLeadTime}</span>
            </div>
          </div>

          <div className="mb-3">
            <label
              htmlFor="modal-placement"
              className="block text-[12px] text-[#6B5558] mb-1.5"
            >
              Order for
            </label>
            <select
              id="modal-placement"
              value={selectedPlacement}
              onChange={(e) => setSelectedPlacement(e.target.value as SetPlacement)}
              className="w-full px-3 py-2.5 bg-white border border-[#DECBC7] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
            >
              <option value="Fingernails">Fingernails</option>
              <option value="Toe Nails">Toe Nails</option>
              <option value="Finger & Toe Matching Set">Finger &amp; Toe Matching Set</option>
            </select>
          </div>

          {/* Custom shape & length selection */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label
                htmlFor="modal-shape"
                className="block text-[12px] text-[#6B5558] mb-1.5"
              >
                Preferred shape
              </label>
              <select
                id="modal-shape"
                value={selectedShape}
                onChange={(e) => setSelectedShape(e.target.value as NailShape)}
                className="w-full px-3 py-2.5 bg-white border border-[#DECBC7] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
              >
                {NAIL_SHAPES.map((shape) => (
                  <option key={shape} value={shape}>
                    {shape}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="modal-length"
                className="block text-[12px] text-[#6B5558] mb-1.5"
              >
                Preferred length
              </label>
              <select
                id="modal-length"
                value={selectedLength}
                onChange={(e) => setSelectedLength(e.target.value as NailLength)}
                className="w-full px-3 py-2.5 bg-white border border-[#DECBC7] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
              >
                {NAIL_LENGTHS.map((len) => (
                  <option key={len} value={len}>
                    {len}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label
              htmlFor="modal-notes"
              className="block text-[12px] text-[#6B5558] mb-1.5"
            >
              Sizing or colour request (optional)
            </label>
            <input
              id="modal-notes"
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g., Soft matte finish, custom sizing needed"
              maxLength={180}
              className="w-full px-3.5 py-2.5 bg-white border border-[#DECBC7] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
            />
          </div>

          <div className="mt-auto space-y-2.5">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Order this look on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToBooking(message);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Prepare WhatsApp inquiry
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-[#DFCEC9] text-[13px] font-medium text-[#5A4448] hover:border-[#6D2433] hover:text-[#6D2433] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Inquiry message copied' : 'Copy inquiry message'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
