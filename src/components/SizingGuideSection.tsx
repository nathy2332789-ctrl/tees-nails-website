import { useState } from 'react';
import { ArrowRight, Check, Ruler } from 'lucide-react';
import type { StudioSettings } from '../types';

interface SizingGuideSectionProps {
  settings: StudioSettings;
  onUseSizesInBooking: (prefillMessage: string) => void;
}

const STANDARD_SIZES = [
  {
    code: 'XS',
    label: 'Extra Small',
    tips: '3 · 6 · 5 · 7 · 9',
    mms: ['14mm', '11mm', '12mm', '10mm', '8mm'],
  },
  {
    code: 'S',
    label: 'Small',
    tips: '2 · 5 · 4 · 6 · 9',
    mms: ['15mm', '12mm', '13mm', '11mm', '8mm'],
  },
  {
    code: 'M',
    label: 'Medium',
    tips: '1 · 5 · 4 · 6 · 8',
    mms: ['16mm', '12mm', '13mm', '11mm', '9mm'],
  },
  {
    code: 'L',
    label: 'Large',
    tips: '0 · 4 · 3 · 5 · 7',
    mms: ['18mm', '13mm', '14mm', '12mm', '10mm'],
  },
];

const FINGER_NAMES = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'] as const;

function mmToTipNumber(mm: number): string {
  if (mm >= 17.5) return '0';
  if (mm >= 16) return '1';
  if (mm >= 15) return '2';
  if (mm >= 14) return '3';
  if (mm >= 13) return '4';
  if (mm >= 12) return '5';
  if (mm >= 11) return '6';
  if (mm >= 10) return '7';
  if (mm >= 9) return '8';
  return '9';
}

