import { useState } from 'react';
import { Archive, Droplets, Hand, Sparkles } from 'lucide-react';

type AftercareKey = 'application' | 'removal' | 'storage' | 'maintenance';

interface AftercareTab {
  key: AftercareKey;
  label: string;
  headline: string;
  summary: string;
  steps: { title: string; detail: string }[];
  tip: string;
}

const AFTERCARE_TABS: AftercareTab[] = [
  {
    key: 'application',
    label: 'Application',
    headline: 'How to apply your press-on set cleanly',
    summary:
      'Good prep makes all the difference. Set aside 10 quiet minutes with dry hands before applying.',
    steps: [
      {
        title: 'Prep & push back cuticles',
        detail:
          'Gently push back your cuticles with the wooden stick included in your studio prep kit and lightly buff off natural shine.',
      },
      {
        title: 'Cleanse with alcohol wipe',
        detail:
          'Wipe every nail bed thoroughly with the alcohol pad to remove oils and dust, then let nails dry completely.',
      },
      {
        title: 'Choose tabs or nail glue',
        detail:
          'Use adhesive tabs for 1–3 day weekend events (easiest reuse), or apply a thin layer of nail glue for 1–2+ weeks of wear.',
      },
      {
        title: 'Press at a 45° angle',
        detail:
          'Align the base against your cuticle line, press down firmly for 25–30 seconds from centre outward to avoid air bubbles, and avoid water for 1–2 hours.',
      },
    ],
    tip: 'Apply right before bed when you are done washing hands—your adhesive sets strongest overnight.',
  },
  {
    key: 'removal',
    label: 'Removal',
    headline: 'Gentle, damage-free removal',
    summary:
      'Never pull, bite, or force a press-on nail off—protect your natural nail plate so every future set sits smoothly.',
    steps: [
      {
        title: 'Prepare a warm oil soak',
        detail:
          'Fill a bowl with warm water, a few drops of liquid soap, and cuticle oil or olive oil.',
      },
      {
        title: 'Soak for 10–15 minutes',
        detail:
          'Let your fingers or toes relax in the warm mix until the edges of the press-ons naturally begin to loosen.',
      },
      {
        title: 'Lift slowly from the sides',
        detail:
          'Use your wooden cuticle stick to ease gently under the sidewalls. If you feel resistance, soak another 5 minutes.',
      },
      {
        title: 'Nourish natural nails',
        detail:
          'Massage cuticle oil and hand cream into your natural nails and skin once all ten nails are off.',
      },
    ],
    tip: 'If you wore adhesive tabs, roll the soft gel tab off the back of each press-on right away so they are ready for next time.',
  },
  {
    key: 'storage',
    label: 'Storage',
    headline: 'Keeping your custom set reusable',
    summary:
      'Hand-painted press-on sets are designed to be worn again when cleaned and stored properly.',
    steps: [
      {
        title: 'Clear away old adhesive',
        detail:
          'Gently buff away any dried glue bumps underneath the nail with a fine buffer—never soak the press-ons in acetone.',
      },
      {
        title: 'Wipe with a dry lint-free cloth',
        detail:
          'Remove oils or water droplets from the top gloss and underside so the finish stays bright.',
      },
      {
        title: 'Return in order to your studio box',
        detail:
          'Place all ten nails (or toe nails) back in Thumb-to-Pinky order inside your Tee’s Nails Studio keepsake box.',
      },
      {
        title: 'Store cool & out of sun',
        detail:
          'Keep your box in a dry drawer away from direct heat, steam, or harsh sunlight to preserve colour depth.',
      },
    ],
    tip: 'Avoid pure acetone cleaners on custom press-ons, as acetone melts sculpted gel finishes and topcoats.',
  },
  {
    key: 'maintenance',
    label: 'Maintenance',
    headline: 'Everyday care while wearing your set',
    summary:
      'A few easy daily habits keep glossy topcoats, fine French tips, and toe sets looking fresh.',
    steps: [
      {
        title: 'Wear gloves for chores',
        detail:
          'Pop on household gloves when washing dishes, doing laundry, or handling harsh cleaning products.',
      },
      {
        title: 'Treat nails as jewels, not tools',
        detail:
          'Use the pads of your fingers—or a spoon/key—to open soda cans, parcel tape, or tight clasps.',
      },
      {
        title: 'Hydrate cuticles daily',
        detail:
          'Apply cuticle oil every evening around your nail folds to keep your manicure looking freshly done.',
      },
      {
        title: 'Carry a mini touch-up kit',
        detail:
          'Keep spare sticky tabs or travel nail glue in your handbag when travelling or attending out-of-town events.',
      },
    ],
    tip: 'For toe nail sets, avoid tight pointed closed shoes on the very first day while glue cures completely.',
  },
];

function getTabIcon(key: AftercareKey) {
  switch (key) {
    case 'application':
      return Sparkles;
    case 'removal':
      return Droplets;
    case 'storage':
      return Archive;
    case 'maintenance':
      return Hand;
  }
}

export function AftercareSection() {
  const [activeKey, setActiveKey] = useState<AftercareKey>('application');
  const activeTab = AFTERCARE_TABS.find((t) => t.key === activeKey) || AFTERCARE_TABS[0];

  return (
    <section
      id="aftercare"
      className="bg-[#FCF9F7] border-t border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
              Studio Care Guide
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] mb-2">
              Simple aftercare for lasting wear
            </h2>
            <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
              Follow these four gentle routines to protect your natural nails and reuse your
              handcrafted sets whenever the mood strikes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Nail aftercare topics"
            className="flex flex-wrap gap-2"
          >
            {AFTERCARE_TABS.map((tab) => {
              const Icon = getTabIcon(tab.key);
              const active = tab.key === activeKey;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveKey(tab.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#6D2433] border-[#6D2433] text-white'
                      : 'bg-white border-[#DFCEC9] text-[#5A4448] hover:border-[#6D2433] hover:text-[#6D2433]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E6D6D3] p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h3 className="font-display text-3xl font-medium text-[#2B1B1E] mb-2">
              {activeTab.headline}
            </h3>
            <p className="text-[14.5px] text-[#6B5558] leading-relaxed">
              {activeTab.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-[#EFE3E0]">
            {activeTab.steps.map((step, idx) => (
              <div key={step.title} className="bg-[#FCF9F7] border border-[#EFE3E0] p-5">
                <p className="text-[12px] font-medium text-[#6D2433] tabular-nums mb-2">
                  0{idx + 1}
                </p>
                <h4 className="font-display text-xl font-medium text-[#2B1B1E] mb-1.5">
                  {step.title}
                </h4>
                <p className="text-[13.5px] text-[#6B5558] leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[13.5px] text-[#5A4448]">
              <span className="font-medium text-[#6D2433]">Studio tip:</span> {activeTab.tip}
            </p>
            <a
              href="#delivery"
              className="text-[13px] font-medium text-[#6D2433] hover:underline whitespace-nowrap shrink-0"
            >
              Ask Tee on WhatsApp →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
