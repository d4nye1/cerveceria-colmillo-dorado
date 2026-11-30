// frontend/src/app/core/guards/checkout.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartService } from '../services/cart.service';

export const checkoutGuard: CanActivateFn = () => {
  const cartService = inject(CartService);
  const router = inject(Router);

  if (!cartService.isEmpty()) {
    return true;
  }

  return router.createUrlTree(['/carrito']);
};