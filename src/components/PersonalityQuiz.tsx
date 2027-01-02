import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Heart, MessageCircle, RotateCcw } from 'lucide-react';
import type {
  CollectionItem,
  DesignItem,
  DesignMediaItem,
  QuizAnswers,
  SetPlacement,
  StudioSettings,
} from '../types';
import {
  EMPTY_QUIZ_ANSWERS,
  QUIZ_QUESTIONS,
  isQuizComplete,
  recommendDesigns,
  resolvePersonalityArchetype,
} from '../lib/quiz';
import { isSafeImageDataUrl } from '../lib/imageUtils';
import { buildDesignInquiryMessage, buildWhatsAppUrl, formatPrice } from '../lib/whatsapp';
import { StudioPlaceholder } from './StudioPlaceholder';

interface PersonalityQuizProps {
  designs: DesignItem[];
  collections: CollectionItem[];
  mediaMap: Record<string, DesignMediaItem>;
  settings: StudioSettings;
  answers: QuizAnswers;
  onChangeAnswers: (next: QuizAnswers) => void;
  savedIds: string[];
  onToggleSave: (designId: string) => void;
  onOpenDesign: (design: DesignItem, personalityTitle?: string) => void;
  onOpenBookingWithDesign: (design: DesignItem, personalityTitle?: string) => void;
  isOwner: boolean;
  onOwnerUploadPhoto: (design: DesignItem) => void;
}

