import type { DesignItem, PersonalityArchetype, QuizAnswers, ScoredDesign } from '../types';
import {
  AESTHETIC_OPTIONS,
  COLOR_OPTIONS,
  MOOD_OPTIONS,
  NAIL_LENGTHS,
  NAIL_SHAPES,
  PERSONALITY_OPTIONS,
} from '../data/defaults';

export interface QuizQuestion {
  key: keyof QuizAnswers;
  title: string;
  subtitle: string;
  options: {
    value: string;
    label: string;
    detail: string;
    swatches?: string[];
  }[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    key: 'mood',
    title: 'What vibe are you going for right now?',
    subtitle: 'Pick the energy you want your nails to give.',
    options: [
      { value: MOOD_OPTIONS[0], label: 'Soft & Feminine', detail: 'Sweet, gentle, and pretty for dates or everyday wear' },
      { value: MOOD_OPTIONS[1], label: 'Clean & Put-Together', detail: 'Neat, classy, and ready for work, church, or brunch' },
      { value: MOOD_OPTIONS[2], label: 'Rich & Confident', detail: 'Grown, boss-chic, and impossible to ignore' },
      { value: MOOD_OPTIONS[3], label: 'Fun & Expressive', detail: 'Playful details that show off your personality' },
      { value: MOOD_OPTIONS[4], label: 'Simple & Chill', detail: 'Easy, calm shades you never get tired of' },
    ],
  },
  {
    key: 'personality',
    title: 'Which style sounds most like you?',
    subtitle: 'Think about how you dress and the look you feel best in.',
    options: [
      { value: PERSONALITY_OPTIONS[0], label: 'Classy & Timeless', detail: 'Gold jewellery, neat outfits, always looking elegant' },
      { value: PERSONALITY_OPTIONS[1], label: 'Clean Girl Minimal', detail: 'Simple, neat, and luxe without doing too much' },
      { value: PERSONALITY_OPTIONS[2], label: 'Soft Girl Vibes', detail: 'Pretty blush pinks, delicate details, feminine charm' },
      { value: PERSONALITY_OPTIONS[3], label: 'Baddie & Bold', detail: 'Sharp shapes, standout sets, main-character energy' },
      { value: PERSONALITY_OPTIONS[4], label: 'Creative & Unique', detail: 'Custom nail art and fresh designs you won’t see everywhere' },
    ],
  },
  {
    key: 'length',
    title: 'Which nail length are you comfortable with?',
    subtitle: 'Pick what fits your daily routine or upcoming outing.',
    options: [
      { value: NAIL_LENGTHS[0], label: 'Short', detail: 'Neat, comfortable, and easy to type or work with' },
      { value: NAIL_LENGTHS[1], label: 'Medium', detail: 'Not too short, not too long — flatters every hand' },
      { value: NAIL_LENGTHS[2], label: 'Long', detail: 'Noticeable length for owambes, weekends, and photos' },
      { value: NAIL_LENGTHS[3], label: 'Extra Long', detail: 'Full statement length for maximum drama' },
    ],
  },
  {
    key: 'shape',
    title: 'Pick your favourite nail shape',
    subtitle: 'Choose the shape that suits your fingers best.',
    options: [
      { value: NAIL_SHAPES[0], label: 'Almond', detail: 'Gently tapered tip that makes fingers look slimmer' },
      { value: NAIL_SHAPES[1], label: 'Coffin', detail: 'Tapered sides with a sleek flat tip — trendy and sharp' },
      { value: NAIL_SHAPES[2], label: 'Square', detail: 'Straight edges and crisp corners — neat and bold' },
      { value: NAIL_SHAPES[3], label: 'Oval', detail: 'Soft, natural curve that looks clean on any length' },
      { value: NAIL_SHAPES[4], label: 'Stiletto', detail: 'Pointed tip for a bold, standout look' },
      { value: NAIL_SHAPES[5], label: 'Squoval', detail: 'Square with softly rounded edges — effortless everyday wear' },
    ],
  },
  {
    key: 'color',
    title: 'Which colour family catches your eye first?',
    subtitle: 'Go with the shades you love seeing on your skin tone.',
    options: [
      { value: COLOR_OPTIONS[0], label: 'Blush & Baby Pink', detail: 'Soft pink, rosewater, and sheer glossy tints', swatches: ['#F6E4E4', '#E6BEC2', '#D8A2AA'] },
      { value: COLOR_OPTIONS[1], label: 'Nude & Warm Cream', detail: 'Cream, beige, and soft skin-tone neutrals', swatches: ['#FAF4EE', '#E4D0C2', '#C9A896'] },
      { value: COLOR_OPTIONS[2], label: 'Burgundy & Wine Red', detail: 'Deep wine, oxblood, and rich berry shades', swatches: ['#6D2433', '#4F1824', '#9A5463'] },
      { value: COLOR_OPTIONS[3], label: 'Milky White & Pearl', detail: 'Clean milky white and soft pearl shine', swatches: ['#FFFFFF', '#F3EFEA', '#E4DDD7'] },
      { value: COLOR_OPTIONS[4], label: 'Chocolate & Brown Neutrals', detail: 'Warm cocoa, coffee brown, and rich earthy tones', swatches: ['#593F3C', '#8F766F', '#D9C7BF'] },
      { value: COLOR_OPTIONS[5], label: 'Mix & Colour Accents', detail: 'Fun colour combos and pretty accent nails', swatches: ['#C98A95', '#E8D0C0', '#6D2433'] },
    ],
  },
  {
    key: 'aesthetic',
    title: 'What finish or detail do you love most?',
    subtitle: 'Choose the look you want on top of your nails.',
    options: [
      { value: AESTHETIC_OPTIONS[0], label: 'Clean & Glossy', detail: 'Fresh, glass-like shine with zero clutter' },
      { value: AESTHETIC_OPTIONS[1], label: 'French Tips', detail: 'Classic or super-thin neat French tips' },
      { value: AESTHETIC_OPTIONS[2], label: 'Matte & Velvet', detail: 'Smooth, non-shiny matte or soft velvet finish' },
      { value: AESTHETIC_OPTIONS[3], label: 'Glazed Chrome & Shimmer', detail: 'Soft pearl glow or light-catching cat-eye shine' },
      { value: AESTHETIC_OPTIONS[4], label: '3D & Raised Nail Art', detail: 'Cute raised swirls, water droplets, or sculpted details' },
      { value: AESTHETIC_OPTIONS[5], label: 'Simple Line Art', detail: 'Delicate swirls, dots, and clean minimal patterns' },
    ],
  },
];

