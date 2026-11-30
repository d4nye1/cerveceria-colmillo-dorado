import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AgeVerificationService } from '../../core/services/age-verification.service';

@Component({
  selector: 'app-restricted',
  standalone: true,
  template: `
    <section style="padding: 4rem 1.25rem; max-width: 680px; margin: 0 auto; text-align: center;">
      <h1 style="font-family: var(--cd-font-display); color: #e89b96;">Acceso Restringido (+18)</h1>
      <p style="color: var(--cd-text-secondary); line-height: 1.65;">
        El contenido comercial de Cervecería Colmillo Dorado está reservado exclusivamente a personas mayores de 18 años en México.
      </p>
      <button
        type="button"
        (click)="retryVerification()"
        style="margin-top: 1rem; padding: 0.75rem 1.4rem; background: var(--cd-gold-primary); color: #0b0b0c; border: none; border-radius: 5px; font-weight: 600; cursor: pointer;"
      >
        Volver a validar edad
      </button>
    </section>
  `,
})
export class RestrictedComponent {
  private readonly ageService = inject(AgeVerificationService);
  private readonly router = inject(Router);

  retryVerification(): void {
    this.ageService.resetSelection();
    void this.router.navigateByUrl('/');
  }
}