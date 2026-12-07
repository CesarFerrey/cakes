import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Order, PRODUCT_TYPE_LABELS } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container checkout-page">
      @if (confirmedOrder(); as order) {
        <div class="confirmation card">
          <div class="check-circle">✓</div>
          <span class="eyebrow">Pedido confirmado</span>
          <h1>¡Gracias por tu compra, {{ order.customerName }}!</h1>
          <p class="confirm-sub">
            Registramos tu pedido <strong>{{ order.orderNumber }}</strong> en
            PostgreSQL por un total de
            <strong>{{ order.total | currency: 'USD' }}</strong
            >. Si incluiste cursos, ya están desbloqueados en tu Aula
            Interactiva.
          </p>

          <div class="confirm-items">
            @for (item of order.items; track item.id) {
              <div class="confirm-row">
                <img [src]="item.productImage" [alt]="item.productTitle" />
                <div>
                  <strong>{{ item.productTitle }}</strong>
                  <span>
                    {{ typeLabels[item.productType] }} · Cant:
                    {{ item.quantity }}
                  </span>
                </div>
                <span class="row-price">{{
                  item.unitPrice * item.quantity | currency: 'USD'
                }}</span>
              </div>
            }
          </div>

          <div class="confirm-actions">
            <a routerLink="/mis-cursos" class="btn btn-primary"
              >Ir a Mi Aula Interactiva</a
            >
            <a routerLink="/mis-pedidos" class="btn btn-outline"
              >Ver mis pedidos</a
            >
          </div>
        </div>
      } @else if (cart.cart().items.length === 0) {
        <div class="empty-state">
          <h3>Tu carrito está vacío</h3>
          <p>Agrega cursos, pasteles o insumos antes de pasar por caja.</p>
          <a routerLink="/catalogo" class="btn btn-primary">Ir al catálogo</a>
        </div>
      } @else {
        <header class="page-head">
          <span class="eyebrow">Checkout Seguro</span>
          <h1>Finaliza tu pedido</h1>
        </header>

        <div class="checkout-grid">
          <form class="checkout-form card" (ngSubmit)="placeOrder()">
            <h3>1. Datos del comprador</h3>
            <div class="field">
              <label>Nombre completo</label>
              <input
                type="text"
                class="input"
                name="customerName"
                [ngModel]="customerName()"
                (ngModelChange)="customerName.set($event)"
                required
              />
            </div>

            @if (cart.cart().hasPhysicalItems) {
              <h3>2. Entrega refrigerada (Pasteles e Insumos)</h3>
              <div class="field">
                <label>Dirección de entrega</label>
                <input
                  type="text"
                  class="input"
                  name="shippingAddress"
                  placeholder="Calle, número, departamento y ciudad"
                  [ngModel]="shippingAddress()"
                  (ngModelChange)="shippingAddress.set($event)"
                  required
                />
              </div>
              <div class="field">
                <label>Indicaciones de entrega o dedicatoria (opcional)</label>
                <textarea
                  class="textarea"
                  rows="2"
                  name="deliveryNotes"
                  placeholder="Ej. Escribir 'Feliz cumpleaños Ana' en la tarjeta"
                  [ngModel]="deliveryNotes()"
                  (ngModelChange)="deliveryNotes.set($event)"
                ></textarea>
              </div>
            } @else {
              <div class="digital-banner">
                ✨ Tu carrito contiene únicamente cursos digitales. El acceso al
                Aula Interactiva es inmediato al confirmar.
              </div>
            }

            <h3>
              {{ cart.cart().hasPhysicalItems ? '3.' : '2.' }} Pago simulado
              (listo para pasarela real)
            </h3>
            <div class="payment-options">
              <label
                class="pay-option"
                [class.active]="paymentMethod() === 'CARD_DEMO'"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CARD_DEMO"
                  [ngModel]="paymentMethod()"
                  (ngModelChange)="paymentMethod.set($event)"
                />
                <div>
                  <strong>Tarjeta de crédito / débito (Demo)</strong>
                  <span>Aprobación instantánea para pruebas</span>
                </div>
              </label>

              <label
                class="pay-option"
                [class.active]="paymentMethod() === 'TRANSFER_DEMO'"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="TRANSFER_DEMO"
                  [ngModel]="paymentMethod()"
                  (ngModelChange)="paymentMethod.set($event)"
                />
                <div>
                  <strong>Transferencia bancaria (Demo)</strong>
                  <span>Confirmación automática en entorno local</span>
                </div>
              </label>
            </div>

            @if (errorMsg()) {
              <div class="error-banner">{{ errorMsg() }}</div>
            }

            <button
              type="submit"
              class="btn btn-primary pay-btn"
              [disabled]="submitting()"
            >
              {{
                submitting()
                  ? 'Confirmando pedido...'
                  : 'Confirmar y pagar ' +
                    (cart.cart().total | currency: 'USD')
              }}
            </button>
          </form>

          <aside class="summary card">
            <h3>Resumen de compra</h3>
            <div class="summary-items">
              @for (item of cart.cart().items; track item.productId) {
                <div class="sum-item">
                  <img
                    [src]="item.product.imageUrl"
                    [alt]="item.product.title"
                  />
                  <div>
                    <strong>{{ item.product.title }}</strong>
                    <span>
                      {{ typeLabels[item.product.type] }} × {{ item.quantity }}
                    </span>
                  </div>
                  <span>{{
                    item.product.price * item.quantity | currency: 'USD'
                  }}</span>
                </div>
              }
            </div>

            <div class="totals">
              <div>
                <span>Subtotal</span>
                <span>{{ cart.cart().subtotal | currency: 'USD' }}</span>
              </div>
              <div>
                <span>Envío</span>
                <span>
                  {{
                    cart.cart().shippingCost === 0
                      ? 'Gratis'
                      : (cart.cart().shippingCost | currency: 'USD')
                  }}
                </span>
              </div>
              <div class="grand-total">
                <span>Total</span>
                <span>{{ cart.cart().total | currency: 'USD' }}</span>
              </div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .checkout-page {
        padding-top: 36px;
      }

      .page-head {
        margin-bottom: 24px;

        h1 {
          margin: 0;
          font-size: 2.6rem;
        }
      }

      .checkout-grid {
        display: grid;
        grid-template-columns: 1.25fr 0.85fr;
        gap: 28px;
        align-items: start;
      }

      .checkout-form,
      .summary {
        padding: 28px;

        h3 {
          font-size: 1.5rem;
          margin: 0 0 16px;
        }
      }

      .checkout-form h3:not(:first-child) {
        margin-top: 26px;
      }

      .field {
        margin-bottom: 14px;

        label {
          display: block;
          font-size: 0.84rem;
          font-weight: 600;
          margin-bottom: 6px;
        }
      }

      .digital-banner {
        padding: 14px 16px;
        border-radius: var(--radius-sm);
        background: var(--accent-sage-soft);
        color: var(--accent-sage);
        font-size: 0.9rem;
        font-weight: 500;
        margin: 18px 0;
      }

      .payment-options {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 20px;
      }

      .pay-option {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border-warm);
        cursor: pointer;

        &.active {
          border-color: var(--accent-rose);
          background: var(--accent-rose-soft);
        }

        strong {
          display: block;
          font-size: 0.92rem;
        }

        span {
          font-size: 0.8rem;
          color: var(--ink-secondary);
        }
      }

      .error-banner {
        padding: 12px 14px;
        border-radius: 10px;
        background: #fdecec;
        color: var(--danger);
        margin-bottom: 14px;
        font-size: 0.88rem;
      }

      .pay-btn {
        width: 100%;
        padding: 14px;
      }

      .summary-items {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--border-warm);
      }

      .sum-item {
        display: flex;
        align-items: center;
        gap: 12px;

        img {
          width: 54px;
          height: 54px;
          border-radius: 10px;
          object-fit: cover;
        }

        > div {
          flex: 1;
          min-width: 0;

          strong {
            display: block;
            font-size: 0.88rem;
          }

          span {
            font-size: 0.78rem;
            color: var(--ink-muted);
          }
        }
      }

      .totals {
        padding-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;

        > div {
          display: flex;
          justify-content: space-between;
          font-size: 0.92rem;
          color: var(--ink-secondary);
        }

        .grand-total {
          padding-top: 10px;
          border-top: 1px solid var(--border-warm);
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--ink-primary);
        }
      }

      .confirmation {
        max-width: 680px;
        margin: 24px auto;
        padding: 40px;
        text-align: center;

        h1 {
          margin: 0 0 12px;
          font-size: 2.3rem;
        }
      }

      .check-circle {
        width: 62px;
        height: 62px;
        border-radius: 50%;
        background: var(--accent-sage);
        color: #fff;
        font-size: 1.8rem;
        display: grid;
        place-items: center;
        margin: 0 auto 16px;
      }

      .confirm-sub {
        color: var(--ink-secondary);
        margin-bottom: 26px;
      }

      .confirm-items {
        text-align: left;
        border-top: 1px solid var(--border-warm);
        border-bottom: 1px solid var(--border-warm);
        padding: 16px 0;
        margin-bottom: 26px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .confirm-row {
        display: flex;
        align-items: center;
        gap: 12px;

        img {
          width: 52px;
          height: 52px;
          border-radius: 8px;
          object-fit: cover;
        }

        > div {
          flex: 1;

          strong {
            display: block;
            font-size: 0.92rem;
          }

          span {
            font-size: 0.78rem;
            color: var(--ink-muted);
          }
        }

        .row-price {
          font-weight: 700;
        }
      }

      .confirm-actions {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 12px;
      }

      @media (max-width: 860px) {
        .checkout-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class CheckoutComponent implements OnInit {
  readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrdersService);
  private readonly toast = inject(ToastService);

  readonly typeLabels = PRODUCT_TYPE_LABELS;
  readonly customerName = signal('');
  readonly shippingAddress = signal('');
  readonly deliveryNotes = signal('');
  readonly paymentMethod = signal('CARD_DEMO');
  readonly submitting = signal(false);
  readonly errorMsg = signal('');
  readonly confirmedOrder = signal<Order | null>(null);

  ngOnInit() {
    this.customerName.set(this.auth.user()?.fullName || '');
    this.cart.refresh();
  }

  placeOrder() {
    this.errorMsg.set('');
    this.submitting.set(true);

    this.ordersService
      .checkout({
        customerName: this.customerName(),
        shippingAddress: this.shippingAddress(),
        deliveryNotes: this.deliveryNotes(),
        paymentMethod: this.paymentMethod(),
      })
      .subscribe({
        next: (order) => {
          this.submitting.set(false);
          this.confirmedOrder.set(order);
          this.cart.clearLocalAndRefresh();
          this.toast.show(`Pedido ${order.orderNumber} confirmado`);
        },
        error: (err) => {
          this.submitting.set(false);
          const msg = err?.error?.message;
          this.errorMsg.set(
            Array.isArray(msg)
              ? msg.join('. ')
              : msg || 'No se pudo procesar el pedido',
          );
        },
      });
  }
}

