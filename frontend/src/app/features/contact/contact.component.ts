import { Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface FormSubmitResponse {
  success?: string | boolean;
  message?: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent implements OnDestroy {
  private readonly http = inject(HttpClient);
  private progressTimer: ReturnType<typeof setInterval> | null = null;

  readonly contactInfo = {
    brand: 'Cervecería Colmillo Dorado',
    slogan: 'El precio de ser leyenda.',
    city: 'Tlalnepantla de Baz, Estado de México, México.',
    address:
      'Ciervos Montañistas M.225 L.2243, Lázaro Cárdenas, Tlalnepantla de Baz, Estado de México.',
    email: 'colmillo.dorado.cerveza@gmail.com',
    hours: '07:00 – 15:00 hrs',
    whatsappUrl: 'https://wa.me/525582457051',
    whatsappDisplay: '+52 55 8245 7051',
    instagramUrl: 'https://www.instagram.com/colmillo.dorado?igsh=ZmxvbGEyYnc3cTBv',
    facebookUrl: 'https://www.facebook.com/share/1B5HitmZrV/',
  } as const;

  name = '';
  email = '';
  inquiryType = 'Pedido directo';
  message = '';

  readonly isSending = signal(false);
  readonly sendProgress = signal(0);
  readonly sentFeedback = signal(false);
  readonly sendError = signal(false);

  ngOnDestroy(): void {
    this.stopProgressTimer();
  }

  private startProgressTimer(): void {
    this.stopProgressTimer();
    this.sendProgress.set(5);

    this.progressTimer = setInterval(() => {
      const current = this.sendProgress();
      if (current < 45) {
        this.sendProgress.set(current + 4);
      } else if (current < 75) {
        this.sendProgress.set(current + 2);
      } else if (current < 94) {
        this.sendProgress.set(current + 1);
      }
    }, 900);
  }

  private stopProgressTimer(): void {
    if (this.progressTimer !== null) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  get loadingStatusLabel(): string {
    const p = this.sendProgress();
    if (p < 30) return 'Preparando tu solicitud...';
    if (p < 65) return 'Conectando con Cervecería Colmillo Dorado...';
    if (p < 95) return 'Enviando mensaje a nuestro equipo...';
    return '¡Mensaje entregado!';
  }

  onSubmit(): void {
    const cleanName = this.name.trim();
    const cleanContact = this.email.trim();
    const cleanMsg = this.message.trim();

    if (!cleanName || !cleanMsg || this.isSending()) return;

    this.isSending.set(true);
    this.sentFeedback.set(false);
    this.sendError.set(false);
    this.startProgressTimer();

    const endpoint = `https://formsubmit.co/ajax/${this.contactInfo.email}`;
    const headers = new HttpHeaders({
      Accept: 'application/json',
    });

    const formData = new FormData();
    formData.append('_subject', `[Colmillo Dorado] ${this.inquiryType} - ${cleanName}`);
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');
    formData.append('Nombre', cleanName);
    formData.append('Contacto', cleanContact || 'No especificado');
    formData.append('Motivo', this.inquiryType);
    formData.append('Mensaje', cleanMsg);

    this.http.post<FormSubmitResponse>(endpoint, formData, { headers }).subscribe({
      next: (res) => {
        const failed = res?.success === false || res?.success === 'false';
        this.stopProgressTimer();

        if (failed) {
          this.isSending.set(false);
          this.sendError.set(true);
          return;
        }

        this.sendProgress.set(100);
        setTimeout(() => {
          this.isSending.set(false);
          this.sentFeedback.set(true);
          this.name = '';
          this.email = '';
          this.inquiryType = 'Pedido directo';
          this.message = '';
        }, 650);
      },
      error: () => {
        this.stopProgressTimer();
        this.isSending.set(false);
        this.sendError.set(true);
      },
    });
  }
}