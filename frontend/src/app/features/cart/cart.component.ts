import { Component, inject } from '@angular/core';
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

  onIncrement(item: CartItem): void {
    this.cartService.incrementQuantity(item.beer.slug);
  }

  onDecrement(item: CartItem): void {
    this.cartService.decrementQuantity(item.beer.slug);
  }

  onRemove(item: CartItem): void {
    this.cartService.removeItem(item.beer.slug);
  }

  onProceedToCheckout(): void {
    if (this.cartService.isEmpty()) return;
    void this.router.navigate(['/checkout']);
  }
}