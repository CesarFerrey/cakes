import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CatalogFacets,
  CatalogFilter,
  CatalogResponse,
  Product,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  getProducts(filter: Partial<CatalogFilter> = {}): Observable<CatalogResponse> {
    let params = new HttpParams();
    if (filter.type && filter.type !== 'ALL') {
      params = params.set('type', filter.type);
    }
    if (filter.category && filter.category !== 'ALL') {
      params = params.set('category', filter.category);
    }
    if (filter.level) {
      params = params.set('level', filter.level);
    }
    if (filter.dietary) {
      params = params.set('dietary', filter.dietary);
    }
    if (filter.search && filter.search.trim()) {
      params = params.set('search', filter.search.trim());
    }
    if (filter.minPrice !== undefined && filter.minPrice !== null) {
      params = params.set('minPrice', String(filter.minPrice));
    }
    if (filter.maxPrice !== undefined && filter.maxPrice !== null) {
      params = params.set('maxPrice', String(filter.maxPrice));
    }
    if (filter.inStockOnly) {
      params = params.set('inStockOnly', 'true');
    }
    if (filter.sort) {
      params = params.set('sort', filter.sort);
    }

    return this.http.get<CatalogResponse>('/api/catalog', { params });
  }

  getFacets(): Observable<CatalogFacets> {
    return this.http.get<CatalogFacets>('/api/catalog/facets');
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`/api/catalog/${slug}`);
  }

  addReview(slug: string, rating: number, comment: string): Observable<Product> {
    return this.http.post<Product>(`/api/catalog/${slug}/reviews`, {
      rating,
      comment,
    });
  }
}

