import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';
import { CartItem, CartState, Product } from '../models/models';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

const GUEST_CART_KEY = 'atelier_guest_cart';

const EMPTY_CART: CartState = {
  items: [],
  itemCount: 0,
  hasPhysicalItems: false,
  subtotal: 0,
  shippingCost: 0,
  freeShippingThreshold: 95,
  total: 0,
};

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly cart = signal<CartState>(EMPTY_CART);
  readonly drawerOpen = signal(false);
  readonly loading = signal(false);

  constructor() {
    effect(() => {
      const user = this.auth.user();
      if (user) {
        this.syncGuestAndLoadServerCart();
      } else {
        this.cart.set(this.computeGuestState(this.loadGuestItems()));
      }
    });
  }

  openDrawer() {
    this.drawerOpen.set(true);
  }

  closeDrawer() {
    this.drawerOpen.set(false);
  }

  toggleDrawer() {
    this.drawerOpen.update((v) => !v);
  }

  refresh() {
    if (this.auth.isAuthenticated()) {
      this.http.get<CartState>('/api/cart').subscribe({
        next: (state) => this.cart.set(state),
      });
    } else {
      this.cart.set(this.computeGuestState(this.loadGuestItems()));
    }
  }

  addItem(product: Product, quantity = 1, openDrawerAfter = true) {
    if (this.auth.isAuthenticated()) {
      this.loading.set(true);
      this.http
        .post<CartState>('/api/cart/items', {
          productId: product.id,
          quantity: product.type === 'COURSE' ? 1 : quantity,
        })
        .subscribe({
          next: (state) => {
            this.cart.set(state);
            this.loading.set(false);
            this.toast.show(`"${product.title}" agregado al carrito`);
            if (openDrawerAfter) this.openDrawer();
          },
          error: (err) => {
            this.loading.set(false);
            this.toast.show(
              err?.error?.message || 'No se pudo agregar al carrito',
              'error',
            );
          },
        });
      return;
    }

    // Guest localStorage cart
    const items = [...this.loadGuestItems()];
    const existing = items.find((i) => i.productId === product.id);
    if (existing) {
      existing.quantity =
        product.type === 'COURSE'
          ? 1
          : Math.min(product.stock, existing.quantity + quantity);
    } else {
      items.push({
        productId: product.id,
        quantity: product.type === 'COURSE' ? 1 : quantity,
        product,
      });
    }
    this.saveGuestItems(items);
    this.cart.set(this.computeGuestState(items));
    this.toast.show(`"${product.title}" agregado al carrito`);
    if (openDrawerAfter) this.openDrawer();
  }

  addMultipleProducts(products: Product[]) {
    if (!products.length) return;
    if (this.auth.isAuthenticated()) {
      this.loading.set(true);
      this.http
        .post<CartState>('/api/cart/sync', {
          items: products.map((p) => ({ productId: p.id, quantity: 1 })),
        })
        .subscribe({
          next: (state) => {
            this.cart.set(state);
            this.loading.set(false);
            this.toast.show(
              `${products.length} insumos añadidos al carrito`,
              'success',
            );
            this.openDrawer();
          },
          error: () => {
            this.loading.set(false);
            this.toast.show('Error al añadir los insumos', 'error');
          },
        });
      return;
    }

    for (const p of products) {
      this.addItem(p, 1, false);
    }
    this.openDrawer();
  }

  updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    if (this.auth.isAuthenticated()) {
      this.http
        .patch<CartState>(`/api/cart/items/${productId}`, { quantity })
        .subscribe({
          next: (state) => this.cart.set(state),
          error: (err) =>
            this.toast.show(
              err?.error?.message || 'Stock insuficiente',
              'error',
            ),
        });
      return;
    }

    const items = this.loadGuestItems().map((item) =>
      item.productId === productId
        ? {
            ...item,
            quantity:
              item.product.type === 'COURSE'
                ? 1
                : Math.min(item.product.stock, quantity),
          }
        : item,
    );
    this.saveGuestItems(items);
    this.cart.set(this.computeGuestState(items));
  }

  removeItem(productId: string) {
    if (this.auth.isAuthenticated()) {
      this.http.delete<CartState>(`/api/cart/items/${productId}`).subscribe({
        next: (state) => this.cart.set(state),
      });
      return;
    }

    const items = this.loadGuestItems().filter(
      (i) => i.productId !== productId,
    );
    this.saveGuestItems(items);
    this.cart.set(this.computeGuestState(items));
  }

  clearLocalAndRefresh() {
    localStorage.removeItem(GUEST_CART_KEY);
    this.cart.set(EMPTY_CART);
    if (this.auth.isAuthenticated()) {
      this.refresh();
    }
  }

  private syncGuestAndLoadServerCart() {
    const guestItems = this.loadGuestItems();
    if (guestItems.length > 0) {
      this.http
        .post<CartState>('/api/cart/sync', {
          items: guestItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        })
        .subscribe({
          next: (state) => {
            localStorage.removeItem(GUEST_CART_KEY);
            this.cart.set(state);
          },
          error: () => this.refresh(),
        });
    } else {
      this.refresh();
    }
  }

  private loadGuestItems(): CartItem[] {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveGuestItems(items: CartItem[]) {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  }

  private computeGuestState(items: CartItem[]): CartState {
    const subtotal = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const hasPhysicalItems = items.some((i) => i.product.type !== 'COURSE');
    const shippingCost =
      !hasPhysicalItems || subtotal === 0 || subtotal >= 95 ? 0 : 8.5;
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    return {
      items,
      itemCount,
      hasPhysicalItems,
      subtotal: Number(subtotal.toFixed(2)),
      shippingCost,
      freeShippingThreshold: 95,
      total: Number((subtotal + shippingCost).toFixed(2)),
    };
  }
}

