import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EnrolledCourseSummary, LEVEL_LABELS } from '../../core/models/models';
import { LearningService } from '../../core/services/learning.service';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container courses-page">
      <header class="page-head">
        <span class="eyebrow">Mi Aula Interactiva</span>
        <h1>Mis cursos de pastelería</h1>
        <p>
          Retoma tus clases, marca cada paso del checklist y usa el temporizador
          de horneado integrado. Tu progreso se guarda automáticamente en
          PostgreSQL.
        </p>
      </header>

      @if (loading()) {
        <div class="card loading-box">Cargando tus cursos...</div>
      } @else if (courses().length === 0) {
        <div class="empty-state">
          <h3>Todavía no tienes cursos inscritos</h3>
          <p>
            Explora nuestros cursos de buttercream, chocolatería, macarons y
            pastelería vegana para desbloquear el aula interactiva.
          </p>
          <a
            [routerLink]="['/catalogo']"
            [queryParams]="{ type: 'COURSE' }"
            class="btn btn-primary"
            >Explorar cursos</a
          >
        </div>
      } @else {
        <div class="courses-grid">
          @for (item of courses(); track item.enrollmentId) {
            <article class="course-card card">
              <div class="thumb">
                <img
                  [src]="item.course.imageUrl"
                  [alt]="item.course.title"
                />
                @if (item.progressPercent === 100) {
                  <span class="completed-badge">🏆 Completado</span>
                }
              </div>

              <div class="course-body">
                <div class="top-meta">
                  <span>{{ item.course.category }}</span>
                  @if (item.course.level) {
                    <span>{{ levelLabels[item.course.level] }}</span>
                  }
                </div>

                <h3>{{ item.course.title }}</h3>
                <p>{{ item.course.instructorName }}</p>

                <div class="progress-block">
                  <div class="progress-text">
                    <span>
                      {{ item.completedLessons }} / {{ item.totalLessons }}
                      lecciones
                    </span>
                    <strong>{{ item.progressPercent }}%</strong>
                  </div>
                  <div class="progress-track">
                    <div
                      class="progress-fill"
                      [style.width.%]="item.progressPercent"
                    ></div>
                  </div>
                </div>

                <a
                  [routerLink]="['/aula', item.course.slug]"
                  class="btn btn-dark enter-btn"
                >
                  {{
                    item.progressPercent === 0
                      ? 'Comenzar curso →'
                      : item.progressPercent === 100
                        ? 'Repasar curso →'
                        : 'Continuar clase →'
                  }}
                </a>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .courses-page {
        padding-top: 36px;
      }

      .page-head {
        margin-bottom: 28px;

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

      .loading-box {
        padding: 48px;
        text-align: center;
      }

      .courses-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
      }

      .course-card {
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .thumb {
        position: relative;
        aspect-ratio: 16 / 10;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .completed-badge {
        position: absolute;
        top: 12px;
        right: 12px;
        background: var(--accent-sage);
        color: #fff;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 700;
      }

      .course-body {
        padding: 20px;
        display: flex;
        flex-direction: column;
        flex: 1;

        h3 {
          margin: 6px 0 4px;
          font-size: 1.5rem;
        }

        p {
          margin: 0 0 18px;
          font-size: 0.85rem;
          color: var(--ink-muted);
        }
      }

      .top-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.76rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--accent-rose);
        font-weight: 700;
      }

      .progress-block {
        margin-top: auto;
        margin-bottom: 18px;
      }

      .progress-text {
        display: flex;
        justify-content: space-between;
        font-size: 0.82rem;
        margin-bottom: 6px;
        color: var(--ink-secondary);
      }

      .enter-btn {
        width: 100%;
      }

      @media (max-width: 960px) {
        .courses-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class MyCoursesComponent implements OnInit {
  private readonly learningService = inject(LearningService);

  readonly levelLabels = LEVEL_LABELS;
  readonly courses = signal<EnrolledCourseSummary[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.learningService.getMyCourses().subscribe({
      next: (list) => {
        this.courses.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

