import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <span class="brand-mark">V</span>
          <div>
            <span class="brand-name">Vadnal's</span>
            <span class="brand-sub">Escuela &amp; Pastelería</span>
          </div>
        </a>

        <nav class="nav-links" [class.open]="mobileOpen()">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            (click)="mobileOpen.set(false)"
            >Inicio</a
          >
          <a
            routerLink="/catalogo"
            routerLinkActive="active"
            (click)="mobileOpen.set(false)"
            >Catálogo</a
          >
          <a
            [routerLink]="['/catalogo']"
            [queryParams]="{ type: 'COURSE' }"
            (click)="mobileOpen.set(false)"
            >Cursos</a
          >
          <a
            [routerLink]="['/catalogo']"
            [queryParams]="{ type: 'CAKE' }"
            (click)="mobileOpen.set(false)"
            >Pasteles</a
          >
          <a
            [routerLink]="['/catalogo']"
            [queryParams]="{ type: 'SUPPLY' }"
            (click)="mobileOpen.set(false)"
            >Insumos</a
          >
          @if (auth.isAuthenticated()) {
            <a
              routerLink="/mis-cursos"
              routerLinkActive="active"
              (click)="mobileOpen.set(false)"
              >Mi Aula</a
            >
            <a
              routerLink="/mis-pedidos"
              routerLinkActive="active"
              (click)="mobileOpen.set(false)"
              >Pedidos</a
            >
          }
          @if (auth.isAdmin()) {
            <a
              routerLink="/admin"
              routerLinkActive="active"
              class="admin-pill"
              (click)="mobileOpen.set(false)"
              >Docente / Admin</a
            >
          }
        </nav>

        <div class="nav-actions">
          <button
            type="button"
            class="cart-trigger"
            (click)="cart.toggleDrawer()"
            aria-label="Abrir carrito"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
            >
              <path d="M6 6h15l-1.5 9h-12z" />
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="18" cy="20" r="1.5" />
              <path d="M6 6L5 3H2" />
            </svg>
            <span class="cart-label">Carrito</span>
            @if (cart.cart().itemCount > 0) {
              <span class="cart-badge">{{ cart.cart().itemCount }}</span>
            }
          </button>

          @if (auth.user(); as user) {
            <div class="user-menu">
              <span
                class="avatar"
                [style.background]="user.avatarColor"
                [title]="user.fullName"
              >
                {{ getInitials(user.fullName) }}
              </span>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                (click)="logout()"
              >
                Salir
              </button>
            </div>
          } @else {
            <a routerLink="/acceso" class="btn btn-dark btn-sm">Ingresar</a>
          }

          <button
            type="button"
            class="mobile-toggle"
            (click)="mobileOpen.set(!mobileOpen())"
            aria-label="Menú"
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [
    `
      .navbar {
        position: sticky;
        top: 0;
        z-index: 40;
        background: rgba(251, 247, 242, 0.92);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid var(--border-warm);
      }

      .nav-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        min-height: 76px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .brand-mark {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--bg-cacao);
        color: #f8e9d6;
        display: grid;
        place-items: center;
        font-family: var(--font-serif);
        font-size: 1.5rem;
        font-weight: 700;
      }

      .brand-name {
        display: block;
        font-family: var(--font-serif);
        font-size: 1.45rem;
        font-weight: 700;
        line-height: 1;
      }

      .brand-sub {
        display: block;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: var(--ink-muted);
        margin-top: 2px;
      }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 20px;

        a {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--ink-secondary);
          padding: 6px 2px;
          border-bottom: 2px solid transparent;
          transition: color 0.15s ease, border-color 0.15s ease;

          &:hover,
          &.active {
            color: var(--ink-primary);
            border-bottom-color: var(--accent-rose);
          }
        }

        .admin-pill {
          background: var(--accent-gold-soft);
          color: #8b5b1a;
          padding: 5px 12px;
          border-radius: 999px;
          border-bottom: none;
          font-weight: 600;
        }
      }

      .nav-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .cart-trigger {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid var(--border-warm);
        background: #fff;
        color: var(--ink-primary);
        font-size: 0.86rem;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;

        &:hover {
          border-color: var(--accent-rose);
          box-shadow: var(--shadow-sm);
        }
      }

      .cart-badge {
        min-width: 21px;
        height: 21px;
        padding: 0 6px;
        border-radius: 999px;
        background: var(--accent-rose);
        color: #fff;
        font-size: 0.74rem;
        display: grid;
        place-items: center;
      }

      .user-menu {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        color: #fff;
        font-size: 0.78rem;
        font-weight: 700;
        display: grid;
        place-items: center;
      }

      .mobile-toggle {
        display: none;
        background: none;
        border: 1px solid var(--border-warm);
        border-radius: 10px;
        padding: 6px 11px;
        font-size: 1.15rem;
        cursor: pointer;
      }

      @media (max-width: 980px) {
        .nav-links {
          display: none;
          position: absolute;
          top: 76px;
          left: 0;
          right: 0;
          background: var(--bg-cream);
          border-bottom: 1px solid var(--border-warm);
          flex-direction: column;
          align-items: flex-start;
          padding: 18px 24px;
          gap: 12px;
          box-shadow: var(--shadow-md);

          &.open {
            display: flex;
          }
        }

        .cart-label {
          display: none;
        }

        .mobile-toggle {
          display: inline-flex;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly mobileOpen = signal(false);

  getInitials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }

  logout() {
    this.auth.logout();
    this.toast.show('Has cerrado sesión correctamente', 'info');
    this.router.navigate(['/']);
  }
}

