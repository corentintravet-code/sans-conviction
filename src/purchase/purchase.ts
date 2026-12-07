/// <reference path="../../node_modules/cordova-plugin-purchase/www/store.d.ts" />
import { Capacitor } from '@capacitor/core';

/**
 * Achat intégré « Version complète » (achat unique, non consommable), via l'App Store
 * ou Google Play. Uniquement dans l'appli des stores : la version web n'a pas d'achat.
 *
 * L'identifiant du produit doit être le même dans App Store Connect et dans la Play Console.
 */
export const FULL_VERSION_ID = 'version_complete';

export interface PurchaseState {
  /** Le store a répondu et le produit est disponible. */
  ready: boolean;
  /** Prix affiché par le store, dans la devise du joueur (ex. « 4,99 € »). */
  price: string | null;
  owned: boolean;
  busy: boolean;
  error: 'buy' | 'restore' | 'unavailable' | 'nothingToRestore' | null;
}

let state: PurchaseState = { ready: false, price: null, owned: false, busy: false, error: null };
const listeners = new Set<(s: PurchaseState) => void>();

function set(patch: Partial<PurchaseState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
}

export function subscribePurchase(l: (s: PurchaseState) => void): () => void {
  listeners.add(l);
  l(state);
  return () => listeners.delete(l);
}

export const purchasesSupported = () => Capacitor.isNativePlatform();

function platform(): CdvPurchase.Platform {
  return Capacitor.getPlatform() === 'ios' ? CdvPurchase.Platform.APPLE_APPSTORE : CdvPurchase.Platform.GOOGLE_PLAY;
}

/** À appeler une fois au démarrage. `onOwned` est appelé dès que l'achat est constaté. */
let started = false;
export function initPurchases(onOwned: () => void): void {
  if (!purchasesSupported() || started) return;
  started = true;
  document.addEventListener(
    'deviceready',
    () => {
      if (typeof CdvPurchase === 'undefined') return set({ error: 'unavailable' });
      const { store, ProductType } = CdvPurchase;
      const p = platform();
      const refresh = () => {
        const product = store.get(FULL_VERSION_ID, p);
        const owned = store.owned(FULL_VERSION_ID);
        set({ ready: !!product, price: product?.pricing?.price ?? null, owned });
        if (owned) onOwned();
      };
      store.register([{ id: FULL_VERSION_ID, type: ProductType.NON_CONSUMABLE, platform: p }]);
      store
        .when()
        .productUpdated(refresh)
        .receiptUpdated(refresh)
        // Pas de serveur de vérification : l'achat validé par le store est accepté tel quel.
        .approved((t) => t.finish())
        .finished(refresh);
      store.error(() => undefined);
      store.initialize([p]).then(refresh, () => set({ error: 'unavailable' }));
    },
    false,
  );
}

export async function buyFullVersion(): Promise<void> {
  if (!purchasesSupported() || typeof CdvPurchase === 'undefined') return;
  const offer = CdvPurchase.store.get(FULL_VERSION_ID, platform())?.getOffer();
  if (!offer) return set({ error: 'unavailable' });
  set({ busy: true, error: null });
  const err = await offer.order();
  set({ busy: false, error: err && err.code !== CdvPurchase.ErrorCode.PAYMENT_CANCELLED ? 'buy' : null });
}

export async function restorePurchases(): Promise<void> {
  if (!purchasesSupported() || typeof CdvPurchase === 'undefined') return;
  set({ busy: true, error: null });
  const err = await CdvPurchase.store.restorePurchases();
  set({ busy: false, error: err ? 'restore' : state.owned ? null : 'nothingToRestore' });
}
