import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  SimulatedOrderRequest,
  SimulatedOrderResponse,
} from '../models/cart-order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderSimulationService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = 'http://127.0.0.1:8000/api';

  submitSimulatedOrder(
    payload: SimulatedOrderRequest
  ): Observable<SimulatedOrderResponse> {
    return this.http.post<SimulatedOrderResponse>(
      `${this.apiBaseUrl}/simulated-orders`,
      payload
    );
  }
}