import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import {
  CatalogFacets,
  CatalogFilter,
  CourseLevel,
  LEVEL_LABELS,
  Product,
  ProductType,
} from '../../core/models/models';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    <div class="container catalog-page">
      <header class="catalog-header">
        <div>
          <span class="eyebrow">Catálogo Dinámico</span>
          <h1>Cursos, Pasteles Finalizados e Insumos</h1>
          <p>
            Filtra en tiempo real por tipo, categoría, nivel, dieta o rango de
            precio y combina todo lo que necesites en tu carrito.
          </p>
        </div>

        <div class="search-box">
          <input
            type="search"
            class="input"
            placeholder="Buscar chocolate, red velvet, boquillas, vegano..."
            [ngModel]="filter().search"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
      </header>

      <div class="type-tabs">
        @for (tab of typeTabs; track tab.value) {
          <button
            type="button"
            class="type-tab"
            [class.active]="filter().type === tab.value"
            (click)="setType(tab.value)"
          >
            <span>{{ tab.label }}</span>
            @if (facets()) {
              <span class="count">{{
                facets()!.typeCounts[tab.value] || 0
              }}</span>
            }
          </button>
        }
      </div>

      <div class="catalog-layout">
        <aside class="filters-panel card">
          <div class="filters-head">
            <h3>Filtros</h3>
            @if (hasActiveFilters()) {
              <button type="button" class="clear-link" (click)="resetFilters()">
                Limpiar todo
              </button>
            }
          </div>

          <div class="filter-group">
            <label>Categoría</label>
            <select
              class="select"
              [ngModel]="filter().category"
              (ngModelChange)="updateFilter({ category: $event })"
            >
              <option value="ALL">Todas las categorías</option>
              @for (cat of facets()?.categories || []; track cat.name) {
                <option [value]="cat.name">
                  {{ cat.name }} ({{ cat.count }})
                </option>
              }
            </select>
          </div>

          @if (filter().type === 'ALL' || filter().type === 'COURSE') {
            <div class="filter-group">
              <label>Nivel del curso</label>
              <select
                class="select"
                [ngModel]="filter().level"
                (ngModelChange)="updateFilter({ level: $event })"
              >
                <option value="">Todos los niveles</option>
                <option value="BEGINNER">{{ levelLabels.BEGINNER }}</option>
                <option value="INTERMEDIATE">
                  {{ levelLabels.INTERMEDIATE }}
                </option>
                <option value="ADVANCED">{{ levelLabels.ADVANCED }}</option>
              </select>
            </div>
          }

          <div class="filter-group">
            <label>Preferencia dietética</label>
            <div class="diet-pills">
              @for (tag of facets()?.dietaryTags || []; track tag) {
                <button
                  type="button"
                  class="diet-pill"
                  [class.active]="filter().dietary === tag"
                  (click)="toggleDietary(tag)"
                >
                  {{ tag }}
                </button>
              }
            </div>
          </div>

          <div class="filter-group">
            <label>
              Precio máximo:
              <strong>
                {{
                  filter().maxPrice !== null && filter().maxPrice !== undefined
                    ? (filter().maxPrice | currency: 'USD')
                    : 'Sin límite'
                }}
              </strong>
            </label>
            <input
              type="range"
              [min]="facets()?.priceRange?.min || 10"
              [max]="facets()?.priceRange?.max || 120"
              [ngModel]="filter().maxPrice ?? (facets()?.priceRange?.max || 120)"
              (ngModelChange)="onMaxPriceChange($event)"
            />
            <div class="range-labels">
              <span>{{ facets()?.priceRange?.min || 0 | currency: 'USD' }}</span>
              <span>{{
                facets()?.priceRange?.max || 120 | currency: 'USD'
              }}</span>
            </div>
          </div>

          <label class="checkbox-row">
            <input
              type="checkbox"
              [ngModel]="filter().inStockOnly"
              (ngModelChange)="updateFilter({ inStockOnly: $event })"
            />
            <span>Mostrar solo disponibles en stock</span>
          </label>
        </aside>

        <section class="results-col">
          <div class="results-toolbar">
            <div class="results-count">
              <strong>{{ products().length }}</strong> resultado(s) encontrados
            </div>
            <div class="sort-wrap">
              <span>Ordenar por:</span>
              <select
                class="select sort-select"
                [ngModel]="filter().sort"
                (ngModelChange)="updateFilter({ sort: $event })"
              >
                <option value="featured">Destacados</option>
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="rating">Mejor calificados</option>
                <option value="newest">Más recientes</option>
              </select>
            </div>
          </div>

          @if (hasActiveFilters()) {
            <div class="active-chips">
              @if (filter().category !== 'ALL') {
                <button
                  type="button"
                  class="active-chip"
                  (click)="updateFilter({ category: 'ALL' })"
                >
                  Categoría: {{ filter().category }} ✕
                </button>
              }
              @if (filter().level; as lvl) {
                <button
                  type="button"
                  class="active-chip"
                  (click)="updateFilter({ level: '' })"
                >
                  Nivel: {{ levelLabels[lvl] }} ✕
                </button>
              }
              @if (filter().dietary) {
                <button
                  type="button"
                  class="active-chip"
                  (click)="updateFilter({ dietary: '' })"
                >
                  {{ filter().dietary }} ✕
                </button>
              }
              @if (filter().maxPrice !== null && filter().maxPrice !== undefined) {
                <button
                  type="button"
                  class="active-chip"
                  (click)="updateFilter({ maxPrice: null })"
                >
                  Hasta {{ filter().maxPrice | currency: 'USD' }} ✕
                </button>
              }
              @if (filter().search) {
                <button
                  type="button"
                  class="active-chip"
                  (click)="updateFilter({ search: '' })"
                >
                  “{{ filter().search }}” ✕
                </button>
              }
            </div>
          }

          @if (loading()) {
            <div class="products-grid">
              @for (n of [1, 2, 3, 4, 5, 6]; track n) {
                <div class="skeleton card"></div>
              }
            </div>
          } @else if (products().length === 0) {
            <div class="empty-state">
              <h3>No encontramos coincidencias</h3>
              <p>
                Prueba quitando alguno de los filtros o buscando otra técnica o
                sabor.
              </p>
              <button
                type="button"
                class="btn btn-primary"
                (click)="resetFilters()"
              >
                Restablecer filtros
              </button>
            </div>
          } @else {
            <div class="products-grid">
              @for (item of products(); track item.id) {
                <app-product-card [product]="item" />
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .catalog-page {
        padding-top: 36px;
      }

      .catalog-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 24px;
        margin-bottom: 24px;

        h1 {
          margin: 0 0 8px;
          font-size: clamp(2.1rem, 3.4vw, 3rem);
        }

        p {
          margin: 0;
          color: var(--ink-secondary);
          max-width: 600px;
        }
      }

      .search-box {
        width: min(380px, 100%);
      }

      .type-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 28px;
      }

      .type-tab {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 18px;
        border-radius: 999px;
        border: 1px solid var(--border-warm);
        background: #fff;
        color: var(--ink-secondary);
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.16s ease;

        .count {
          background: var(--bg-almond);
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 0.76rem;
        }

        &.active {
          background: var(--bg-cacao);
          border-color: var(--bg-cacao);
          color: #fff;

          .count {
            background: rgba(255, 255, 255, 0.18);
            color: #fff;
          }
        }
      }

      .catalog-layout {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 28px;
        align-items: start;
      }

      .filters-panel {
        padding: 22px;
        position: sticky;
        top: 96px;
      }

      .filters-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 18px;

        h3 {
          margin: 0;
          font-size: 1.55rem;
        }
      }

      .clear-link {
        border: none;
        background: none;
        color: var(--accent-rose);
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
      }

      .filter-group {
        margin-bottom: 20px;

        label {
          display: block;
          font-size: 0.84rem;
          font-weight: 600;
          margin-bottom: 8px;
          color: var(--ink-primary);
        }

        input[type='range'] {
          width: 100%;
          accent-color: var(--accent-rose);
        }
      }

      .range-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.76rem;
        color: var(--ink-muted);
      }

      .diet-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }

      .diet-pill {
        border: 1px solid var(--border-warm);
        background: var(--bg-cream);
        color: var(--ink-secondary);
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;

        &.active {
          background: var(--accent-sage);
          border-color: var(--accent-sage);
          color: #fff;
        }
      }

      .checkbox-row {
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: 0.86rem;
        color: var(--ink-secondary);
        cursor: pointer;
      }

      .results-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 16px;
      }

      .results-count {
        font-size: 0.92rem;
        color: var(--ink-secondary);
      }

      .sort-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.86rem;
        color: var(--ink-secondary);
      }

      .sort-select {
        width: auto;
        min-width: 210px;
      }

      .active-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 18px;
      }

      .active-chip {
        border: none;
        background: var(--accent-rose-soft);
        color: var(--accent-rose-dark);
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
      }

      .products-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }

      .skeleton {
        height: 390px;
        background: var(--bg-almond);
      }

      @media (max-width: 1120px) {
        .products-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 860px) {
        .catalog-header {
          flex-direction: column;
          align-items: stretch;
        }

        .catalog-layout {
          grid-template-columns: 1fr;
        }

        .filters-panel {
          position: static;
        }

        .products-grid {
          grid-template-columns: 1fr;
        }

        .results-toolbar {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `,
  ],
})
export class CatalogComponent implements OnInit, OnDestroy {
  private readonly catalogService = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly levelLabels = LEVEL_LABELS;
  readonly typeTabs: { value: 'ALL' | ProductType; label: string }[] = [
    { value: 'ALL', label: 'Todo el catálogo' },
    { value: 'COURSE', label: 'Cursos Interactivos' },
    { value: 'CAKE', label: 'Pasteles Finalizados' },
    { value: 'SUPPLY', label: 'Insumos y Kits' },
  ];

  readonly facets = signal<CatalogFacets | null>(null);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);

  readonly filter = signal<CatalogFilter>({
    type: 'ALL',
    category: 'ALL',
    level: '',
    dietary: '',
    search: '',
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  });

  private readonly search$ = new Subject<string>();
  private readonly subs = new Subscription();

  ngOnInit() {
    this.catalogService.getFacets().subscribe({
      next: (f) => this.facets.set(f),
    });

    this.subs.add(
      this.search$.pipe(debounceTime(260)).subscribe((value) => {
        this.updateFilter({ search: value });
      }),
    );

    this.subs.add(
      this.route.queryParamMap.subscribe((params) => {
        const typeParam = params.get('type') as 'ALL' | ProductType | null;
        const next: CatalogFilter = {
          type:
            typeParam && ['ALL', 'COURSE', 'CAKE', 'SUPPLY'].includes(typeParam)
              ? typeParam
              : 'ALL',
          category: params.get('category') || 'ALL',
          level: (params.get('level') as '' | CourseLevel) || '',
          dietary: params.get('dietary') || '',
          search: params.get('search') || '',
          minPrice: params.get('minPrice')
            ? Number(params.get('minPrice'))
            : null,
          maxPrice: params.get('maxPrice')
            ? Number(params.get('maxPrice'))
            : null,
          inStockOnly: params.get('inStockOnly') === 'true',
          sort:
            (params.get('sort') as CatalogFilter['sort']) || 'featured',
        };
        this.filter.set(next);
        this.fetchProducts(next);
      }),
    );
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  setType(type: 'ALL' | ProductType) {
    this.updateFilter({
      type,
      level: type === 'COURSE' || type === 'ALL' ? this.filter().level : '',
    });
  }

  onSearchChange(value: string) {
    this.filter.update((f) => ({ ...f, search: value }));
    this.search$.next(value);
  }

  onMaxPriceChange(value: number) {
    this.updateFilter({ maxPrice: Number(value) });
  }

  toggleDietary(tag: string) {
    const current = this.filter().dietary;
    this.updateFilter({ dietary: current === tag ? '' : tag });
  }

  updateFilter(patch: Partial<CatalogFilter>) {
    const next = { ...this.filter(), ...patch };
    this.filter.set(next);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        type: next.type !== 'ALL' ? next.type : null,
        category: next.category !== 'ALL' ? next.category : null,
        level: next.level || null,
        dietary: next.dietary || null,
        search: next.search || null,
        maxPrice: next.maxPrice ?? null,
        inStockOnly: next.inStockOnly ? 'true' : null,
        sort: next.sort !== 'featured' ? next.sort : null,
      },
      replaceUrl: true,
    });
  }

  resetFilters() {
    this.router.navigate(['/catalogo']);
  }

  hasActiveFilters(): boolean {
    const f = this.filter();
    return Boolean(
      f.category !== 'ALL' ||
        f.level ||
        f.dietary ||
        f.search ||
        (f.maxPrice !== null && f.maxPrice !== undefined) ||
        f.inStockOnly,
    );
  }

  private fetchProducts(f: CatalogFilter) {
    this.loading.set(true);
    this.catalogService.getProducts(f).subscribe({
      next: (res) => {
        this.products.set(res.items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