const ARCHETYPES: Record<string, PersonalityArchetype> = {
  velvetRomantic: {
    id: 'velvetRomantic',
    title: 'The Soft Girl',
    subtitle: 'Pretty · Feminine · Effortless',
    description:
      'You love soft, feminine nails that look clean and flattering in every light — think sheer blush pinks, gentle curves, and a healthy glossy finish.',
    recommendedShapes: ['Almond', 'Oval'],
    recommendedLengths: ['Short', 'Medium'],
    paletteLabel: 'Blush pink, baby pink, pearl white',
    swatches: ['#F6E5E4', '#E4BEC2', '#C78E97'],
  },
  burgundyMuse: {
    id: 'burgundyMuse',
    title: 'The Rich Wine Baddie',
    subtitle: 'Confident · Grown · Unforgettable',
    description:
      'You love nails with presence. Deep wine, burgundy, and rich dark shades paired with sharp shapes make your hands stand out effortlessly.',
    recommendedShapes: ['Coffin', 'Almond', 'Stiletto'],
    recommendedLengths: ['Medium', 'Long', 'Extra Long'],
    paletteLabel: 'Deep burgundy, wine red, dark espresso',
    swatches: ['#6D2433', '#491721', '#9F5A67'],
  },
  silkMinimalist: {
    id: 'silkMinimalist',
    title: 'The Clean Girl Luxe',
    subtitle: 'Neat · Polished · Soft Luxury',
    description:
      'You believe less is more. Warm nudes, milky whites, and crisp French tips keep your nails looking fresh, expensive, and put-together every day.',
    recommendedShapes: ['Oval', 'Squoval', 'Square'],
    recommendedLengths: ['Short', 'Medium'],
    paletteLabel: 'Warm cream, clean nude, milky white',
    swatches: ['#FCF9F6', '#E5D3C7', '#BFA393'],
  },
  editorialArtist: {
    id: 'editorialArtist',
    title: 'The Custom Art Lover',
    subtitle: 'Creative · Playful · One of a kind',
    description:
      'You love sets with personality. Raised 3D touches, clean swirls, and thoughtful colour accents turn your nails into a custom piece people always ask about.',
    recommendedShapes: ['Almond', 'Coffin'],
    recommendedLengths: ['Medium', 'Long'],
    paletteLabel: 'Champagne nude, soft rose, wine accents',
    swatches: ['#EFE1D8', '#C98A95', '#6D2433'],
  },
  modernClassic: {
    id: 'modernClassic',
    title: 'The Timeless Classic',
    subtitle: 'Balanced · Classy · Always Ready',
    description:
      'Your style works everywhere — from the office to weekend outings. Clean shapes, flattering browns and neutrals, and glossy finishes never let you down.',
    recommendedShapes: ['Square', 'Almond', 'Squoval'],
    recommendedLengths: ['Short', 'Medium'],
    paletteLabel: 'Chocolate brown, warm nude, soft blush',
    swatches: ['#6C4F4A', '#DFC6BA', '#ECD8D6'],
  },
};

