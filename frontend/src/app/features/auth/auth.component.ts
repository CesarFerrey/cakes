import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container auth-page">
      <div class="auth-card card">
        <div class="auth-tabs">
          <button
            type="button"
            [class.active]="mode() === 'login'"
            (click)="mode.set('login')"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            [class.active]="mode() === 'register'"
            (click)="mode.set('register')"
          >
            Crear cuenta
          </button>
        </div>

        <div class="auth-body">
          <span class="eyebrow">Vadnal's</span>
          <h1>
            {{
              mode() === 'login'
                ? 'Bienvenido de nuevo'
                : 'Únete a nuestra escuela'
            }}
          </h1>
          <p class="auth-sub">
            {{
              mode() === 'login'
                ? 'Accede a tus cursos interactivos, tu carrito guardado y el historial de tus pedidos.'
                : 'Guarda tu progreso en clase, compra cursos, pasteles e insumos en un solo lugar.'
            }}
          </p>

          @if (errorMsg()) {
            <div class="error-banner">{{ errorMsg() }}</div>
          }

          <form (ngSubmit)="submit()" class="auth-form">
            @if (mode() === 'register') {
              <div class="field">
                <label>Nombre completo</label>
                <input
                  type="text"
                  class="input"
                  name="fullName"
                  placeholder="Ej. Sofía Mendoza"
                  [ngModel]="fullName()"
                  (ngModelChange)="fullName.set($event)"
                  required
                />
              </div>
            }

            <div class="field">
              <label>Correo electrónico</label>
              <input
                type="email"
                class="input"
                name="email"
                placeholder="tu@correo.com"
                [ngModel]="email()"
                (ngModelChange)="email.set($event)"
                required
              />
            </div>

            <div class="field">
              <label>Contraseña</label>
              <input
                type="password"
                class="input"
                name="password"
                placeholder="Mínimo 6 caracteres"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
                required
              />
            </div>

            <button
              type="submit"
              class="btn btn-primary submit-btn"
              [disabled]="loading()"
            >
              {{
                loading()
                  ? 'Procesando...'
                  : mode() === 'login'
                    ? 'Ingresar'
                    : 'Registrarme'
              }}
            </button>
          </form>

          @if (mode() === 'login') {
            <div class="demo-box">
              <span>Acceso rápido de prueba:</span>
              <div class="demo-btns">
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  (click)="fillDemo('sofia@vadnals.com', 'Dulce123!')"
                >
                  Estudiante (con curso activo)
                </button>
                <button
                  type="button"
                  class="btn btn-soft btn-sm"
                  (click)="fillDemo('docente@vadnals.com', 'Vadnals123!')"
                >
                  Docente / Admin (ABM y Cursos)
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        padding: 48px 16px;
        display: grid;
        place-items: center;
      }

      .auth-card {
        width: min(490px, 100%);
        overflow: hidden;
      }

      .auth-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        border-bottom: 1px solid var(--border-warm);

        button {
          padding: 15px;
          border: none;
          background: var(--bg-almond);
          font-weight: 600;
          color: var(--ink-secondary);
          cursor: pointer;

          &.active {
            background: #fff;
            color: var(--accent-rose);
            box-shadow: inset 0 -2px 0 var(--accent-rose);
          }
        }
      }

      .auth-body {
        padding: 32px;

        h1 {
          font-size: 2.2rem;
          margin: 0 0 8px;
        }
      }

      .auth-sub {
        margin: 0 0 22px;
        color: var(--ink-secondary);
        font-size: 0.92rem;
      }

      .error-banner {
        padding: 12px 14px;
        border-radius: 10px;
        background: #fdecec;
        color: var(--danger);
        font-size: 0.88rem;
        margin-bottom: 16px;
      }

      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .field label {
        display: block;
        font-size: 0.84rem;
        font-weight: 600;
        margin-bottom: 6px;
      }

      .submit-btn {
        width: 100%;
        padding: 13px;
        margin-top: 6px;
      }

      .demo-box {
        margin-top: 24px;
        padding-top: 20px;
        border-top: 1px solid var(--border-warm);

        span {
          display: block;
          font-size: 0.8rem;
          color: var(--ink-muted);
          margin-bottom: 10px;
        }
      }

      .demo-btns {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `,
  ],
})
export class AuthComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly fullName = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  fillDemo(email: string, password: string) {
    this.email.set(email);
    this.password.set(password);
  }

  submit() {
    this.errorMsg.set('');
    this.loading.set(true);

    const request$ =
      this.mode() === 'login'
        ? this.auth.login(this.email(), this.password())
        : this.auth.register(this.fullName(), this.email(), this.password());

    request$.subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.show(`¡Hola, ${res.user.fullName}!`);
        const returnUrl =
          this.route.snapshot.queryParamMap.get('returnUrl') || '/catalogo';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message;
        this.errorMsg.set(
          Array.isArray(msg)
            ? msg.join('. ')
            : msg || 'Verifica tus datos e intenta nuevamente',
        );
      },
    });
  }
}

