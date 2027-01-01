import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Globe2, Mail, MapPin, MessageCircle, Package } from 'lucide-react';
import type { StudioSettings } from '../types';
import { PUBLIC_CONTACT_EMAIL } from '../data/defaults';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface DeliveryBookingSectionProps {
  settings: StudioSettings;
  prefillMessage: string;
  onClearPrefill: () => void;
  isOwner: boolean;
  onOpenStudioSettings: () => void;
}

export function DeliveryBookingSection({
  settings,
  prefillMessage,
  onClearPrefill,
  isOwner,
  onOpenStudioSettings,
}: DeliveryBookingSectionProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [shippingTier, setShippingTier] = useState('Nigeria dispatch');
  const [message, setMessage] = useState(
    `Hello ${settings.brandName}, I'd love to order a nail set or book an appointment. Please share your next available slots and delivery options.`,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefillMessage) {
      setMessage(prefillMessage);
      onClearPrefill();
    }
  }, [prefillMessage, onClearPrefill]);

  const combinedMessage = [
    message.trim(),
    name.trim() ? `Name: ${name.trim()}` : null,
    `Delivery preference: ${shippingTier}`,
    city.trim() ? `City / Country: ${city.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, combinedMessage);
  const quickWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}, I'd like to place an order on WhatsApp.`,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(combinedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="delivery"
      className="bg-[#FCF9F7] border-t border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
              WhatsApp Ordering &amp; Shipping
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
              Easy WhatsApp ordering, delivered in Nigeria &amp; worldwide
            </h2>
            <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
              Every order starts with a quick WhatsApp message so Tee confirms your nail sizes,
              preferred delivery route, and finish details personally.
            </p>
          </div>

          {quickWaUrl && (
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Message Tee on WhatsApp
            </a>
          )}
        </div>

        {/* 4-step process row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 mb-12 border-b border-[#E6D6D3]">
          {[
            {
              step: '01',
              title: 'Pick your look',
              text: 'Take the Nail Personality Quiz, pick Nail of the Month, or upload inspo pictures.',
            },
            {
              step: '02',
              title: 'Confirm on WhatsApp',
              text: 'Send your favourite design, colour mood, and preferred budget directly to Tee.',
            },
            {
              step: '03',
              title: 'Share nail sizes',
              text: 'Send your mm measurements from our Sizing Guide or order a physical sizing kit.',
            },
            {
              step: '04',
              title: 'Crafted & shipped',
              text: `Typically crafted in ${settings.customLeadTime} and dispatched in Nigeria or abroad.`,
            },
          ].map((item) => (
            <div key={item.step}>
              <p className="text-[12px] text-[#6D2433] font-medium tabular-nums mb-2">
                {item.step}
              </p>
              <h3 className="font-display text-2xl font-medium text-[#2B1B1E] mb-1.5">
                {item.title}
              </h3>
              <p className="text-[13.5px] text-[#6B5558] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Nigeria Delivery + International Shipping + Zone list */}
          <div className="lg:col-span-7 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E6D6D3] p-6">
                <div className="flex items-center gap-2 text-[#6D2433] mb-2.5">
                  <MapPin className="w-4 h-4" />
                  <p className="text-[12px] tracking-[0.05em] font-medium">Within Nigeria</p>
                </div>
                <h3 className="font-display text-2xl font-medium text-[#2B1B1E] mb-2">
                  Lagos &amp; Nationwide States
                </h3>
                <p className="text-[13.5px] text-[#6B5558] leading-relaxed">
                  Lagos doorstep dispatch (Island &amp; Mainland) and tracked interstate delivery to
                  Abuja, Port Harcourt, Ibadan, Enugu, and all 36 states. Studio appointments &amp;
                  pickups available by booking.
                </p>
              </div>

              <div className="bg-[#F7ECEA] border border-[#E6D6D3] p-6">
                <div className="flex items-center gap-2 text-[#6D2433] mb-2.5">
                  <Globe2 className="w-4 h-4" />
                  <p className="text-[12px] tracking-[0.05em] font-medium">Worldwide Courier</p>
                </div>
                <h3 className="font-display text-2xl font-medium text-[#2B1B1E] mb-2">
                  International Shipping
                </h3>
                <p className="text-[13.5px] text-[#5A4448] leading-relaxed">
                  Press-on sets and sizing kits ship internationally to the UK, United States,
                  Canada, Europe, and worldwide via tracked courier in 5–10 working days after
                  crafting.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#6D2433]" />
                  <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                    Dispatch schedule &amp; zones
                  </h3>
                </div>
                <a
                  href="#sizing-guide"
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6D2433] hover:underline whitespace-nowrap shrink-0"
                >
                  Open Sizing Guide
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-white border border-[#E6D6D3] divide-y divide-[#EFE3E0]">
                {settings.deliveryZones.map((zone, idx) => (
                  <div
                    key={`${zone.region}-${idx}`}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6"
                  >
                    <div>
                      <p className="font-medium text-[15px] text-[#2B1B1E]">{zone.region}</p>
                      <p className="text-[13px] text-[#6B5558] mt-0.5">{zone.note}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-[13.5px] font-medium text-[#2B1B1E] tabular-nums">
                        {zone.fee}
                      </p>
                      <p className="text-[12px] text-[#8A7376]">{zone.eta}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[12.5px] text-[#6B5558] mt-3">{settings.freeDeliveryNote}.</p>
            </div>
          </div>

          {/* Right: WhatsApp booking box */}
          <div className="lg:col-span-5 bg-white border border-[#E6D6D3] p-6 sm:p-8 lg:sticky lg:top-24">
            <p className="text-[12px] tracking-[0.06em] text-[#6D2433] mb-1.5">
              Direct WhatsApp Ordering
            </p>
            <h3 className="font-display text-3xl font-medium text-[#2B1B1E] mb-2">
              Order or book with Tee
            </h3>
            <p className="text-[13.5px] text-[#6B5558] leading-relaxed mb-6">
              {settings.whatsappNumber
                ? 'Fill in your location and tap below to open WhatsApp with your message ready.'
                : isOwner
                  ? 'Add your WhatsApp number in Studio Manager → Studio & Delivery to activate one-tap WhatsApp links.'
                  : 'Copy your order note below or open WhatsApp once the studio contact number is published.'}
            </p>

            {!settings.whatsappNumber && isOwner && (
              <button
                type="button"
                onClick={onOpenStudioSettings}
                className="mb-5 w-full py-2.5 px-4 bg-[#F8EDEB] border border-[#6D2433]/35 text-[#6D2433] text-[13px] font-medium hover:bg-[#6D2433] hover:text-white transition-colors cursor-pointer"
              >
                Add studio WhatsApp number
              </button>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="book-name" className="block text-[12px] text-[#6B5558] mb-1.5">
                    Your name
                  </label>
                  <input
                    id="book-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="First name"
                    maxLength={60}
                    className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
                  />
                </div>
                <div>
                  <label htmlFor="book-city" className="block text-[12px] text-[#6B5558] mb-1.5">
                    City / Country
                  </label>
                  <input
                    id="book-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Lagos, Abuja, London"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] placeholder:text-[#A48F92] focus:outline-none focus:border-[#6D2433]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="book-shipping-tier" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Delivery option
                </label>
                <select
                  id="book-shipping-tier"
                  value={shippingTier}
                  onChange={(e) => setShippingTier(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433]"
                >
                  <option value="Lagos doorstep dispatch">Lagos doorstep dispatch</option>
                  <option value="Nigeria interstate delivery (Abuja, PH & states)">
                    Nigeria interstate delivery (Abuja, PH &amp; states)
                  </option>
                  <option value="International shipping (UK, US, Canada, Europe)">
                    International shipping (UK, US, Canada, Europe)
                  </option>
                  <option value="Studio collection / In-studio appointment">
                    Studio collection / In-studio appointment
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="book-message" className="block text-[12px] text-[#6B5558] mb-1.5">
                  Booking or order message
                </label>
                <textarea
                  id="book-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={600}
                  className="w-full px-3.5 py-2.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm text-[#2B1B1E] focus:outline-none focus:border-[#6D2433] resize-none leading-relaxed"
                />
              </div>

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Booking message copied' : 'Copy booking message'}
                </button>
              )}

              {waUrl && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#DFCEC9] text-[13px] font-medium text-[#5A4448] hover:border-[#6D2433] hover:text-[#6D2433] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy message instead'}
                </button>
              )}

              <p className="pt-2 border-t border-[#EFE3E0] text-[12.5px] text-[#6B5558] flex items-center justify-center gap-1.5 flex-wrap">
                <Mail className="w-3.5 h-3.5 text-[#6D2433]" />
                <span>Or email us:</span>
                <a
                  href={`mailto:${PUBLIC_CONTACT_EMAIL}`}
                  className="font-medium text-[#2B1B1E] hover:text-[#6D2433] transition-colors"
                >
                  {PUBLIC_CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
