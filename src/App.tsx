import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_DESIGNS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from './data/defaults';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './lib/firebase';
import { EMPTY_QUIZ_ANSWERS } from './lib/quiz';
import { isSafeImageDataUrl } from './lib/imageUtils';
import type {
  CollectionItem,
  DesignItem,
  DesignMediaItem,
  QuizAnswers,
  ReviewItem,
  ServiceItem,
  StudioSettings,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PersonalityQuiz } from './components/PersonalityQuiz';
import { GallerySection } from './components/GallerySection';
import { CollectionsSection } from './components/CollectionsSection';
import { PricingSection } from './components/PricingSection';
import { SizingGuideSection } from './components/SizingGuideSection';
import { AftercareSection } from './components/AftercareSection';
import { ReviewsSection } from './components/ReviewsSection';
import { DeliveryBookingSection } from './components/DeliveryBookingSection';
import { DesignModal } from './components/DesignModal';
import { StudioManagerModal, type StudioTab } from './components/StudioManagerModal';
import { Footer } from './components/Footer';

const QUIZ_STORAGE_KEY = 'nailsbytee_quiz_v1';
const SAVED_STORAGE_KEY = 'nailsbytee_saved_v1';
const STUDIO_MANAGER_PATHS = new Set(['/studio-manager', '/studio']);
const STUDIO_MANAGER_HASHES = new Set(['#studio-manager', '#studio']);

function isStudioManagerRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const hash = window.location.hash.trim().toLowerCase();
  return STUDIO_MANAGER_PATHS.has(pathname) || STUDIO_MANAGER_HASHES.has(hash);
}
const CATALOG_CACHE_KEY = 'nailsbytee_catalog_cache_v1';
const CATALOG_MEDIA_CACHE_KEY = 'nailsbytee_media_cache_v1';
const CATALOG_CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedCatalogPayload {
  savedAt: number;
  hasData: boolean;
  collections: CollectionItem[];
  designs: DesignItem[];
  services: ServiceItem[];
  reviews: ReviewItem[];
  settings: StudioSettings;
}

interface CachedMediaPayload {
  savedAt: number;
  mediaMap: Record<string, DesignMediaItem>;
  reviewMediaMap: Record<string, DesignMediaItem>;
}

function readCachedCatalog(): CachedCatalogPayload | null {
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCatalogPayload>;
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    if (!Array.isArray(parsed.collections) || !Array.isArray(parsed.designs)) return null;
    return {
      savedAt: parsed.savedAt,
      hasData: Boolean(parsed.hasData),
      collections: parsed.collections,
      designs: parsed.designs,
      services: Array.isArray(parsed.services) ? parsed.services : DEFAULT_SERVICES,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS,
    };
  } catch {
    return null;
  }
}

