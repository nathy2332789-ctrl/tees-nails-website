import { type ChangeEvent, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Camera,
  Check,
  Database,
  LogOut,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AvailabilityStatus,
  CollectionItem,
  DeliveryZone,
  DesignItem,
  DesignMediaItem,
  NailLength,
  NailShape,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  StudioSettings,
} from '../types';
import {
  AESTHETIC_OPTIONS,
  COLOR_OPTIONS,
  DEFAULT_DELIVERY_ZONES,
  MOOD_OPTIONS,
  NAIL_LENGTHS,
  NAIL_SHAPES,
  PERSONALITY_OPTIONS,
} from '../data/defaults';
import { compressStudioPhoto, formatBytes, isSafeImageDataUrl } from '../lib/imageUtils';
import { slugify } from '../lib/firebase';
import { formatPrice, sanitisePhoneDigits } from '../lib/whatsapp';

export type StudioTab = 'designs' | 'collections' | 'pricing' | 'reviews' | 'settings';

interface StudioManagerModalProps {
  initialTab: StudioTab;
  focusDesignId?: string | null;
  user: User | null;
  isOwner: boolean;
  ownerCheckReady: boolean;
  signedInEmail: string;
  signedInEmailVerified: boolean;
  configuredOwnerEmail: string;
  isUsingDatabase: boolean;
  collections: CollectionItem[];
  designs: DesignItem[];
  mediaMap: Record<string, DesignMediaItem>;
  services: ServiceItem[];
  reviews: ReviewItem[];
  reviewMediaMap: Record<string, DesignMediaItem>;
  settings: StudioSettings;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedStarterData: () => Promise<void>;
  onSaveDesign: (
    design: Omit<DesignItem, 'ownerId'>,
    photo?: { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; dataUrl: string; width: number; height: number } | null,
    removePhoto?: boolean,
  ) => Promise<void>;
  onDeleteDesign: (designId: string) => Promise<void>;
  onSaveCollection: (collection: Omit<CollectionItem, 'ownerId'>) => Promise<void>;
  onDeleteCollection: (collectionId: string) => Promise<void>;
  onSaveService: (service: Omit<ServiceItem, 'ownerId'>) => Promise<void>;
  onDeleteService: (serviceId: string) => Promise<void>;
  onSaveReview: (
    review: Omit<ReviewItem, 'ownerId'>,
    photo?: { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; dataUrl: string; width: number; height: number } | null,
    removePhoto?: boolean,
  ) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
  onSaveSettings: (settings: Omit<StudioSettings, 'updatedBy'>) => Promise<void>;
  onClose: () => void;
}

const CURRENCY_PRESETS = ['₦', '£', '$', '€', 'R', 'GH₵'];

