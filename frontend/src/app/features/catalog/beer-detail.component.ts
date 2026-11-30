import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Beer } from '../../core/models/beer.model';
import { BeerService } from '../../core/services/beer.service';
import { CartService } from '../../core/services/cart.service';

export interface SensoryAxis {
  key: string;
  label: string;
  value: number;
  levelLabel: string;
  detail: string;
}

export interface PairingGuide {
  dish: string;
  reason: string;
}

export interface ServingRitual {
  temperature: string;
  glassware: string;
  pourTip: string;
  pairings: PairingGuide[];
}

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

  // Estado del desplegable de Perfil Sensorial (cerrado por defecto)
  readonly isSensoryOpen = signal(false);
  readonly selectedAxisIndex = signal(0);
  readonly selectedPairingIndex = signal(0);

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
    return abv !== null && abv !== undefined ? `${abv}% ABV` : '10% ABV';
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

  readonly sensoryAxes = computed<SensoryAxis[]>(() => {
    const current = this.beer();
    if (!current) return [];

    const slug = (current.slug ?? '').toLowerCase();
    const style = (current.style ?? '').toLowerCase();
    const abv = Number(current.abv ?? 10);
    const ibu = current.ibu !== null && current.ibu !== undefined ? Number(current.ibu) : 0;

    const isChicha = slug.includes('chicha') || style.includes('chicha') || style.includes('jora');
    const isStout = slug.includes('stout') || slug.includes('obsidiana') || style.includes('stout');

    const bitternessValue = isChicha ? 0 : Math.min(100, Math.max(15, Math.round((ibu / 75) * 100)));
    const abvValue = Math.min(100, Math.max(25, Math.round((abv / 10) * 100)));

    if (isChicha) {
      return [
        {
          key: 'bitterness',
          label: 'Amargor (Sin lúpulo)',
          value: 0,
          levelLabel: '0 IBU · Nulo',
          detail:
            'Elaborada exclusivamente con maíz de jora germinado, sin cebada ni lúpulo como amargor; su equilibrio proviene de la fermentación controlada.',
        },
        {
          key: 'aroma',
          label: 'Aroma Ancestral y Cereal',
          value: 82,
          levelLabel: 'Alto · Floral / Maíz',
          detail:
            'Notas limpias a maíz de jora germinado, corteza de cereal fresco y sutiles ésteres frutales de levadura cervecera.',
        },
        {
          key: 'body',
          label: 'Cuerpo y Textura',
          value: 64,
          levelLabel: 'Medio · Sedoso',
          detail:
            'Sensación en boca amable y refrescante, con carbonatación fina que realza su perfil ancestral.',
        },
        {
          key: 'sweetness',
          label: 'Dulzor de Maíz Germinado',
          value: 70,
          levelLabel: 'Medio-Alto',
          detail:
            'Dulzor natural derivado de los azúcares del maíz de jora germinado, con final seco y limpio.',
        },
        {
          key: 'alcohol',
          label: 'Intensidad Alcohólica',
          value: abvValue,
          levelLabel: `${abv}% ABV · Alta`,
          detail:
            'Graduación de 10% ABV con calidez pronunciada y envolvente que aporta carácter de temporada sobre la base de maíz de jora.',
        },
      ];
    }

    if (isStout) {
      return [
        {
          key: 'bitterness',
          label: 'Amargor y Tostado',
          value: bitternessValue,
          levelLabel: `${ibu} IBU · Firme`,
          detail:
            'Amargor equilibrado entre lúpulo noble y granos oscuros tostados que recuerdan al cacao amargo.',
        },
        {
          key: 'aroma',
          label: 'Aroma Cacao y Café',
          value: 88,
          levelLabel: 'Intenso',
          detail:
            'Bouquet profundo a café espresso recién molido, chocolate oscuro y notas suaves de caramelo quemado.',
        },
        {
          key: 'body',
          label: 'Cuerpo y Densidad',
          value: 92,
          levelLabel: 'Pleno · Denso',
          detail:
            'Estructura robusta y aterciopelada de persistencia larga en cada sorbo.',
        },
        {
          key: 'sweetness',
          label: 'Dulzor de Malta Oscura',
          value: 76,
          levelLabel: 'Medio-Alto',
          detail:
            'Base maltosa rica en caramelos oscuros que redondea la potencia alcohólica.',
        },
        {
          key: 'alcohol',
          label: 'Intensidad Alcohólica',
          value: abvValue,
          levelLabel: `${abv}% ABV`,
          detail:
            'Calidez licorosa elegante pensada para degustar pausadamente.',
        },
      ];
    }

    // Perfil por defecto: Colmillo Dorado IPA
    return [
      {
        key: 'bitterness',
        label: 'Amargor de Lúpulo',
        value: bitternessValue,
        levelLabel: `${ibu} IBU · Alto`,
        detail:
          'Amargor firme y limpio propio de una West Coast / American IPA que limpia el paladar y pide el siguiente trago.',
      },
      {
        key: 'aroma',
        label: 'Aroma Cítrico y Pino',
        value: 90,
        levelLabel: 'Muy Alto',
        detail:
          'Explosión aromática a toronja fresca, cáscara de cítricos y resina de pino obtenida mediante lupulado aromático.',
      },
      {
        key: 'body',
        label: 'Cuerpo y Corona',
        value: 68,
        levelLabel: 'Medio · Firme',
        detail:
          'Soporte de maltas Pilsen, trigo y malta acidulada que sostiene una espuma blanca densa y persistente.',
      },
      {
        key: 'sweetness',
        label: 'Balance de Malta',
        value: 46,
        levelLabel: 'Seco · Limpio',
        detail:
          'Dulzor residual contenido para dejar brillar el carácter cítrico de la toronja y el lúpulo.',
      },
      {
        key: 'alcohol',
        label: 'Intensidad Alcohólica',
        value: abvValue,
        levelLabel: `${abv}% ABV`,
        detail:
          'Presencia alcohólica bien integrada que aporta carácter sin perder frescura.',
      },
    ];
  });

  readonly activeSensoryAxis = computed<SensoryAxis | null>(() => {
    const list = this.sensoryAxes();
    if (!list.length) return null;
    const idx = Math.min(this.selectedAxisIndex(), list.length - 1);
    return list[idx];
  });

  readonly servingRitual = computed<ServingRitual>(() => {
    const current = this.beer();
    const slug = (current?.slug ?? '').toLowerCase();
    const style = (current?.style ?? '').toLowerCase();
    const rawPairings = current?.pairing?.length
      ? current.pairing
      : ['Cortes asados', 'Tacos al pastor', 'Quesos maduros'];

    const isChicha = slug.includes('chicha') || style.includes('chicha') || style.includes('jora');
    const isStout = slug.includes('stout') || slug.includes('obsidiana') || style.includes('stout');

    const mapPairingReason = (dish: string): string => {
      const lower = dish.toLowerCase();
      if (lower.includes('pastor') || lower.includes('taco')) {
        return 'El amargor cítrico y la carbonatación cortan la grasa del adobo y realzan la piña y especias.';
      }
      if (lower.includes('corte') || lower.includes('carne') || lower.includes('asado')) {
        return 'Las notas tostadas y resinosas armonizan con el sellado al carbón y jugos de la carne.';
      }
      if (lower.includes('especiada') || lower.includes('mexicana')) {
        return 'La frescura del maíz de jora germinado suaviza el picor y acompaña condimentos tradicionales.';
      }
      if (lower.includes('queso')) {
        return 'El contraste entre acidez sutil, malta y grasitud láctea equilibra quesos añejos o curados.';
      }
      if (lower.includes('chocolate') || lower.includes('postre')) {
        return 'Las notas de cacao tostado y café amplifican postres intensos sin empalagar.';
      }
      if (lower.includes('brisket') || lower.includes('ahumado')) {
        return 'El cuerpo denso y el perfil tostado sostienen cocciones lentas y notas ahumadas.';
      }
      return 'Armoniza con el carácter artesanal y la estructura aromática de este lote.';
    };

    const pairings: PairingGuide[] = rawPairings.map((dish) => ({
      dish,
      reason: mapPairingReason(dish),
    }));

    if (isChicha) {
      return {
        temperature: '7 – 9 °C',
        glassware: 'Copa Tulipán o Vaso Corto',
        pourTip:
          'Servir suavemente inclinada a 45° para conservar su efervescencia natural y aromas a maíz germinado.',
        pairings,
      };
    }

    if (isStout) {
      return {
        temperature: '10 – 12 °C',
        glassware: 'Copa Snifter o Tulipán',
        pourTip:
          'Dejar reposar 3 minutos fuera de refrigeración antes de servir para liberar cacao y café.',
        pairings,
      };
    }

    return {
      temperature: '7 – 9 °C',
      glassware: 'Vaso Pinta Nonic o Copa IPA',
      pourTip:
        'Inclinar a 45° hasta la mitad y enderezar al final para formar una corona densa de 2.5 cm.',
      pairings,
    };
  });

  readonly activePairing = computed<PairingGuide | null>(() => {
    const list = this.servingRitual().pairings;
    if (!list.length) return null;
    const idx = Math.min(this.selectedPairingIndex(), list.length - 1);
    return list[idx];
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
    this.isSensoryOpen.set(false);
    this.selectedAxisIndex.set(0);
    this.selectedPairingIndex.set(0);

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

  toggleSensoryPanel(): void {
    this.isSensoryOpen.update((open) => !open);
  }

  selectAxis(index: number): void {
    this.selectedAxisIndex.set(index);
  }

  selectPairing(index: number): void {
    this.selectedPairingIndex.set(index);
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