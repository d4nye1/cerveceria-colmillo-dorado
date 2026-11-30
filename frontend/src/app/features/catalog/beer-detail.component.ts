import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Beer } from '../../core/models/beer.model';
import { BeerService } from '../../core/services/beer.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-beer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './beer-detail.component.html',
  styleUrl: './beer-detail.component.css',
})
export class BeerDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly beerService = inject(BeerService);
  private readonly cartService = inject(CartService);

  readonly beer = signal<Beer | null>(null);
  readonly isLoading = signal(true);
  readonly notFound = signal(false);
  readonly hasError = signal(false);
  readonly quantity = signal(1);
  readonly addedFeedback = signal(false);

  readonly isAvailable = computed(() => {
    const state = this.beer()?.availability ?? this.beer()?.status;
    return state === 'available';
  });

  readonly availabilityLabel = computed(() => {
    const state = this.beer()?.availability ?? this.beer()?.status;
    switch (state) {
      case 'available':
        return 'Disponible';
      case 'out_of_stock':
        return 'Agotado';
      case 'coming_soon':
        return 'Próximamente';
      default:
        return 'Disponible';
    }
  });

  readonly abvLabel = computed(() => {
    const abv = this.beer()?.abv;
    return abv !== null && abv !== undefined ? `${abv}% ABV` : '5.8% ABV';
  });

  readonly ibuLabel = computed(() => {
    const ibu = this.beer()?.ibu;
    if (ibu !== null && ibu !== undefined && ibu > 0) {
      return `${ibu} IBU`;
    }
    return 'Sin lúpulo de amargor';
  });

  readonly presentationLabel = computed(() => {
    const pres = this.beer()?.presentation?.trim();
    if (pres) return pres;
    const vol = this.beer()?.volume_ml;
    return typeof vol === 'number' && vol > 0 ? `Botella ${vol} ml` : 'Botella 355 ml';
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.loadBeer(slug);
    });
  }

  loadBeer(slug: string): void {
    this.isLoading.set(true);
    this.notFound.set(false);
    this.hasError.set(false);
    this.quantity.set(1);
    this.addedFeedback.set(false);

    if (!slug) {
      this.notFound.set(true);
      this.isLoading.set(false);
      return;
    }

    this.beerService.getBeerBySlug(slug).subscribe({
      next: (item) => {
        this.beer.set(item);
        this.isLoading.set(false);
      },
      error: (err) => {
        if (err?.status === 404) {
          this.notFound.set(true);
        } else {
          this.hasError.set(true);
        }
        this.isLoading.set(false);
      },
    });
  }

  increaseQty(): void {
    if (!this.isAvailable()) return;
    this.quantity.update((q) => Math.min(99, q + 1));
  }

  decreaseQty(): void {
    if (!this.isAvailable()) return;
    this.quantity.update((q) => Math.max(1, q - 1));
  }

  addToCart(): void {
    const currentBeer = this.beer();
    if (!currentBeer || !this.isAvailable()) return;

    this.cartService.addItem(currentBeer, this.quantity());
    this.addedFeedback.set(true);
    setTimeout(() => {
      this.addedFeedback.set(false);
    }, 1800);
  }
}