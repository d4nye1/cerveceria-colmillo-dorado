import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/cart-order.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly itemToRemove = signal<CartItem | null>(null);

  onIncrement(item: CartItem): void {
    this.cartService.incrementQuantity(item.beer.slug);
  }

  onDecrement(item: CartItem): void {
    if (item.quantity <= 1) {
      this.itemToRemove.set(item);
      return;
    }
    this.cartService.decrementQuantity(item.beer.slug);
  }

  onRemove(item: CartItem): void {
    this.itemToRemove.set(item);
  }

  confirmRemove(): void {
    const target = this.itemToRemove();
    if (!target) return;
    this.cartService.removeItem(target.beer.slug);
    this.itemToRemove.set(null);
  }

  cancelRemove(): void {
    this.itemToRemove.set(null);
  }

  onProceedToCheckout(): void {
    if (this.cartService.isEmpty()) return;
    void this.router.navigate(['/checkout']);
  }
}