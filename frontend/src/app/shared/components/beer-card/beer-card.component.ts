import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Beer } from '../../../core/models/beer.model';

@Component({
  selector: 'app-beer-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './beer-card.component.html',
  styleUrl: './beer-card.component.css',
})
export class BeerCardComponent {
  @Input({ required: true }) beer!: Beer;
  @Input() addedFeedback = false;
  @Output() addToCart = new EventEmitter<Beer>();

  get isAvailable(): boolean {
    const state = this.beer.availability ?? this.beer.status;
    return state === 'available';
  }

  get availabilityText(): string {
    const state = this.beer.availability ?? this.beer.status;
    switch (state) {
      case 'available':
        return 'Disponible';
      case 'coming_soon':
        return 'Próximamente';
      case 'out_of_stock':
        return 'Agotado';
      default:
        return 'Disponible';
    }
  }

  get displayName(): string {
    return this.beer.name || 'Cerveza Colmillo Dorado';
  }

  get displayStyle(): string {
    return this.beer.style || 'Cerveza Artesanal';
  }

  get displayAbv(): string {
    return `${this.beer.abv}% ABV`;
  }

  get displayPresentation(): string {
    if (this.beer.presentation?.trim()) {
      return this.beer.presentation.trim();
    }
    if (typeof this.beer.volume_ml === 'number' && this.beer.volume_ml > 0) {
      return `${this.beer.volume_ml} ml`;
    }
    return '355 ml';
  }

  get displayDescription(): string {
    return this.beer.short_description || this.beer.description || '';
  }

  onAddClick(): void {
    if (!this.isAvailable) return;
    this.addToCart.emit(this.beer);
  }
}