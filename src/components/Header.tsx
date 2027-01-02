import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  onBookClick: () => void;
  isOwner: boolean;
  onOpenStudio: () => void;
}

const DESKTOP_LINKS = [
  { href: '#quiz', label: 'Quiz' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#collections', label: 'Collections' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#delivery', label: 'Delivery' },
];

const MOBILE_LINKS = [
  { href: '#quiz', label: 'Personality Quiz' },
  { href: '#gallery', label: 'Portfolio Gallery' },
  { href: '#collections', label: 'Nail of the Month & Collections' },
  { href: '#pricing', label: 'Pricing & Custom Orders' },
  { href: '#sizing-guide', label: 'Sizing Guide' },
  { href: '#aftercare', label: 'Aftercare' },
  { href: '#reviews', label: 'Client Reviews' },
  { href: '#delivery', label: 'WhatsApp & Shipping' },
];

export function Header({ brandName, onBookClick, isOwner, onOpenStudio }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FCF9F7]/95 backdrop-blur-sm border-b border-[#E6D6D3]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-2xl md:text-[26px] font-medium tracking-tight text-[#2B1B1E] whitespace-nowrap shrink-0 hover:text-[#6D2433] transition-colors"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A4448]"
        >
          {DESKTOP_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#6D2433] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-px after:bg-[#6D2433] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="px-5 py-2.5 bg-[#6D2433] text-white text-[13px] font-medium tracking-[0.01em] hover:bg-[#561B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book on WhatsApp
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#2B1B1E] hover:text-[#6D2433] transition-colors cursor-pointer"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#FCF9F7] border-b border-[#E6D6D3] px-5 pt-2 pb-6 animate-fade-up max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#EFE3E0]">
            {MOBILE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-[15px] font-medium text-[#2B1B1E] hover:text-[#6D2433] transition-colors"
              >
                {item.label}
              </a>
            ))}
            {isOwner && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenStudio();
                }}
                className="py-3.5 text-left text-sm text-[#6B5558] hover:text-[#6D2433] transition-colors cursor-pointer"
              >
                Manage Studio
              </button>
            )}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onBookClick();
            }}
            className="mt-4 w-full py-3.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
          >
            Book on WhatsApp
          </button>
        </div>
      )}
    </header>
  );
}
