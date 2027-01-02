import { Instagram, Mail, MessageCircle } from 'lucide-react';
import type { StudioSettings } from '../types';
import { PUBLIC_CONTACT_EMAIL } from '../data/defaults';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface FooterProps {
  settings: StudioSettings;
  isOwner: boolean;
  onOpenStudio: () => void;
}

export function Footer({ settings, isOwner, onOpenStudio }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}, I'd love to inquire about a custom nail set.`,
  );
  const igHandle = settings.instagramHandle.replace(/^@/, '').trim();

  return (
    <footer className="bg-[#FCF9F7] border-t border-[#E6D6D3] py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#EFE3E0]">
          <div className="md:col-span-5">
            <p className="font-display text-3xl text-[#2B1B1E] mb-2">{settings.brandName}</p>
            <p className="text-[13.5px] text-[#6B5558] leading-relaxed max-w-[40ch] mb-4">
              {settings.studioSubtitle}. Every nail photograph featured in our gallery is authentic
              original work created in the studio.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13px] text-[#5A4448]">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#6D2433] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}
              {igHandle && (
                <a
                  href={`https://instagram.com/${igHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#6D2433] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  @{igHandle}
                </a>
              )}
              <a
                href={`mailto:${PUBLIC_CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 hover:text-[#6D2433] transition-colors"
              >
                <Mail className="w-4 h-4" />
                {PUBLIC_CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[12px] text-[#8A7376] mb-3">Explore</p>
            <ul className="space-y-2.5 text-[13.5px] text-[#5A4448]">
              <li><a href="#quiz" className="hover:text-[#6D2433] transition-colors">Nail Personality Quiz</a></li>
              <li><a href="#gallery" className="hover:text-[#6D2433] transition-colors">Portfolio Gallery</a></li>
              <li><a href="#collections" className="hover:text-[#6D2433] transition-colors">Nail of the Month &amp; Collections</a></li>
              <li><a href="#reviews" className="hover:text-[#6D2433] transition-colors">Client Reviews</a></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[12px] text-[#8A7376] mb-3">Orders &amp; Care</p>
            <ul className="space-y-2.5 text-[13.5px] text-[#5A4448]">
              <li><a href="#pricing" className="hover:text-[#6D2433] transition-colors">Pricing &amp; Custom Orders</a></li>
              <li><a href="#sizing-guide" className="hover:text-[#6D2433] transition-colors">Press-On Sizing Guide</a></li>
              <li><a href="#aftercare" className="hover:text-[#6D2433] transition-colors">Aftercare Instructions</a></li>
              <li><a href="#delivery" className="hover:text-[#6D2433] transition-colors">Nigeria &amp; International Shipping</a></li>
              {isOwner && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="hover:text-[#6D2433] transition-colors cursor-pointer"
                  >
                    Owner Studio Manager
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#8A7376]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>{settings.locationLabel}</p>
        </div>
      </div>
    </footer>
  );
}
