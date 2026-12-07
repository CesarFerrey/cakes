import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/models';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Vadnal's · Escuela &amp; Obrador</span>
          <h1>
            Aprende alta pastelería o pide tu pastel artesanal
            <em>recién horneado</em>.
          </h1>
          <p>
            Cursos interactivos con checklist paso a paso y temporizador de
            horneado, pasteles finalizados listos para celebrar y todos los
            insumos profesionales en un solo carrito.
          </p>
          <div class="hero-actions">
            <a
              [routerLink]="['/catalogo']"
              [queryParams]="{ type: 'COURSE' }"
              class="btn btn-primary"
              >Explorar cursos</a
            >
            <a
              [routerLink]="['/catalogo']"
              [queryParams]="{ type: 'CAKE' }"
              class="btn btn-dark"
              >Pedir pastel finalizado</a
            >
            <a
              [routerLink]="['/catalogo']"
              [queryParams]="{ type: 'SUPPLY' }"
              class="btn btn-outline"
              >Ver insumos y kits</a
            >
          </div>
          <div class="hero-metrics">
            <div>
              <strong>100% Interactivo</strong>
              <span>Checklist + temporizador en clase</span>
            </div>
            <div>
              <strong>Carrito unificado</strong>
              <span>Cursos, tortas e insumos juntos</span>
            </div>
            <div>
              <strong>Envío gratis</strong>
              <span>En pedidos físicos desde $95</span>
            </div>
          </div>
        </div>

        <div class="hero-media">
          <img
            src="/assets/images/hero-atelier.jpg"
            alt="Decoración de pastel artesanal con frambuesas"
          />
          <div class="hero-float card">
            <span class="badge badge-course">Aula en vivo</span>
            <h4>Buttercream Suizo &amp; Flores</h4>
            <p>4 clases · 28 min de horneado guiado · Kit sugerido</p>
          </div>
        </div>
      </div>
    </section>

    <section class="pillars container">
      <a
        [routerLink]="['/catalogo']"
        [queryParams]="{ type: 'COURSE' }"
        class="pillar card"
      >
        <span class="pillar-num">01</span>
        <h3>Cursos Interactivos</h3>
        <p>
          Recetas técnicas con seguimiento de progreso guardado, notas
          personales y temporizador de horno integrado.
        </p>
        <span class="pillar-cta">Ver cursos →</span>
      </a>
      <a
        [routerLink]="['/catalogo']"
        [queryParams]="{ type: 'CAKE' }"
        class="pillar card"
      >
        <span class="pillar-num">02</span>
        <h3>Pasteles Finalizados</h3>
        <p>
          Red Velvet, Limón &amp; Pistacho, Entremet Noir y opciones 100%
          veganas y sin gluten horneadas bajo pedido.
        </p>
        <span class="pillar-cta">Ver pasteles →</span>
      </a>
      <a
        [routerLink]="['/catalogo']"
        [queryParams]="{ type: 'SUPPLY' }"
        class="pillar card"
      >
        <span class="pillar-num">03</span>
        <h3>Insumos &amp; Kits Pro</h3>
        <p>
          Agrega en un clic los moldes, boquillas, chocolate belga y harinas
          exactas que requiere cada curso.
        </p>
        <span class="pillar-cta">Ver insumos →</span>
      </a>
    </section>

    <section class="featured container">
      <div class="section-head">
        <div>
          <span class="eyebrow">Selección del Obrador</span>
          <h2>Favoritos de esta semana</h2>
        </div>
        <a routerLink="/catalogo" class="btn btn-outline">
          Ver todo el catálogo →
        </a>
      </div>

      @if (loading()) {
        <div class="grid-3">
          @for (n of [1, 2, 3, 4, 5, 6]; track n) {
            <div class="skeleton card"></div>
          }
        </div>
      } @else {
        <div class="grid-3">
          @for (item of featuredProducts(); track item.id) {
            <app-product-card [product]="item" />
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      .hero {
        padding: 56px 0 40px;
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        gap: 48px;
        align-items: center;
      }

      .hero-copy h1 {
        font-size: clamp(2.5rem, 4.4vw, 3.85rem);
        margin: 0 0 18px;

        em {
          color: var(--accent-rose);
          font-style: italic;
        }
      }

      .hero-copy p {
        font-size: 1.02rem;
        color: var(--ink-secondary);
        margin: 0 0 28px;
        max-width: 560px;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 36px;
      }

      .hero-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        padding-top: 22px;
        border-top: 1px solid var(--border-warm);

        strong {
          display: block;
          font-size: 0.94rem;
        }

        span {
          font-size: 0.8rem;
          color: var(--ink-muted);
        }
      }

      .hero-media {
        position: relative;

        img {
          width: 100%;
          aspect-ratio: 16 / 11;
          object-fit: cover;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
        }
      }

      .hero-float {
        position: absolute;
        left: 20px;
        bottom: -20px;
        padding: 16px 20px;
        max-width: 310px;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(8px);

        h4 {
          font-family: var(--font-serif);
          font-size: 1.3rem;
          margin: 8px 0 4px;
        }

        p {
          margin: 0;
          font-size: 0.8rem;
          color: var(--ink-secondary);
        }
      }

      .pillars {
        margin-top: 64px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }

      .pillar {
        padding: 28px;
        transition: transform 0.2s ease, border-color 0.2s ease;

        &:hover {
          transform: translateY(-3px);
          border-color: var(--accent-rose);
        }

        .pillar-num {
          font-family: var(--font-serif);
          font-size: 1.9rem;
          color: var(--accent-gold);
          font-weight: 700;
        }

        h3 {
          font-size: 1.65rem;
          margin: 8px 0;
        }

        p {
          font-size: 0.9rem;
          color: var(--ink-secondary);
          margin: 0 0 16px;
        }

        .pillar-cta {
          font-size: 0.86rem;
          font-weight: 700;
          color: var(--accent-rose);
        }
      }

      .featured {
        margin-top: 76px;
      }

      .section-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 28px;

        h2 {
          font-size: clamp(2rem, 3vw, 2.7rem);
          margin: 0;
        }
      }

      .grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
      }

      .skeleton {
        height: 410px;
        background: linear-gradient(
          90deg,
          #f3ebe1 25%,
          #f9f3eb 50%,
          #f3ebe1 75%
        );
      }

      @media (max-width: 980px) {
        .hero-grid,
        .pillars,
        .grid-3 {
          grid-template-columns: 1fr;
        }

        .hero-float {
          position: static;
          margin-top: 14px;
          max-width: none;
        }

        .hero-metrics {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  private readonly catalogService = inject(CatalogService);

  readonly featuredProducts = signal<Product[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.catalogService.getProducts({ sort: 'featured' }).subscribe({
      next: (res) => {
        this.featuredProducts.set(res.items.slice(0, 6));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

