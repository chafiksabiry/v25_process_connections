/** Abonnement payé, transmis par une micro-app (évènement DOM `harx:conversion`, name « purchase »). */
export type PurchaseDetail = { eventId?: string; offer?: string; value?: number; currency?: string };

/** Arguments de `fbq` pour un abonnement payé, ou null si rien ne doit être envoyé. */
export function metaPurchaseArgs(detail: PurchaseDetail, hostname: string): unknown[] | null {
  if (hostname !== 'harx.ai' && hostname !== 'www.harx.ai') return null;
  const { eventId, value, currency, offer } = detail;
  if (!eventId || typeof value !== 'number' || !(value > 0) || !/^[a-z]{3}$/i.test(currency ?? '')) return null;
  return ['track', 'Purchase', { value, currency: currency!.toUpperCase(), content_name: offer }, { eventID: eventId }];
}
