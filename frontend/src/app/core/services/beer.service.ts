import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Beer, BeerAvailability } from '../models/beer.model';

const FALLBACK_BEERS: Beer[] = [
  {
    id: 1,
    slug: 'colmillo-dorado-ipa',
    name: 'Colmillo Dorado IPA',
    style: 'West Coast / American IPA',
    abv: 6.8,
    ibu: 62,
    volume_ml: 355,
    presentation: 'Botella 355 ml',
    price_mxn: 85,
    availability: 'available',
    status: 'available',
    short_description: 'Notas cítricas de toronja y pino con amargor firme y final limpio.',
    description:
      'Elaborada con maltas Pilsen, trigo y acidulada, lúpulos aromáticos y toque cítrico de toronja. Cerveza mexicana de carácter directo.',
    tasting_notes: ['Toronja', 'Pino fresco', 'Malteado limpio'],
    pairing: ['Cortes asados', 'Tacos al pastor', 'Quesos maduros'],
    image_url: '/botellaC.jpeg',
    stock: 48,
  },
  {
    id: 2,
    slug: 'chicha-ale-temporada',
    name: 'Chicha Ale (Temporada)',
    style: 'Experimental Beer · Maíz de Jora',
    abv: 5.8,
    ibu: null,
    volume_ml: 355,
    presentation: 'Botella 355 ml · Temporada',
    price_mxn: 90,
    availability: 'available',
    status: 'available',
    short_description:
      'Sin lúpulo ni cebada: base de maíz de jora germinado con fermentación controlada y levadura cervecera.',
    description:
      'Edición de temporada que une raíz tradicional y técnica cervecera: elaborada con maíz de jora germinado, sin cebada ni lúpulo como amargor, fermentada de forma controlada con levadura comercial. Encaja en Experimental Beer (o 30A. Spice, Herb, or Vegetable Beer si dominan hierbas o especias aromáticas).',
    tasting_notes: ['Maíz germinado', 'Toque ancestral', 'Fermentación limpia'],
    pairing: ['Cocina mexicana especiada', 'Carnes asadas', 'Quesos curados'],
    image_url: '/chicha.jpeg',
    stock: 24,
  },
  {
    id: 3,
    slug: 'obsidiana-stout',
    name: 'Obsidiana Imperial Stout',
    style: 'Imperial Stout',
    abv: 8.4,
    ibu: 55,
    volume_ml: 355,
    presentation: 'Botella 355 ml',
    price_mxn: 95,
    availability: 'coming_soon',
    status: 'coming_soon',
    short_description: 'Cuerpo denso en negro profundo con cacao tostado, café y caramelo oscuro.',
    description:
      'Cerveza oscura de alta densidad con perfil de cacao amargo, grano de café y notas licorosas suaves, pensada para degustar sin prisa.',
    tasting_notes: ['Cacao oscuro', 'Café espresso', 'Caramelo tostado'],
    pairing: ['Postres de chocolate', 'Brisket ahumado', 'Queso azul'],
    image_url: '/botellaC.jpeg',
    stock: 0,
  },
];

@Injectable({
  providedIn: 'root',
})
export class BeerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/beers';

  private normalizeBeer(raw: Partial<Beer> & Record<string, unknown>): Beer {
    const availability = (raw.availability ?? raw.status ?? 'available') as BeerAvailability;
    const presentation =
      (raw.presentation as string | null | undefined) ??
      (typeof raw.volume_ml === 'number' ? `Botella ${raw.volume_ml} ml` : 'Botella 355 ml');

    const rawImg = typeof raw.image_url === 'string' && raw.image_url.trim() ? raw.image_url : '';
    const isChicha =
      String(raw.slug ?? '').toLowerCase().includes('chicha') ||
      String(raw.name ?? '').toLowerCase().includes('chicha');

    const resolvedImage =
      rawImg && rawImg !== '/etiqueta.jpeg'
        ? rawImg
        : isChicha
          ? '/chicha.jpeg'
          : '/botellaC.jpeg';

    return {
      ...(raw as Beer),
      id: raw.id ?? String(raw.slug ?? Math.random()),
      slug: String(raw.slug ?? ''),
      name: String(raw.name ?? 'Cerveza Colmillo Dorado'),
      style: String(raw.style ?? 'Craft Beer'),
      abv: Number(raw.abv ?? 5.0),
      ibu: raw.ibu !== undefined && raw.ibu !== null ? Number(raw.ibu) : null,
      volume_ml: Number(raw.volume_ml ?? 355),
      presentation,
      price_mxn: Number(raw.price_mxn ?? 0),
      availability,
      status: availability,
      image_url: resolvedImage,
    };
  }

  private filterLocalBeers(
    beers: Beer[],
    filters?: {
      availability?: BeerAvailability;
      status?: BeerAvailability;
      style?: string;
      search?: string;
    }
  ): Beer[] {
    const stateFilter = filters?.availability ?? filters?.status;
    const styleFilter = filters?.style?.trim().toLowerCase();
    const searchFilter = filters?.search?.trim().toLowerCase();

    return beers.filter((b) => {
      if (stateFilter && stateFilter !== ('all' as BeerAvailability)) {
        const currentState = b.availability ?? b.status;
        if (currentState !== stateFilter) return false;
      }
      if (styleFilter && styleFilter !== 'all') {
        if (!b.style.toLowerCase().includes(styleFilter)) return false;
      }
      if (searchFilter) {
        const haystack =
          `${b.name} ${b.style} ${b.short_description ?? ''} ${b.description ?? ''}`.toLowerCase();
        if (!haystack.includes(searchFilter)) return false;
      }
      return true;
    });
  }

  getBeers(filters?: {
    availability?: BeerAvailability;
    status?: BeerAvailability;
    style?: string;
    search?: string;
  }): Observable<Beer[]> {
    let params = new HttpParams();
    const stateFilter = filters?.availability ?? filters?.status;

    if (stateFilter && stateFilter !== ('all' as BeerAvailability)) {
      params = params.set('status', stateFilter);
    }
    if (filters?.style && filters.style.trim() !== '' && filters.style.trim().toLowerCase() !== 'all') {
      params = params.set('style', filters.style.trim());
    }
    if (filters?.search && filters.search.trim() !== '') {
      params = params.set('search', filters.search.trim());
    }

    return this.http.get<unknown>(this.baseUrl, { params }).pipe(
      map((payload) => {
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray((payload as { items?: unknown[] })?.items)
            ? (payload as { items: unknown[] }).items
            : Array.isArray((payload as { data?: unknown[] })?.data)
              ? (payload as { data: unknown[] }).data
              : [];

        if (list.length === 0) {
          return this.filterLocalBeers(FALLBACK_BEERS, filters);
        }

        return list.map((item) =>
          this.normalizeBeer((item ?? {}) as Partial<Beer> & Record<string, unknown>)
        );
      }),
      catchError(() => of(this.filterLocalBeers(FALLBACK_BEERS, filters)))
    );
  }

  getBeerBySlug(slug: string): Observable<Beer> {
    return this.http
      .get<Partial<Beer> & Record<string, unknown>>(`${this.baseUrl}/${encodeURIComponent(slug)}`)
      .pipe(
        map((item) => this.normalizeBeer(item)),
        catchError(() => {
          const found = FALLBACK_BEERS.find((b) => b.slug === slug) ?? FALLBACK_BEERS[0];
          return of(found);
        })
      );
  }
}