export function resolvePersonalityArchetype(answers: QuizAnswers): PersonalityArchetype {
  if (answers.color === 'Burgundy & Deep Wine' || answers.mood === 'Bold & Commanding') {
    return ARCHETYPES.burgundyMuse;
  }
  if (answers.mood === 'Creative & Expressive' || answers.personality === 'Artistic Soul' || answers.aesthetic === 'Textured & Sculpted' || answers.aesthetic === 'Minimal Art') {
    return ARCHETYPES.editorialArtist;
  }
  if (answers.personality === 'Quiet Minimalist' || answers.color === 'Nude & Warm Cream' || answers.color === 'Milky White & Pearl') {
    if (answers.mood === 'Soft & Romantic' || answers.personality === 'Warm Romantic') {
      return ARCHETYPES.velvetRomantic;
    }
    return ARCHETYPES.silkMinimalist;
  }
  if (answers.mood === 'Soft & Romantic' || answers.personality === 'Warm Romantic' || answers.color === 'Blush & Sheer Pink') {
    return ARCHETYPES.velvetRomantic;
  }
  return ARCHETYPES.modernClassic;
}

export function recommendDesigns(designs: DesignItem[], answers: QuizAnswers): ScoredDesign[] {
  const scored = designs.map((design) => {
    let score = 0;
    const reasons: string[] = [];

    if (answers.mood && design.moods.includes(answers.mood)) {
      score += 24;
      reasons.push('mood');
    }
    if (answers.personality && design.personalities.includes(answers.personality)) {
      score += 22;
      reasons.push('style');
    }
    if (answers.color && design.colors.includes(answers.color)) {
      score += 22;
      reasons.push('palette');
    }
    if (answers.aesthetic && design.aesthetics.includes(answers.aesthetic)) {
      score += 14;
      reasons.push('finish');
    }
    if (answers.shape && design.shape === answers.shape) {
      score += 10;
      reasons.push('shape');
    }
    if (answers.length && design.length === answers.length) {
      score += 8;
      reasons.push('length');
    }

    // Small honest tie-breaker so authentic uploaded work rises when tied on style fit.
    if (design.hasPhoto) {
      score += 3;
    }

    return { design, score, reasons };
  });

  return scored
    .sort((a, b) => b.score - a.score || a.design.sortOrder - b.design.sortOrder)
    .slice(0, 3);
}

export const EMPTY_QUIZ_ANSWERS: QuizAnswers = {
  mood: '',
  personality: '',
  length: '',
  shape: '',
  color: '',
  aesthetic: '',
};

export function isQuizComplete(answers: QuizAnswers): boolean {
  return Boolean(
    answers.mood &&
      answers.personality &&
      answers.length &&
      answers.shape &&
      answers.color &&
      answers.aesthetic,
  );
}
