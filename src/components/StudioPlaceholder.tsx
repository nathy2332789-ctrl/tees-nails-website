import { Camera } from 'lucide-react';

interface StudioPlaceholderProps {
  title?: string;
  subtitle?: string;
  swatches?: string[];
  compact?: boolean;
  arch?: boolean;
  isOwner?: boolean;
  onUploadClick?: () => void;
  className?: string;
}

/**
 * Intentionally neutral architectural studio placeholder used strictly whenever
 * no authentic nail photograph has been uploaded by Tee. Never depicts fake nails
 * or artificial hands.
 */
export function StudioPlaceholder({
  title,
  subtitle = 'Original studio photo awaiting upload',
  swatches = ['#F3E6E4', '#E4CFC9', '#6D2433'],
  compact = false,
  arch = false,
  isOwner = false,
  onUploadClick,
  className = '',
}: StudioPlaceholderProps) {
  return (
    <div
      className={`studio-linen relative flex flex-col items-center justify-center text-center overflow-hidden select-none ${
        compact ? 'p-5' : 'p-7'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 border border-[#DCC8C4]/70 ${
          arch ? 'rounded-t-[148px] rounded-b-xl' : ''
        }`}
      />

      <div className="relative z-10 flex flex-col items-center max-w-[230px]">
        <div className="flex items-center gap-2 mb-4" aria-hidden="true">
          {swatches.slice(0, 4).map((hex, index) => (
            <span
              key={`${hex}-${index}`}
              className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-xs"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        <p className="font-display italic text-[17px] leading-snug text-[#5B4448] mb-1.5">
          {title ? title : 'Portfolio frame'}
        </p>
        <p className="text-[12px] leading-relaxed text-[#7A6266]">{subtitle}</p>

        {isOwner && onUploadClick && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUploadClick();
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 border border-[#D8C2BE] text-[#6D2433] text-xs font-medium hover:bg-[#6D2433] hover:text-white hover:border-[#6D2433] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            Upload real photo
          </button>
        )}
      </div>
    </div>
  );
}
