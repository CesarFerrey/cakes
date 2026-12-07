import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Order } from '../models/models';

export interface CheckoutPayload {
  customerName: string;
  shippingAddress?: string;
  deliveryNotes?: string;
  paymentMethod: string;
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);

  checkout(payload: CheckoutPayload): Observable<Order> {
    return this.http.post<Order>('/api/orders/checkout', payload);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>('/api/orders/my');
  }
}

