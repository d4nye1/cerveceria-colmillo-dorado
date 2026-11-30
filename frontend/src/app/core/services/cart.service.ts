import { Injectable, computed, signal } from '@angular/core';
import { Beer } from '../models/beer.model';
import { CartFeedback, CartItem } from '../models/cart-order.model';

const CART_STORAGE_KEY = 'cd_cart_items_v1';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly itemsSignal = signal<CartItem[]>(this.readInitialItems());
  private readonly feedbackSignal = signal<CartFeedback | null>(null);
  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

  readonly items = this.itemsSignal.asReadonly();
  readonly feedback = this.feedbackSignal.asReadonly();
  readonly isEmpty = computed(() => this.itemsSignal().length === 0);
  readonly totalUnits = computed(() => this.itemsSignal().reduce((acc, i) => acc + i.quantity, 0));
  readonly subtotalMxn = computed(() => this.itemsSignal().reduce((acc, i) => acc + i.subtotal_mxn, 0));
  readonly totalMxn = computed(() => this.subtotalMxn());

  addItem(beer: Beer, quantity = 1): void {
    if (beer.availability !== 'available') {
      this.setFeedback({
        type: 'blocked',
        message: `"${beer.name}" no está disponible para agregarse al carrito.`,
        beerSlug: beer.slug,
      });
      return;
    }
    const validQty = Math.floor(quantity);
    if (!Number.isFinite(validQty) || validQty < 1) return;

    const current = this.itemsSignal();
    const idx = current.findIndex((i) => i.beer.slug === beer.slug);
    let nextItems: CartItem[];

    if (idx >= 0) {
      nextItems = current.map((item, i) => {
        if (i !== idx) return item;
        const nextQty = item.quantity + validQty;
        return {
          ...item,
          beer,
          quantity: nextQty,
          subtotal_mxn: Math.round(nextQty * beer.price_mxn * 100) / 100,
        };
      });
    } else {
      nextItems = [
        ...current,
        {
          beer,
          quantity: validQty,
          subtotal_mxn: Math.round(validQty * beer.price_mxn * 100) / 100,
        },
      ];
    }

    this.commitItems(nextItems);
    this.setFeedback({
      type: 'added',
      message: `Producto agregado: ${beer.name} (${validQty} ${validQty === 1 ? 'unidad' : 'unidades'}).`,
      beerSlug: beer.slug,
    });
  }

  incrementQuantity(beerSlug: string): void {
    const target = this.itemsSignal().find((i) => i.beer.slug === beerSlug);
    if (target) this.updateQuantity(beerSlug, target.quantity + 1);
  }

  decrementQuantity(beerSlug: string): void {
    const target = this.itemsSignal().find((i) => i.beer.slug === beerSlug);
    if (!target) return;
    if (target.quantity - 1 < 1) {
      this.removeItem(beerSlug);
      return;
    }
    this.updateQuantity(beerSlug, target.quantity - 1);
  }

  updateQuantity(beerSlug: string, quantity: number): void {
    const validQty = Math.floor(quantity);
    if (!Number.isFinite(validQty) || validQty < 1) {
      this.removeItem(beerSlug);
      return;
    }
    let name = '';
    const nextItems = this.itemsSignal().map((item) => {
      if (item.beer.slug !== beerSlug) return item;
      name = item.beer.name;
      return {
        ...item,
        quantity: validQty,
        subtotal_mxn: Math.round(validQty * item.beer.price_mxn * 100) / 100,
      };
    });

    this.commitItems(nextItems);
    if (name) {
      this.setFeedback({
        type: 'updated',
        message: `Cantidad modificada: ${name} (${validQty} ${validQty === 1 ? 'unidad' : 'unidades'}).`,
        beerSlug,
      });
    }
  }

  removeItem(beerSlug: string): void {
    const target = this.itemsSignal().find((i) => i.beer.slug === beerSlug);
    if (!target) return;
    this.commitItems(this.itemsSignal().filter((i) => i.beer.slug !== beerSlug));
    this.setFeedback({
      type: 'removed',
      message: `Producto eliminado del carrito: ${target.beer.name}.`,
      beerSlug,
    });
  }

  clearCart(): void {
    this.commitItems([]);
    this.feedbackSignal.set(null);
  }

  clearFeedback(): void {
    this.feedbackSignal.set(null);
  }

  private commitItems(items: CartItem[]): void {
    this.itemsSignal.set(items);
    try {
      if (items.length === 0) {
        sessionStorage.removeItem(CART_STORAGE_KEY);
      } else {
        sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      }
    } catch {}
  }

  private readInitialItems(): CartItem[] {
    try {
      const raw = sessionStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private setFeedback(feedback: CartFeedback): void {
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);
    this.feedbackSignal.set(feedback);
    this.feedbackTimer = setTimeout(() => this.feedbackSignal.set(null), 3200);
  }
}