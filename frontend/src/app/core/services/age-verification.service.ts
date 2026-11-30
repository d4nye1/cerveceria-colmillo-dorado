import { Injectable, signal, computed } from '@angular/core';
import { AgeVerificationStatus } from '../models/beer.model';

const STORAGE_VERIFIED_KEY = 'cd_age_verified_18';
const STORAGE_STATUS_KEY = 'cd_age_status';

@Injectable({
  providedIn: 'root',
})
export class AgeVerificationService {
  private readonly statusSignal = signal<AgeVerificationStatus>(this.readInitialStatus());

  readonly status = this.statusSignal.asReadonly();
  readonly isVerified = computed(() => this.statusSignal() === 'verified');
  readonly isBlocked = computed(() => this.statusSignal() === 'rejected');
  readonly requiresGate = computed(() => this.statusSignal() !== 'verified');

  private readInitialStatus(): AgeVerificationStatus {
    try {
      const verified = sessionStorage.getItem(STORAGE_VERIFIED_KEY);
      const rawStatus = sessionStorage.getItem(STORAGE_STATUS_KEY) as AgeVerificationStatus | null;

      if (verified === 'true' || rawStatus === 'verified') {
        return 'verified';
      }
      if (rawStatus === 'rejected' || verified === 'false') {
        return 'rejected';
      }
      return 'unverified';
    } catch {
      return 'unverified';
    }
  }

  confirmAdult(): void {
    this.statusSignal.set('verified');
    try {
      sessionStorage.setItem(STORAGE_VERIFIED_KEY, 'true');
      sessionStorage.setItem(STORAGE_STATUS_KEY, 'verified');
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  rejectUnderage(): void {
    this.statusSignal.set('rejected');
    try {
      sessionStorage.setItem(STORAGE_VERIFIED_KEY, 'false');
      sessionStorage.setItem(STORAGE_STATUS_KEY, 'rejected');
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  resetSelection(): void {
    this.statusSignal.set('unverified');
    try {
      sessionStorage.removeItem(STORAGE_VERIFIED_KEY);
      sessionStorage.removeItem(STORAGE_STATUS_KEY);
    } catch {
      // Ignorar errores de almacenamiento
    }
  }
}