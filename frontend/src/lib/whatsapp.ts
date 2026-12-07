import { formatUsd } from './format';

/** Seller number, read only from the environment (never hardcoded). */
export const WHATSAPP_NUMBER: string = import.meta.env.VITE_WHATSAPP_NUMBER ?? '';

export function buildWhatsAppUrl(
  phone: string | undefined,
  message: string,
): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) {
    return null;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildPurchaseMessage(name: string, price: number): string {
  return `Hola PeriferiaTech, me interesa el producto "${name}" (${formatUsd(price)} USD). ¿Está disponible?`;
}
