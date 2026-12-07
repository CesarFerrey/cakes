import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminStats,
  Lesson,
  Order,
  OrderStatus,
  Product,
} from '../models/models';

export interface LessonPayload {
  title: string;
  summary: string;
  content: string;
  orderIndex: number;
  durationMinutes?: number;
  bakingTimerMinutes?: number | null;
  videoPreviewLabel?: string | null;
  checklist?: string[];
  chefTip?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>('/api/admin/stats');
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>('/api/admin/products');
  }

  createProduct(payload: Partial<Product>): Observable<Product> {
    return this.http.post<Product>('/api/admin/products', payload);
  }

  updateProduct(id: string, payload: Partial<Product>): Observable<Product> {
    return this.http.patch<Product>(`/api/admin/products/${id}`, payload);
  }

  deleteProduct(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `/api/admin/products/${id}`,
    );
  }

  getCourseLessons(productId: string): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(`/api/admin/products/${productId}/lessons`);
  }

  createLesson(productId: string, payload: LessonPayload): Observable<Lesson> {
    return this.http.post<Lesson>(
      `/api/admin/products/${productId}/lessons`,
      payload,
    );
  }

  updateLesson(
    lessonId: string,
    payload: Partial<LessonPayload>,
  ): Observable<Lesson> {
    return this.http.patch<Lesson>(`/api/admin/lessons/${lessonId}`, payload);
  }

  deleteLesson(lessonId: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `/api/admin/lessons/${lessonId}`,
    );
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>('/api/admin/orders');
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`/api/admin/orders/${orderId}/status`, {
      status,
    });
  }
}
