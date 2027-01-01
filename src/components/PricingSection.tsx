import { type ChangeEvent, useMemo, useState } from 'react';
import { Check, Copy, ImagePlus, MessageCircle, X } from 'lucide-react';
import type {
  NailLength,
  NailShape,
  ServiceCategory,
  ServiceItem,
  SetPlacement,
  StudioSettings,
} from '../types';
import { COLOR_OPTIONS, NAIL_LENGTHS, NAIL_SHAPES } from '../data/defaults';
import { compressStudioPhoto } from '../lib/imageUtils';
import { buildCustomOrderMessage, buildWhatsAppUrl, formatPrice } from '../lib/whatsapp';

interface PricingSectionProps {
  services: ServiceItem[];
  settings: StudioSettings;
  onJumpToBooking: (prefillMessage: string) => void;
}

interface InspirationPreview {
  id: string;
  name: string;
  dataUrl: string;
}

const CATEGORIES: ServiceCategory[] = [
  'Press-On Sets',
  'Toe Nails & Pedicure',
  'Studio Services',
  'Custom Add-Ons',
];

const PLACEMENT_OPTIONS: SetPlacement[] = [
  'Fingernails',
  'Toe Nails',
  'Finger & Toe Matching Set',
];

export function PricingSection({ services, settings, onJumpToBooking }: PricingSectionProps) {
  const pressOnOptions = useMemo(
    () =>
      services.filter(
        (s) =>
          s.category === 'Press-On Sets' ||
          s.category === 'Toe Nails & Pedicure' ||
          s.category === 'Studio Services',
      ),
    [services],
  );

  const isNaira = settings.currencySymbol.trim() === '₦';
  const budgetPresets = useMemo(
    () =>
      isNaira
        ? [
            '₦10,000 – ₦15,000',
            '₦15,000 – ₦25,000',
            '₦25,000 – ₦40,000',
            '₦40,000+',
            'Flexible / Custom budget',
          ]
        : [
            `${settings.currencySymbol}25 – ${settings.currencySymbol}40`,
            `${settings.currencySymbol}40 – ${settings.currencySymbol}65`,
            `${settings.currencySymbol}65 – ${settings.currencySymbol}100`,
            `${settings.currencySymbol}100+`,
            'Flexible / Custom budget',
          ],
    [isNaira, settings.currencySymbol],
  );

  const [selectedServiceId, setSelectedServiceId] = useState<string>(pressOnOptions[0]?.id || '');
  const [placement, setPlacement] = useState<SetPlacement>('Fingernails');
  const [shape, setShape] = useState<NailShape>('Almond');
  const [length, setLength] = useState<NailLength>('Medium');
  const [palette, setPalette] = useState<string>(COLOR_OPTIONS[0]);
  const [customColorNote, setCustomColorNote] = useState('');
  const [budgetRange, setBudgetRange] = useState<string>(budgetPresets[1]);
  const [customBudget, setCustomBudget] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('Lagos / Nigeria dispatch');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [inspirationPhotos, setInspirationPhotos] = useState<InspirationPreview[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeBase =
    pressOnOptions.find((s) => s.id === selectedServiceId) || pressOnOptions[0] || null;

  const lengthUpcharge =
    placement === 'Toe Nails'
      ? 0
      : isNaira
        ? length === 'Long'
          ? 3000
          : length === 'Extra Long'
            ? 5000
            : 0
        : length === 'Long'
          ? 6
          : length === 'Extra Long'
            ? 12
            : 0;
  const estimate = (activeBase?.price || 0) + lengthUpcharge;

  const resolvedPalette =
    palette === 'Custom shade'
      ? customColorNote.trim() || 'Custom shade (to share in chat)'
      : palette;
  const resolvedBudget =
    budgetRange === 'Flexible / Custom budget' && customBudget.trim()
      ? customBudget.trim()
      : budgetRange;

  const message = buildCustomOrderMessage(settings, {
    customerName,
    baseService: activeBase?.name || 'Custom nail set',
    placement,
    shape,
    length,
    palette: resolvedPalette,
    budget: resolvedBudget,
    deliveryOption,
    estimate,
    inspirationCount: inspirationPhotos.length,
    notes,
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

  const handleInspirationUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setPhotoError('');
    const remainingSlots = 3 - inspirationPhotos.length;
    if (remainingSlots <= 0) {
      setPhotoError('You can attach up to 3 inspiration pictures.');
      e.target.value = '';
      return;
    }

    setUploadingPhoto(true);
    try {
      const nextItems: InspirationPreview[] = [];
      for (const file of files.slice(0, remainingSlots)) {
        const compressed = await compressStudioPhoto(file);
        nextItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl: compressed.dataUrl,
        });
      }
      setInspirationPhotos((prev) => [...prev, ...nextItems]);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Could not load that image. Please use JPEG, PNG, or WebP.',
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  return (
    <section id="pricing" className="bg-[#FCF9F7] py-16 md:py-24 scroll-mt-16">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="max-w-xl mb-10 md:mb-12">
          <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
            Pricing &amp; Custom Orders
          </p>
          <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
            Transparent starting rates
          </h2>
          <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
            Every set is hand-finished to order. Share your inspiration pictures, preferred style,
            and budget below to receive a clear quote directly on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Editorial pricing menu */}
          <div className="lg:col-span-7 space-y-10">
            {CATEGORIES.map((category) => {
              const items = services
                .filter((s) => s.category === category)
                .sort((a, b) => a.sortOrder - b.sortOrder);
              if (items.length === 0) return null;

              return (
                <div key={category}>
                  <h3 className="font-display text-2xl font-medium text-[#2B1B1E] pb-3 border-b border-[#6D2433]/25">
                    {category}
                  </h3>
                  <div className="divide-y divide-[#E6D6D3]">
                    {items.map((item) => {
                      const isSelectable =
                        item.category === 'Press-On Sets' ||
                        item.category === 'Toe Nails & Pedicure' ||
                        item.category === 'Studio Services';
                      const isSelected = activeBase?.id === item.id;

                      return (
                        <div
                          key={item.id}
                          className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6"
                        >
                          <div className="max-w-[48ch]">
                            <p className="text-[15.5px] font-medium text-[#2B1B1E] mb-1">
                              {item.name}
                            </p>
                            <p className="text-[13.5px] text-[#6B5558] leading-relaxed">
                              {item.description}
                            </p>
                            {item.duration && (
                              <p className="text-[12px] text-[#8A7376] mt-1.5">{item.duration}</p>
                            )}
                          </div>
                          <div className="flex items-center sm:justify-end gap-4 shrink-0">
                            <span className="text-[15.5px] font-medium text-[#2B1B1E] tabular-nums whitespace-nowrap">
                              {item.isStartingPrice ? 'From ' : ''}
                              {formatPrice(item.price, settings.currencySymbol)}
                            </span>
                            {isSelectable && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedServiceId(item.id);
                                  if (item.category === 'Toe Nails & Pedicure') {
                                    const isCombo =
                                      item.name.toLowerCase().includes('combo') ||
                                      item.name.toLowerCase().includes('finger');
                                    setPlacement(isCombo ? 'Finger & Toe Matching Set' : 'Toe Nails');
                                    if (!isCombo) {
                                      setShape('Square');
                                      setLength('Short');
                                    }
                                  } else {
                                    setPlacement('Fingernails');
                                  }
                                  const builderEl = document.getElementById('custom-order-builder');
                                  if (builderEl && window.innerWidth < 1024) {
                                    builderEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                  }
                                }}
                                className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#6D2433] border-[#6D2433] text-white'
                                    : 'bg-white border-[#DFCEC9] text-[#2B1B1E] hover:border-[#6D2433] hover:text-[#6D2433]'
                                }`}
                              >
                                {isSelected ? 'Selected' : 'Book now'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Interactive Custom Order Builder */}
          <div
            id="custom-order-builder"
            className="lg:col-span-5 bg-white border border-[#E6D6D3] rounded-xl p-6 sm:p-8 lg:sticky lg:top-24"
          >
            <p className="text-[12px] tracking-[0.06em] text-[#6D2433] mb-1.5">
              Custom Order Builder
            </p>
            <h3 className="font-display text-3xl font-medium text-[#2B1B1E] mb-2">
              Design your custom set
            </h3>
            <p className="text-[13.5px] text-[#6B5558] leading-relaxed mb-6">
              Upload your inspiration pictures and choose your length, shape, colour, and budget to
              send a complete request on WhatsApp.
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="custom-name" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Your name (optional)
                </label>
                <input
                  id="custom-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="How should Tee address you?"
                  maxLength={60}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
                />
              </div>

              <div>
                <label htmlFor="custom-service" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Set or service type
                </label>
                <select
                  id="custom-service"
                  value={activeBase?.id || ''}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                >
                  {pressOnOptions.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.name} ({srv.isStartingPrice ? 'From ' : ''}
                      {formatPrice(srv.price, settings.currencySymbol)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-placement" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Fingers or toe nails
                  </label>
                  <select
                    id="custom-placement"
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value as SetPlacement)}
                    className="w-full px-3 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                  >
                    {PLACEMENT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-budget" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Preferred budget
                  </label>
                  <select
                    id="custom-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                  >
                    {budgetPresets.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {budgetRange === 'Flexible / Custom budget' && (
                <div>
                  <label htmlFor="custom-budget-input" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Your budget note
                  </label>
                  <input
                    id="custom-budget-input"
                    type="text"
                    value={customBudget}
                    onChange={(e) => setCustomBudget(e.target.value)}
                    placeholder={`e.g., Around ${settings.currencySymbol}22,000`}
                    maxLength={60}
                    className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-shape" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Shape
                  </label>
                  <select
                    id="custom-shape"
                    value={shape}
                    onChange={(e) => setShape(e.target.value as NailShape)}
                    className="w-full px-3 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                  >
                    {NAIL_SHAPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="custom-length" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Length
                  </label>
                  <select
                    id="custom-length"
                    value={length}
                    onChange={(e) => setLength(e.target.value as NailLength)}
                    className="w-full px-3 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                  >
                    {NAIL_LENGTHS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="custom-palette" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Preferred colour
                </label>
                <select
                  id="custom-palette"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Custom shade">Custom shade / describe</option>
                </select>
              </div>

              {palette === 'Custom shade' && (
                <div>
                  <label htmlFor="custom-color-note" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Describe your colour shade
                  </label>
                  <input
                    id="custom-color-note"
                    type="text"
                    value={customColorNote}
                    onChange={(e) => setCustomColorNote(e.target.value)}
                    placeholder="e.g., Sheer blush with fine burgundy French tip"
                    maxLength={90}
                    className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="custom-delivery"
                  className="block text-[12px] text-[#6B5558] mb-1.5"
                >
                  Delivery or appointment
                </label>
                <select
                  id="custom-delivery"
                  value={deliveryOption}
                  onChange={(e) => setDeliveryOption(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                >
                  <option value="Lagos / Nigeria dispatch">Lagos / Nigeria dispatch</option>
                  <option value="Abuja, PH & Other Nigerian states">Abuja, PH &amp; Other Nigerian states</option>
                  <option value="International shipping (UK, US, Canada, EU)">
                    International shipping (UK, US, Canada, EU)
                  </option>
                  <option value="In-studio appointment">In-studio appointment</option>
                  <option value="Studio collection">Studio collection</option>
                </select>
              </div>

              {/* Inspiration picture upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="block text-[12px] text-[#6B5558]">
                    Inspiration pictures (up to 3)
                  </span>
                  <span className="text-[11px] text-[#8A7376]">Optional</span>
                </div>

                <label className="flex items-center justify-center gap-2 w-full px-3.5 py-3 bg-[#FCF9F7] border border-dashed border-[#CDB8B4] hover:border-[#6D2433] text-[13px] font-medium text-[#5A4448] hover:text-[#6D2433] transition-colors cursor-pointer">
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {uploadingPhoto
                      ? 'Preparing photo...'
                      : inspirationPhotos.length >= 3
                        ? 'Maximum 3 photos attached'
                        : 'Upload inspiration picture'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingPhoto || inspirationPhotos.length >= 3}
                    onChange={handleInspirationUpload}
                    className="sr-only"
                  />
                </label>

                {photoError && (
                  <p className="text-[11.5px] text-[#8D1D2C] mt-1.5">{photoError}</p>
                )}

                {inspirationPhotos.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      {inspirationPhotos.map((item) => (
                        <div
                          key={item.id}
                          className="relative aspect-square border border-[#E6D6D3] bg-[#F3E6E4] overflow-hidden"
                        >
                          <img
                            src={item.dataUrl}
                            alt={`Custom inspiration: ${item.name}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() =>
                              setInspirationPhotos((prev) => prev.filter((p) => p.id !== item.id))
                            }
                            className="absolute top-1 right-1 w-5 h-5 bg-[#2B1B1E]/80 text-white flex items-center justify-center hover:bg-[#6D2433] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11.5px] text-[#6B5558] leading-snug">
                      Your order details pre-fill automatically. When WhatsApp opens, tap attach in
                      chat to drop {inspirationPhotos.length === 1 ? 'this photo' : 'these photos'} right to Tee.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="custom-notes" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Design notes or occasion
                </label>
                <textarea
                  id="custom-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share event date, nail size numbers, or specific finish details..."
                  maxLength={240}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433] resize-none"
                />
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E6D6D3]">
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-[13px] text-[#6B5558]">Estimated starting price</span>
                <span className="font-display text-3xl font-medium text-[#2B1B1E] tabular-nums">
                  {formatPrice(estimate, settings.currencySymbol)}
                </span>
              </div>
              <p className="text-[12px] text-[#8A7376] mb-5">
                Final total and delivery fee confirmed with Tee on WhatsApp.
              </p>

              <div className="space-y-2.5">
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send custom order on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onJumpToBooking(message)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue to WhatsApp booking
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#DFCEC9] text-[13px] font-medium text-[#5A4448] hover:border-[#6D2433] hover:text-[#6D2433] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied to clipboard' : 'Copy custom request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
