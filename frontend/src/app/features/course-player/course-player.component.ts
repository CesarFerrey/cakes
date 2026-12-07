import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClassroomResponse } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { LearningService } from '../../core/services/learning.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-course-player',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container classroom-page">
      <a routerLink="/mis-cursos" class="back-link">← Volver a Mis Cursos</a>

      @if (loading()) {
        <div class="card loading-box">Preparando tu aula interactiva...</div>
      } @else if (errorMsg()) {
        <div class="empty-state">
          <h3>Acceso restringido</h3>
          <p>{{ errorMsg() }}</p>
          <a routerLink="/catalogo" class="btn btn-primary">Ver catálogo</a>
        </div>
      } @else if (classroom(); as data) {
        <header class="classroom-banner card">
          <div>
            <span class="eyebrow">Aula Interactiva</span>
            <h1>{{ data.course.title }}</h1>
            <p class="instructor">
              👩‍🍳 {{ data.course.instructorName }} ·
              {{ data.completedLessons }} de {{ data.totalLessons }} clases
              completadas
            </p>
          </div>

          <div class="banner-progress">
            <div class="pct-row">
              <span>Progreso total</span>
              <strong>{{ data.progressPercent }}%</strong>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill"
                [style.width.%]="data.progressPercent"
              ></div>
            </div>
            @if (data.progressPercent === 100) {
              <div class="cert-pill">
                🏆 ¡Curso completado! Diploma Vadnal's desbloqueado
              </div>
            }
          </div>
        </header>

        <div class="classroom-grid">
          <aside class="lessons-sidebar card">
            <h3>Plan de clases</h3>
            <div class="lesson-nav">
              @for (lesson of data.course.lessons; track lesson.id; let idx = $index) {
                <button
                  type="button"
                  class="lesson-tab"
                  [class.active]="selectedIndex() === idx"
                  [class.done]="lesson.progress.completed"
                  (click)="selectLesson(idx)"
                >
                  <span class="status-dot">
                    {{ lesson.progress.completed ? '✓' : lesson.orderIndex }}
                  </span>
                  <div class="tab-copy">
                    <strong>{{ lesson.title }}</strong>
                    <span>{{ lesson.durationMinutes }} min</span>
                  </div>
                </button>
              }
            </div>

            @if (data.course.recommendedSupplies.length > 0) {
              <div class="sidebar-supplies">
                <h4>¿Te falta algún insumo?</h4>
                <button
                  type="button"
                  class="btn btn-soft btn-sm full-btn"
                  (click)="
                    cart.addMultipleProducts(data.course.recommendedSupplies)
                  "
                >
                  + Agregar kit del curso al carrito
                </button>
              </div>
            }
          </aside>

          @if (activeLesson(); as lesson) {
            <section class="lesson-stage">
              <div class="card stage-hero">
                <div class="stage-visual">
                  <img
                    [src]="data.course.imageUrl"
                    [alt]="lesson.title"
                  />
                  <div class="stage-overlay">
                    <span class="badge badge-course">
                      {{ lesson.videoPreviewLabel || 'Clase interactiva' }}
                    </span>
                    <h2>
                      {{ lesson.orderIndex }}. {{ lesson.title }}
                    </h2>
                    <p>{{ lesson.summary }}</p>
                  </div>
                </div>

                <div class="stage-content">
                  <div class="stage-top-actions">
                    <button
                      type="button"
                      class="btn"
                      [ngClass]="
                        lesson.progress.completed ? 'btn-dark' : 'btn-primary'
                      "
                      (click)="toggleCompleted()"
                    >
                      {{
                        lesson.progress.completed
                          ? '✓ Lección completada'
                          : 'Marcar lección como completada'
                      }}
                    </button>

                    @if (selectedIndex() < data.course.lessons.length - 1) {
                      <button
                        type="button"
                        class="btn btn-outline"
                        (click)="selectLesson(selectedIndex() + 1)"
                      >
                        Siguiente clase →
                      </button>
                    }
                  </div>

                  <div class="guide-block">
                    <h3>Técnica paso a paso</h3>
                    <p>{{ lesson.content }}</p>
                  </div>

                  @if (lesson.chefTip) {
                    <div class="chef-tip">
                      <strong>💡 Tip de la Chef:</strong>
                      <p>{{ lesson.chefTip }}</p>
                    </div>
                  }
                </div>
              </div>

              <div class="interactive-tools">
                <div class="card tool-card">
                  <div class="tool-head">
                    <h3>Checklist interactivo</h3>
                    <span class="badge badge-neutral">
                      {{ lesson.progress.checkedSteps.length }} /
                      {{ lesson.checklist.length }}
                    </span>
                  </div>
                  <p class="tool-sub">
                    Marca cada paso mientras horneas; guardamos tu avance en la
                    base de datos.
                  </p>
                  <div class="checklist">
                    @for (step of lesson.checklist; track step; let sIdx = $index) {
                      <label
                        class="check-item"
                        [class.checked]="isStepChecked(sIdx)"
                      >
                        <input
                          type="checkbox"
                          [checked]="isStepChecked(sIdx)"
                          (change)="toggleStep(sIdx)"
                        />
                        <span>{{ step }}</span>
                      </label>
                    }
                  </div>
                </div>

                <div class="card tool-card timer-card">
                  <div class="tool-head">
                    <h3>🔥 Temporizador de horneado</h3>
                    <span class="badge badge-cake">
                      {{ lesson.bakingTimerMinutes || 15 }} min sugeridos
                    </span>
                  </div>
                  <div class="timer-display">
                    {{ formattedTimer() }}
                  </div>
                  <div class="timer-controls">
                    <button
                      type="button"
                      class="btn btn-primary btn-sm"
                      (click)="toggleTimer()"
                    >
                      {{ timerRunning() ? 'Pausar' : 'Iniciar' }}
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline btn-sm"
                      (click)="resetTimer(lesson.bakingTimerMinutes || 15)"
                    >
                      Reiniciar
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline btn-sm"
                      (click)="addMinute()"
                    >
                      +1 min
                    </button>
                  </div>
                </div>
              </div>

              <div class="card notes-card">
                <div class="tool-head">
                  <h3>Mis notas de horno</h3>
                  <button
                    type="button"
                    class="btn btn-dark btn-sm"
                    [disabled]="savingNotes()"
                    (click)="saveNotes()"
                  >
                    {{ savingNotes() ? 'Guardando...' : 'Guardar notas' }}
                  </button>
                </div>
                <textarea
                  class="textarea"
                  rows="3"
                  placeholder="Anota tiempos reales de tu horno, sustituciones o resultados..."
                  [ngModel]="notesDraft()"
                  (ngModelChange)="notesDraft.set($event)"
                ></textarea>
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .classroom-page {
        padding-top: 26px;
      }

      .back-link {
        display: inline-block;
        margin-bottom: 18px;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--ink-secondary);
      }

      .loading-box {
        padding: 60px;
        text-align: center;
      }

      .classroom-banner {
        padding: 26px 30px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        margin-bottom: 24px;

        h1 {
          margin: 0 0 6px;
          font-size: clamp(1.9rem, 2.8vw, 2.5rem);
        }

        .instructor {
          margin: 0;
          color: var(--ink-secondary);
          font-size: 0.9rem;
        }
      }

      .banner-progress {
        width: min(320px, 100%);
      }

      .pct-row {
        display: flex;
        justify-content: space-between;
        font-size: 0.86rem;
        margin-bottom: 8px;
      }

      .cert-pill {
        margin-top: 10px;
        padding: 7px 12px;
        border-radius: 10px;
        background: var(--accent-sage-soft);
        color: var(--accent-sage);
        font-size: 0.78rem;
        font-weight: 700;
      }

      .classroom-grid {
        display: grid;
        grid-template-columns: 310px 1fr;
        gap: 24px;
        align-items: start;
      }

      .lessons-sidebar {
        padding: 20px;
        position: sticky;
        top: 96px;

        h3 {
          margin: 0 0 14px;
          font-size: 1.5rem;
        }
      }

      .lesson-nav {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .lesson-tab {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        text-align: left;
        padding: 12px;
        border-radius: 12px;
        border: 1px solid var(--border-warm);
        background: var(--bg-cream);
        cursor: pointer;
        transition: all 0.15s ease;

        &.active {
          border-color: var(--accent-rose);
          background: var(--accent-rose-soft);
        }

        &.done .status-dot {
          background: var(--accent-sage);
          color: #fff;
        }
      }

      .status-dot {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: var(--bg-almond);
        color: var(--ink-primary);
        font-size: 0.78rem;
        font-weight: 700;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }

      .tab-copy {
        strong {
          display: block;
          font-size: 0.86rem;
          line-height: 1.25;
        }

        span {
          font-size: 0.76rem;
          color: var(--ink-muted);
        }
      }

      .sidebar-supplies {
        margin-top: 20px;
        padding-top: 18px;
        border-top: 1px solid var(--border-warm);

        h4 {
          margin: 0 0 10px;
          font-size: 0.86rem;
        }

        .full-btn {
          width: 100%;
        }
      }

      .lesson-stage {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .stage-hero {
        overflow: hidden;
      }

      .stage-visual {
        position: relative;
        height: 260px;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .stage-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(36, 23, 21, 0.86),
          rgba(36, 23, 21, 0.25)
        );
        color: #fff;
        padding: 26px;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: flex-start;

        h2 {
          margin: 10px 0 6px;
          font-size: 2.1rem;
          color: #fff;
        }

        p {
          margin: 0;
          color: rgba(255, 255, 255, 0.86);
          max-width: 640px;
          font-size: 0.94rem;
        }
      }

      .stage-content {
        padding: 26px;
      }

      .stage-top-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 22px;
      }

      .guide-block {
        h3 {
          margin: 0 0 8px;
          font-size: 1.55rem;
        }

        p {
          margin: 0;
          color: var(--ink-secondary);
          font-size: 0.96rem;
        }
      }

      .chef-tip {
        margin-top: 20px;
        padding: 16px 18px;
        border-radius: 12px;
        background: var(--accent-gold-soft);
        border-left: 4px solid var(--accent-gold);

        strong {
          color: #7d5015;
          font-size: 0.88rem;
        }

        p {
          margin: 4px 0 0;
          color: var(--ink-primary);
          font-size: 0.9rem;
        }
      }

      .interactive-tools {
        display: grid;
        grid-template-columns: 1.25fr 0.75fr;
        gap: 20px;
      }

      .tool-card,
      .notes-card {
        padding: 24px;
      }

      .tool-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;

        h3 {
          margin: 0;
          font-size: 1.45rem;
        }
      }

      .tool-sub {
        margin: 0 0 14px;
        font-size: 0.84rem;
        color: var(--ink-muted);
      }

      .checklist {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .check-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--bg-cream);
        border: 1px solid var(--border-warm);
        font-size: 0.88rem;
        cursor: pointer;

        &.checked {
          background: var(--accent-sage-soft);
          border-color: #c3decb;
          text-decoration: line-through;
          color: var(--ink-secondary);
        }
      }

      .timer-card {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: center;
      }

      .timer-display {
        font-family: var(--font-serif);
        font-size: 3.4rem;
        font-weight: 700;
        color: var(--accent-rose);
        margin: 18px 0;
        letter-spacing: 0.04em;
      }

      .timer-controls {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
      }

      @media (max-width: 960px) {
        .classroom-banner {
          flex-direction: column;
          align-items: flex-start;
        }

        .classroom-grid,
        .interactive-tools {
          grid-template-columns: 1fr;
        }

        .lessons-sidebar {
          position: static;
        }
      }
    `,
  ],
})
export class CoursePlayerComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly learningService = inject(LearningService);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);

  readonly classroom = signal<ClassroomResponse | null>(null);
  readonly loading = signal(true);
  readonly errorMsg = signal('');
  readonly selectedIndex = signal(0);
  readonly notesDraft = signal('');
  readonly savingNotes = signal(false);

  readonly timerSeconds = signal(900);
  readonly timerRunning = signal(false);
  private timerHandle: ReturnType<typeof setInterval> | null = null;

  readonly activeLesson = computed(() => {
    const data = this.classroom();
    if (!data || !data.course.lessons.length) return null;
    return data.course.lessons[this.selectedIndex()] || data.course.lessons[0];
  });

  readonly formattedTimer = computed(() => {
    const total = Math.max(0, this.timerSeconds());
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  });

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.learningService.getClassroom(slug).subscribe({
        next: (data) => {
          this.classroom.set(data);
          const firstIncomplete = data.course.lessons.findIndex(
            (l) => !l.progress.completed,
          );
          this.selectLesson(firstIncomplete >= 0 ? firstIncomplete : 0);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMsg.set(
            err?.error?.message || 'No tienes acceso a este curso todavía',
          );
          this.loading.set(false);
        },
      });
    }
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  selectLesson(index: number) {
    this.stopTimer();
    this.selectedIndex.set(index);
    const lesson = this.classroom()?.course.lessons[index];
    if (lesson) {
      this.notesDraft.set(lesson.progress.notes || '');
      this.timerSeconds.set((lesson.bakingTimerMinutes || 15) * 60);
    }
  }

  isStepChecked(stepIdx: number): boolean {
    return (
      this.activeLesson()?.progress.checkedSteps.includes(stepIdx) ?? false
    );
  }

  toggleStep(stepIdx: number) {
    const lesson = this.activeLesson();
    if (!lesson) return;
    const current = new Set(lesson.progress.checkedSteps);
    if (current.has(stepIdx)) {
      current.delete(stepIdx);
    } else {
      current.add(stepIdx);
    }
    const checkedSteps = Array.from(current).sort((a, b) => a - b);
    const autoComplete =
      lesson.checklist.length > 0 &&
      checkedSteps.length === lesson.checklist.length;

    this.persistProgress({
      checkedSteps,
      ...(autoComplete ? { completed: true } : {}),
    });
  }

  toggleCompleted() {
    const lesson = this.activeLesson();
    if (!lesson) return;
    this.persistProgress({ completed: !lesson.progress.completed });
  }

  saveNotes() {
    this.savingNotes.set(true);
    this.persistProgress({ notes: this.notesDraft() }, () => {
      this.savingNotes.set(false);
      this.toast.show('Notas guardadas en PostgreSQL');
    });
  }

  toggleTimer() {
    if (this.timerRunning()) {
      this.stopTimer();
      return;
    }
    this.timerRunning.set(true);
    this.timerHandle = setInterval(() => {
      if (this.timerSeconds() <= 1) {
        this.timerSeconds.set(0);
        this.stopTimer();
        this.toast.show('⏰ ¡Tiempo de horneado finalizado!', 'success');
      } else {
        this.timerSeconds.update((s) => s - 1);
      }
    }, 1000);
  }

  resetTimer(minutes: number) {
    this.stopTimer();
    this.timerSeconds.set(minutes * 60);
  }

  addMinute() {
    this.timerSeconds.update((s) => s + 60);
  }

  private stopTimer() {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
    this.timerRunning.set(false);
  }

  private persistProgress(
    payload: { completed?: boolean; checkedSteps?: number[]; notes?: string },
    onDone?: () => void,
  ) {
    const lesson = this.activeLesson();
    const data = this.classroom();
    if (!lesson || !data) return;

    this.learningService.updateLessonProgress(lesson.id, payload).subscribe({
      next: (res) => {
        const updatedLessons = data.course.lessons.map((l) =>
          l.id === lesson.id
            ? {
                ...l,
                progress: {
                  ...l.progress,
                  completed: res.completed,
                  checkedSteps: res.checkedSteps,
                  notes: res.notes,
                },
              }
            : l,
        );
        this.classroom.set({
          ...data,
          completedLessons: res.completedLessons,
          totalLessons: res.totalLessons,
          progressPercent: res.progressPercent,
          course: {
            ...data.course,
            lessons: updatedLessons,
          },
        });
        if (res.courseCompleted && payload.completed) {
          this.toast.show(
            '🏆 ¡Felicidades! Completaste el 100% del curso',
            'success',
          );
        }
        onDone?.();
      },
      error: () => {
        this.savingNotes.set(false);
        this.toast.show('No se pudo guardar el progreso', 'error');
      },
    });
  }
}

