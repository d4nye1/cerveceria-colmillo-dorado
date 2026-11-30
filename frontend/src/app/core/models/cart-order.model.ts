import { Beer } from './beer.model';

export interface CartItem {
  beer: Beer;
  quantity: number;
  subtotal_mxn: number;
}

export type CartFeedbackType = 'added' | 'updated' | 'removed' | 'blocked';

export interface CartFeedback {
  type: CartFeedbackType;
  message: string;
  beerSlug?: string;
}

export interface CartItemInput {
  beer_slug: string;
  quantity: number;
}

export interface SimulatedCustomerData {
  full_name: string;
  email: string;
  phone: string;
  delivery_mode: string;
  notes?: string;
}

export interface SimulatedOrderRequest {
  is_simulation: true;
  customer: SimulatedCustomerData;
  items: CartItemInput[];
}

export interface SimulatedOrderItemDetail {
  beer_slug: string;
  name: string;
  quantity: number;
  unit_price_mxn: number;
  subtotal_mxn: number;
}

export interface SimulatedOrderResponse {
  simulation_id: string;
  simulated: true;
  message: string;
  customer_name: string;
  items: SimulatedOrderItemDetail[];
  total_mxn: number;
  created_at: string;
}
