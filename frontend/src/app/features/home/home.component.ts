import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Beer } from '../../core/models/beer.model';
import { BeerService } from '../../core/services/beer.service';
import { CartService } from '../../core/services/cart.service';
import { BeerCardComponent } from '../../shared/components/beer-card/beer-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, BeerCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private readonly beerService = inject(BeerService);
  private readonly cartService = inject(CartService);

  readonly mediaAssets = {
    logo: '/logo.png',
    botellaCatalogo: '/botellaC.jpeg',
    chichaTemporada: '/chicha.jpeg',
    misionGuerrero: '/gerreroC.jpeg',
    visionPresentacion: '/presentacionC.jpeg',
    etiqueta: '/etiqueta.jpeg',
    fondoVideo: '/video-1.mp4',
  } as const;

  readonly officialLinks = {
    whatsapp: 'https://wa.me/525582457051',
    whatsappDisplay: '+52 55 8245 7051',
    instagram: 'https://www.instagram.com/colmillo.dorado?igsh=ZmxvbGEyYnc3cTBv',
    facebook: 'https://www.facebook.com/share/1B5HitmZrV/',
  } as const;

  readonly featuredBeers = signal<Beer[]>([]);
  readonly isLoadingBeers = signal(true);
  readonly loadError = signal(false);
  readonly recentlyAddedSlug = signal<string | null>(null);

  readonly missionParagraphs = [
    'Forjar cerveza artesanal mexicana de carácter y precisión desde Tlalnepantla de Baz, sin concesiones al volumen ni a lo ordinario: honramos nuestra herencia y el oficio de quienes no se rinden.',
    'Inspirados en la casta guerrera de élite y en la presencia de una bestia mística cuya fuerza solo reconocen los dignos, cada lote busca entregar autenticidad, cuerpo y distinción en cada copa.',
    'Nuestra misión es sostener un estándar que no admite atajos: calidad selecta, identidad firme y respeto absoluto por la materia prima.',
  ];

  readonly visionParagraphs = [
    'Consolidar a Colmillo Dorado como referente mexicano de cerveza artesanal y propuestas de temporada con carácter propio —incluida nuestra Chicha Ale de maíz de jora sin cebada ni lúpulo con fermentación controlada— en mesas, barras y hogares exigentes.',
    'Llevar la experiencia de Colmillo en casa a momentos cotidianos y de celebración donde cada botella represente distinción, cercanía y orgullo artesanal.',
    'Crecer con disciplina técnica y presencia nacional sin perder nuestra esencia: el precio de ser leyenda.',
  ];

  readonly brandPillars = [
    {
      code: 'I',
      title: 'Excelencia y Calidad Selecta',
      description:
        'Cada lote responde a un estándar técnico riguroso pensado para quienes exigen autenticidad, precisión y carácter en cada copa.',
    },
    {
      code: 'II',
      title: 'Tradición e Innovación Mexicana',
      description:
        'Forjamos carácter desde Tlalnepantla de Baz, Estado de México, uniendo oficio artesanal, raíces mexicanas y fermentación experimental.',
    },
    {
      code: 'III',
      title: 'Perseverancia y Grandeza',
      description:
        'Más que una bebida, representamos el temple y la constancia necesarios para sostener una leyenda.',
    },
  ];

  readonly brandExperiences = [
    {
      number: 'I',
      title: 'Ritual en Casa y Mesa',
      detail:
        'Cristalería limpia, temperatura justa y corona firme para apreciar el carácter aromático y sensorial de cada estilo.',
    },
    {
      number: 'II',
      title: 'Temporada y Colección',
      detail:
        'Lotes especiales y de temporada —como nuestra Chicha Ale de maíz de jora— pensados para descubrir matices distintos.',
    },
    {
      number: 'III',
      title: 'Alianzas y Ventas Mayoristas',
      detail:
        'Pedido mínimo de 3 a 5 cajas de 24 botellas de 355 ml (o monto mínimo de $3,000 a $5,000 MXN), con precio mayorista de $35 a $50 MXN por botella según aplique IEPS e IVA. Atención directa por mensaje.',
    },
  ];

  readonly essenceSeals = [
    'Orgullosamente México',
    'Calidad de Exportación',
    '100% Artesanal',
  ];

  ngOnInit(): void {
    this.loadFeaturedBeers();
  }

  loadFeaturedBeers(): void {
    this.isLoadingBeers.set(true);
    this.loadError.set(false);

    this.beerService.getBeers().subscribe({
      next: (beers) => {
        this.featuredBeers.set(beers.slice(0, 3));
        this.isLoadingBeers.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.isLoadingBeers.set(false);
      },
    });
  }

  onAddToCart(beer: Beer): void {
    if (beer.availability !== 'available') return;
    this.cartService.addItem(beer, 1);
    this.recentlyAddedSlug.set(beer.slug);
    setTimeout(() => {
      if (this.recentlyAddedSlug() === beer.slug) {
        this.recentlyAddedSlug.set(null);
      }
    }, 1800);
  }
}