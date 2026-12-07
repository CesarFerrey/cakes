import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LEVEL_LABELS,
  Product,
  PRODUCT_TYPE_LABELS,
} from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CatalogService } from '../../core/services/catalog.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container detail-page">
      <a routerLink="/catalogo" class="back-link">← Volver al catálogo</a>

      @if (loading()) {
        <div class="card loading-box">Cargando detalle...</div>
      } @else if (product(); as p) {
        <section class="hero-detail">
          <div class="detail-image">
            <img [src]="p.imageUrl" [alt]="p.title" />
          </div>

          <div class="detail-info">
            <div class="badges-row">
              <span
                class="badge"
                [ngClass]="{
                  'badge-course': p.type === 'COURSE',
                  'badge-cake': p.type === 'CAKE',
                  'badge-supply': p.type === 'SUPPLY'
                }"
              >
                {{ typeLabels[p.type] }}
              </span>
              <span class="badge badge-neutral">{{ p.category }}</span>
              @if (p.level) {
                <span class="badge badge-neutral">{{
                  levelLabels[p.level]
                }}</span>
              }
            </div>

            <h1>{{ p.title }}</h1>
            <p class="subtitle">{{ p.subtitle }}</p>

            <div class="meta-strip">
              <span>★ {{ p.rating | number: '1.1-1' }} ({{ p.reviewsCount }} reseñas)</span>
              @if (p.instructorName) {
                <span>👩‍🍳 {{ p.instructorName }}</span>
              }
              @if (p.durationMinutes) {
                <span>⏱ {{ p.durationMinutes }} min totales</span>
              }
              @if (p.servings) {
                <span>🎂 Rinde {{ p.servings }} porciones</span>
              }
            </div>

            <div class="price-box">
              <span class="price">{{ p.price | currency: 'USD' }}</span>
              @if (p.originalPrice && p.originalPrice > p.price) {
                <span class="old-price">{{
                  p.originalPrice | currency: 'USD'
                }}</span>
              }
              @if (p.type !== 'COURSE') {
                <span class="stock-note">
                  {{
                    p.stock > 0
                      ? 'Disponible (' + p.stock + ' en stock)'
                      : 'Sin stock temporalmente'
                  }}
                </span>
              }
            </div>

            <p class="description">{{ p.description }}</p>

            @if (p.dietaryTags.length > 0) {
              <div class="diet-row">
                @for (tag of p.dietaryTags; track tag) {
                  <span class="badge badge-supply">{{ tag }}</span>
                }
              </div>
            }

            <div class="action-bar">
              @if (p.type === 'COURSE' && p.enrolled) {
                <a [routerLink]="['/aula', p.slug]" class="btn btn-dark">
                  Entrar al Aula Interactiva →
                </a>
              } @else {
                @if (p.type !== 'COURSE') {
                  <div class="qty-picker">
                    <button
                      type="button"
                      (click)="quantity.set(quantity() > 1 ? quantity() - 1 : 1)"
                    >
                      −
                    </button>
                    <span>{{ quantity() }}</span>
                    <button
                      type="button"
                      (click)="
                        quantity.set(
                          quantity() < p.stock ? quantity() + 1 : p.stock
                        )
                      "
                    >
                      +
                    </button>
                  </div>
                }
                <button
                  type="button"
                  class="btn btn-primary"
                  [disabled]="p.type !== 'COURSE' && p.stock <= 0"
                  (click)="cart.addItem(p, quantity())"
                >
                  {{
                    p.type === 'COURSE'
                      ? 'Inscribirme (Agregar al carrito)'
                      : 'Agregar al carrito'
                  }}
                </button>
              }
            </div>
          </div>
        </section>

        <section class="detail-sections">
          <div class="main-col">
            @if (p.type === 'COURSE' && p.lessons?.length) {
              <div class="card section-card">
                <span class="eyebrow">Temario interactivo</span>
                <h2>Qué aprenderás clase a clase</h2>
                <div class="lessons-list">
                  @for (lesson of p.lessons; track lesson.id) {
                    <div class="lesson-row">
                      <span class="lesson-num">0{{ lesson.orderIndex }}</span>
                      <div class="lesson-text">
                        <h4>{{ lesson.title }}</h4>
                        <p>{{ lesson.summary }}</p>
                        <div class="lesson-meta">
                          <span>⏱ {{ lesson.durationMinutes }} min</span>
                          @if (lesson.bakingTimerMinutes) {
                            <span>🔥 Temporizador {{ lesson.bakingTimerMinutes }} min</span>
                          }
                          <span>✓ {{ lesson.checklist.length }} pasos guiados</span>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            @if (p.recommendedSupplies?.length) {
              <div class="card section-card bundle-card">
                <div class="bundle-head">
                  <div>
                    <span class="eyebrow">Todo lo que necesitas</span>
                    <h2>Insumos y kits recomendados para este curso</h2>
                  </div>
                  <button
                    type="button"
                    class="btn btn-soft"
                    (click)="cart.addMultipleProducts(p.recommendedSupplies!)"
                  >
                    + Añadir todos los insumos ({{
                      suppliesTotal(p.recommendedSupplies!) | currency: 'USD'
                    }})
                  </button>
                </div>

                <div class="supplies-grid">
                  @for (supply of p.recommendedSupplies; track supply.id) {
                    <div class="supply-item">
                      <img [src]="supply.imageUrl" [alt]="supply.title" />
                      <div>
                        <a [routerLink]="['/producto', supply.slug]">
                          <h4>{{ supply.title }}</h4>
                        </a>
                        <span class="supply-price">{{
                          supply.price | currency: 'USD'
                        }}</span>
                      </div>
                      <button
                        type="button"
                        class="btn btn-outline btn-sm"
                        (click)="cart.addItem(supply)"
                      >
                        + Sumar
                      </button>
                    </div>
                  }
                </div>
              </div>
            }

            <div class="card section-card">
              <span class="eyebrow">Comunidad Vadnal's</span>
              <h2>Opiniones de estudiantes y clientes</h2>

              @if (auth.isAuthenticated()) {
                <form class="review-form" (ngSubmit)="submitReview()">
                  <div class="review-top">
                    <label>Tu calificación:</label>
                    <div class="stars-picker">
                      @for (star of [1, 2, 3, 4, 5]; track star) {
                        <button
                          type="button"
                          [class.active]="star <= reviewRating()"
                          (click)="reviewRating.set(star)"
                        >
                          ★
                        </button>
                      }
                    </div>
                  </div>
                  <textarea
                    class="textarea"
                    rows="3"
                    placeholder="Comparte tu experiencia con este curso, pastel o kit..."
                    [ngModel]="reviewComment()"
                    (ngModelChange)="reviewComment.set($event)"
                    name="comment"
                    required
                  ></textarea>
                  <button
                    type="submit"
                    class="btn btn-dark btn-sm"
                    [disabled]="submittingReview()"
                  >
                    Publicar reseña
                  </button>
                </form>
              } @else {
                <p class="login-hint">
                  <a routerLink="/acceso">Inicia sesión</a> para dejar tu reseña.
                </p>
              }

              <div class="reviews-list">
                @for (rev of p.reviews || []; track rev.id) {
                  <div class="review-item">
                    <span
                      class="rev-avatar"
                      [style.background]="rev.authorColor"
                    >
                      {{ rev.authorName[0] }}
                    </span>
                    <div>
                      <div class="rev-head">
                        <strong>{{ rev.authorName }}</strong>
                        <span class="rev-stars">{{ '★'.repeat(rev.rating) }}</span>
                      </div>
                      <p>{{ rev.comment }}</p>
                    </div>
                  </div>
                } @empty {
                  <p class="muted">Aún no hay reseñas. ¡Sé el primero!</p>
                }
              </div>
            </div>
          </div>

          <aside class="side-col">
            <div class="card section-card">
              <span class="eyebrow">Detalle</span>
              <h3>
                {{
                  p.type === 'SUPPLY'
                    ? 'Contenido del pack'
                    : 'Ingredientes & Composición'
                }}
              </h3>
              <ul class="ingredients-list">
                @for (ing of p.ingredients; track ing.name) {
                  <li>
                    <span>{{ ing.name }}</span>
                    <strong>{{ ing.amount }}</strong>
                  </li>
                }
              </ul>
            </div>
          </aside>
        </section>
      }
    </div>
  `,
  styles: [
    `
      .detail-page {
        padding-top: 28px;
      }

      .back-link {
        display: inline-block;
        margin-bottom: 20px;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--ink-secondary);

        &:hover {
          color: var(--accent-rose);
        }
      }

      .loading-box {
        padding: 60px;
        text-align: center;
      }

      .hero-detail {
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        gap: 40px;
        align-items: start;
      }

      .detail-image img {
        width: 100%;
        aspect-ratio: 4 / 3;
        object-fit: cover;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
      }

      .badges-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }

      .detail-info h1 {
        font-size: clamp(2.1rem, 3.3vw, 3rem);
        margin: 0 0 10px;
      }

      .subtitle {
        font-size: 1.02rem;
        color: var(--ink-secondary);
        margin: 0 0 16px;
      }

      .meta-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        font-size: 0.86rem;
        color: var(--ink-secondary);
        padding: 12px 0;
        border-top: 1px solid var(--border-warm);
        border-bottom: 1px solid var(--border-warm);
        margin-bottom: 18px;
      }

      .price-box {
        display: flex;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 16px;

        .price {
          font-size: 2rem;
          font-weight: 700;
        }

        .old-price {
          text-decoration: line-through;
          color: var(--ink-muted);
          font-size: 1.05rem;
        }

        .stock-note {
          font-size: 0.82rem;
          color: var(--accent-sage);
          font-weight: 600;
        }
      }

      .description {
        color: var(--ink-secondary);
        margin: 0 0 18px;
      }

      .diet-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
      }

      .action-bar {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
      }

      .qty-picker {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        border: 1px solid var(--border-warm);
        background: #fff;
        padding: 6px 12px;
        border-radius: 999px;

        button {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: var(--bg-almond);
          cursor: pointer;
          font-weight: 700;
        }
      }

      .detail-sections {
        margin-top: 44px;
        display: grid;
        grid-template-columns: 1.45fr 0.75fr;
        gap: 28px;
        align-items: start;
      }

      .main-col {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .section-card {
        padding: 28px;

        h2,
        h3 {
          margin: 0 0 18px;
          font-size: 1.85rem;
        }
      }

      .lessons-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .lesson-row {
        display: flex;
        gap: 16px;
        padding: 16px;
        border-radius: var(--radius-sm);
        background: var(--bg-cream);
        border: 1px solid var(--border-warm);
      }

      .lesson-num {
        font-family: var(--font-serif);
        font-size: 1.6rem;
        font-weight: 700;
        color: var(--accent-rose);
      }

      .lesson-text {
        h4 {
          margin: 0 0 4px;
          font-size: 1rem;
        }

        p {
          margin: 0 0 8px;
          font-size: 0.88rem;
          color: var(--ink-secondary);
        }
      }

      .lesson-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 0.78rem;
        color: var(--ink-muted);
        font-weight: 600;
      }

      .bundle-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 18px;

        h2 {
          margin-bottom: 0;
        }
      }

      .supplies-grid {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .supply-item {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px;
        border: 1px solid var(--border-warm);
        border-radius: var(--radius-sm);
        background: var(--bg-cream);

        img {
          width: 64px;
          height: 64px;
          object-fit: cover;
          border-radius: 10px;
        }

        > div {
          flex: 1;
        }

        h4 {
          margin: 0 0 4px;
          font-size: 0.94rem;
        }

        .supply-price {
          font-weight: 700;
          color: var(--accent-rose-dark);
          font-size: 0.9rem;
        }
      }

      .ingredients-list {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 11px 0;
          border-bottom: 1px solid var(--border-warm);
          font-size: 0.9rem;

          &:last-child {
            border-bottom: none;
          }

          span {
            color: var(--ink-secondary);
          }
        }
      }

      .review-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding-bottom: 22px;
        margin-bottom: 22px;
        border-bottom: 1px solid var(--border-warm);
      }

      .review-top {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .stars-picker button {
        border: none;
        background: none;
        font-size: 1.4rem;
        color: #d6c8bc;
        cursor: pointer;

        &.active {
          color: var(--accent-gold);
        }
      }

      .reviews-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .review-item {
        display: flex;
        gap: 12px;

        .rev-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          color: #fff;
          display: grid;
          place-items: center;
          font-weight: 700;
          flex-shrink: 0;
        }

        .rev-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .rev-stars {
          color: var(--accent-gold);
        }

        p {
          margin: 0;
          color: var(--ink-secondary);
          font-size: 0.9rem;
        }
      }

      .login-hint a {
        color: var(--accent-rose);
        font-weight: 600;
        text-decoration: underline;
      }

      @media (max-width: 900px) {
        .hero-detail,
        .detail-sections {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogService = inject(CatalogService);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);

  readonly typeLabels = PRODUCT_TYPE_LABELS;
  readonly levelLabels = LEVEL_LABELS;

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly quantity = signal(1);
  readonly reviewRating = signal(5);
  readonly reviewComment = signal('');
  readonly submittingReview = signal(false);

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (slug) {
        this.loadProduct(slug);
      }
    });
  }

  suppliesTotal(items: Product[]): number {
    return items.reduce((sum, item) => sum + item.price, 0);
  }

  submitReview() {
    const p = this.product();
    if (!p || this.reviewComment().trim().length < 4) {
      this.toast.show('Escribe un comentario de al menos 4 caracteres', 'info');
      return;
    }
    this.submittingReview.set(true);
    this.catalogService
      .addReview(p.slug, this.reviewRating(), this.reviewComment())
      .subscribe({
        next: (updated) => {
          this.product.set(updated);
          this.reviewComment.set('');
          this.submittingReview.set(false);
          this.toast.show('¡Gracias por compartir tu reseña!');
        },
        error: (err) => {
          this.submittingReview.set(false);
          this.toast.show(
            err?.error?.message || 'No se pudo guardar la reseña',
            'error',
          );
        },
      });
  }

  private loadProduct(slug: string) {
    this.loading.set(true);
    this.quantity.set(1);
    this.catalogService.getProductBySlug(slug).subscribe({
      next: (p) => {
        this.product.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

