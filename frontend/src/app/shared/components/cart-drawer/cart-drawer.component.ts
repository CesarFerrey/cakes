import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PRODUCT_TYPE_LABELS } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (cart.drawerOpen()) {
      <div class="backdrop" (click)="cart.closeDrawer()"></div>
      <aside class="drawer" role="dialog" aria-label="Carrito de compras">
        <div class="drawer-header">
          <div>
            <h3>Tu Carrito</h3>
            <p>{{ cart.cart().itemCount }} artículo(s) seleccionados</p>
          </div>
          <button
            type="button"
            class="close-btn"
            (click)="cart.closeDrawer()"
            aria-label="Cerrar carrito"
          >
            ✕
          </button>
        </div>

        @if (cart.cart().hasPhysicalItems && cart.cart().items.length > 0) {
          <div class="shipping-bar">
            @if (cart.cart().shippingCost === 0) {
              <span>✨ ¡Tienes envío refrigerado GRATIS en tu pedido!</span>
            } @else {
              <span>
                Te faltan
                <strong>
                  {{
                    cart.cart().freeShippingThreshold - cart.cart().subtotal
                      | currency: 'USD'
                  }}
                </strong>
                para envío gratis en pasteles e insumos
              </span>
            }
            <div class="progress-track">
              <div
                class="progress-fill"
                [style.width.%]="shippingPercent()"
              ></div>
            </div>
          </div>
        }

        <div class="drawer-body">
          @if (cart.cart().items.length === 0) {
            <div class="empty-cart">
              <div class="empty-icon">🧁</div>
              <h4>Tu carrito está vacío</h4>
              <p>
                Explora nuestros cursos interactivos, pasteles artesanales listos
                para disfrutar o los insumos que necesitas para hornear.
              </p>
              <button
                type="button"
                class="btn btn-primary"
                (click)="goToCatalog()"
              >
                Explorar catálogo
              </button>
            </div>
          } @else {
            @for (item of cart.cart().items; track item.productId) {
              <div class="cart-item">
                <img
                  [src]="item.product.imageUrl"
                  [alt]="item.product.title"
                />
                <div class="item-info">
                  <span class="item-type">
                    {{ typeLabels[item.product.type] }}
                  </span>
                  <h4>{{ item.product.title }}</h4>
                  <div class="item-bottom">
                    <span class="price">
                      {{ item.product.price * item.quantity | currency: 'USD' }}
                    </span>

                    <div class="qty-controls">
                      @if (item.product.type !== 'COURSE') {
                        <button
                          type="button"
                          (click)="
                            cart.updateQuantity(
                              item.productId,
                              item.quantity - 1
                            )
                          "
                        >
                          −
                        </button>
                        <span>{{ item.quantity }}</span>
                        <button
                          type="button"
                          (click)="
                            cart.updateQuantity(
                              item.productId,
                              item.quantity + 1
                            )
                          "
                        >
                          +
                        </button>
                      } @else {
                        <span class="digital-tag">Acceso ilimitado</span>
                      }
                      <button
                        type="button"
                        class="remove-btn"
                        title="Eliminar"
                        (click)="cart.removeItem(item.productId)"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            }
          }
        </div>

        @if (cart.cart().items.length > 0) {
          <div class="drawer-footer">
            <div class="summary-row">
              <span>Subtotal</span>
              <span>{{ cart.cart().subtotal | currency: 'USD' }}</span>
            </div>
            <div class="summary-row">
              <span>Envío</span>
              <span>
                {{
                  cart.cart().shippingCost === 0
                    ? 'Gratis'
                    : (cart.cart().shippingCost | currency: 'USD')
                }}
              </span>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <span>{{ cart.cart().total | currency: 'USD' }}</span>
            </div>

            <button
              type="button"
              class="btn btn-primary checkout-btn"
              (click)="proceedToCheckout()"
            >
              {{
                auth.isAuthenticated()
                  ? 'Finalizar compra'
                  : 'Iniciar sesión y pagar'
              }}
            </button>
          </div>
        }
      </aside>
    }
  `,
  styles: [
    `
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(36, 23, 21, 0.48);
        backdrop-filter: blur(3px);
        z-index: 60;
      }

      .drawer {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(440px, 100vw);
        background: var(--bg-cream);
        z-index: 65;
        display: flex;
        flex-direction: column;
        box-shadow: var(--shadow-lg);
      }

      .drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border-warm);
        background: #fff;

        h3 {
          margin: 0;
          font-size: 1.65rem;
        }

        p {
          margin: 2px 0 0;
          font-size: 0.84rem;
          color: var(--ink-muted);
        }
      }

      .close-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid var(--border-warm);
        background: #fff;
        cursor: pointer;
        font-size: 1rem;
      }

      .shipping-bar {
        padding: 12px 24px;
        background: var(--accent-gold-soft);
        border-bottom: 1px solid var(--border-warm);
        font-size: 0.82rem;
        color: #7d5218;

        span {
          display: block;
          margin-bottom: 8px;
        }
      }

      .drawer-body {
        flex: 1;
        overflow-y: auto;
        padding: 18px 24px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .empty-cart {
        text-align: center;
        padding: 48px 16px;

        .empty-icon {
          font-size: 2.5rem;
          margin-bottom: 10px;
        }

        h4 {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          margin: 0 0 8px;
        }

        p {
          color: var(--ink-secondary);
          font-size: 0.9rem;
          margin-bottom: 20px;
        }
      }

      .cart-item {
        display: flex;
        gap: 14px;
        padding: 12px;
        background: #fff;
        border: 1px solid var(--border-warm);
        border-radius: var(--radius-md);

        img {
          width: 78px;
          height: 78px;
          object-fit: cover;
          border-radius: 10px;
          flex-shrink: 0;
        }
      }

      .item-info {
        flex: 1;
        min-width: 0;

        .item-type {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--accent-rose);
        }

        h4 {
          margin: 3px 0 8px;
          font-size: 0.92rem;
          font-weight: 600;
          line-height: 1.25;
        }
      }

      .item-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .price {
        font-weight: 700;
        color: var(--ink-primary);
      }

      .qty-controls {
        display: flex;
        align-items: center;
        gap: 6px;

        button {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1px solid var(--border-warm);
          background: var(--bg-cream);
          cursor: pointer;
          font-weight: 600;
        }

        .remove-btn {
          border-color: transparent;
          background: transparent;
          font-size: 0.9rem;
        }
      }

      .digital-tag {
        font-size: 0.72rem;
        color: var(--accent-sage);
        background: var(--accent-sage-soft);
        padding: 3px 8px;
        border-radius: 999px;
        font-weight: 600;
      }

      .drawer-footer {
        padding: 18px 24px 24px;
        border-top: 1px solid var(--border-warm);
        background: #fff;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 0.92rem;
        color: var(--ink-secondary);

        &.total {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid var(--border-warm);
          font-size: 1.12rem;
          font-weight: 700;
          color: var(--ink-primary);
        }
      }

      .checkout-btn {
        width: 100%;
        margin-top: 14px;
        padding: 13px;
      }
    `,
  ],
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly typeLabels = PRODUCT_TYPE_LABELS;

  shippingPercent(): number {
    const state = this.cart.cart();
    return Math.min(
      100,
      Math.round((state.subtotal / state.freeShippingThreshold) * 100),
    );
  }

  goToCatalog() {
    this.cart.closeDrawer();
    this.router.navigate(['/catalogo']);
  }

  proceedToCheckout() {
    this.cart.closeDrawer();
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/checkout']);
    } else {
      this.router.navigate(['/acceso'], {
        queryParams: { returnUrl: '/checkout' },
      });
    }
  }
}

