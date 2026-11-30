import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Beer } from '../../core/models/beer.model';
import { BeerService } from '../../core/services/beer.service';
import { CartService } from '../../core/services/cart.service';
import { BeerCardComponent } from '../../shared/components/beer-card/beer-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, BeerCardComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css',
})
export class CatalogComponent implements OnInit {
  private readonly beerService = inject(BeerService);
  private readonly cartService = inject(CartService);

  readonly beers = signal<Beer[]>([]);
  readonly isLoading = signal(true);
  readonly hasError = signal(false);
  readonly lastAddedSlug = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.beerService.getBeers().subscribe({
      next: (beers) => {
        this.beers.set(beers);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  handleAddToCart(beer: Beer): void {
    if (beer.availability !== 'available') return;
    this.cartService.addItem(beer, 1);
    this.lastAddedSlug.set(beer.slug);
    setTimeout(() => {
      if (this.lastAddedSlug() === beer.slug) {
        this.lastAddedSlug.set(null);
      }
    }, 1800);
  }
}