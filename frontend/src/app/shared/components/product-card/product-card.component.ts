import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LEVEL_LABELS,
  Product,
  PRODUCT_TYPE_LABELS,
} from '../../../core/models/models';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="product-card card">
      <a [routerLink]="['/producto', product.slug]" class="media-wrap">
        <img [src]="product.imageUrl" [alt]="product.title" loading="lazy" />
        <div class="top-badges">
          <span
            class="badge"
            [ngClass]="{
              'badge-course': product.type === 'COURSE',
              'badge-cake': product.type === 'CAKE',
              'badge-supply': product.type === 'SUPPLY'
            }"
          >
            {{ typeLabels[product.type] }}
          </span>
          @if (product.originalPrice && product.originalPrice > product.price) {
            <span class="badge discount">
              -{{ discountPercent() }}%
            </span>
          }
        </div>
      </a>

      <div class="card-body">
        <div class="meta-row">
          <span class="category">{{ product.category }}</span>
          <span class="rating">★ {{ product.rating | number: '1.1-1' }}</span>
        </div>

        <a [routerLink]="['/producto', product.slug]" class="title-link">
          <h3>{{ product.title }}</h3>
        </a>

        <p class="subtitle">{{ product.subtitle }}</p>

        <div class="chips">
          @if (product.type === 'COURSE' && product.level) {
            <span class="chip">{{ levelLabels[product.level] }}</span>
          }
          @if (product.durationMinutes) {
            <span class="chip">{{ product.durationMinutes }} min</span>
          }
          @if (product.servings) {
            <span class="chip">{{ product.servings }} porciones</span>
          }
          @for (tag of product.dietaryTags.slice(0, 2); track tag) {
            <span class="chip chip-diet">{{ tag }}</span>
          }
        </div>

        <div class="card-footer">
          <div class="pricing">
            <span class="price">{{ product.price | currency: 'USD' }}</span>
            @if (
              product.originalPrice && product.originalPrice > product.price
            ) {
              <span class="old-price">
                {{ product.originalPrice | currency: 'USD' }}
              </span>
            }
          </div>

          <button
            type="button"
            class="btn btn-primary btn-sm"
            [disabled]="product.type !== 'COURSE' && product.stock <= 0"
            (click)="cart.addItem(product)"
          >
            {{
              product.type !== 'COURSE' && product.stock <= 0
                ? 'Agotado'
                : '+ Carrito'
            }}
          </button>
        </div>
      </div>
    </article>
  `,
  styles: [
    `
      .product-card {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transition: transform 0.22s ease, box-shadow 0.22s ease;

        &:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
        }
      }

      .media-wrap {
        position: relative;
        aspect-ratio: 4 / 3;
        overflow: hidden;
        background: var(--bg-almond);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.45s ease;
        }

        &:hover img {
          transform: scale(1.04);
        }
      }

      .top-badges {
        position: absolute;
        top: 12px;
        left: 12px;
        right: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .discount {
        background: var(--bg-cacao);
        color: #fff;
      }

      .card-body {
        padding: 18px;
        display: flex;
        flex-direction: column;
        flex: 1;
      }

      .meta-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.78rem;
        margin-bottom: 6px;
      }

      .category {
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--ink-muted);
        font-weight: 600;
      }

      .rating {
        font-weight: 700;
        color: var(--accent-gold);
      }

      .title-link h3 {
        margin: 0 0 8px;
        font-size: 1.42rem;
        color: var(--ink-primary);
        transition: color 0.15s ease;

        &:hover {
          color: var(--accent-rose);
        }
      }

      .subtitle {
        margin: 0 0 12px;
        font-size: 0.87rem;
        color: var(--ink-secondary);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 16px;
      }

      .chip {
        font-size: 0.72rem;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--bg-almond);
        color: var(--ink-secondary);
        font-weight: 500;
      }

      .chip-diet {
        background: var(--accent-sage-soft);
        color: var(--accent-sage);
      }

      .card-footer {
        margin-top: auto;
        padding-top: 12px;
        border-top: 1px solid var(--border-warm);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .pricing {
        display: flex;
        align-items: baseline;
        gap: 7px;
      }

      .price {
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--ink-primary);
      }

      .old-price {
        font-size: 0.84rem;
        color: var(--ink-muted);
        text-decoration: line-through;
      }
    `,
  ],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  readonly cart = inject(CartService);
  readonly typeLabels = PRODUCT_TYPE_LABELS;
  readonly levelLabels = LEVEL_LABELS;

  discountPercent(): number {
    if (!this.product.originalPrice) return 0;
    return Math.round(
      ((this.product.originalPrice - this.product.price) /
        this.product.originalPrice) *
        100,
    );
  }
}

