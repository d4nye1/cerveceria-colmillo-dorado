import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Beer,
  CartItem,
  SimulatedOrderRequest,
  SimulatedOrderResponse,
} from '../models/beer.model';

const CART_STORAGE_KEY = 'cd_simulated_cart';

@Injectable({
  providedIn: 'root',
})
export class CartSimulationService {
  private readonly http = inject(HttpClient);
  private readonly ordersUrl = '/api/simulated-orders';

  private readonly itemsSignal = signal<CartItem[]>(this.loadCart());
  private readonly lastOrderSignal = signal<SimulatedOrderResponse | null>(null);
  private readonly feedbackErrorSignal = signal<string | null>(null);

  readonly items = this.itemsSignal.asReadonly();
  readonly lastOrder = this.lastOrderSignal.asReadonly();
  readonly feedbackError = this.feedbackErrorSignal.asReadonly();

  readonly totalUnits = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.quantity, 0)
  );

  readonly subtotalMxn = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.beer.price_mxn * item.quantity, 0)
  );

  readonly isEmpty = computed(() => this.itemsSignal().length === 0);

  private loadCart(): CartItem[] {
    try {
      const raw = sessionStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed.filter((i) => i.beer?.status === 'available') : [];
    } catch {
      return [];
    }
  }

  private persistCart(items: CartItem[]): void {
    try {
      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  clearFeedbackError(): void {
    this.feedbackErrorSignal.set(null);
  }

  addBeer(beer: Beer, quantity = 1): boolean {
    this.feedbackErrorSignal.set(null);

    if (beer.status !== 'available') {
      this.feedbackErrorSignal.set(
        `"${beer.name}" no está disponible para compra simulada en este momento.`
      );
      return false;
    }

    if (quantity < 1 || !Number.isInteger(quantity)) {
      this.feedbackErrorSignal.set('La cantidad debe ser un número entero mayor o igual a 1.');
      return false;
    }

    if (typeof beer.stock === 'number' && beer.stock <= 0) {
      this.feedbackErrorSignal.set(`"${beer.name}" está agotado.`);
      return false;
    }

    const current = [...this.itemsSignal()];
    const existingIndex = current.findIndex((entry) => entry.beer.slug === beer.slug);

    if (existingIndex >= 0) {
      const nextQty = current[existingIndex].quantity + quantity;
      if (typeof beer.stock === 'number' && nextQty > beer.stock) {
        this.feedbackErrorSignal.set(
          `Solo hay ${beer.stock} unidades disponibles de "${beer.name}".`
        );
        return false;
      }
      current[existingIndex] = { ...current[existingIndex], quantity: nextQty };
    } else {
      if (typeof beer.stock === 'number' && quantity > beer.stock) {
        this.feedbackErrorSignal.set(
          `Solo hay ${beer.stock} unidades disponibles de "${beer.name}".`
        );
        return false;
      }
      current.push({ beer, quantity });
    }

    this.itemsSignal.set(current);
    this.persistCart(current);
    return true;
  }

  updateQuantity(slug: string, quantity: number): void {
    this.feedbackErrorSignal.set(null);

    if (quantity <= 0) {
      this.removeItem(slug);
      return;
    }

    const updated = this.itemsSignal().map((entry) => {
      if (entry.beer.slug !== slug) return entry;
      const maxAllowed = typeof entry.beer.stock === 'number' ? entry.beer.stock : quantity;
      return { ...entry, quantity: Math.min(quantity, Math.max(1, maxAllowed)) };
    });

    this.itemsSignal.set(updated);
    this.persistCart(updated);
  }

  removeItem(slug: string): void {
    this.feedbackErrorSignal.set(null);
    const filtered = this.itemsSignal().filter((entry) => entry.beer.slug !== slug);
    this.itemsSignal.set(filtered);
    this.persistCart(filtered);
  }

  clearCart(): void {
    this.itemsSignal.set([]);
    this.persistCart([]);
  }

  submitSimulatedOrder(details?: {
    customer_name?: string;
    customer_email?: string;
    notes?: string;
  }): Observable<SimulatedOrderResponse> {
    const payload: SimulatedOrderRequest = {
      is_simulation: true,
      customer_name: details?.customer_name?.trim() || undefined,
      customer_email: details?.customer_email?.trim() || undefined,
      notes: details?.notes?.trim() || undefined,
      items: this.itemsSignal().map((entry) => ({
        beer_id: entry.beer.id,
        slug: entry.beer.slug,
        quantity: entry.quantity,
      })),
    };

    return this.http.post<SimulatedOrderResponse>(this.ordersUrl, payload).pipe(
      tap((response) => {
        this.lastOrderSignal.set(response);
        this.clearCart();
      })
    );
  }
}