export function PersonalityQuiz({
  designs,
  collections,
  mediaMap,
  settings,
  answers,
  onChangeAnswers,
  savedIds,
  onToggleSave,
  onOpenDesign,
  onOpenBookingWithDesign,
  isOwner,
  onOwnerUploadPhoto,
}: PersonalityQuizProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [showResults, setShowResults] = useState(() => isQuizComplete(answers));
  const [resultPlacement, setResultPlacement] = useState<SetPlacement>('Fingernails');

  const currentQuestion = QUIZ_QUESTIONS[stepIndex];
  const currentValue = answers[currentQuestion.key];
  const progressPercent = showResults
    ? 100
    : Math.round(((stepIndex + (currentValue ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);

  const archetype = resolvePersonalityArchetype(answers);
  const recommendations = showResults ? recommendDesigns(designs, answers) : [];

  const handleSelectOption = (value: string) => {
    const updated: QuizAnswers = {
      ...answers,
      [currentQuestion.key]: value,
    };
    onChangeAnswers(updated);

    if (stepIndex < QUIZ_QUESTIONS.length - 1) {
      window.setTimeout(() => {
        setStepIndex((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1));
      }, 170);
    } else if (isQuizComplete(updated)) {
      window.setTimeout(() => {
        setShowResults(true);
      }, 170);
    }
  };

  const handleRetake = () => {
    onChangeAnswers(EMPTY_QUIZ_ANSWERS);
    setStepIndex(0);
    setShowResults(false);
  };

  const handleRevealResults = () => {
    if (isQuizComplete(answers)) {
      setShowResults(true);
    }
  };

  const getCollectionName = (collectionId: string) =>
    collections.find((c) => c.id === collectionId)?.name || 'Signature';

  return (
    <section
      id="quiz"
      className="bg-[#F7F1EE] border-y border-[#E6D6D3] py-16 md:py-24 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-12">
          <div className="max-w-xl">
            <p className="text-[12px] tracking-[0.06em] text-[#6B5558] mb-2">
              Find Your Nail Personality
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#2B1B1E] text-balance">
              Six gentle questions to match your next set
            </h2>
          </div>

          {showResults && (
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D2433] border-b border-[#6D2433]/40 pb-0.5 hover:border-[#6D2433] transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake quiz
            </button>
          )}
        </div>

        {/* Hairline progress rail */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-[12px] text-[#6B5558] mb-2.5 tabular-nums">
            <span>
              {showResults
                ? 'Your personalised profile'
                : `Question ${stepIndex + 1} of ${QUIZ_QUESTIONS.length}`}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-[2px] bg-[#E3D3CF] overflow-hidden">
            <div
              className="h-full bg-[#6D2433] transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {!showResults ? (
          <div className="bg-white border border-[#E6D6D3] p-6 sm:p-8 md:p-11 animate-fade-up">
            {/* Step indicator tabs */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-6 mb-7 border-b border-[#EFE3E0] text-[13px]">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const answered = Boolean(answers[q.key]);
                const active = idx === stepIndex;
                return (
                  <button
                    key={q.key}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-[#6D2433] font-semibold'
                        : answered
                          ? 'text-[#2B1B1E] hover:text-[#6D2433]'
                          : 'text-[#8A7376] hover:text-[#2B1B1E]'
                    }`}
                  >
                    <span className="tabular-nums">0{idx + 1}</span>
                    <span>
                      {q.key.charAt(0).toUpperCase() + q.key.slice(1)}
                    </span>
                    {answered && !active && <Check className="w-3.5 h-3.5 text-[#6D2433]" />}
                  </button>
                );
              })}
            </div>

            <div className="max-w-2xl mb-8">
              <h3 className="font-display text-3xl md:text-[34px] font-medium text-[#2B1B1E] leading-tight mb-2">
                {currentQuestion.title}
              </h3>
              <p className="text-[15px] text-[#6B5558]">{currentQuestion.subtitle}</p>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                currentQuestion.options.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-3'
              } gap-4`}
            >
              {currentQuestion.options.map((opt) => {
                const selected = currentValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`group text-left p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[112px] ${
                      selected
                        ? 'bg-[#F8EDEB] border-[#6D2433] text-[#2B1B1E]'
                        : 'bg-[#FCF9F7] border-[#E6D6D3] text-[#2B1B1E] hover:border-[#B98D95] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <span className="font-medium text-[15px] leading-snug">{opt.label}</span>
                      <span
                        className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                          selected
                            ? 'border-[#6D2433] bg-[#6D2433] text-white'
                            : 'border-[#CDB8B4] bg-transparent'
                        }`}
                      >
                        {selected && <Check className="w-2.5 h-2.5" />}
                      </span>
                    </div>

                    <div>
                      {opt.swatches && (
                        <div className="flex items-center gap-1.5 mb-2.5" aria-hidden="true">
                          {opt.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-4 h-4 rounded-full border border-[#2B1B1E]/10"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                      <p className="text-[13px] text-[#6B5558] leading-relaxed">{opt.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-[#EFE3E0] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                disabled={stepIndex === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#5A4448] hover:text-[#6D2433] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {stepIndex < QUIZ_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStepIndex((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))
                  }
                  disabled={!currentValue}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] disabled:bg-[#C8B2B5] disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Next question
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRevealResults}
                  disabled={!isQuizComplete(answers)}
                  className="inline-flex items-center gap-2 px-7 py-2.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] disabled:bg-[#C8B2B5] disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  See my recommendations
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div id="recommendations" className="space-y-10 animate-fade-up">
            {/* Archetype reveal card */}
            <div className="bg-white border border-[#E6D6D3] p-7 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <p className="text-[12px] tracking-[0.06em] text-[#6D2433] mb-2">
                  Your Nail Personality
                </p>
                <h3 className="font-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-[1.06] text-[#2B1B1E] mb-2">
                  {archetype.title}
                </h3>
                <p className="text-[13px] text-[#6B5558] mb-5">{archetype.subtitle}</p>
                <p className="text-[15.5px] leading-[1.7] text-[#4E3B3E] max-w-[60ch]">
                  {archetype.description}
                </p>
              </div>

              <div className="lg:col-span-4 lg:pl-8 lg:border-l border-[#EFE3E0] space-y-4">
                <div>
                  <p className="text-[12px] text-[#7A6266] mb-1">Your palette</p>
                  <div className="flex items-center gap-2 mb-1.5" aria-hidden="true">
                    {archetype.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-[#2B1B1E]/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <p className="text-[14px] text-[#2B1B1E]">{archetype.paletteLabel}</p>
                </div>

                <div>
                  <p className="text-[12px] text-[#7A6266] mb-1">Your quiz selections</p>
                  <p className="text-[13.5px] text-[#2B1B1E] leading-relaxed">
                    {QUIZ_QUESTIONS[0].options.find((o) => o.value === answers.mood)?.label || answers.mood} · {answers.shape} · {answers.length} · {QUIZ_QUESTIONS[5].options.find((o) => o.value === answers.aesthetic)?.label || answers.aesthetic}
                  </p>
                </div>
              </div>
            </div>

            {/* Matched portfolio recommendations */}
            <div>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <h4 className="font-display text-2xl md:text-3xl font-medium text-[#2B1B1E]">
                    Recommended for your profile
                  </h4>
                  <p className="text-[14px] text-[#6B5558]">
                    Matched directly from the Nails by Tee studio portfolio.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center p-1 bg-white border border-[#E6D6D3] rounded-lg">
                    {(
                      ['Fingernails', 'Toe Nails', 'Finger & Toe Matching Set'] as SetPlacement[]
                    ).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setResultPlacement(mode)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          resultPlacement === mode
                            ? 'bg-[#6D2433] text-white'
                            : 'text-[#5A4448] hover:text-[#2B1B1E]'
                        }`}
                      >
                        {mode === 'Finger & Toe Matching Set' ? 'Finger & Toe' : mode}
                      </button>
                    ))}
                  </div>
                  <a
                    href="#gallery"
                    className="text-sm font-medium text-[#6D2433] border-b border-[#6D2433]/40 pb-0.5 hover:border-[#6D2433] whitespace-nowrap shrink-0"
                  >
                    Browse full gallery
                  </a>
                </div>
              </div>

              {recommendations.length === 0 ? (
                <div className="bg-white border border-[#E6D6D3] p-8 text-center text-[#6B5558]">
                  {isOwner
                    ? 'No designs are currently listed. Add your real nail designs in Studio Manager to populate personalised recommendations.'
                    : 'New nail designs are coming soon. Please check back shortly or message us on WhatsApp for custom sets.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
                  {recommendations.map(({ design, reasons }) => {
                    const media = mediaMap[design.id];
                    const hasPhoto = Boolean(media && isSafeImageDataUrl(media.dataUrl));
                    const saved = savedIds.includes(design.id);
                    const waMessage = buildDesignInquiryMessage(settings, {
                      designTitle: design.title,
                      price: design.price,
                      shape: answers.shape || design.shape,
                      length: answers.length || design.length,
                      placement: resultPlacement,
                      personality: archetype.title,
                    });
                    const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

                    return (
                      <article
                        key={design.id}
                        className="bg-white border border-[#E6D6D3] flex flex-col group transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div
                          onClick={() => onOpenDesign(design, archetype.title)}
                          className="aspect-[4/5] w-full overflow-hidden border-b border-[#EFE3E0] cursor-pointer relative bg-[#F5ECE9]"
                        >
                          {hasPhoto && media ? (
                            <img
                              src={media.dataUrl}
                              alt={design.photoAlt || design.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <StudioPlaceholder
                              title={design.title}
                              subtitle="Photo pending upload"
                              swatches={design.swatchHexes}
                              compact
                              isOwner={isOwner}
                              onUploadClick={() => onOwnerUploadPhoto(design)}
                              className="w-full h-full"
                            />
                          )}
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between gap-2 text-[12px] text-[#7A6266] mb-1.5">
                            <span className="truncate">
                              {getCollectionName(design.collectionId)} · {design.shape}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleSave(design.id)}
                              aria-label={saved ? `Remove ${design.title} from saved` : `Save ${design.title}`}
                              className={`p-1 transition-colors cursor-pointer ${
                                saved ? 'text-[#6D2433]' : 'text-[#9B8588] hover:text-[#6D2433]'
                              }`}
                            >
                              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenDesign(design, archetype.title)}
                            className="text-left font-display text-2xl font-medium text-[#2B1B1E] hover:text-[#6D2433] transition-colors leading-snug mb-1 cursor-pointer"
                          >
                            {design.title}
                          </button>

                          <p className="text-[12.5px] text-[#6B5558] mb-3">
                            {reasons.length > 0
                              ? `Matched on ${reasons.slice(0, 3).join(', ')}`
                              : 'Complementary studio silhouette'}
                          </p>

                          <div className="mt-auto pt-4 border-t border-[#EFE3E0] flex items-center justify-between gap-3">
                            <span className="text-[15px] font-medium text-[#2B1B1E] tabular-nums">
                              {formatPrice(design.price, settings.currencySymbol)}
                            </span>

                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6D2433] hover:text-[#561B27] transition-colors whitespace-nowrap shrink-0"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Book this look
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenBookingWithDesign(design, archetype.title)}
                                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6D2433] hover:text-[#561B27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Book this look
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