function writeCachedCatalog(payload: CachedCatalogPayload): void {
  try {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

function readCachedMedia(): CachedMediaPayload | null {
  try {
    const raw = window.localStorage.getItem(CATALOG_MEDIA_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedMediaPayload>;
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    return {
      savedAt: parsed.savedAt,
      mediaMap: parsed.mediaMap && typeof parsed.mediaMap === 'object' ? parsed.mediaMap : {},
      reviewMediaMap:
        parsed.reviewMediaMap && typeof parsed.reviewMediaMap === 'object'
          ? parsed.reviewMediaMap
          : {},
    };
  } catch {
    return null;
  }
}

function writeCachedMedia(payload: CachedMediaPayload): void {
  try {
    window.localStorage.setItem(CATALOG_MEDIA_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // base64 media may exceed localStorage quota; fail silently
  }
}

function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: unknown; message?: unknown };
  const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
  const msg = typeof err.message === 'string' ? err.message.toLowerCase() : '';
  return code === 'resource-exhausted' || msg.includes('quota exceeded') || msg.includes('quota limit');
}

function readStoredQuiz(): QuizAnswers {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return EMPTY_QUIZ_ANSWERS;
    const parsed = JSON.parse(raw) as Partial<QuizAnswers>;
    return { ...EMPTY_QUIZ_ANSWERS, ...parsed };
  } catch {
    return EMPTY_QUIZ_ANSWERS;
  }
}

function readStoredSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function NailsByTeeApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ownerCheckReady, setOwnerCheckReady] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [tokenEmail, setTokenEmail] = useState('');
  const [tokenEmailVerified, setTokenEmailVerified] = useState(false);

  const [dbHasData, setDbHasData] = useState(false);
  const [collections, setCollections] = useState<CollectionItem[]>(DEFAULT_COLLECTIONS);
  const [designs, setDesigns] = useState<DesignItem[]>(DEFAULT_DESIGNS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [mediaMap, setMediaMap] = useState<Record<string, DesignMediaItem>>({});
  const [reviewMediaMap, setReviewMediaMap] = useState<Record<string, DesignMediaItem>>({});

  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers>(() => readStoredQuiz());
  const [savedIds, setSavedIds] = useState<string[]>(() => readStoredSavedIds());
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('all');
  const [bookingPrefill, setBookingPrefill] = useState('');

  const [activeDesign, setActiveDesign] = useState<{
    design: DesignItem;
    personality?: string;
  } | null>(null);

  const [studioOpen, setStudioOpen] = useState(() => isStudioManagerRoute());
  const [studioTab, setStudioTab] = useState<StudioTab>('designs');
  const [focusDesignId, setFocusDesignId] = useState<string | null>(null);

  useEffect(() => {
    const syncRoute = () => {
      if (isStudioManagerRoute()) {
        setStudioOpen(true);
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Auth listener synced with Firestore rules claims
  useEffect(() => {
    let cancelled = false;

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        if (!cancelled) {
          setIsOwner(false);
          setTokenEmail('');
          setTokenEmailVerified(false);
          setOwnerCheckReady(true);
        }
        return;
      }

      if (!cancelled) {
        setOwnerCheckReady(false);
      }

      try {
        const tokenResult = await currentUser.getIdTokenResult();
        const claimEmail =
          typeof tokenResult.claims.email === 'string'
            ? tokenResult.claims.email
            : currentUser.email || '';
        const claimVerified =
          tokenResult.claims.email_verified === true || currentUser.emailVerified === true;

        let allowed =
          claimVerified && claimEmail.toLowerCase() === OWNER_EMAIL.toLowerCase();

        if (!allowed && claimVerified) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            allowed = adminSnap.exists();
          } catch {
            allowed = false;
          }
        }

        if (!cancelled) {
          setTokenEmail(claimEmail);
          setTokenEmailVerified(claimVerified);
          setIsOwner(allowed);
          setOwnerCheckReady(true);
        }
      } catch {
        const fallbackEmail = currentUser.email || '';
        const fallbackVerified = currentUser.emailVerified === true;
        if (!cancelled) {
          setTokenEmail(fallbackEmail);
          setTokenEmailVerified(fallbackVerified);
          setIsOwner(
            fallbackVerified && fallbackEmail.toLowerCase() === OWNER_EMAIL.toLowerCase(),
          );
          setOwnerCheckReady(true);
        }
      }
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  // Load public catalog from Firestore with local caching to protect daily read quota
  const loadCatalogFromFirestore = useCallback(async (forceRefresh = true) => {
    const cachedCatalog = readCachedCatalog();
    const cachedMedia = readCachedMedia();

    if (cachedCatalog && !forceRefresh) {
      setDbHasData(cachedCatalog.hasData);
      if (cachedCatalog.collections.length > 0) setCollections(cachedCatalog.collections);
      if (cachedCatalog.designs.length > 0) setDesigns(cachedCatalog.designs);
      if (cachedCatalog.services.length > 0) setServices(cachedCatalog.services);
      setReviews(cachedCatalog.reviews);
      setSettings(cachedCatalog.settings);
      if (cachedMedia) {
        setMediaMap(cachedMedia.mediaMap);
        setReviewMediaMap(cachedMedia.reviewMediaMap);
      }
      if (Date.now() - cachedCatalog.savedAt < CATALOG_CACHE_TTL_MS) {
        return;
      }
    }

    try {
      const results = await Promise.allSettled([
        getDocs(query(collection(db, 'collections'), orderBy('sortOrder', 'asc'), limit(40))),
        getDocs(query(collection(db, 'designs'), orderBy('sortOrder', 'asc'), limit(60))),
        getDocs(query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'reviews'), orderBy('sortOrder', 'asc'), limit(30))),
        getDoc(doc(db, 'settings', 'studio')),
      ]);

      const rejected = results.filter(
        (r): r is PromiseRejectedResult => r.status === 'rejected',
      );
      if (rejected.some((r) => isQuotaExceededError(r.reason))) {
        console.warn(
          'Studio catalog read quota reached for today; showing cached or starter studio content until quota resets.',
        );
        return;
      }

      const [colRes, desRes, srvRes, revRes, settingsRes] = results;
      const colSnap = colRes.status === 'fulfilled' ? colRes.value : null;
      const desSnap = desRes.status === 'fulfilled' ? desRes.value : null;
      const srvSnap = srvRes.status === 'fulfilled' ? srvRes.value : null;
      const revSnap = revRes.status === 'fulfilled' ? revRes.value : null;
      const settingsSnap = settingsRes.status === 'fulfilled' ? settingsRes.value : null;

      if (!colSnap && !desSnap && !srvSnap && !revSnap && !settingsSnap) {
        const firstReason = rejected[0]?.reason;
        console.warn('Could not load studio catalog right now:', firstReason);
        return;
      }

      const loadedCols: CollectionItem[] = colSnap
        ? colSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              slug: String(data.slug || d.id),
              description: String(data.description || ''),
              swatchHex: String(data.swatchHex || '#E6C6C8'),
              sortOrder: Number(data.sortOrder ?? 0),
              ownerId: String(data.ownerId || ''),
            };
          })
        : cachedCatalog?.collections || [];

      const loadedDesigns: DesignItem[] = desSnap
        ? desSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              collectionId: String(data.collectionId || ''),
              price: Number(data.price ?? 0),
              length: data.length,
              shape: data.shape,
              colors: Array.isArray(data.colors) ? data.colors : [],
              moods: Array.isArray(data.moods) ? data.moods : [],
              personalities: Array.isArray(data.personalities) ? data.personalities : [],
              aesthetics: Array.isArray(data.aesthetics) ? data.aesthetics : [],
              swatchHexes: Array.isArray(data.swatchHexes) ? data.swatchHexes : ['#F3E6E4', '#6D2433'],
              description: String(data.description || ''),
              customNote: String(data.customNote || ''),
              availability: data.availability || 'Made to Order',
              featured: Boolean(data.featured),
              hasPhoto: Boolean(data.hasPhoto),
              photoAlt: String(data.photoAlt || ''),
              sortOrder: Number(data.sortOrder ?? 0),
              ownerId: String(data.ownerId || ''),
            };
          })
        : cachedCatalog?.designs || [];

      const loadedServices: ServiceItem[] = srvSnap
        ? srvSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              category: data.category,
              price: Number(data.price ?? 0),
              duration: String(data.duration || ''),
              description: String(data.description || ''),
              isStartingPrice: Boolean(data.isStartingPrice),
              sortOrder: Number(data.sortOrder ?? 0),
              ownerId: String(data.ownerId || ''),
            };
          })
        : cachedCatalog?.services || [];

      const loadedReviews: ReviewItem[] = revSnap
        ? revSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              customerName: String(data.customerName || ''),
              location: String(data.location || ''),
              setWorn: String(data.setWorn || ''),
              quote: String(data.quote || ''),
              rating: Number(data.rating ?? 5),
              hasPhoto: Boolean(data.hasPhoto),
              photoAlt: String(data.photoAlt || ''),
              sortOrder: Number(data.sortOrder ?? 0),
              ownerId: String(data.ownerId || ''),
            };
          })
        : cachedCatalog?.reviews || [];

      const hasAny = loadedCols.length > 0 || loadedDesigns.length > 0 || loadedServices.length > 0;
      setDbHasData(hasAny);

      if (loadedCols.length > 0) setCollections(loadedCols);
      if (loadedDesigns.length > 0) setDesigns(loadedDesigns);
      if (loadedServices.length > 0) setServices(loadedServices);
      setReviews(loadedReviews);

      let nextSettings: StudioSettings = cachedCatalog?.settings || DEFAULT_SETTINGS;
      if (settingsSnap && settingsSnap.exists()) {
        const data = settingsSnap.data();
        nextSettings = {
          ...DEFAULT_SETTINGS,
          brandName: String(data.brandName || DEFAULT_SETTINGS.brandName),
          studioSubtitle: String(data.studioSubtitle || ''),
          heroHeadline: String(data.heroHeadline || DEFAULT_SETTINGS.heroHeadline),
          heroLead: String(data.heroLead || DEFAULT_SETTINGS.heroLead),
          heroDesignId: String(data.heroDesignId || ''),
          nailOfTheMonthDesignId: String(data.nailOfTheMonthDesignId || ''),
          whatsappNumber: String(data.whatsappNumber || ''),
          instagramHandle: String(data.instagramHandle || ''),
          locationLabel: String(data.locationLabel || ''),
          currencySymbol: String(data.currencySymbol || '₦'),
          customLeadTime: String(data.customLeadTime || DEFAULT_SETTINGS.customLeadTime),
          freeDeliveryNote: String(data.freeDeliveryNote || DEFAULT_SETTINGS.freeDeliveryNote),
          deliveryZones: Array.isArray(data.deliveryZones)
            ? data.deliveryZones
            : DEFAULT_SETTINGS.deliveryZones,
          updatedBy: String(data.updatedBy || ''),
        };
        setSettings(nextSettings);
      }

      if (rejected.length === 0) {
        writeCachedCatalog({
          savedAt: Date.now(),
          hasData: hasAny,
          collections: loadedCols,
          designs: loadedDesigns,
          services: loadedServices,
          reviews: loadedReviews,
          settings: nextSettings,
        });
      }

      // Only fetch design_media when designs actually have uploaded photos.
      let nextMedia: Record<string, DesignMediaItem> = cachedMedia?.mediaMap || {};
      const photoDesigns = loadedDesigns.filter((d) => d.hasPhoto);
      if (photoDesigns.length > 0) {
        try {
          const mediaSnap = await getDocs(query(collection(db, 'design_media'), limit(60)));
          nextMedia = {};
          mediaSnap.docs.forEach((mDoc) => {
            const m = mDoc.data();
            if (typeof m.dataUrl === 'string' && isSafeImageDataUrl(m.dataUrl)) {
              nextMedia[mDoc.id] = {
                id: mDoc.id,
                mimeType: m.mimeType,
                dataUrl: m.dataUrl,
                width: Number(m.width ?? 0),
                height: Number(m.height ?? 0),
                ownerId: String(m.ownerId || ''),
              };
            }
          });
          setMediaMap(nextMedia);
        } catch (mediaError) {
          if (!isQuotaExceededError(mediaError)) {
            console.warn('Could not load design photos right now:', mediaError);
          }
        }
      } else {
        nextMedia = {};
        setMediaMap({});
      }

      // Only fetch review_media when reviews have uploaded customer nail photos.
      let nextRevMedia: Record<string, DesignMediaItem> = cachedMedia?.reviewMediaMap || {};
      const photoReviews = loadedReviews.filter((r) => r.hasPhoto);
      if (photoReviews.length > 0) {
        try {
          const revMediaSnap = await getDocs(query(collection(db, 'review_media'), limit(30)));
          nextRevMedia = {};
          revMediaSnap.docs.forEach((mDoc) => {
            const m = mDoc.data();
            if (typeof m.dataUrl === 'string' && isSafeImageDataUrl(m.dataUrl)) {
              nextRevMedia[mDoc.id] = {
                id: mDoc.id,
                mimeType: m.mimeType,
                dataUrl: m.dataUrl,
                width: Number(m.width ?? 0),
                height: Number(m.height ?? 0),
                ownerId: String(m.ownerId || ''),
              };
            }
          });
          setReviewMediaMap(nextRevMedia);
        } catch (revMediaError) {
          if (!isQuotaExceededError(revMediaError)) {
            console.warn('Could not load customer review photos right now:', revMediaError);
          }
        }
      } else {
        nextRevMedia = {};
        setReviewMediaMap({});
      }

      writeCachedMedia({
        savedAt: Date.now(),
        mediaMap: nextMedia,
        reviewMediaMap: nextRevMedia,
      });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        console.warn(
          'Studio catalog read quota reached for today; showing cached or starter studio content until quota resets.',
        );
      } else {
        console.warn('Could not load studio catalog right now:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void loadCatalogFromFirestore(false);
  }, [authReady, loadCatalogFromFirestore]);

  // Persist visitor quiz & saved looks locally (no account required for visitors).
  useEffect(() => {
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizAnswers));
    } catch {
      // ignore storage quota errors
    }
  }, [quizAnswers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  const toggleSaveDesign = (designId: string) => {
    setSavedIds((prev) =>
      prev.includes(designId) ? prev.filter((id) => id !== designId) : [...prev, designId],
    );
  };

  const heroDesign = useMemo(() => {
    if (settings.heroDesignId) {
      const explicit = designs.find((d) => d.id === settings.heroDesignId);
      if (explicit) return explicit;
    }
    const withPhoto = designs.find(
      (d) => mediaMap[d.id] && isSafeImageDataUrl(mediaMap[d.id].dataUrl),
    );
    if (withPhoto) return withPhoto;
    return designs.find((d) => d.featured) || designs[0] || null;
  }, [designs, mediaMap, settings.heroDesignId]);

  const heroMedia = heroDesign ? mediaMap[heroDesign.id] || null : null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openStudioManager = (tab: StudioTab = 'designs', designId?: string | null) => {
    setStudioTab(tab);
    setFocusDesignId(designId || null);
    setStudioOpen(true);
  };

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  // One-click explicit owner seeding (never auto-runs on mount).
  const handleSeedStarterData = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');

    try {
      // Phase 1: commit parent collections first so designs always have committed parent docs.
      const colBatch = writeBatch(db);
      let colWrites = 0;
      for (const col of DEFAULT_COLLECTIONS) {
        const ref = doc(db, 'collections', col.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          colBatch.set(ref, {
            name: col.name,
            slug: col.slug,
            description: col.description,
            swatchHex: col.swatchHex,
            sortOrder: col.sortOrder,
            ownerId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          colWrites += 1;
        }
      }
      if (colWrites > 0) {
        await colBatch.commit();
      }

      // Phase 2: commit designs, services, and studio settings (skipping existing records).
      const dataBatch = writeBatch(db);
      let dataWrites = 0;
      for (const des of DEFAULT_DESIGNS) {
        const ref = doc(db, 'designs', des.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          dataBatch.set(ref, {
            title: des.title,
            collectionId: des.collectionId,
            price: des.price,
            length: des.length,
            shape: des.shape,
            colors: des.colors,
            moods: des.moods,
            personalities: des.personalities,
            aesthetics: des.aesthetics,
            swatchHexes: des.swatchHexes,
            description: des.description,
            customNote: des.customNote,
            availability: des.availability,
            featured: des.featured,
            hasPhoto: false,
            photoAlt: des.photoAlt,
            sortOrder: des.sortOrder,
            ownerId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          dataWrites += 1;
        }
      }
      for (const srv of DEFAULT_SERVICES) {
        const ref = doc(db, 'services', srv.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          dataBatch.set(ref, {
            name: srv.name,
            category: srv.category,
            price: srv.price,
            duration: srv.duration,
            description: srv.description,
            isStartingPrice: srv.isStartingPrice,
            sortOrder: srv.sortOrder,
            ownerId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          dataWrites += 1;
        }
      }
      const settingsRef = doc(db, 'settings', 'studio');
      const settingsSnap = await getDoc(settingsRef);
      if (!settingsSnap.exists()) {
        dataBatch.set(settingsRef, {
          brandName: DEFAULT_SETTINGS.brandName,
          studioSubtitle: DEFAULT_SETTINGS.studioSubtitle,
          heroHeadline: DEFAULT_SETTINGS.heroHeadline,
          heroLead: DEFAULT_SETTINGS.heroLead,
          heroDesignId: '',
          nailOfTheMonthDesignId: '',
          whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
          instagramHandle: DEFAULT_SETTINGS.instagramHandle,
          locationLabel: DEFAULT_SETTINGS.locationLabel,
          currencySymbol: DEFAULT_SETTINGS.currencySymbol,
          customLeadTime: DEFAULT_SETTINGS.customLeadTime,
          freeDeliveryNote: DEFAULT_SETTINGS.freeDeliveryNote,
          deliveryZones: DEFAULT_SETTINGS.deliveryZones,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
        dataWrites += 1;
      }
      if (dataWrites > 0) {
        await dataBatch.commit();
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'starter-catalog');
    }
  };

  const handleSaveDesign = async (
    payload: Omit<DesignItem, 'ownerId'>,
    photo?: {
      mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
      dataUrl: string;
      width: number;
      height: number;
    } | null,
    removePhoto?: boolean,
  ) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');

    if (!dbHasData) {
      await handleSeedStarterData();
    }

    // Ensure target collection exists before writing design (matches Firestore exists() invariant).
    const colRef = doc(db, 'collections', payload.collectionId);
    const colSnap = await getDoc(colRef);
    if (!colSnap.exists()) {
      throw new Error('Selected collection has not been saved to the database yet.');
    }

    try {
      if (photo) {
        const mediaRef = doc(db, 'design_media', payload.id);
        const existingMedia = await getDoc(mediaRef);
        if (existingMedia.exists()) {
          await updateDoc(mediaRef, {
            mimeType: photo.mimeType,
            dataUrl: photo.dataUrl,
            width: photo.width,
            height: photo.height,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(mediaRef, {
            mimeType: photo.mimeType,
            dataUrl: photo.dataUrl,
            width: photo.width,
            height: photo.height,
            ownerId: uid,
            updatedAt: serverTimestamp(),
          });
        }
      } else if (removePhoto) {
        const mediaRef = doc(db, 'design_media', payload.id);
        const existingMedia = await getDoc(mediaRef);
        if (existingMedia.exists()) {
          await deleteDoc(mediaRef);
        }
      }

      const desRef = doc(db, 'designs', payload.id);
      const existingDes = await getDoc(desRef);
      if (existingDes.exists()) {
        await updateDoc(desRef, {
          title: payload.title,
          collectionId: payload.collectionId,
          price: payload.price,
          length: payload.length,
          shape: payload.shape,
          colors: payload.colors,
          moods: payload.moods,
          personalities: payload.personalities,
          aesthetics: payload.aesthetics,
          swatchHexes: payload.swatchHexes,
          description: payload.description,
          customNote: payload.customNote,
          availability: payload.availability,
          featured: payload.featured,
          hasPhoto: payload.hasPhoto,
          photoAlt: payload.photoAlt,
          sortOrder: payload.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(desRef, {
          title: payload.title,
          collectionId: payload.collectionId,
          price: payload.price,
          length: payload.length,
          shape: payload.shape,
          colors: payload.colors,
          moods: payload.moods,
          personalities: payload.personalities,
          aesthetics: payload.aesthetics,
          swatchHexes: payload.swatchHexes,
          description: payload.description,
          customNote: payload.customNote,
          availability: payload.availability,
          featured: payload.featured,
          hasPhoto: payload.hasPhoto,
          photoAlt: payload.photoAlt,
          sortOrder: payload.sortOrder,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `designs/${payload.id}`);
    }
  };

  const handleDeleteDesign = async (designId: string) => {
    try {
      await deleteDoc(doc(db, 'designs', designId));
      const mediaSnap = await getDoc(doc(db, 'design_media', designId));
      if (mediaSnap.exists()) {
        await deleteDoc(doc(db, 'design_media', designId));
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `designs/${designId}`);
    }
  };

  const handleSaveCollection = async (col: Omit<CollectionItem, 'ownerId'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');
    try {
      const ref = doc(db, 'collections', col.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          name: col.name,
          slug: col.slug,
          description: col.description,
          swatchHex: col.swatchHex,
          sortOrder: col.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          name: col.name,
          slug: col.slug,
          description: col.description,
          swatchHex: col.swatchHex,
          sortOrder: col.sortOrder,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `collections/${col.id}`);
    }
  };

  const handleDeleteCollection = async (collectionId: string) => {
    try {
      await deleteDoc(doc(db, 'collections', collectionId));
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `collections/${collectionId}`);
    }
  };

  const handleSaveService = async (srv: Omit<ServiceItem, 'ownerId'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');
    try {
      const ref = doc(db, 'services', srv.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          name: srv.name,
          category: srv.category,
          price: srv.price,
          duration: srv.duration,
          description: srv.description,
          isStartingPrice: srv.isStartingPrice,
          sortOrder: srv.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          name: srv.name,
          category: srv.category,
          price: srv.price,
          duration: srv.duration,
          description: srv.description,
          isStartingPrice: srv.isStartingPrice,
          sortOrder: srv.sortOrder,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `services/${srv.id}`);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      await deleteDoc(doc(db, 'services', serviceId));
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
    }
  };

  const handleSaveReview = async (
    payload: Omit<ReviewItem, 'ownerId'>,
    photo?: {
      mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
      dataUrl: string;
      width: number;
      height: number;
    } | null,
    removePhoto?: boolean,
  ) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');

    try {
      if (photo) {
        const mediaRef = doc(db, 'review_media', payload.id);
        const existingMedia = await getDoc(mediaRef);
        if (existingMedia.exists()) {
          await updateDoc(mediaRef, {
            mimeType: photo.mimeType,
            dataUrl: photo.dataUrl,
            width: photo.width,
            height: photo.height,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(mediaRef, {
            mimeType: photo.mimeType,
            dataUrl: photo.dataUrl,
            width: photo.width,
            height: photo.height,
            ownerId: uid,
            updatedAt: serverTimestamp(),
          });
        }
      } else if (removePhoto) {
        const mediaRef = doc(db, 'review_media', payload.id);
        const existingMedia = await getDoc(mediaRef);
        if (existingMedia.exists()) {
          await deleteDoc(mediaRef);
        }
      }

      const revRef = doc(db, 'reviews', payload.id);
      const existingRev = await getDoc(revRef);
      if (existingRev.exists()) {
        await updateDoc(revRef, {
          customerName: payload.customerName,
          location: payload.location,
          setWorn: payload.setWorn,
          quote: payload.quote,
          rating: payload.rating,
          hasPhoto: payload.hasPhoto,
          photoAlt: payload.photoAlt,
          sortOrder: payload.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(revRef, {
          customerName: payload.customerName,
          location: payload.location,
          setWorn: payload.setWorn,
          quote: payload.quote,
          rating: payload.rating,
          hasPhoto: payload.hasPhoto,
          photoAlt: payload.photoAlt,
          sortOrder: payload.sortOrder,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reviews/${payload.id}`);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      const mediaSnap = await getDoc(doc(db, 'review_media', reviewId));
      if (mediaSnap.exists()) {
        await deleteDoc(doc(db, 'review_media', reviewId));
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const handleSaveSettings = async (next: Omit<StudioSettings, 'updatedBy'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');
    try {
      const ref = doc(db, 'settings', 'studio');
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          ...next,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...next,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
      await loadCatalogFromFirestore();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/studio');
    }
  };

  const jumpToBooking = (prefill: string) => {
    setBookingPrefill(prefill);
    scrollToSection('delivery');
  };

  const handleSelectCollectionFromShowcase = (collectionId: string) => {
    setSelectedCollectionId(collectionId);
    scrollToSection('gallery');
  };

  const getCollectionName = (collectionId: string) =>
    collections.find((c) => c.id === collectionId)?.name || 'Signature';

  return (
    <div className="min-h-screen bg-[#FCF9F7] text-[#2B1B1E] flex flex-col">
      <Header
        brandName={settings.brandName}
        onBookClick={() => scrollToSection('delivery')}
        isOwner={ownerCheckReady && isOwner}
        onOpenStudio={() => openStudioManager('designs')}
      />

      <main className="flex-1">
        <HeroSection
          settings={settings}
          heroDesign={heroDesign}
          heroMedia={heroMedia}
          isOwner={isOwner}
          onStartQuiz={() => scrollToSection('quiz')}
          onOpenDesign={(d) => setActiveDesign({ design: d })}
          onUploadHeroPhoto={(d) => openStudioManager('designs', d?.id || null)}
        />

        <PersonalityQuiz
          designs={designs}
          collections={collections}
          mediaMap={mediaMap}
          settings={settings}
          answers={quizAnswers}
          onChangeAnswers={setQuizAnswers}
          savedIds={savedIds}
          onToggleSave={toggleSaveDesign}
          onOpenDesign={(design, personality) => setActiveDesign({ design, personality })}
          onOpenBookingWithDesign={(design, personality) => {
            jumpToBooking(
              `Hello ${settings.brandName}, my Nail Personality match is ${personality || 'custom'} and I'm interested in "${design.title}" (${design.shape} · ${design.length}). Please share availability and delivery details.`,
            );
          }}
          isOwner={isOwner}
          onOwnerUploadPhoto={(d) => openStudioManager('designs', d.id)}
        />

        <GallerySection
          designs={designs}
          collections={collections}
          mediaMap={mediaMap}
          settings={settings}
          selectedCollectionId={selectedCollectionId}
          onSelectCollectionId={setSelectedCollectionId}
          savedIds={savedIds}
          onToggleSave={toggleSaveDesign}
          onOpenDesign={(d) => setActiveDesign({ design: d })}
          onOpenStudio={() => openStudioManager('designs')}
          isOwner={ownerCheckReady && isOwner}
          onOwnerUploadPhoto={(d) => openStudioManager('designs', d.id)}
        />

        <CollectionsSection
          collections={collections}
          designs={designs}
          mediaMap={mediaMap}
          settings={settings}
          isOwner={isOwner}
          onSelectCollection={handleSelectCollectionFromShowcase}
          onOpenDesign={(d) => setActiveDesign({ design: d })}
          onJumpToBooking={jumpToBooking}
          onOwnerUploadPhoto={(d) => openStudioManager('designs', d.id)}
        />

        <PricingSection
          services={services}
          settings={settings}
          onJumpToBooking={jumpToBooking}
        />

        <SizingGuideSection
          settings={settings}
          onUseSizesInBooking={jumpToBooking}
        />

        <AftercareSection />

        <ReviewsSection
          reviews={reviews}
          reviewMediaMap={reviewMediaMap}
          settings={settings}
          isOwner={isOwner}
          onManageReviews={() => openStudioManager('reviews')}
        />

        <DeliveryBookingSection
          settings={settings}
          prefillMessage={bookingPrefill}
          onClearPrefill={() => setBookingPrefill('')}
          isOwner={isOwner}
          onOpenStudioSettings={() => openStudioManager('settings')}
        />
      </main>

      <Footer
        settings={settings}
        isOwner={ownerCheckReady && isOwner}
        onOpenStudio={() => openStudioManager('designs')}
      />

      {activeDesign && (
        <DesignModal
          design={activeDesign.design}
          collectionName={getCollectionName(activeDesign.design.collectionId)}
          media={mediaMap[activeDesign.design.id] || null}
          settings={settings}
          personalityLabel={activeDesign.personality}
          isSaved={savedIds.includes(activeDesign.design.id)}
          isOwner={isOwner}
          onToggleSave={() => toggleSaveDesign(activeDesign.design.id)}
          onClose={() => setActiveDesign(null)}
          onOwnerUploadPhoto={() => {
            const targetId = activeDesign.design.id;
            setActiveDesign(null);
            openStudioManager('designs', targetId);
          }}
          onJumpToBooking={jumpToBooking}
        />
      )}

      {studioOpen && (
        <StudioManagerModal
          initialTab={studioTab}
          focusDesignId={focusDesignId}
          user={user}
          isOwner={isOwner}
          ownerCheckReady={ownerCheckReady}
          signedInEmail={tokenEmail || user?.email || ''}
          signedInEmailVerified={tokenEmailVerified}
          isUsingDatabase={dbHasData}
          collections={collections}
          designs={designs}
          mediaMap={mediaMap}
          services={services}
          reviews={reviews}
          reviewMediaMap={reviewMediaMap}
          settings={settings}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSeedStarterData={handleSeedStarterData}
          onSaveDesign={handleSaveDesign}
          onDeleteDesign={handleDeleteDesign}
          onSaveCollection={handleSaveCollection}
          onDeleteCollection={handleDeleteCollection}
          onSaveService={handleSaveService}
          onDeleteService={handleDeleteService}
          onSaveReview={handleSaveReview}
          onDeleteReview={handleDeleteReview}
          onSaveSettings={handleSaveSettings}
          onClose={() => {
            setStudioOpen(false);
            setFocusDesignId(null);
            if (isStudioManagerRoute()) {
              window.history.replaceState(null, '', '/');
            }
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NailsByTeeApp />
    </ErrorBoundary>
  );
}