export function StudioManagerModal({
  initialTab,
  focusDesignId,
  user,
  isOwner,
  ownerCheckReady,
  signedInEmail,
  signedInEmailVerified,
  configuredOwnerEmail,
  isUsingDatabase,
  collections,
  designs,
  mediaMap,
  services,
  reviews,
  reviewMediaMap,
  settings,
  onSignIn,
  onSignOut,
  onSeedStarterData,
  onSaveDesign,
  onDeleteDesign,
  onSaveCollection,
  onDeleteCollection,
  onSaveService,
  onDeleteService,
  onSaveReview,
  onDeleteReview,
  onSaveSettings,
  onClose,
}: StudioManagerModalProps) {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // Design editor state
  const [editingDesignId, setEditingDesignId] = useState<string>('');
  const [designTitle, setDesignTitle] = useState('');
  const [designCollectionId, setDesignCollectionId] = useState(collections[0]?.id || 'col-soft-blush');
  const [designPrice, setDesignPrice] = useState('18000');
  const [designLength, setDesignLength] = useState<NailLength>('Medium');
  const [designShape, setDesignShape] = useState<NailShape>('Almond');
  const [designAvailability, setDesignAvailability] = useState<AvailabilityStatus>('Made to Order');
  const [designFeatured, setDesignFeatured] = useState(false);
  const [designColors, setDesignColors] = useState<string[]>([COLOR_OPTIONS[0]]);
  const [designMoods, setDesignMoods] = useState<string[]>([MOOD_OPTIONS[0]]);
  const [designPersonalities, setDesignPersonalities] = useState<string[]>([PERSONALITY_OPTIONS[2]]);
  const [designAesthetics, setDesignAesthetics] = useState<string[]>([AESTHETIC_OPTIONS[0]]);
  const [designSwatches, setDesignSwatches] = useState<string>('#F3E6E4, #E6C2C6, #6D2433');
  const [designDescription, setDesignDescription] = useState('');
  const [designCustomNote, setDesignCustomNote] = useState('');
  const [designPhotoAlt, setDesignPhotoAlt] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState<{
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
    dataUrl: string;
    width: number;
    height: number;
    approxBytes: number;
  } | null>(null);
  const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);

  // Collection editor state
  const [editingColId, setEditingColId] = useState('');
  const [colName, setColName] = useState('');
  const [colDescription, setColDescription] = useState('');
  const [colSwatch, setColSwatch] = useState('#E6C6C8');

  // Service editor state
  const [editingSrvId, setEditingSrvId] = useState('');
  const [srvName, setSrvName] = useState('');
  const [srvCategory, setSrvCategory] = useState<ServiceCategory>('Press-On Sets');
  const [srvPrice, setSrvPrice] = useState('15000');
  const [srvDuration, setSrvDuration] = useState('3–5 working days');
  const [srvDescription, setSrvDescription] = useState('');
  const [srvIsStarting, setSrvIsStarting] = useState(true);

  // Review editor state
  const [editingReviewId, setEditingReviewId] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewSetWorn, setReviewSetWorn] = useState('');
  const [reviewQuote, setReviewQuote] = useState('');
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewPhotoAlt, setReviewPhotoAlt] = useState('');
  const [pendingReviewPhoto, setPendingReviewPhoto] = useState<{
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
    dataUrl: string;
    width: number;
    height: number;
    approxBytes: number;
  } | null>(null);
  const [removeExistingReviewPhoto, setRemoveExistingReviewPhoto] = useState(false);

  // Settings editor state
  const [formSettings, setFormSettings] = useState<StudioSettings>(settings);

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (focusDesignId) {
      const target = designs.find((d) => d.id === focusDesignId);
      if (target) {
        loadDesignIntoForm(target);
        setTab('designs');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusDesignId]);

  const showNotice = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 3500);
  };

  const showError = (err: unknown) => {
    setStatusMessage('');
    setErrorMessage(err instanceof Error ? err.message : 'Could not complete that action.');
  };

  const resetDesignForm = () => {
    setEditingDesignId('');
    setDesignTitle('');
    setDesignCollectionId(collections[0]?.id || 'col-soft-blush');
    setDesignPrice('45');
    setDesignLength('Medium');
    setDesignShape('Almond');
    setDesignAvailability('Made to Order');
    setDesignFeatured(false);
    setDesignColors([COLOR_OPTIONS[0]]);
    setDesignMoods([MOOD_OPTIONS[0]]);
    setDesignPersonalities([PERSONALITY_OPTIONS[2]]);
    setDesignAesthetics([AESTHETIC_OPTIONS[0]]);
    setDesignSwatches('#F3E6E4, #E6C2C6, #6D2433');
    setDesignDescription('');
    setDesignCustomNote('');
    setDesignPhotoAlt('');
    setPendingPhoto(null);
    setRemoveExistingPhoto(false);
  };

  const loadDesignIntoForm = (d: DesignItem) => {
    setEditingDesignId(d.id);
    setDesignTitle(d.title);
    setDesignCollectionId(d.collectionId);
    setDesignPrice(String(d.price));
    setDesignLength(d.length);
    setDesignShape(d.shape);
    setDesignAvailability(d.availability);
    setDesignFeatured(d.featured);
    setDesignColors(d.colors);
    setDesignMoods(d.moods);
    setDesignPersonalities(d.personalities);
    setDesignAesthetics(d.aesthetics);
    setDesignSwatches(d.swatchHexes.join(', '));
    setDesignDescription(d.description);
    setDesignCustomNote(d.customNote);
    setDesignPhotoAlt(d.photoAlt);
    setPendingPhoto(null);
    setRemoveExistingPhoto(false);
  };

  const toggleTag = (list: string[], setter: (v: string[]) => void, value: string, max = 6) => {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else if (list.length < max) {
      setter([...list, value]);
    }
  };

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorMessage('');
    try {
      const compressed = await compressStudioPhoto(file);
      setPendingPhoto(compressed);
      setRemoveExistingPhoto(false);
      showNotice(`Photo prepared (${compressed.width}×${compressed.height}, ${formatBytes(compressed.approxBytes)}). Save design to publish.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleDesignSubmit = async () => {
    if (!designTitle.trim()) {
      showError(new Error('Please enter a design name.'));
      return;
    }
    const priceNum = Number(designPrice);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      showError(new Error('Please enter a valid price.'));
      return;
    }
    if (!collections.some((c) => c.id === designCollectionId)) {
      showError(new Error('Please create or select a saved collection first.'));
      return;
    }

    const parsedSwatches = designSwatches
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^#[0-9a-fA-F]{6}$/.test(s))
      .slice(0, 4);

    const existing = designs.find((d) => d.id === editingDesignId);
    const id = editingDesignId || `des-${slugify(designTitle)}-${Date.now().toString(36).slice(-4)}`;

    setBusy(true);
    try {
      await onSaveDesign(
        {
          id,
          title: designTitle.trim().slice(0, 100),
          collectionId: designCollectionId,
          price: priceNum,
          length: designLength,
          shape: designShape,
          colors: designColors.slice(0, 6),
          moods: designMoods.slice(0, 6),
          personalities: designPersonalities.slice(0, 6),
          aesthetics: designAesthetics.slice(0, 6),
          swatchHexes: parsedSwatches.length > 0 ? parsedSwatches : ['#F3E6E4', '#6D2433'],
          description: designDescription.trim().slice(0, 600),
          customNote: designCustomNote.trim().slice(0, 240),
          availability: designAvailability,
          featured: designFeatured,
          hasPhoto: removeExistingPhoto
            ? false
            : Boolean(pendingPhoto || existing?.hasPhoto),
          photoAlt: (designPhotoAlt.trim() || `${designTitle.trim()} real nail set by Nails by Tee`).slice(0, 180),
          sortOrder: existing?.sortOrder ?? designs.length + 1,
        },
        pendingPhoto
          ? {
              mimeType: pendingPhoto.mimeType,
              dataUrl: pendingPhoto.dataUrl,
              width: pendingPhoto.width,
              height: pendingPhoto.height,
            }
          : null,
        removeExistingPhoto,
      );
      showNotice(editingDesignId ? 'Design updated and saved.' : 'New design published to your studio.');
      resetDesignForm();
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleCollectionSubmit = async () => {
    if (!colName.trim()) {
      showError(new Error('Please enter a collection name.'));
      return;
    }
    const existing = collections.find((c) => c.id === editingColId);
    const id = editingColId || `col-${slugify(colName)}-${Date.now().toString(36).slice(-3)}`;
    setBusy(true);
    try {
      await onSaveCollection({
        id,
        name: colName.trim().slice(0, 80),
        slug: slugify(colName),
        description: colDescription.trim().slice(0, 320),
        swatchHex: /^#[0-9a-fA-F]{6}$/.test(colSwatch) ? colSwatch : '#E6C6C8',
        sortOrder: existing?.sortOrder ?? collections.length + 1,
      });
      showNotice('Collection saved.');
      setEditingColId('');
      setColName('');
      setColDescription('');
      setColSwatch('#E6C6C8');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleServiceSubmit = async () => {
    if (!srvName.trim()) {
      showError(new Error('Please enter a service name.'));
      return;
    }
    const priceNum = Number(srvPrice);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      showError(new Error('Please enter a valid price.'));
      return;
    }
    const existing = services.find((s) => s.id === editingSrvId);
    const id = editingSrvId || `srv-${slugify(srvName)}-${Date.now().toString(36).slice(-3)}`;
    setBusy(true);
    try {
      await onSaveService({
        id,
        name: srvName.trim().slice(0, 100),
        category: srvCategory,
        price: priceNum,
        duration: srvDuration.trim().slice(0, 60),
        description: srvDescription.trim().slice(0, 320),
        isStartingPrice: srvIsStarting,
        sortOrder: existing?.sortOrder ?? services.length + 1,
      });
      showNotice('Pricing item saved.');
      setEditingSrvId('');
      setSrvName('');
      setSrvPrice('45');
      setSrvDuration('3–5 working days');
      setSrvDescription('');
      setSrvIsStarting(true);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const resetReviewForm = () => {
    setEditingReviewId('');
    setReviewName('');
    setReviewLocation('');
    setReviewSetWorn('');
    setReviewQuote('');
    setReviewRating('5');
    setReviewPhotoAlt('');
    setPendingReviewPhoto(null);
    setRemoveExistingReviewPhoto(false);
  };

  const loadReviewIntoForm = (r: ReviewItem) => {
    setEditingReviewId(r.id);
    setReviewName(r.customerName);
    setReviewLocation(r.location);
    setReviewSetWorn(r.setWorn);
    setReviewQuote(r.quote);
    setReviewRating(String(r.rating));
    setReviewPhotoAlt(r.photoAlt);
    setPendingReviewPhoto(null);
    setRemoveExistingReviewPhoto(false);
  };

  const handleReviewPhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorMessage('');
    try {
      const compressed = await compressStudioPhoto(file);
      setPendingReviewPhoto(compressed);
      setRemoveExistingReviewPhoto(false);
      showNotice(`Customer photo prepared (${compressed.width}×${compressed.height}, ${formatBytes(compressed.approxBytes)}). Save review to publish.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewName.trim()) {
      showError(new Error('Please enter the customer name or handle.'));
      return;
    }
    if (!reviewQuote.trim()) {
      showError(new Error('Please enter the genuine customer review quote.'));
      return;
    }
    const existing = reviews.find((r) => r.id === editingReviewId);
    const id = editingReviewId || `rev-${slugify(reviewName)}-${Date.now().toString(36).slice(-4)}`;
    const parsedRating = Math.min(5, Math.max(1, Number(reviewRating) || 5));

    setBusy(true);
    try {
      await onSaveReview(
        {
          id,
          customerName: reviewName.trim().slice(0, 80),
          location: reviewLocation.trim().slice(0, 80),
          setWorn: reviewSetWorn.trim().slice(0, 100),
          quote: reviewQuote.trim().slice(0, 500),
          rating: parsedRating,
          hasPhoto: removeExistingReviewPhoto
            ? false
            : Boolean(pendingReviewPhoto || existing?.hasPhoto),
          photoAlt: (reviewPhotoAlt.trim() || `${reviewName.trim()} real nail set photo`).slice(0, 180),
          sortOrder: existing?.sortOrder ?? reviews.length + 1,
        },
        pendingReviewPhoto
          ? {
              mimeType: pendingReviewPhoto.mimeType,
              dataUrl: pendingReviewPhoto.dataUrl,
              width: pendingReviewPhoto.width,
              height: pendingReviewPhoto.height,
            }
          : null,
        removeExistingReviewPhoto,
      );
      showNotice(editingReviewId ? 'Client review updated.' : 'Client review published.');
      resetReviewForm();
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSettingsSave = async () => {
    setBusy(true);
    try {
      await onSaveSettings({
        brandName: formSettings.brandName.trim() || 'Nails by Tee',
        studioSubtitle: formSettings.studioSubtitle.trim(),
        heroHeadline: formSettings.heroHeadline.trim() || 'Your nails. Your mood. Your personality.',
        heroLead: formSettings.heroLead.trim(),
        heroDesignId: formSettings.heroDesignId || '',
        nailOfTheMonthDesignId: formSettings.nailOfTheMonthDesignId || '',
        whatsappNumber: sanitisePhoneDigits(formSettings.whatsappNumber),
        instagramHandle: formSettings.instagramHandle.trim(),
        locationLabel: formSettings.locationLabel.trim(),
        currencySymbol: formSettings.currencySymbol.trim() || '₦',
        customLeadTime: formSettings.customLeadTime.trim(),
        freeDeliveryNote: formSettings.freeDeliveryNote.trim(),
        deliveryZones: formSettings.deliveryZones.slice(0, 8),
      });
      showNotice('Studio settings saved.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const updateZone = (idx: number, field: keyof DeliveryZone, value: string) => {
    setFormSettings((prev) => ({
      ...prev,
      deliveryZones: prev.deliveryZones.map((z, i) => (i === idx ? { ...z, [field]: value } : z)),
    }));
  };

  const existingPhotoUrl =
    editingDesignId && !removeExistingPhoto && mediaMap[editingDesignId]
      ? mediaMap[editingDesignId].dataUrl
      : '';
  const previewPhotoUrl = pendingPhoto?.dataUrl || existingPhotoUrl;

  const existingReviewPhotoUrl =
    editingReviewId && !removeExistingReviewPhoto && reviewMediaMap[editingReviewId]
      ? reviewMediaMap[editingReviewId].dataUrl
      : '';
  const previewReviewPhotoUrl = pendingReviewPhoto?.dataUrl || existingReviewPhotoUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Manager"
      className="fixed inset-0 z-50 flex justify-end bg-[#231417]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#FCF9F7] h-full shadow-2xl border-l border-[#E6D6D3] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="px-6 py-4 bg-white border-b border-[#E6D6D3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] tracking-[0.06em] text-[#6D2433]">Owner Workspace</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#2B1B1E] leading-tight">
              Studio Manager
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#DFCEC9] text-[#5A4448] hover:border-[#6D2433] hover:text-[#6D2433] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Manager"
              className="w-10 h-10 inline-flex items-center justify-center border border-[#E6D6D3] text-[#2B1B1E] hover:text-[#6D2433] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!user || !ownerCheckReady || !isOwner ? (
          <div className="flex-1 overflow-y-auto flex items-center justify-center p-6 sm:p-10">
            <div className="max-w-md w-full bg-white border border-[#E6D6D3] p-8 text-center">
              {user && !ownerCheckReady ? (
                <>
                  <p className="font-display text-3xl text-[#2B1B1E] mb-3">
                    Verifying studio access
                  </p>
                  <p className="text-sm text-[#6B5558] leading-relaxed">
                    Checking your Google account credentials and owner permissions...
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-3xl text-[#2B1B1E] mb-3">
                    {user ? 'Studio access restricted' : 'Sign in to manage Nails by Tee'}
                  </p>
                  <p className="text-sm text-[#6B5558] leading-relaxed mb-5">
                    {user
                      ? !signedInEmailVerified
                        ? `Your signed-in account (${signedInEmail || user.email || 'unknown'}) is not reporting a verified email address. Please verify your email or sign in with a verified Google account.`
                        : `You are signed in as ${signedInEmail || user.email || 'unknown'}, which does not match the configured verified studio owner account (${configuredOwnerEmail}).`
                      : 'Sign in with your verified Google account to upload real nail photos, add designs, edit pricing, and configure WhatsApp booking.'}
                  </p>
                  {user && (
                    <div className="mb-6 p-3.5 bg-[#FCF9F7] border border-[#E6D6D3] text-left text-xs text-[#5A4448] space-y-1.5">
                      <p>
                        <span className="text-[#8A7376]">Signed in:</span>{' '}
                        <span className="font-medium text-[#2B1B1E] break-all">
                          {signedInEmail || user.email || 'Unknown'}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#8A7376]">Email verified:</span>{' '}
                        <span className="font-medium text-[#2B1B1E]">
                          {signedInEmailVerified ? 'Yes' : 'No'}
                        </span>
                      </p>
                      <p>
                        <span className="text-[#8A7376]">Owner account:</span>{' '}
                        <span className="font-medium text-[#2B1B1E] break-all">
                          {configuredOwnerEmail}
                        </span>
                      </p>
                    </div>
                  )}
                  {!user ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSignIn().catch(showError);
                      }}
                      className="w-full py-3.5 px-5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
                    >
                      Continue with Google
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        await onSignOut();
                        onSignIn().catch(showError);
                      }}
                      className="w-full py-3 px-5 border border-[#6D2433] text-[#6D2433] text-sm font-medium hover:bg-[#6D2433] hover:text-white transition-colors cursor-pointer"
                    >
                      Switch Google account
                    </button>
                  )}
                  {errorMessage && (
                    <p className="mt-4 text-xs text-[#8D1D2C]">{errorMessage}</p>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation tabs */}
            <div className="px-6 bg-white border-b border-[#E6D6D3] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    ['designs', 'Designs & Photos'],
                    ['collections', 'Collections'],
                    ['pricing', 'Pricing & Services'],
                    ['reviews', 'Client Reviews'],
                    ['settings', 'Studio & Delivery'],
                  ] as [StudioTab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`px-4 py-3.5 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      tab === key
                        ? 'border-[#6D2433] text-[#6D2433]'
                        : 'border-transparent text-[#6B5558] hover:text-[#2B1B1E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {(!isUsingDatabase || !collections.some((c) => c.id === 'col-toe-nails')) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true);
                    onSeedStarterData()
                      .then(() =>
                        showNotice(
                          isUsingDatabase
                            ? 'Added Toe Nails & Pedi starter items to your database without changing your existing work.'
                            : 'Starter catalog saved to your database. You can now edit or upload real photos to any item.',
                        ),
                      )
                      .catch(showError)
                      .finally(() => setBusy(false));
                  }}
                  className="inline-flex items-center gap-1.5 my-2 px-3.5 py-2 bg-[#F8EDEB] border border-[#6D2433]/35 text-[#6D2433] text-xs font-medium hover:bg-[#6D2433] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  {isUsingDatabase ? 'Add Toe Nails starter items' : 'Save starter structure to database'}
                </button>
              )}
            </div>

            {/* Notices */}
            {(statusMessage || errorMessage) && (
              <div
                className={`px-6 py-2.5 text-xs font-medium border-b shrink-0 flex items-center gap-2 ${
                  errorMessage
                    ? 'bg-[#FDF1F2] border-[#E8BFC4] text-[#8D1D2C]'
                    : 'bg-[#F4F8F5] border-[#C9DFD0] text-[#265938]'
                }`}
              >
                {errorMessage ? errorMessage : <><Check className="w-3.5 h-3.5" /> {statusMessage}</>}
              </div>
            )}

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === 'designs' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* List of existing designs */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        Portfolio ({designs.length})
                      </h3>
                      <button
                        type="button"
                        onClick={resetDesignForm}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6D2433] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New design
                      </button>
                    </div>

                    {!isUsingDatabase && (
                      <p className="text-xs text-[#6B5558] bg-[#F7F1EE] border border-[#E6D6D3] p-3 leading-relaxed">
                        Click <strong>Save starter structure to database</strong> above to activate editing on the starter slots, or create a brand new design right away after seeding.
                      </p>
                    )}

                    <div className="divide-y divide-[#E6D6D3] border border-[#E6D6D3] bg-white">
                      {designs.map((d) => {
                        const hasImg = Boolean(mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl));
                        const active = editingDesignId === d.id;
                        return (
                          <div
                            key={d.id}
                            className={`p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                              active ? 'bg-[#F8EDEB]' : 'hover:bg-[#FCF9F7]'
                            }`}
                            onClick={() => loadDesignIntoForm(d)}
                          >
                            <div className="w-12 h-14 shrink-0 border border-[#E6D6D3] bg-[#F3E6E4] overflow-hidden flex items-center justify-center">
                              {hasImg ? (
                                <img
                                  src={mediaMap[d.id].dataUrl}
                                  alt={d.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Camera className="w-4 h-4 text-[#8A7376]" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-[#2B1B1E] truncate">{d.title}</p>
                              <p className="text-xs text-[#6B5558] truncate tabular-nums">
                                {formatPrice(d.price, settings.currencySymbol)} · {d.shape} · {hasImg ? 'Real photo' : 'Placeholder'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Design editor + photo upload */}
                  <div className="lg:col-span-7 bg-white border border-[#E6D6D3] p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-[#EFE3E0] pb-3">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        {editingDesignId ? 'Edit design' : 'Add new design'}
                      </h3>
                      {editingDesignId && isUsingDatabase && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setBusy(true);
                            onDeleteDesign(editingDesignId)
                              .then(() => {
                                showNotice('Design deleted.');
                                resetDesignForm();
                              })
                              .catch(showError)
                              .finally(() => setBusy(false));
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#8D1D2C] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>

                    {/* Authentic photo uploader */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 bg-[#FCF9F7] border border-[#E6D6D3]">
                      <div className="sm:col-span-4 aspect-[4/5] border border-[#DECBC7] bg-[#F3E6E4] overflow-hidden flex items-center justify-center">
                        {previewPhotoUrl ? (
                          <img
                            src={previewPhotoUrl}
                            alt="Uploaded studio nail preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-3">
                            <Camera className="w-5 h-5 text-[#8A7376] mx-auto mb-1" />
                            <p className="text-[11px] text-[#7A6266]">No photo yet</p>
                          </div>
                        )}
                      </div>
                      <div className="sm:col-span-8 space-y-2.5">
                        <p className="text-sm font-medium text-[#2B1B1E]">Authentic nail photograph</p>
                        <p className="text-xs text-[#6B5558] leading-relaxed">
                          Upload your own real photograph (JPEG, PNG, or WebP). Images are
                          automatically optimised for fast loading on mobile while staying crisp.
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#6D2433] text-white text-xs font-medium hover:bg-[#561B27] transition-colors cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            {previewPhotoUrl ? 'Replace photo' : 'Upload photo'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={handlePhotoSelect}
                            />
                          </label>
                          {previewPhotoUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setPendingPhoto(null);
                                setRemoveExistingPhoto(true);
                              }}
                              className="px-3 py-2 border border-[#DFCEC9] text-xs text-[#5A4448] hover:text-[#8D1D2C] cursor-pointer"
                            >
                              Remove photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Design name</label>
                        <input
                          type="text"
                          value={designTitle}
                          onChange={(e) => setDesignTitle(e.target.value)}
                          placeholder="e.g., Blush Silk Almond"
                          maxLength={100}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Collection</label>
                        <select
                          value={designCollectionId}
                          onChange={(e) => setDesignCollectionId(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          {collections.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">
                          Price ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={designPrice}
                          onChange={(e) => setDesignPrice(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm tabular-nums focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Availability</label>
                        <select
                          value={designAvailability}
                          onChange={(e) => setDesignAvailability(e.target.value as AvailabilityStatus)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          <option value="Made to Order">Made to Order</option>
                          <option value="Available">Available</option>
                          <option value="Booked Out">Booked Out</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Shape</label>
                        <select
                          value={designShape}
                          onChange={(e) => setDesignShape(e.target.value as NailShape)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          {NAIL_SHAPES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Length</label>
                        <select
                          value={designLength}
                          onChange={(e) => setDesignLength(e.target.value as NailLength)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          {NAIL_LENGTHS.map((l) => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={designDescription}
                        onChange={(e) => setDesignDescription(e.target.value)}
                        maxLength={600}
                        placeholder="Describe finish, colour depth, and craftsmanship details..."
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433] resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Customisation note</label>
                        <input
                          type="text"
                          value={designCustomNote}
                          onChange={(e) => setDesignCustomNote(e.target.value)}
                          maxLength={240}
                          placeholder="e.g., Glossy or matte finish available"
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Swatch hexes (comma separated)</label>
                        <input
                          type="text"
                          value={designSwatches}
                          onChange={(e) => setDesignSwatches(e.target.value)}
                          placeholder="#F3E6E4, #E6C2C6, #6D2433"
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                    </div>

                    {/* Quiz matching tags */}
                    <div className="space-y-3 pt-2 border-t border-[#EFE3E0]">
                      <p className="text-xs font-medium text-[#2B1B1E]">Quiz recommendation tags</p>
                      {(
                        [
                          ['Moods', MOOD_OPTIONS, designMoods, setDesignMoods],
                          ['Personalities', PERSONALITY_OPTIONS, designPersonalities, setDesignPersonalities],
                          ['Colour palette', COLOR_OPTIONS, designColors, setDesignColors],
                          ['Finish / aesthetic', AESTHETIC_OPTIONS, designAesthetics, setDesignAesthetics],
                        ] as [string, readonly string[], string[], (v: string[]) => void][]
                      ).map(([label, opts, current, setter]) => (
                        <div key={label}>
                          <p className="text-[11px] text-[#7A6266] mb-1.5">{label}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {opts.map((opt) => {
                              const active = current.includes(opt);
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => toggleTag(current, setter, opt)}
                                  className={`px-2.5 py-1 text-[11.5px] border transition-colors cursor-pointer ${
                                    active
                                      ? 'border-[#6D2433] bg-[#6D2433] text-white'
                                      : 'border-[#DFCEC9] bg-[#FCF9F7] text-[#5A4448] hover:border-[#6D2433]'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm text-[#2B1B1E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={designFeatured}
                        onChange={(e) => setDesignFeatured(e.target.checked)}
                        className="accent-[#6D2433] w-4 h-4"
                      />
                      Highlight as featured design
                    </label>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleDesignSubmit}
                      className="w-full py-3.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] disabled:bg-[#C8B2B5] transition-colors cursor-pointer"
                    >
                      {busy ? 'Saving...' : editingDesignId ? 'Save design changes' : 'Publish new design'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'collections' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6 space-y-3">
                    <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                      Collections ({collections.length})
                    </h3>
                    <div className="divide-y divide-[#E6D6D3] border border-[#E6D6D3] bg-white">
                      {collections.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => {
                            setEditingColId(c.id);
                            setColName(c.name);
                            setColDescription(c.description);
                            setColSwatch(c.swatchHex);
                          }}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer ${
                            editingColId === c.id ? 'bg-[#F8EDEB]' : 'hover:bg-[#FCF9F7]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-5 h-5 rounded-full border border-[#2B1B1E]/10 shrink-0"
                              style={{ backgroundColor: c.swatchHex }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#2B1B1E] truncate">{c.name}</p>
                              <p className="text-xs text-[#6B5558] truncate">{c.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6 bg-white border border-[#E6D6D3] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        {editingColId ? 'Edit collection' : 'Add collection'}
                      </h3>
                      {editingColId && isUsingDatabase && (
                        <button
                          type="button"
                          onClick={() => {
                            setBusy(true);
                            onDeleteCollection(editingColId)
                              .then(() => {
                                showNotice('Collection deleted.');
                                setEditingColId('');
                                setColName('');
                                setColDescription('');
                              })
                              .catch(showError)
                              .finally(() => setBusy(false));
                          }}
                          className="text-xs text-[#8D1D2C] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Collection name</label>
                      <input
                        type="text"
                        value={colName}
                        onChange={(e) => setColName(e.target.value)}
                        maxLength={80}
                        placeholder="e.g., Bridal & Pearl"
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Short description</label>
                      <textarea
                        rows={2}
                        value={colDescription}
                        onChange={(e) => setColDescription(e.target.value)}
                        maxLength={320}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433] resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Accent swatch colour</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={colSwatch}
                          onChange={(e) => setColSwatch(e.target.value)}
                          className="w-10 h-10 border border-[#DFCEC9] bg-white cursor-pointer"
                        />
                        <input
                          type="text"
                          value={colSwatch}
                          onChange={(e) => setColSwatch(e.target.value)}
                          className="flex-1 px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleCollectionSubmit}
                      className="w-full py-3 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] cursor-pointer"
                    >
                      {editingColId ? 'Save collection' : 'Create collection'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'pricing' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        Services & Pricing ({services.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSrvId('');
                          setSrvName('');
                          setSrvPrice('45');
                          setSrvDuration('3–5 working days');
                          setSrvDescription('');
                        }}
                        className="text-xs font-medium text-[#6D2433] hover:underline cursor-pointer"
                      >
                        + New item
                      </button>
                    </div>
                    <div className="divide-y divide-[#E6D6D3] border border-[#E6D6D3] bg-white">
                      {services.map((s) => (
                        <div
                          key={s.id}
                          onClick={() => {
                            setEditingSrvId(s.id);
                            setSrvName(s.name);
                            setSrvCategory(s.category);
                            setSrvPrice(String(s.price));
                            setSrvDuration(s.duration);
                            setSrvDescription(s.description);
                            setSrvIsStarting(s.isStartingPrice);
                          }}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer ${
                            editingSrvId === s.id ? 'bg-[#F8EDEB]' : 'hover:bg-[#FCF9F7]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#2B1B1E] truncate">{s.name}</p>
                            <p className="text-xs text-[#6B5558]">{s.category}</p>
                          </div>
                          <span className="text-sm font-medium text-[#2B1B1E] tabular-nums shrink-0">
                            {s.isStartingPrice ? 'From ' : ''}
                            {formatPrice(s.price, settings.currencySymbol)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6 bg-white border border-[#E6D6D3] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        {editingSrvId ? 'Edit pricing item' : 'Add pricing item'}
                      </h3>
                      {editingSrvId && isUsingDatabase && (
                        <button
                          type="button"
                          onClick={() => {
                            setBusy(true);
                            onDeleteService(editingSrvId)
                              .then(() => {
                                showNotice('Pricing item deleted.');
                                setEditingSrvId('');
                                setSrvName('');
                              })
                              .catch(showError)
                              .finally(() => setBusy(false));
                          }}
                          className="text-xs text-[#8D1D2C] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Service or set name</label>
                      <input
                        type="text"
                        value={srvName}
                        onChange={(e) => setSrvName(e.target.value)}
                        maxLength={100}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Category</label>
                        <select
                          value={srvCategory}
                          onChange={(e) => setSrvCategory(e.target.value as ServiceCategory)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          <option value="Press-On Sets">Press-On Sets</option>
                          <option value="Toe Nails & Pedicure">Toe Nails &amp; Pedicure</option>
                          <option value="Studio Services">Studio Services</option>
                          <option value="Custom Add-Ons">Custom Add-Ons</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">
                          Price ({settings.currencySymbol})
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={srvPrice}
                          onChange={(e) => setSrvPrice(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm tabular-nums focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Turnaround / Duration</label>
                      <input
                        type="text"
                        value={srvDuration}
                        onChange={(e) => setSrvDuration(e.target.value)}
                        maxLength={60}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={srvDescription}
                        onChange={(e) => setSrvDescription(e.target.value)}
                        maxLength={320}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433] resize-none"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm text-[#2B1B1E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={srvIsStarting}
                        onChange={(e) => setSrvIsStarting(e.target.checked)}
                        className="accent-[#6D2433] w-4 h-4"
                      />
                      Display as starting price (&quot;From ...&quot;)
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleServiceSubmit}
                      className="w-full py-3 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] cursor-pointer"
                    >
                      {editingSrvId ? 'Save pricing changes' : 'Add pricing item'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'reviews' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        Client Reviews ({reviews.length})
                      </h3>
                      <button
                        type="button"
                        onClick={resetReviewForm}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6D2433] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        New review
                      </button>
                    </div>

                    {reviews.length === 0 ? (
                      <p className="text-xs text-[#6B5558] bg-[#F7F1EE] border border-[#E6D6D3] p-4 leading-relaxed">
                        No reviews published yet. Add genuine client feedback and real customer
                        nail photos using the form on the right.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E6D6D3] border border-[#E6D6D3] bg-white">
                        {reviews.map((rev) => {
                          const hasImg = Boolean(
                            reviewMediaMap[rev.id] && isSafeImageDataUrl(reviewMediaMap[rev.id].dataUrl),
                          );
                          const active = editingReviewId === rev.id;
                          return (
                            <div
                              key={rev.id}
                              onClick={() => loadReviewIntoForm(rev)}
                              className={`p-3.5 flex items-center gap-3 cursor-pointer transition-colors ${
                                active ? 'bg-[#F8EDEB]' : 'hover:bg-[#FCF9F7]'
                              }`}
                            >
                              <div className="w-12 h-12 shrink-0 border border-[#E6D6D3] bg-[#F3E6E4] overflow-hidden flex items-center justify-center">
                                {hasImg ? (
                                  <img
                                    src={reviewMediaMap[rev.id].dataUrl}
                                    alt={rev.customerName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Camera className="w-4 h-4 text-[#8A7376]" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-[#2B1B1E] truncate">
                                  {rev.customerName}
                                  {rev.location ? ` · ${rev.location}` : ''}
                                </p>
                                <p className="text-xs text-[#6B5558] truncate">{rev.quote}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 bg-white border border-[#E6D6D3] p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-[#EFE3E0] pb-3">
                      <h3 className="font-display text-2xl font-medium text-[#2B1B1E]">
                        {editingReviewId ? 'Edit client review' : 'Add genuine client review'}
                      </h3>
                      {editingReviewId && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setBusy(true);
                            onDeleteReview(editingReviewId)
                              .then(() => {
                                showNotice('Client review deleted.');
                                resetReviewForm();
                              })
                              .catch(showError)
                              .finally(() => setBusy(false));
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#8D1D2C] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 bg-[#FCF9F7] border border-[#E6D6D3]">
                      <div className="sm:col-span-4 aspect-square border border-[#DECBC7] bg-[#F3E6E4] overflow-hidden flex items-center justify-center">
                        {previewReviewPhotoUrl ? (
                          <img
                            src={previewReviewPhotoUrl}
                            alt="Uploaded customer nail preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-3">
                            <Camera className="w-5 h-5 text-[#8A7376] mx-auto mb-1" />
                            <p className="text-[11px] text-[#7A6266]">Optional photo</p>
                          </div>
                        )}
                      </div>
                      <div className="sm:col-span-8 space-y-2.5">
                        <p className="text-sm font-medium text-[#2B1B1E]">
                          Real customer nail photo
                        </p>
                        <p className="text-xs text-[#6B5558] leading-relaxed">
                          Upload an authentic client nail photograph shared with your permission.
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#6D2433] text-white text-xs font-medium hover:bg-[#561B27] transition-colors cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            {previewReviewPhotoUrl ? 'Replace photo' : 'Upload customer photo'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={handleReviewPhotoSelect}
                            />
                          </label>
                          {previewReviewPhotoUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setPendingReviewPhoto(null);
                                setRemoveExistingReviewPhoto(true);
                              }}
                              className="px-3 py-2 border border-[#DFCEC9] text-xs text-[#5A4448] hover:text-[#8D1D2C] cursor-pointer"
                            >
                              Remove photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Client name / handle</label>
                        <input
                          type="text"
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          placeholder="e.g., Amaka O."
                          maxLength={80}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">City / Country (optional)</label>
                        <input
                          type="text"
                          value={reviewLocation}
                          onChange={(e) => setReviewLocation(e.target.value)}
                          placeholder="e.g., Lagos or London, UK"
                          maxLength={80}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Set worn (optional)</label>
                        <input
                          type="text"
                          value={reviewSetWorn}
                          onChange={(e) => setReviewSetWorn(e.target.value)}
                          placeholder="e.g., Blush Silk Almond"
                          maxLength={100}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5558] mb-1">Rating</label>
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                        >
                          <option value="5">5 stars</option>
                          <option value="4">4 stars</option>
                          <option value="3">3 stars</option>
                          <option value="2">2 stars</option>
                          <option value="1">1 star</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Genuine client feedback</label>
                      <textarea
                        rows={3}
                        value={reviewQuote}
                        onChange={(e) => setReviewQuote(e.target.value)}
                        maxLength={500}
                        placeholder="Paste or type what your client actually said about their set..."
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433] resize-none"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleReviewSubmit}
                      className="w-full py-3.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] disabled:bg-[#C8B2B5] transition-colors cursor-pointer"
                    >
                      {busy ? 'Saving...' : editingReviewId ? 'Save review changes' : 'Publish client review'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'settings' && (
                <div className="max-w-3xl bg-white border border-[#E6D6D3] p-6 sm:p-8 space-y-6">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#2B1B1E] mb-1">
                      Brand, WhatsApp &amp; Delivery
                    </h3>
                    <p className="text-xs text-[#6B5558]">
                      Updates appear immediately across the public website.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Brand name</label>
                      <input
                        type="text"
                        value={formSettings.brandName}
                        onChange={(e) => setFormSettings((p) => ({ ...p, brandName: e.target.value }))}
                        maxLength={80}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Studio subtitle</label>
                      <input
                        type="text"
                        value={formSettings.studioSubtitle}
                        onChange={(e) => setFormSettings((p) => ({ ...p, studioSubtitle: e.target.value }))}
                        maxLength={120}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">
                        WhatsApp number (with country code)
                      </label>
                      <input
                        type="text"
                        value={formSettings.whatsappNumber}
                        onChange={(e) => setFormSettings((p) => ({ ...p, whatsappNumber: e.target.value }))}
                        placeholder="e.g., 2348012345678"
                        maxLength={24}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm tabular-nums focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Instagram handle</label>
                      <input
                        type="text"
                        value={formSettings.instagramHandle}
                        onChange={(e) => setFormSettings((p) => ({ ...p, instagramHandle: e.target.value }))}
                        maxLength={64}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#6B5558] mb-1.5">Currency symbol</label>
                    <div className="flex flex-wrap items-center gap-2">
                      {CURRENCY_PRESETS.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => setFormSettings((p) => ({ ...p, currencySymbol: sym }))}
                          className={`px-3 py-1.5 text-sm border cursor-pointer ${
                            formSettings.currencySymbol === sym
                              ? 'border-[#6D2433] bg-[#6D2433] text-white'
                              : 'border-[#DFCEC9] bg-[#FCF9F7] text-[#2B1B1E]'
                          }`}
                        >
                          {sym}
                        </button>
                      ))}
                      <input
                        type="text"
                        value={formSettings.currencySymbol}
                        onChange={(e) => setFormSettings((p) => ({ ...p, currencySymbol: e.target.value.slice(0, 6) }))}
                        className="w-20 px-2.5 py-1.5 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Featured hero design</label>
                      <select
                        value={formSettings.heroDesignId}
                        onChange={(e) => setFormSettings((p) => ({ ...p, heroDesignId: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      >
                        <option value="">Automatic (first uploaded photo)</option>
                        {designs.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.title} {mediaMap[d.id] ? '(has real photo)' : '(placeholder)'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Nail of the Month</label>
                      <select
                        value={formSettings.nailOfTheMonthDesignId}
                        onChange={(e) => setFormSettings((p) => ({ ...p, nailOfTheMonthDesignId: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      >
                        <option value="">Automatic (first featured set)</option>
                        {designs.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.title} {mediaMap[d.id] ? '(has real photo)' : '(placeholder)'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Typical custom lead time</label>
                      <input
                        type="text"
                        value={formSettings.customLeadTime}
                        onChange={(e) => setFormSettings((p) => ({ ...p, customLeadTime: e.target.value }))}
                        maxLength={80}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B5558] mb-1">Location / Shipping line</label>
                      <input
                        type="text"
                        value={formSettings.locationLabel}
                        onChange={(e) => setFormSettings((p) => ({ ...p, locationLabel: e.target.value }))}
                        maxLength={100}
                        className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#6B5558] mb-1">Delivery packaging note</label>
                    <input
                      type="text"
                      value={formSettings.freeDeliveryNote}
                      onChange={(e) => setFormSettings((p) => ({ ...p, freeDeliveryNote: e.target.value }))}
                      maxLength={120}
                      className="w-full px-3 py-2 bg-[#FCF9F7] border border-[#DFCEC9] text-sm focus:outline-none focus:border-[#6D2433]"
                    />
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#EFE3E0]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#2B1B1E]">
                        Nigeria &amp; international delivery zones
                      </p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setFormSettings((p) => ({
                              ...p,
                              deliveryZones: DEFAULT_DELIVERY_ZONES,
                            }))
                          }
                          className="text-xs text-[#5A4448] hover:text-[#6D2433] underline cursor-pointer"
                        >
                          Load Nigeria &amp; international defaults
                        </button>
                        {formSettings.deliveryZones.length < 8 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormSettings((p) => ({
                                ...p,
                                deliveryZones: [
                                  ...p.deliveryZones,
                                  { region: 'New zone', eta: '2–4 working days', fee: 'Confirm on WhatsApp', note: '' },
                                ],
                              }))
                            }
                            className="text-xs text-[#6D2433] hover:underline cursor-pointer"
                          >
                            + Add zone
                          </button>
                        )}
                      </div>
                    </div>
                    {formSettings.deliveryZones.map((zone, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 bg-[#FCF9F7] border border-[#E6D6D3]">
                        <input
                          type="text"
                          value={zone.region}
                          onChange={(e) => updateZone(idx, 'region', e.target.value)}
                          placeholder="Region"
                          className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-[#DFCEC9] text-xs"
                        />
                        <input
                          type="text"
                          value={zone.eta}
                          onChange={(e) => updateZone(idx, 'eta', e.target.value)}
                          placeholder="ETA"
                          className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-[#DFCEC9] text-xs"
                        />
                        <input
                          type="text"
                          value={zone.fee}
                          onChange={(e) => updateZone(idx, 'fee', e.target.value)}
                          placeholder="Fee"
                          className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-[#DFCEC9] text-xs"
                        />
                        <input
                          type="text"
                          value={zone.note}
                          onChange={(e) => updateZone(idx, 'note', e.target.value)}
                          placeholder="Note"
                          className="sm:col-span-2 px-2.5 py-1.5 bg-white border border-[#DFCEC9] text-xs"
                        />
                        <button
                          type="button"
                          aria-label="Remove zone"
                          onClick={() =>
                            setFormSettings((p) => ({
                              ...p,
                              deliveryZones: p.deliveryZones.filter((_, i) => i !== idx),
                            }))
                          }
                          className="sm:col-span-1 text-[#8D1D2C] text-xs flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSettingsSave}
                    className="w-full py-3.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] cursor-pointer"
                  >
                    {busy ? 'Saving...' : 'Save studio & delivery settings'}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
