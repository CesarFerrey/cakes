import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AdminStats,
  CourseLevel,
  IngredientItem,
  Lesson,
  Order,
  ORDER_STATUS_LABELS,
  OrderStatus,
  Product,
  PRODUCT_TYPE_LABELS,
  ProductType,
} from '../../core/models/models';
import { AdminService } from '../../core/services/admin.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container admin-page">
      <header class="admin-head">
        <div>
          <span class="eyebrow">Panel Docente / Admin · Vadnal's</span>
          <h1>ABM de Productos y Editor de Cursos</h1>
        </div>
        <div class="tab-switch">
          <button
            type="button"
            class="btn"
            [ngClass]="activeTab() === 'products' ? 'btn-dark' : 'btn-outline'"
            (click)="activeTab.set('products')"
          >
            ABM Productos ({{ products().length }})
          </button>
          <button
            type="button"
            class="btn"
            [ngClass]="activeTab() === 'courses' ? 'btn-dark' : 'btn-outline'"
            (click)="openCoursesTab()"
          >
            Clases de Cursos ({{ coursesOnly().length }})
          </button>
          <button
            type="button"
            class="btn"
            [ngClass]="activeTab() === 'orders' ? 'btn-dark' : 'btn-outline'"
            (click)="activeTab.set('orders')"
          >
            Pedidos ({{ orders().length }})
          </button>
        </div>
      </header>

      @if (stats(); as s) {
        <section class="kpi-grid">
          <div class="kpi card">
            <span>Ingresos registrados</span>
            <strong>{{ s.totalRevenue | currency: 'USD' }}</strong>
          </div>
          <div class="kpi card">
            <span>Productos / Cursos</span>
            <strong>{{ s.totalProducts }}</strong>
          </div>
          <div class="kpi card">
            <span>Clases publicadas</span>
            <strong>{{ s.totalLessons ?? 0 }}</strong>
          </div>
          <div class="kpi card">
            <span>Pedidos / Inscripciones</span>
            <strong>{{ s.totalOrders }} / {{ s.totalEnrollments }}</strong>
          </div>
        </section>
      }

      <!-- ==================== TAB 1: ABM PRODUCTOS Y CURSOS ==================== -->
      @if (activeTab() === 'products') {
        <section class="admin-grid">
          <form class="card editor-card" (ngSubmit)="saveProduct()">
            <div class="editor-head">
              <h3>
                {{
                  editingId()
                    ? 'Modificar producto / curso'
                    : 'Alta de producto o curso'
                }}
              </h3>
              @if (editingId()) {
                <button
                  type="button"
                  class="clear-btn"
                  (click)="resetForm()"
                >
                  + Nuevo
                </button>
              }
            </div>

            <div class="field">
              <label>Título</label>
              <input
                type="text"
                class="input"
                name="title"
                [(ngModel)]="form.title"
                required
              />
            </div>

            <div class="field-row">
              <div class="field">
                <label>Tipo</label>
                <select class="select" name="type" [(ngModel)]="form.type">
                  <option value="COURSE">Curso Interactivo</option>
                  <option value="CAKE">Pastel Finalizado</option>
                  <option value="SUPPLY">Insumo / Kit</option>
                </select>
              </div>
              <div class="field">
                <label>Categoría</label>
                <input
                  type="text"
                  class="input"
                  name="category"
                  placeholder="Ej. Chocolate, Pasteles Clásicos"
                  [(ngModel)]="form.category"
                  required
                />
              </div>
            </div>

            <div class="field-row">
              <div class="field">
                <label>Precio (USD)</label>
                <input
                  type="number"
                  step="0.5"
                  class="input"
                  name="price"
                  [(ngModel)]="form.price"
                  required
                />
              </div>
              <div class="field">
                <label>Precio anterior (opcional)</label>
                <input
                  type="number"
                  step="0.5"
                  class="input"
                  name="originalPrice"
                  placeholder="Sin oferta"
                  [(ngModel)]="form.originalPrice"
                />
              </div>
            </div>

            @if (form.type === 'COURSE') {
              <div class="field-row">
                <div class="field">
                  <label>Nivel</label>
                  <select class="select" name="level" [(ngModel)]="form.level">
                    <option value="BEGINNER">Principiante</option>
                    <option value="INTERMEDIATE">Intermedio</option>
                    <option value="ADVANCED">Avanzado</option>
                  </select>
                </div>
                <div class="field">
                  <label>Duración (min)</label>
                  <input
                    type="number"
                    class="input"
                    name="durationMinutes"
                    [(ngModel)]="form.durationMinutes"
                  />
                </div>
              </div>
              <div class="field">
                <label>Docente / Chef a cargo</label>
                <input
                  type="text"
                  class="input"
                  name="instructorName"
                  [(ngModel)]="form.instructorName"
                />
              </div>
            } @else {
              <div class="field-row">
                <div class="field">
                  <label>Stock disponible</label>
                  <input
                    type="number"
                    class="input"
                    name="stock"
                    [(ngModel)]="form.stock"
                    required
                  />
                </div>
                @if (form.type === 'CAKE') {
                  <div class="field">
                    <label>Porciones</label>
                    <input
                      type="number"
                      class="input"
                      name="servings"
                      [(ngModel)]="form.servings"
                    />
                  </div>
                }
              </div>
            }

            <div class="field">
              <label>Imagen rápida o URL</label>
              <select
                class="select"
                name="imagePreset"
                [ngModel]="form.imageUrl"
                (ngModelChange)="form.imageUrl = $event"
              >
                @for (img of presetImages; track img.url) {
                  <option [value]="img.url">{{ img.label }}</option>
                }
              </select>
              <input
                type="text"
                class="input mt-6"
                name="imageUrl"
                placeholder="/assets/images/... o https://..."
                [(ngModel)]="form.imageUrl"
                required
              />
            </div>

            <div class="field">
              <label>Subtítulo breve</label>
              <input
                type="text"
                class="input"
                name="subtitle"
                [(ngModel)]="form.subtitle"
                required
              />
            </div>

            <div class="field">
              <label>Descripción completa</label>
              <textarea
                class="textarea"
                rows="3"
                name="description"
                [(ngModel)]="form.description"
                required
              ></textarea>
            </div>

            <div class="field">
              <label>Etiquetas dietéticas (separadas por coma)</label>
              <input
                type="text"
                class="input"
                name="dietaryText"
                placeholder="Ej. Sin gluten, Vegano"
                [(ngModel)]="form.dietaryText"
              />
            </div>

            <div class="field">
              <label>Ingredientes / Contenido (uno por línea: Nombre | Cantidad)</label>
              <textarea
                class="textarea"
                rows="3"
                name="ingredientsText"
                placeholder="Harina pastelera | 320 g&#10;Chocolate belga 70% | 250 g"
                [(ngModel)]="form.ingredientsText"
              ></textarea>
            </div>

            <div class="toggles-row">
              <label class="checkbox-line">
                <input
                  type="checkbox"
                  name="active"
                  [(ngModel)]="form.active"
                />
                <span>Visible en catálogo</span>
              </label>

              <label class="checkbox-line">
                <input
                  type="checkbox"
                  name="featured"
                  [(ngModel)]="form.featured"
                />
                <span>Destacar en portada</span>
              </label>
            </div>

            <div class="editor-actions">
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="saving()"
              >
                {{
                  saving()
                    ? 'Guardando...'
                    : editingId()
                      ? 'Guardar cambios'
                      : 'Crear en PostgreSQL'
                }}
              </button>
              @if (editingId()) {
                <button
                  type="button"
                  class="btn btn-outline"
                  (click)="resetForm()"
                >
                  Cancelar
                </button>
              }
            </div>
          </form>

          <div class="card table-card">
            <div class="table-toolbar">
              <h3>Catálogo de Vadnal's</h3>
              <div class="table-filters">
                <input
                  type="search"
                  class="input search-sm"
                  placeholder="Buscar por título o categoría..."
                  [ngModel]="productSearch()"
                  (ngModelChange)="productSearch.set($event)"
                />
                <select
                  class="select select-sm"
                  [ngModel]="productTypeFilter()"
                  (ngModelChange)="productTypeFilter.set($event)"
                >
                  <option value="ALL">Todos</option>
                  <option value="COURSE">Solo Cursos</option>
                  <option value="CAKE">Solo Pasteles</option>
                  <option value="SUPPLY">Solo Insumos</option>
                </select>
              </div>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Elemento</th>
                    <th>Tipo</th>
                    <th>Precio</th>
                    <th>Estado / Stock</th>
                    <th>Acciones ABM</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of filteredProducts(); track p.id) {
                    <tr [class.inactive-row]="!p.active">
                      <td>
                        <div class="prod-cell">
                          <img [src]="p.imageUrl" [alt]="p.title" />
                          <div>
                            <strong>{{ p.title }}</strong>
                            <span>{{ p.category }}</span>
                          </div>
                        </div>
                      </td>
                      <td>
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
                      </td>
                      <td>
                        <strong>{{ p.price | currency: 'USD' }}</strong>
                        @if (p.originalPrice) {
                          <div class="small-muted strike">
                            {{ p.originalPrice | currency: 'USD' }}
                          </div>
                        }
                      </td>
                      <td>
                        <span
                          class="status-dot-label"
                          [class.paused]="!p.active"
                        >
                          {{ p.active ? 'Activo' : 'Oculto' }}
                        </span>
                        <div class="small-muted">
                          {{
                            p.type === 'COURSE'
                              ? (p.lessonsCount || p.lessons?.length || 0) +
                                ' clases'
                              : 'Stock: ' + p.stock
                          }}
                        </div>
                      </td>
                      <td>
                        <div class="row-actions">
                          <button
                            type="button"
                            class="btn btn-outline btn-sm"
                            (click)="startEdit(p)"
                          >
                            Editar
                          </button>
                          @if (p.type === 'COURSE') {
                            <button
                              type="button"
                              class="btn btn-dark btn-sm"
                              (click)="manageCourseLessons(p)"
                            >
                              Clases
                            </button>
                          }
                          <button
                            type="button"
                            class="btn btn-outline btn-sm"
                            (click)="toggleActive(p)"
                          >
                            {{ p.active ? 'Ocultar' : 'Activar' }}
                          </button>
                          <button
                            type="button"
                            class="btn btn-soft btn-sm"
                            (click)="deleteProduct(p)"
                          >
                            Baja
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="empty-td">
                        No hay elementos que coincidan con la búsqueda.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      }

      <!-- ==================== TAB 2: EDITOR DE CLASES DE CURSOS ==================== -->
      @if (activeTab() === 'courses') {
        <section class="course-selector card">
          <div class="selector-copy">
            <span class="eyebrow">Contenido Académico</span>
            <h3>Selecciona un curso para modificar sus clases</h3>
          </div>
          <select
            class="select course-select"
            [ngModel]="selectedCourseId()"
            (ngModelChange)="onSelectCourse($event)"
          >
            @for (c of coursesOnly(); track c.id) {
              <option [value]="c.id">
                {{ c.title }} ({{ c.lessons?.length || 0 }} clases)
              </option>
            }
          </select>
        </section>

        @if (selectedCourse(); as course) {
          <section class="admin-grid">
            <form class="card editor-card" (ngSubmit)="saveLesson()">
              <div class="editor-head">
                <h3>
                  {{
                    editingLessonId()
                      ? 'Editar clase #' + lessonForm.orderIndex
                      : 'Agregar nueva clase'
                  }}
                </h3>
                @if (editingLessonId()) {
                  <button
                    type="button"
                    class="clear-btn"
                    (click)="resetLessonForm()"
                  >
                    + Nueva clase
                  </button>
                }
              </div>

              <div class="field-row">
                <div class="field">
                  <label>N° de orden</label>
                  <input
                    type="number"
                    min="1"
                    class="input"
                    name="orderIndex"
                    [(ngModel)]="lessonForm.orderIndex"
                    required
                  />
                </div>
                <div class="field">
                  <label>Duración (min)</label>
                  <input
                    type="number"
                    min="1"
                    class="input"
                    name="durationMinutes"
                    [(ngModel)]="lessonForm.durationMinutes"
                    required
                  />
                </div>
              </div>

              <div class="field">
                <label>Título de la clase</label>
                <input
                  type="text"
                  class="input"
                  name="lessonTitle"
                  placeholder="Ej. Templado de chocolate paso a paso"
                  [(ngModel)]="lessonForm.title"
                  required
                />
              </div>

              <div class="field-row">
                <div class="field">
                  <label>Temporizador horno (min)</label>
                  <input
                    type="number"
                    min="1"
                    class="input"
                    name="bakingTimerMinutes"
                    placeholder="Ej. 25"
                    [(ngModel)]="lessonForm.bakingTimerMinutes"
                  />
                </div>
                <div class="field">
                  <label>Etiqueta de clase / video</label>
                  <input
                    type="text"
                    class="input"
                    name="videoPreviewLabel"
                    placeholder="Clase 05 · Decoración"
                    [(ngModel)]="lessonForm.videoPreviewLabel"
                  />
                </div>
              </div>

              <div class="field">
                <label>Resumen breve</label>
                <input
                  type="text"
                  class="input"
                  name="lessonSummary"
                  [(ngModel)]="lessonForm.summary"
                  required
                />
              </div>

              <div class="field">
                <label>Explicación técnica paso a paso</label>
                <textarea
                  class="textarea"
                  rows="4"
                  name="lessonContent"
                  [(ngModel)]="lessonForm.content"
                  required
                ></textarea>
              </div>

              <div class="field">
                <label>Checklist interactivo (un paso por línea)</label>
                <textarea
                  class="textarea"
                  rows="4"
                  name="checklistText"
                  placeholder="Precalentar horno a 175 °C&#10;Tamizar harina y cacao&#10;Hornear 28 minutos"
                  [(ngModel)]="lessonForm.checklistText"
                ></textarea>
              </div>

              <div class="field">
                <label>Tip de la Chef (opcional)</label>
                <textarea
                  class="textarea"
                  rows="2"
                  name="chefTip"
                  [(ngModel)]="lessonForm.chefTip"
                ></textarea>
              </div>

              <div class="editor-actions">
                <button
                  type="submit"
                  class="btn btn-primary"
                  [disabled]="savingLesson()"
                >
                  {{
                    savingLesson()
                      ? 'Guardando...'
                      : editingLessonId()
                        ? 'Actualizar clase'
                        : 'Agregar clase al curso'
                  }}
                </button>
                @if (editingLessonId()) {
                  <button
                    type="button"
                    class="btn btn-outline"
                    (click)="resetLessonForm()"
                  >
                    Cancelar
                  </button>
                }
              </div>
            </form>

            <div class="card table-card">
              <div class="table-toolbar">
                <div>
                  <h3>Temario de "{{ course.title }}"</h3>
                  <p class="sub-info">
                    {{ courseLessons().length }} clase(s) · Duración total:
                    {{ course.durationMinutes || 0 }} min
                  </p>
                </div>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  (click)="editCourseMetadata(course)"
                >
                  Editar datos del curso
                </button>
              </div>

              <div class="lessons-admin-list">
                @for (lesson of courseLessons(); track lesson.id) {
                  <article class="lesson-admin-card">
                    <div class="lesson-order">{{ lesson.orderIndex }}</div>
                    <div class="lesson-info">
                      <h4>{{ lesson.title }}</h4>
                      <p>{{ lesson.summary }}</p>
                      <div class="lesson-badges">
                        <span>⏱ {{ lesson.durationMinutes }} min</span>
                        @if (lesson.bakingTimerMinutes) {
                          <span>🔥 Horno {{ lesson.bakingTimerMinutes }} min</span>
                        }
                        <span>✓ {{ lesson.checklist.length }} pasos</span>
                      </div>
                    </div>
                    <div class="row-actions">
                      <button
                        type="button"
                        class="btn btn-outline btn-sm"
                        (click)="startEditLesson(lesson)"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        class="btn btn-soft btn-sm"
                        (click)="deleteLesson(lesson)"
                      >
                        Eliminar
                      </button>
                    </div>
                  </article>
                } @empty {
                  <div class="empty-td">
                    Este curso aún no tiene clases cargadas. Crea la primera
                    desde el formulario de la izquierda.
                  </div>
                }
              </div>
            </div>
          </section>
        }
      }

      <!-- ==================== TAB 3: PEDIDOS ==================== -->
      @if (activeTab() === 'orders') {
        <section class="card table-card">
          <h3>Pedidos registrados en PostgreSQL</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>N° Pedido</th>
                  <th>Cliente</th>
                  <th>Artículos</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (o of orders(); track o.id) {
                  <tr>
                    <td>
                      <strong>{{ o.orderNumber }}</strong>
                      <div class="small-muted">
                        {{ o.createdAt | date: 'short' }}
                      </div>
                    </td>
                    <td>
                      <strong>{{ o.customerName }}</strong>
                      <div class="small-muted">{{ o.user?.email }}</div>
                    </td>
                    <td>{{ o.items.length }} ítem(s)</td>
                    <td>
                      <strong>{{ o.total | currency: 'USD' }}</strong>
                    </td>
                    <td>
                      <select
                        class="select status-select"
                        [ngModel]="o.status"
                        (ngModelChange)="changeOrderStatus(o.id, $event)"
                      >
                        @for (st of orderStatuses; track st) {
                          <option [value]="st">{{ statusLabels[st] }}</option>
                        }
                      </select>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="empty-td">
                      Aún no hay pedidos registrados.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>
  `,
  styles: [
    `
      .admin-page {
        padding-top: 32px;
      }

      .admin-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 24px;

        h1 {
          margin: 0;
          font-size: 2.45rem;
        }
      }

      .tab-switch {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 26px;
      }

      .kpi {
        padding: 20px;

        span {
          display: block;
          font-size: 0.78rem;
          color: var(--ink-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        strong {
          display: block;
          margin-top: 8px;
          font-family: var(--font-serif);
          font-size: 2.05rem;
        }
      }

      .admin-grid {
        display: grid;
        grid-template-columns: 400px 1fr;
        gap: 24px;
        align-items: start;
      }

      .editor-card,
      .table-card {
        padding: 24px;

        h3 {
          margin: 0 0 16px;
          font-size: 1.5rem;
        }
      }

      .editor-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;

        h3 {
          margin: 0;
        }
      }

      .clear-btn {
        border: none;
        background: var(--accent-rose-soft);
        color: var(--accent-rose-dark);
        font-size: 0.78rem;
        font-weight: 700;
        padding: 5px 11px;
        border-radius: 999px;
        cursor: pointer;
      }

      .field {
        margin-bottom: 12px;

        label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 5px;
        }
      }

      .mt-6 {
        margin-top: 6px;
      }

      .field-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .toggles-row {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        margin: 12px 0 18px;
      }

      .checkbox-line {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.86rem;
        cursor: pointer;
      }

      .editor-actions {
        display: flex;
        gap: 10px;
      }

      .table-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        margin-bottom: 16px;

        h3 {
          margin: 0;
        }

        .sub-info {
          margin: 4px 0 0;
          font-size: 0.84rem;
          color: var(--ink-muted);
        }
      }

      .table-filters {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .search-sm {
        width: 220px;
        padding: 8px 12px;
        font-size: 0.86rem;
      }

      .select-sm {
        width: auto;
        padding: 8px 12px;
        font-size: 0.86rem;
      }

      .table-wrap {
        overflow-x: auto;
      }

      table {
        width: 100%;
        border-collapse: collapse;

        th,
        td {
          padding: 12px 10px;
          text-align: left;
          border-bottom: 1px solid var(--border-warm);
          font-size: 0.86rem;
        }

        th {
          font-size: 0.74rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--ink-muted);
        }
      }

      .inactive-row {
        opacity: 0.58;
      }

      .prod-cell {
        display: flex;
        align-items: center;
        gap: 10px;

        img {
          width: 44px;
          height: 44px;
          border-radius: 8px;
          object-fit: cover;
          flex-shrink: 0;
        }

        strong {
          display: block;
          font-size: 0.88rem;
        }

        span {
          font-size: 0.76rem;
          color: var(--ink-muted);
        }
      }

      .status-dot-label {
        display: inline-block;
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--accent-sage);

        &.paused {
          color: var(--danger);
        }
      }

      .strike {
        text-decoration: line-through;
      }

      .row-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .course-selector {
        padding: 20px 24px;
        margin-bottom: 22px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        flex-wrap: wrap;

        h3 {
          margin: 0;
          font-size: 1.45rem;
        }
      }

      .course-select {
        max-width: 420px;
      }

      .lessons-admin-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .lesson-admin-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--border-warm);
        background: var(--bg-cream);
      }

      .lesson-order {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--bg-cacao);
        color: #fff;
        font-family: var(--font-serif);
        font-size: 1.25rem;
        font-weight: 700;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

      .lesson-info {
        flex: 1;
        min-width: 0;

        h4 {
          margin: 0 0 4px;
          font-size: 0.96rem;
        }

        p {
          margin: 0 0 6px;
          font-size: 0.84rem;
          color: var(--ink-secondary);
        }
      }

      .lesson-badges {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 0.76rem;
        color: var(--ink-muted);
        font-weight: 600;
      }

      .status-select {
        min-width: 150px;
        padding: 7px 10px;
      }

      .small-muted {
        font-size: 0.76rem;
        color: var(--ink-muted);
      }

      .empty-td {
        text-align: center;
        padding: 28px;
        color: var(--ink-muted);
      }

      @media (max-width: 1080px) {
        .kpi-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .admin-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class AdminComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly typeLabels = PRODUCT_TYPE_LABELS;
  readonly statusLabels = ORDER_STATUS_LABELS;
  readonly orderStatuses: OrderStatus[] = [
    'PENDING',
    'PAID',
    'PREPARING',
    'DELIVERED',
    'CANCELLED',
  ];

  readonly presetImages = [
    { label: 'Buttercream & Flores', url: '/assets/images/course-buttercream.jpg' },
    { label: 'Chocolate Glaseado', url: '/assets/images/course-chocolate.jpg' },
    { label: 'Macarons Franceses', url: '/assets/images/course-macarons.jpg' },
    { label: 'Pastel Red Velvet', url: '/assets/images/cake-redvelvet.jpg' },
    { label: 'Pastel Limón & Pistacho', url: '/assets/images/cake-lemon.jpg' },
    { label: 'Pastel Vegano Moras', url: '/assets/images/cake-vegan-berry.jpg' },
    { label: 'Kit de Insumos Pro', url: '/assets/images/supplies-kit.jpg' },
  ];

  readonly activeTab = signal<'products' | 'courses' | 'orders'>('products');
  readonly stats = signal<AdminStats | null>(null);
  readonly products = signal<Product[]>([]);
  readonly orders = signal<Order[]>([]);

  readonly productSearch = signal('');
  readonly productTypeFilter = signal<'ALL' | ProductType>('ALL');

  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);

  readonly selectedCourseId = signal<string>('');
  readonly courseLessons = signal<Lesson[]>([]);
  readonly editingLessonId = signal<string | null>(null);
  readonly savingLesson = signal(false);

  readonly coursesOnly = computed(() =>
    this.products().filter((p) => p.type === 'COURSE'),
  );

  readonly selectedCourse = computed(() =>
    this.coursesOnly().find((c) => c.id === this.selectedCourseId()) || null,
  );

  readonly filteredProducts = computed(() => {
    const q = this.productSearch().trim().toLowerCase();
    const typeF = this.productTypeFilter();
    return this.products().filter((p) => {
      if (typeF !== 'ALL' && p.type !== typeF) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      );
    });
  });

  form = this.defaultForm();
  lessonForm = this.defaultLessonForm(1);

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.adminService.getStats().subscribe({
      next: (s) => this.stats.set(s),
    });
    this.adminService.getProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        const courses = p.filter((x) => x.type === 'COURSE');
        if (!this.selectedCourseId() && courses.length > 0) {
          this.selectedCourseId.set(courses[0].id);
          this.courseLessons.set(courses[0].lessons || []);
          this.lessonForm = this.defaultLessonForm(
            (courses[0].lessons?.length || 0) + 1,
          );
        } else if (this.selectedCourseId()) {
          const current = courses.find((c) => c.id === this.selectedCourseId());
          if (current) {
            this.courseLessons.set(current.lessons || []);
          }
        }
      },
    });
    this.adminService.getOrders().subscribe({
      next: (o) => this.orders.set(o),
    });
  }

  openCoursesTab() {
    this.activeTab.set('courses');
    if (this.selectedCourseId()) {
      this.loadCourseLessons(this.selectedCourseId());
    }
  }

  manageCourseLessons(course: Product) {
    this.selectedCourseId.set(course.id);
    this.activeTab.set('courses');
    this.editingLessonId.set(null);
    this.loadCourseLessons(course.id);
  }

  onSelectCourse(courseId: string) {
    this.selectedCourseId.set(courseId);
    this.editingLessonId.set(null);
    this.loadCourseLessons(courseId);
  }

  editCourseMetadata(course: Product) {
    this.startEdit(course);
    this.activeTab.set('products');
  }

  startEdit(p: Product) {
    this.editingId.set(p.id);
    this.form = {
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      type: p.type,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice ?? null,
      stock: p.stock,
      servings: p.servings ?? 12,
      durationMinutes: p.durationMinutes ?? 120,
      imageUrl: p.imageUrl,
      featured: p.featured,
      active: p.active,
      level: p.level || 'BEGINNER',
      instructorName: p.instructorName || "Docente Vadnal's",
      dietaryText: (p.dietaryTags || []).join(', '),
      ingredientsText: (p.ingredients || [])
        .map((i) => `${i.name} | ${i.amount}`)
        .join('\n'),
    };
  }

  resetForm() {
    this.editingId.set(null);
    this.form = this.defaultForm();
  }

  saveProduct() {
    this.saving.set(true);

    const dietaryTags = this.form.dietaryText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const ingredients: IngredientItem[] = this.form.ingredientsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, amount] = line.split('|').map((s) => s.trim());
        return { name: name || line, amount: amount || 'A gusto' };
      });

    const payload: Partial<Product> = {
      title: this.form.title,
      subtitle: this.form.subtitle,
      description: this.form.description,
      type: this.form.type,
      category: this.form.category,
      price: Number(this.form.price),
      originalPrice:
        this.form.originalPrice !== null &&
        this.form.originalPrice !== undefined &&
        String(this.form.originalPrice) !== ''
          ? Number(this.form.originalPrice)
          : null,
      stock: this.form.type === 'COURSE' ? 999 : Number(this.form.stock),
      imageUrl: this.form.imageUrl,
      featured: this.form.featured,
      active: this.form.active,
      dietaryTags,
      ingredients,
      ...(this.form.type === 'COURSE'
        ? {
            level: this.form.level,
            durationMinutes: Number(this.form.durationMinutes) || 90,
            instructorName: this.form.instructorName,
            servings: null,
          }
        : {
            level: null,
            durationMinutes: null,
            instructorName: null,
            servings:
              this.form.type === 'CAKE'
                ? Number(this.form.servings) || 12
                : null,
          }),
    };

    const id = this.editingId();
    const req$ = id
      ? this.adminService.updateProduct(id, payload)
      : this.adminService.createProduct(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.show(
          id
            ? 'Cambios guardados en PostgreSQL'
            : 'Nuevo producto/curso creado en Vadnal\'s',
        );
        this.resetForm();
        this.loadAll();
      },
      error: (err) => {
        this.saving.set(false);
        const msg = err?.error?.message;
        this.toast.show(
          Array.isArray(msg) ? msg.join('. ') : msg || 'No se pudo guardar',
          'error',
        );
      },
    });
  }

  toggleActive(p: Product) {
    this.adminService.updateProduct(p.id, { active: !p.active }).subscribe({
      next: () => {
        this.toast.show(
          p.active
            ? `"${p.title}" ocultado del catálogo`
            : `"${p.title}" publicado nuevamente`,
          'info',
        );
        this.loadAll();
      },
      error: () => this.toast.show('Error actualizando estado', 'error'),
    });
  }

  deleteProduct(p: Product) {
    if (!confirm(`¿Dar de baja definitivamente "${p.title}"?`)) return;
    this.adminService.deleteProduct(p.id).subscribe({
      next: () => {
        this.toast.show(`"${p.title}" eliminado`, 'info');
        if (this.editingId() === p.id) this.resetForm();
        this.loadAll();
      },
      error: () => this.toast.show('No se pudo eliminar', 'error'),
    });
  }

  startEditLesson(lesson: Lesson) {
    this.editingLessonId.set(lesson.id);
    this.lessonForm = {
      title: lesson.title,
      summary: lesson.summary,
      content: lesson.content,
      orderIndex: lesson.orderIndex,
      durationMinutes: lesson.durationMinutes,
      bakingTimerMinutes: lesson.bakingTimerMinutes ?? null,
      videoPreviewLabel: lesson.videoPreviewLabel || '',
      checklistText: (lesson.checklist || []).join('\n'),
      chefTip: lesson.chefTip || '',
    };
  }

  resetLessonForm() {
    this.editingLessonId.set(null);
    this.lessonForm = this.defaultLessonForm(this.courseLessons().length + 1);
  }

  saveLesson() {
    const courseId = this.selectedCourseId();
    if (!courseId) return;

    this.savingLesson.set(true);
    const checklist = this.lessonForm.checklistText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: this.lessonForm.title,
      summary: this.lessonForm.summary,
      content: this.lessonForm.content,
      orderIndex: Number(this.lessonForm.orderIndex),
      durationMinutes: Number(this.lessonForm.durationMinutes) || 20,
      bakingTimerMinutes:
        this.lessonForm.bakingTimerMinutes !== null &&
        this.lessonForm.bakingTimerMinutes !== undefined &&
        String(this.lessonForm.bakingTimerMinutes) !== ''
          ? Number(this.lessonForm.bakingTimerMinutes)
          : null,
      videoPreviewLabel: this.lessonForm.videoPreviewLabel || null,
      checklist,
      chefTip: this.lessonForm.chefTip || null,
    };

    const lessonId = this.editingLessonId();
    const req$ = lessonId
      ? this.adminService.updateLesson(lessonId, payload)
      : this.adminService.createLesson(courseId, payload);

    req$.subscribe({
      next: () => {
        this.savingLesson.set(false);
        this.toast.show(
          lessonId
            ? 'Clase actualizada correctamente'
            : 'Nueva clase agregada al curso',
        );
        this.loadCourseLessons(courseId);
        this.loadAll();
      },
      error: (err) => {
        this.savingLesson.set(false);
        const msg = err?.error?.message;
        this.toast.show(
          Array.isArray(msg)
            ? msg.join('. ')
            : msg || 'No se pudo guardar la clase',
          'error',
        );
      },
    });
  }

  deleteLesson(lesson: Lesson) {
    if (!confirm(`¿Eliminar la clase "${lesson.title}"?`)) return;
    this.adminService.deleteLesson(lesson.id).subscribe({
      next: () => {
        this.toast.show(`Clase "${lesson.title}" eliminada`, 'info');
        this.loadCourseLessons(this.selectedCourseId());
        this.loadAll();
      },
      error: () => this.toast.show('No se pudo eliminar la clase', 'error'),
    });
  }

  changeOrderStatus(orderId: string, status: OrderStatus) {
    this.adminService.updateOrderStatus(orderId, status).subscribe({
      next: () => {
        this.toast.show('Estado del pedido actualizado');
        this.loadAll();
      },
      error: () => this.toast.show('Error actualizando estado', 'error'),
    });
  }

  private loadCourseLessons(courseId: string) {
    this.adminService.getCourseLessons(courseId).subscribe({
      next: (lessons) => {
        this.courseLessons.set(lessons);
        if (!this.editingLessonId()) {
          this.lessonForm = this.defaultLessonForm(lessons.length + 1);
        }
      },
    });
  }

  private defaultForm() {
    return {
      title: '',
      subtitle: '',
      description: '',
      type: 'CAKE' as ProductType,
      category: 'Pasteles de Autor',
      price: 49,
      originalPrice: null as number | null,
      stock: 15,
      servings: 12,
      durationMinutes: 120,
      imageUrl: '/assets/images/cake-redvelvet.jpg',
      featured: false,
      active: true,
      level: 'BEGINNER' as CourseLevel,
      instructorName: "Docente Vadnal's",
      dietaryText: '',
      ingredientsText: '',
    };
  }

  private defaultLessonForm(orderIndex: number) {
    return {
      title: '',
      summary: '',
      content: '',
      orderIndex,
      durationMinutes: 25,
      bakingTimerMinutes: 20 as number | null,
      videoPreviewLabel: `Clase 0${orderIndex} · Práctica`,
      checklistText: '',
      chefTip: '',
    };
  }
}
