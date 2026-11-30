import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AgeVerificationService } from '../../core/services/age-verification.service';

@Component({
  selector: 'app-age-gate',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './age-gate.component.html',
  styleUrl: './age-gate.component.css',
})
export class AgeGateComponent implements AfterViewInit {
  readonly ageService = inject(AgeVerificationService);
  private readonly router = inject(Router);

  @ViewChild('confirmBtn') confirmBtn?: ElementRef<HTMLButtonElement>;
  @ViewChild('returnBtn') returnBtn?: ElementRef<HTMLButtonElement>;
  exitAttempted = false;

  ngAfterViewInit(): void {
    queueMicrotask(() => this.confirmBtn?.nativeElement.focus());
  }

  @HostListener('keydown.escape')
  onEscapeKey(): void {
    if (!this.ageService.isBlocked()) {
      this.onDeclineAge();
    }
  }

  onConfirmAge(): void {
    this.exitAttempted = false;
    this.ageService.confirmAdult();
    void this.router.navigateByUrl('/');
  }

  onDeclineAge(): void {
    this.exitAttempted = false;
    this.ageService.rejectUnderage();
    queueMicrotask(() => this.returnBtn?.nativeElement.focus());
  }

  onLeaveSite(): void {
    this.ageService.rejectUnderage();
    this.exitAttempted = true;
    try {
      window.open('', '_self');
      window.close();
    } catch {}
    void this.router.navigateByUrl('/acceso-restringido');
  }

  onReevaluate(): void {
    this.exitAttempted = false;
    this.ageService.resetSelection();
    queueMicrotask(() => this.confirmBtn?.nativeElement.focus());
  }
}