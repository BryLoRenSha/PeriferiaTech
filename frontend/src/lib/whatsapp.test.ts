import { describe, expect, it } from 'vitest';
import { buildWhatsAppUrl, buildPurchaseMessage } from './whatsapp';

describe('buildWhatsAppUrl', () => {
  it('builds a wa.me link for a plain phone number', () => {
    expect(buildWhatsAppUrl('593991234567', 'Hola')).toBe(
      'https://wa.me/593991234567?text=Hola',
    );
  });

  it('strips formatting characters from the phone number', () => {
    expect(buildWhatsAppUrl('+593 99-123-4567', 'hi')).toBe(
      'https://wa.me/593991234567?text=hi',
    );
  });

  it('encodes the message', () => {
    const message = 'Hola ¿está disponible?';
    expect(buildWhatsAppUrl('123', message)).toBe(
      `https://wa.me/123?text=${encodeURIComponent(message)}`,
    );
  });

  it('returns null when no phone number is configured', () => {
    expect(buildWhatsAppUrl(undefined, 'Hola')).toBeNull();
    expect(buildWhatsAppUrl('   ', 'Hola')).toBeNull();
  });
});

describe('buildPurchaseMessage', () => {
  it('names the product and its USD price', () => {
    expect(buildPurchaseMessage('Mouse VXE Dragonfly R1', 45.9)).toBe(
      'Hola PeriferiaTech, me interesa el producto "Mouse VXE Dragonfly R1" ($45.90 USD). ¿Está disponible?',
    );
  });
});
