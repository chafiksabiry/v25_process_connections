import { expect, test } from 'vitest';
import { metaPurchaseArgs } from './tracking/metaPurchase';

const paid = { eventId: 'pay1', offer: 'nomad_solo', value: 8.99, currency: 'eur' };

test('harx.ai : évènement Purchase avec le montant, la devise et l’identifiant du paiement', () => {
  expect(metaPurchaseArgs(paid, 'harx.ai')).toEqual(['track', 'Purchase', { value: 8.99, currency: 'EUR', content_name: 'nomad_solo' }, { eventID: 'pay1' }]);
});

test('recette ou local : rien (paiements de test)', () => {
  expect(metaPurchaseArgs(paid, 'harx26connection-recette.netlify.app')).toBeNull();
  expect(metaPurchaseArgs(paid, 'localhost')).toBeNull();
});

test('montant nul, devise ou identifiant absent : rien', () => {
  expect(metaPurchaseArgs({ ...paid, value: 0 }, 'harx.ai')).toBeNull();
  expect(metaPurchaseArgs({ ...paid, currency: '' }, 'harx.ai')).toBeNull();
  expect(metaPurchaseArgs({ ...paid, eventId: undefined }, 'harx.ai')).toBeNull();
});
