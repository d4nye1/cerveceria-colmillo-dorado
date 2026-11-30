import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  private readonly http = inject(HttpClient);

  readonly contactInfo = {
    brand: 'Cervecería Colmillo Dorado',
    slogan: 'El precio de ser leyenda.',
    city: 'Tlalnepantla de Baz, Estado de México, México.',
    address: 'Ciervos Montañistas M.225 L.2243, Lázaro Cárdenas, Tlalnepantla de Baz, Estado de México.',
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
  readonly sentFeedback = signal(false);
  readonly sendError = signal(false);

  onSubmit(): void {
    const cleanName = this.name.trim();
    const cleanContact = this.email.trim();
    const cleanMsg = this.message.trim();

    if (!cleanName || !cleanMsg || this.isSending()) return;

    this.isSending.set(true);
    this.sentFeedback.set(false);
    this.sendError.set(false);

    const endpoint = `https://formsubmit.co/ajax/${this.contactInfo.email}`;
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    });

    const payload = {
      _subject: `[Colmillo Dorado] ${this.inquiryType} - ${cleanName}`,
      _template: 'table',
      _captcha: 'false',
      Nombre: cleanName,
      Contacto: cleanContact || 'No especificado',
      Motivo: this.inquiryType,
      Mensaje: cleanMsg,
    };

    this.http.post(endpoint, payload, { headers }).subscribe({
      next: () => {
        this.isSending.set(false);
        this.sentFeedback.set(true);
        this.name = '';
        this.email = '';
        this.inquiryType = 'Pedido directo';
        this.message = '';
      },
      error: () => {
        this.isSending.set(false);
        this.sendError.set(true);
      },
    });
  }
}