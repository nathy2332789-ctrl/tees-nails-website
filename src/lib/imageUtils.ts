export interface CompressedImageResult {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataUrl: string;
  width: number;
  height: number;
  approxBytes: number;
}

const MAX_DATA_URL_LENGTH = 840_000;

function estimateBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Len * 3) / 4);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses a real studio photograph uploaded by Tee so it fits
 * safely inside a single Firestore design_media document while remaining crisp.
 */
export async function compressStudioPhoto(file: File): Promise<CompressedImageResult> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
  if (!file.type || (!allowed.includes(file.type.toLowerCase()) && !file.type.startsWith('image/'))) {
    throw new Error('Please choose a JPEG, PNG, or WebP photograph.');
  }

  const img = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image processing is unavailable in this browser.');
  }

  const attempts: { maxEdge: number; quality: number; mime: 'image/webp' | 'image/jpeg' }[] = [
    { maxEdge: 1200, quality: 0.84, mime: 'image/webp' },
    { maxEdge: 1080, quality: 0.76, mime: 'image/webp' },
    { maxEdge: 960, quality: 0.72, mime: 'image/jpeg' },
    { maxEdge: 820, quality: 0.65, mime: 'image/jpeg' },
    { maxEdge: 720, quality: 0.56, mime: 'image/jpeg' },
  ];

  for (const step of attempts) {
    const scale = Math.min(1, step.maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL(step.mime, step.quality);
    let actualMime: 'image/jpeg' | 'image/png' | 'image/webp' = step.mime;
    if (step.mime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', step.quality);
      actualMime = 'image/jpeg';
    }

    if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
      return {
        mimeType: actualMime,
        dataUrl,
        width,
        height,
        approxBytes: estimateBytes(dataUrl),
      };
    }
  }

  throw new Error('This photo is still too large after compression. Please pick a smaller image.');
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isSafeImageDataUrl(url?: string | null): boolean {
  if (!url) return false;
  return (
    url.startsWith('data:image/jpeg;base64,') ||
    url.startsWith('data:image/png;base64,') ||
    url.startsWith('data:image/webp;base64,')
  );
}
