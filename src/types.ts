export type NailLength = 'Short' | 'Medium' | 'Long' | 'Extra Long';
export type NailShape = 'Almond' | 'Coffin' | 'Square' | 'Oval' | 'Stiletto' | 'Squoval';
export type AvailabilityStatus = 'Available' | 'Made to Order' | 'Booked Out';
export type ServiceCategory =
  | 'Press-On Sets'
  | 'Toe Nails & Pedicure'
  | 'Studio Services'
  | 'Custom Add-Ons';
export type SetPlacement = 'Fingernails' | 'Toe Nails' | 'Finger & Toe Matching Set';

export interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  swatchHex: string;
  sortOrder: number;
  ownerId: string;
}

export interface DesignItem {
  id: string;
  title: string;
  collectionId: string;
  price: number;
  length: NailLength;
  shape: NailShape;
  colors: string[];
  moods: string[];
  personalities: string[];
  aesthetics: string[];
  swatchHexes: string[];
  description: string;
  customNote: string;
  availability: AvailabilityStatus;
  featured: boolean;
  hasPhoto: boolean;
  photoAlt: string;
  sortOrder: number;
  ownerId: string;
}

export interface DesignMediaItem {
  id: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataUrl: string;
  width: number;
  height: number;
  ownerId: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  duration: string;
  description: string;
  isStartingPrice: boolean;
  sortOrder: number;
  ownerId: string;
}

export interface DeliveryZone {
  region: string;
  eta: string;
  fee: string;
  note: string;
}

export interface StudioSettings {
  brandName: string;
  studioSubtitle: string;
  heroHeadline: string;
  heroLead: string;
  heroDesignId: string;
  nailOfTheMonthDesignId: string;
  whatsappNumber: string;
  instagramHandle: string;
  locationLabel: string;
  currencySymbol: string;
  customLeadTime: string;
  freeDeliveryNote: string;
  deliveryZones: DeliveryZone[];
  updatedBy: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  location: string;
  setWorn: string;
  quote: string;
  rating: number;
  hasPhoto: boolean;
  photoAlt: string;
  sortOrder: number;
  ownerId: string;
}

export interface QuizAnswers {
  mood: string;
  personality: string;
  length: NailLength | '';
  shape: NailShape | '';
  color: string;
  aesthetic: string;
}

export interface PersonalityArchetype {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  recommendedShapes: NailShape[];
  recommendedLengths: NailLength[];
  paletteLabel: string;
  swatches: string[];
}

export interface ScoredDesign {
  design: DesignItem;
  score: number;
  reasons: string[];
}
