export type BeerAvailability = 'available' | 'coming_soon' | 'out_of_stock' | string;

export interface Beer {
  id: number | string;
  slug: string;
  name: string;
  style: string;
  abv: number;
  ibu?: number | null;
  volume_ml?: number;
  presentation?: string | null;
  price_mxn: number;
  availability: BeerAvailability;
  status?: BeerAvailability;
  short_description?: string;
  description?: string;
  tasting_notes?: string[];
  pairing?: string[];
  image_url?: string;
  stock?: number;
}

export interface CartItem {
  beer: Beer;
  quantity: number;
}

export interface SimulatedOrderItemInput {
  beer_id: number | string;
  slug: string;
  quantity: number;
}

export interface SimulatedOrderRequest {
  is_simulation: true;
  customer_name?: string;
  customer_email?: string;
  notes?: string;
  items: SimulatedOrderItemInput[];
}

export interface SimulatedOrderItemResponse {
  beer_id: number | string;
  slug: string;
  name: string;
  volume_ml?: number;
  presentation?: string | null;
  unit_price_mxn: number;
  quantity: number;
  line_total_mxn: number;
}

export interface SimulatedOrderResponse {
  folio: string;
  is_simulation: true;
  status: 'simulated_confirmed' | string;
  created_at: string;
  subtotal_mxn: number;
  items: SimulatedOrderItemResponse[];
  disclaimer?: string;
}

export type AgeVerificationStatus = 'unverified' | 'verified' | 'rejected';