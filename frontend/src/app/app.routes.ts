import { Routes } from '@angular/router';
import { ageGuard } from './core/guards/age.guard';
import { checkoutGuard } from './core/guards/checkout.guard';
import { HomeComponent } from './features/home/home.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { BeerDetailComponent } from './features/catalog/beer-detail.component';
import { BreweryComponent } from './features/brewery/brewery.component';
import { ContactComponent } from './features/contact/contact.component';
import { CartComponent } from './features/cart/cart.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { RestrictedComponent } from './features/age-gate/restricted.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [ageGuard] },
  { path: 'cervezas', component: CatalogComponent, canActivate: [ageGuard] },
  { path: 'cervezas/:slug', component: BeerDetailComponent, canActivate: [ageGuard] },
  { path: 'cerveceria', component: BreweryComponent, canActivate: [ageGuard] },
  { path: 'contacto', component: ContactComponent, canActivate: [ageGuard] },
  { path: 'carrito', component: CartComponent, canActivate: [ageGuard] },
  { path: 'checkout', component: CheckoutComponent, canActivate: [ageGuard, checkoutGuard] },
  { path: 'acceso-restringido', component: RestrictedComponent },
  { path: '**', redirectTo: '' },
];