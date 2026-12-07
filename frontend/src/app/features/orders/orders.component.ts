import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Order,
  ORDER_STATUS_LABELS,
  PRODUCT_TYPE_LABELS,
} from '../../core/models/models';
import { OrdersService } from '../../core/services/orders.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container orders-page">
      <header class="page-head">
        <span class="eyebrow">Historial</span>
        <h1>Mis pedidos</h1>
        <p>
          Consulta el estado de tus pasteles artesanales, insumos y cursos
          adquiridos.
        </p>
      </header>

      @if (loading()) {
        <div class="card loading-box">Cargando pedidos...</div>
      } @else if (orders().length === 0) {
        <div class="empty-state">
          <h3>Aún no has realizado pedidos</h3>
          <p>
            Cuando completes una compra en el carrito, aparecerá aquí con todo
            su detalle.
          </p>
          <a routerLink="/catalogo" class="btn btn-primary"
            >Explorar catálogo</a
          >
        </div>
      } @else {
        <div class="orders-list">
          @for (order of orders(); track order.id) {
            <article class="order-card card">
              <div class="order-header">
                <div>
                  <strong>{{ order.orderNumber }}</strong>
                  <span class="order-date">{{
                    order.createdAt | date: 'medium'
                  }}</span>
                </div>
                <div class="order-right">
                  <span class="status-pill" [ngClass]="order.status.toLowerCase()">
                    {{ statusLabels[order.status] }}
                  </span>
                  <strong class="order-total">{{
                    order.total | currency: 'USD'
                  }}</strong>
                </div>
              </div>

              <div class="order-items">
                @for (item of order.items; track item.id) {
                  <div class="item-row">
                    <img [src]="item.productImage" [alt]="item.productTitle" />
                    <div>
                      <strong>{{ item.productTitle }}</strong>
                      <span>
                        {{ typeLabels[item.productType] }} · Cantidad:
                        {{ item.quantity }}
                      </span>
                    </div>
                    <span>{{
                      item.unitPrice * item.quantity | currency: 'USD'
                    }}</span>
                  </div>
                }
              </div>

              @if (order.shippingAddress) {
                <div class="order-footer">
                  <span>📍 Entrega en: {{ order.shippingAddress }}</span>
                  @if (order.deliveryNotes) {
                    <span>📝 {{ order.deliveryNotes }}</span>
                  }
                </div>
              }
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .orders-page {
        padding-top: 36px;
      }

      .page-head {
        margin-bottom: 26px;

        h1 {
          margin: 0 0 8px;
          font-size: 2.6rem;
        }

        p {
          margin: 0;
          color: var(--ink-secondary);
        }
      }

      .loading-box {
        padding: 48px;
        text-align: center;
      }

      .orders-list {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .order-card {
        overflow: hidden;
      }

      .order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 18px 22px;
        background: var(--bg-almond);
        border-bottom: 1px solid var(--border-warm);

        .order-date {
          display: block;
          font-size: 0.8rem;
          color: var(--ink-muted);
        }
      }

      .order-right {
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .order-total {
        font-size: 1.15rem;
      }

      .status-pill {
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 700;

        &.paid,
        &.preparing {
          background: var(--accent-gold-soft);
          color: #8a5a17;
        }

        &.delivered {
          background: var(--accent-sage-soft);
          color: var(--accent-sage);
        }

        &.cancelled {
          background: #fdecec;
          color: var(--danger);
        }

        &.pending {
          background: var(--bg-surface);
          color: var(--ink-secondary);
        }
      }

      .order-items {
        padding: 18px 22px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .item-row {
        display: flex;
        align-items: center;
        gap: 14px;

        img {
          width: 56px;
          height: 56px;
          border-radius: 10px;
          object-fit: cover;
        }

        > div {
          flex: 1;

          strong {
            display: block;
            font-size: 0.94rem;
          }

          span {
            font-size: 0.8rem;
            color: var(--ink-muted);
          }
        }
      }

      .order-footer {
        padding: 12px 22px;
        border-top: 1px solid var(--border-warm);
        font-size: 0.84rem;
        color: var(--ink-secondary);
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
      }
    `,
  ],
})
export class OrdersComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);

  readonly statusLabels = ORDER_STATUS_LABELS;
  readonly typeLabels = PRODUCT_TYPE_LABELS;
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.ordersService.getMyOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

