import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CartService } from '../../core/services/cart.service';
import { OrderSimulationService } from '../../core/services/order-simulation.service';
import {
  SimulatedOrderRequest,
  SimulatedOrderResponse,
} from '../../core/models/cart-order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  private readonly fb = inject(FormBuilder);
  readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderSimulationService);

  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly orderReceipt = signal<SimulatedOrderResponse | null>(null);

  readonly checkoutForm = this.fb.nonNullable.group({
    full_name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.minLength(5), Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(25)]],
    delivery_mode: ['Recolección en Tlalnepantla de Baz', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    notes: ['', [Validators.maxLength(400)]],
  });

  hasError(controlName: keyof typeof this.checkoutForm.controls): boolean {
    const control = this.checkoutForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (this.cartService.isEmpty()) {
      this.submitError.set('El carrito está vacío. Agrega al menos un estilo antes de simular el pedido.');
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const raw = this.checkoutForm.getRawValue();
    const payload: SimulatedOrderRequest = {
      is_simulation: true,
      customer: {
        full_name: raw.full_name.trim(),
        email: raw.email.trim(),
        phone: raw.phone.trim(),
        delivery_mode: raw.delivery_mode.trim(),
        ...(raw.notes.trim() ? { notes: raw.notes.trim() } : {}),
      },
      items: this.cartService.items().map((item) => ({
        beer_slug: item.beer.slug,
        quantity: item.quantity,
      })),
    };

    this.orderService.submitSimulatedOrder(payload).subscribe({
      next: (response) => {
        this.orderReceipt.set(response);
        this.cartService.clearCart();
        this.isSubmitting.set(false);
      },
      error: (err: HttpErrorResponse) => {
        const backendDetail =
          err.error?.detail ||
          err.error?.error ||
          'No fue posible registrar la compra simulada. Verifica la conexión con el servidor.';
        this.submitError.set(backendDetail);
        this.isSubmitting.set(false);
      },
    });
  }
}