export function SizingGuideSection({ settings, onUseSizesInBooking }: SizingGuideSectionProps) {
  const [selectedPreset, setSelectedPreset] = useState<'XS' | 'S' | 'M' | 'L' | 'Custom'>('M');
  const [customWidths, setCustomWidths] = useState<number[]>([16, 12, 13, 11, 9]);

  const activePreset = STANDARD_SIZES.find((s) => s.code === selectedPreset);
  const customTipCode = customWidths.map(mmToTipNumber).join(' · ');

  const handleSendSizes = () => {
    const summary =
      selectedPreset === 'Custom'
        ? `Custom nail measurements (Thumb to Pinky): ${customWidths.map((w) => `${w}mm`).join(', ')} (approx tips ${customTipCode})`
        : `Press-on size ${selectedPreset} (${activePreset?.label}, tip numbers ${activePreset?.tips})`;

    onUseSizesInBooking(
      `Hello ${settings.brandName}, here are my nail measurements for my order:\n• ${summary}\nPlease confirm if we need any extra checks before crafting.`,
    );
  };

  return (
    <section
      id="sizing-guide"
      className="bg-[#F7F1EE] border-t border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="max-w-xl mb-10 md:mb-12">
          <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
            Press-On Sizing Guide
          </p>
          <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
            Measure once for a seamless studio fit
          </h2>
          <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
            Follow this quick visual guide to measure your natural fingernails or toenails in
            millimetres so your press-on set sits flush from cuticle to sidewall.
          </p>
        </div>

        {/* Visual Measuring Diagrams + 3 Clear Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
          {/* Architectural SVG Diagrams (zero fake hands / zero AI nail images) */}
          <div className="lg:col-span-6 bg-white border border-[#E6D6D3] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-[12px] tracking-[0.05em] text-[#6D2433] mb-4">
                Visual Measurement Diagram
              </p>

              {/* Diagram 1: Tape across widest curve + mm ruler */}
              <div className="bg-[#FCF9F7] border border-[#EFE3E0] p-5 mb-5">
                <svg
                  viewBox="0 0 420 200"
                  role="img"
                  aria-label="Diagram showing clear tape placed across the widest part of a nail bed and measured on a millimetre ruler"
                  className="w-full h-auto"
                >
                  {/* Nail outline (clean architectural vector) */}
                  <path
                    d="M150,118 L150,62 C150,30 180,18 210,18 C240,18 270,30 270,62 L270,118 C270,124 264,128 258,128 L162,128 C156,128 150,124 150,118 Z"
                    fill="#F7ECEA"
                    stroke="#6D2433"
                    strokeWidth="1.5"
                  />
                  {/* Cuticle curve accent */}
                  <path
                    d="M158,112 C175,123 245,123 262,112"
                    fill="none"
                    stroke="#C7A6AA"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  {/* Clear tape strip across widest point */}
                  <rect
                    x="118"
                    y="62"
                    width="184"
                    height="24"
                    rx="2"
                    fill="#FFFFFF"
                    fillOpacity="0.82"
                    stroke="#9B7F83"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  {/* Pen marks at left & right nail sidewalls */}
                  <line x1="150" y1="58" x2="150" y2="90" stroke="#6D2433" strokeWidth="2.4" />
                  <line x1="270" y1="58" x2="270" y2="90" stroke="#6D2433" strokeWidth="2.4" />
                  {/* Measurement arrow */}
                  <line x1="154" y1="74" x2="266" y2="74" stroke="#6D2433" strokeWidth="1.4" />
                  <polygon points="154,74 161,70 161,78" fill="#6D2433" />
                  <polygon points="266,74 259,70 259,78" fill="#6D2433" />

                  {/* Labels */}
                  <text x="210" y="13" textAnchor="middle" fill="#6B5558" fontSize="10" fontFamily="sans-serif">
                    Widest part of nail bed (sidewall to sidewall)
                  </text>
                  <text x="82" y="77" textAnchor="middle" fill="#6B5558" fontSize="10" fontFamily="sans-serif">
                    Clear tape
                  </text>

                  {/* Millimetre ruler below */}
                  <rect x="60" y="150" width="300" height="32" fill="#FFFDFC" stroke="#DFCEC9" strokeWidth="1.2" />
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((mm) => {
                    const x = 75 + mm * 15;
                    const tall = mm % 5 === 0 ? 13 : 8;
                    return (
                      <g key={mm}>
                        <line x1={x} y1="150" x2={x} y2={150 + tall} stroke="#5A4448" strokeWidth="1" />
                        {mm % 5 === 0 && (
                          <text
                            x={x}
                            y="175"
                            textAnchor="middle"
                            fill="#5A4448"
                            fontSize="9.5"
                            fontFamily="sans-serif"
                          >
                            {mm}mm
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {/* Highlighted measured span */}
                  <line x1="75" y1="146" x2="270" y2="146" stroke="#6D2433" strokeWidth="2.5" />
                </svg>
              </div>

              {/* Diagram 2: Cross-section fit comparison */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-[#FCF9F7] border border-[#EFE3E0] p-3">
                  <svg viewBox="0 0 90 42" className="w-full h-9 mb-1.5" aria-hidden="true">
                    <path d="M22,30 Q45,14 68,30" fill="none" stroke="#C8B2B5" strokeWidth="3" />
                    <path d="M12,28 Q45,6 78,28" fill="none" stroke="#8D1D2C" strokeWidth="2" strokeDasharray="3 2" />
                  </svg>
                  <p className="text-[11.5px] font-medium text-[#2B1B1E]">Too wide</p>
                  <p className="text-[11px] text-[#7A6266]">Touches skin</p>
                </div>
                <div className="bg-[#F8EDEB] border border-[#6D2433]/40 p-3">
                  <svg viewBox="0 0 90 42" className="w-full h-9 mb-1.5" aria-hidden="true">
                    <path d="M20,30 Q45,12 70,30" fill="none" stroke="#C8B2B5" strokeWidth="3" />
                    <path d="M20,27 Q45,9 70,27" fill="none" stroke="#6D2433" strokeWidth="2.2" />
                  </svg>
                  <p className="text-[11.5px] font-medium text-[#6D2433]">Ideal fit</p>
                  <p className="text-[11px] text-[#5A4448]">Edge to edge</p>
                </div>
                <div className="bg-[#FCF9F7] border border-[#EFE3E0] p-3">
                  <svg viewBox="0 0 90 42" className="w-full h-9 mb-1.5" aria-hidden="true">
                    <path d="M18,30 Q45,12 72,30" fill="none" stroke="#C8B2B5" strokeWidth="3" />
                    <path d="M28,26 Q45,14 62,26" fill="none" stroke="#8D1D2C" strokeWidth="2" strokeDasharray="3 2" />
                  </svg>
                  <p className="text-[11.5px] font-medium text-[#2B1B1E]">Too narrow</p>
                  <p className="text-[11px] text-[#7A6266]">Leaves gaps</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Steps + Toe nail sizing tips */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border border-[#E6D6D3] p-6 space-y-5">
              <div className="flex items-start gap-4">
                <span className="w-7 h-7 bg-[#F8EDEB] border border-[#E6D6D3] text-[#6D2433] text-xs font-medium flex items-center justify-center shrink-0 tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-[#2B1B1E] mb-1">
                    Press clear tape flat across your nail
                  </h3>
                  <p className="text-[13.5px] text-[#6B5558] leading-relaxed">
                    Smooth a piece of clear tape over the widest curve of your natural nail (never
                    flatten the nail bed artificially) and mark both outer edges with a pen.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#EFE3E0]">
                <span className="w-7 h-7 bg-[#F8EDEB] border border-[#E6D6D3] text-[#6D2433] text-xs font-medium flex items-center justify-center shrink-0 tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-[#2B1B1E] mb-1">
                    Measure both hands &amp; toe nails in mm
                  </h3>
                  <p className="text-[13.5px] text-[#6B5558] leading-relaxed">
                    Stick the tape flat against a millimetre ruler from the 0mm line. Note left and
                    right hands separately—it is completely normal for dominant hands to be 1mm wider.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#EFE3E0]">
                <span className="w-7 h-7 bg-[#F8EDEB] border border-[#E6D6D3] text-[#6D2433] text-xs font-medium flex items-center justify-center shrink-0 tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="text-[15px] font-medium text-[#2B1B1E] mb-1">
                    Between sizes or ordering custom art?
                  </h3>
                  <p className="text-[13.5px] text-[#6B5558] leading-relaxed">
                    Always round <strong>up</strong> by 1mm so you can gently file the sides if
                    needed. Ordering toe nails? Measure your big toe and second toe first, or request
                    a physical studio sizing kit.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Size Finder Card */}
            <div className="bg-white border border-[#E6D6D3] p-6">
              <div className="flex items-center gap-2 mb-3">
                <Ruler className="w-4 h-4 text-[#6D2433]" />
                <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                  Interactive size selector
                </h3>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {(['XS', 'S', 'M', 'L', 'Custom'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSelectedPreset(preset)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedPreset === preset
                        ? 'bg-[#6D2433] border-[#6D2433] text-white'
                        : 'bg-[#FCF9F7] border-[#DFCEC9] text-[#2B1B1E] hover:border-[#6D2433]'
                    }`}
                  >
                    {preset === 'Custom' ? 'Custom mm' : `Size ${preset}`}
                  </button>
                ))}
              </div>

              {selectedPreset === 'Custom' ? (
                <div className="space-y-3">
                  <p className="text-[12.5px] text-[#6B5558]">
                    Adjust each finger width (mm) from Thumb to Pinky:
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {FINGER_NAMES.map((finger, idx) => (
                      <div key={finger}>
                        <label
                          htmlFor={`size-mm-${finger}`}
                          className="block text-[11px] text-[#6B5558] mb-1 truncate"
                        >
                          {finger}
                        </label>
                        <input
                          id={`size-mm-${finger}`}
                          type="number"
                          min={7}
                          max={20}
                          step={0.5}
                          value={customWidths[idx]}
                          onChange={(e) => {
                            const val = Math.min(20, Math.max(7, Number(e.target.value) || 7));
                            setCustomWidths((prev) => prev.map((v, i) => (i === idx ? val : v)));
                          }}
                          className="w-full px-2 py-1.5 bg-[#FCF9F7] border border-[#DFCEC9] text-xs tabular-nums focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-[12.5px] text-[#2B1B1E] bg-[#F8EDEB] border border-[#E6D6D3] px-3.5 py-2.5 tabular-nums">
                    Recommended studio tip numbers: <strong>{customTipCode}</strong>
                  </p>
                </div>
              ) : (
                <div className="bg-[#FCF9F7] border border-[#EFE3E0] p-4 mb-1">
                  <div className="flex items-center justify-between text-xs text-[#6B5558] mb-2">
                    <span>{activePreset?.label} Standard Fit</span>
                    <span className="tabular-nums font-medium text-[#6D2433]">
                      Tips: {activePreset?.tips}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {FINGER_NAMES.map((finger, idx) => (
                      <div key={finger} className="bg-white border border-[#E6D6D3] py-2 px-1">
                        <p className="text-[10.5px] text-[#8A7376]">{finger}</p>
                        <p className="text-xs font-medium text-[#2B1B1E] tabular-nums">
                          {activePreset?.mms[idx]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSendSizes}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#2B1B1E] text-white text-xs font-medium hover:bg-[#6D2433] transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Include this size in WhatsApp booking
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Standard Reference Table */}
        <div className="bg-white border border-[#E6D6D3] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-[#E6D6D3] bg-[#FCF9F7] text-[12px] text-[#6B5558]">
                <th className="py-3.5 px-5 font-medium">Studio Size</th>
                <th className="py-3.5 px-4 font-medium">Tip Numbers</th>
                <th className="py-3.5 px-4 font-medium">Thumb</th>
                <th className="py-3.5 px-4 font-medium">Index</th>
                <th className="py-3.5 px-4 font-medium">Middle</th>
                <th className="py-3.5 px-4 font-medium">Ring</th>
                <th className="py-3.5 px-5 font-medium">Pinky</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE3E0] text-[13.5px] text-[#2B1B1E]">
              {STANDARD_SIZES.map((row) => (
                <tr key={row.code} className="hover:bg-[#FCF9F7] transition-colors">
                  <td className="py-3.5 px-5 font-medium">
                    {row.code} <span className="text-[#7A6266] font-normal">({row.label})</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#6D2433] font-medium tabular-nums">{row.tips}</td>
                  {row.mms.map((mm, idx) => (
                    <td key={`${row.code}-${idx}`} className="py-3.5 px-4 tabular-nums text-[#5A4448]">
                      {mm}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
