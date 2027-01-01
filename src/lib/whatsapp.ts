import type { StudioSettings } from '../types';

export function sanitisePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 18);
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string | null {
  const digits = sanitisePhoneDigits(whatsappNumber);
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(amount: number, currencySymbol: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${currencySymbol}${safe.toLocaleString('en-NG', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildDesignInquiryMessage(
  settings: StudioSettings,
  params: {
    designTitle: string;
    price: number;
    shape: string;
    length: string;
    placement?: string;
    personality?: string;
    notes?: string;
  },
): string {
  const lines = [
    `Hello ${settings.brandName}, I'd love to book or order:`,
    `• Design: ${params.designTitle}`,
    params.placement ? `• Set type: ${params.placement}` : null,
    `• Listed price: ${formatPrice(params.price, settings.currencySymbol)}`,
    `• Preferred shape & length: ${params.shape} · ${params.length}`,
    params.personality ? `• My Nail Personality: ${params.personality}` : null,
    params.notes?.trim() ? `• Custom notes: ${params.notes.trim()}` : null,
    'Could you please confirm availability, sizing steps, and delivery timing?',
  ].filter(Boolean) as string[];
  return lines.join('\n');
}

export function buildCustomOrderMessage(
  settings: StudioSettings,
  params: {
    customerName?: string;
    baseService: string;
    placement?: string;
    shape: string;
    length: string;
    palette: string;
    budget?: string;
    deliveryOption: string;
    estimate: number;
    inspirationCount?: number;
    notes?: string;
  },
): string {
  const lines = [
    `Hello ${settings.brandName}, I'd like to request a custom order:`,
    params.customerName?.trim() ? `• Name: ${params.customerName.trim()}` : null,
    `• Service / Set: ${params.baseService}`,
    params.placement ? `• Placement: ${params.placement}` : null,
    `• Shape & length: ${params.shape} · ${params.length}`,
    `• Colour mood / shade: ${params.palette}`,
    params.budget?.trim() ? `• Preferred budget: ${params.budget.trim()}` : null,
    `• Fulfilment: ${params.deliveryOption}`,
    `• Starting estimate: ${formatPrice(params.estimate, settings.currencySymbol)} (to confirm)`,
    params.inspirationCount && params.inspirationCount > 0
      ? `• Inspiration pictures: ${params.inspirationCount} reference ${params.inspirationCount === 1 ? 'photo' : 'photos'} ready (attaching right here in chat)`
      : null,
    params.notes?.trim() ? `• Notes: ${params.notes.trim()}` : null,
  ].filter(Boolean) as string[];
  return lines.join('\n');
}
