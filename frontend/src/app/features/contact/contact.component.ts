import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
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
  readonly sentFeedback = signal(false);

  onSubmit(): void {
    if (!this.name.trim() || !this.message.trim()) return;
    this.sentFeedback.set(true);
  }
}