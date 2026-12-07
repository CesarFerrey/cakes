import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CartDrawerComponent } from './shared/components/cart-drawer/cart-drawer.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    NavbarComponent,
    CartDrawerComponent,
    ToastContainerComponent,
  ],
  template: `
    <div class="app-shell">
      <app-navbar />
      <main class="app-main">
        <router-outlet />
      </main>
      <footer class="footer">
        <div class="container footer-grid">
          <div>
            <h3 class="footer-brand">Vadnal's</h3>
            <p class="footer-copy">
              Cursos interactivos de alta pastelería, tortas artesanales recién
              horneadas e insumos profesionales en un solo lugar.
            </p>
          </div>
          <div class="footer-links">
            <h4>Explorar</h4>
            <a [routerLink]="['/catalogo']" [queryParams]="{ type: 'COURSE' }"
              >Cursos interactivos</a
            >
            <a [routerLink]="['/catalogo']" [queryParams]="{ type: 'CAKE' }"
              >Pasteles finalizados</a
            >
            <a [routerLink]="['/catalogo']" [queryParams]="{ type: 'SUPPLY' }"
              >Insumos y kits</a
            >
          </div>
          <div class="footer-links">
            <h4>Mi cuenta</h4>
            <a routerLink="/mis-cursos">Mi Aula Interactiva</a>
            <a routerLink="/mis-pedidos">Historial de pedidos</a>
            <a routerLink="/acceso">Ingresar / Registrarse</a>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© 2026 Vadnal's · Angular + NestJS + PostgreSQL</span>
          <span>Hecho para aprender, hornear y celebrar.</span>
        </div>
      </footer>
      <app-cart-drawer />
      <app-toast-container />
    </div>
  `,
  styles: [
    `
      .app-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .app-main {
        flex: 1;
      }

      .footer {
        margin-top: 72px;
        background: var(--bg-cacao);
        color: #f3e8dd;
        padding: 56px 0 28px;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: 1.8fr 1fr 1fr;
        gap: 40px;
        padding-bottom: 36px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      }

      .footer-brand {
        font-size: 2rem;
        margin: 0 0 10px;
        color: #fff;
      }

      .footer-copy {
        color: rgba(243, 232, 221, 0.78);
        max-width: 380px;
        font-size: 0.92rem;
      }

      .footer-links {
        display: flex;
        flex-direction: column;
        gap: 10px;

        h4 {
          margin: 0 0 6px;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: var(--accent-gold);
        }

        a {
          font-size: 0.9rem;
          color: rgba(243, 232, 221, 0.84);
          transition: color 0.15s ease;

          &:hover {
            color: #fff;
          }
        }
      }

      .footer-bottom {
        padding-top: 22px;
        display: flex;
        justify-content: space-between;
        font-size: 0.82rem;
        color: rgba(243, 232, 221, 0.62);
      }

      @media (max-width: 768px) {
        .footer-grid {
          grid-template-columns: 1fr;
          gap: 28px;
        }

        .footer-bottom {
          flex-direction: column;
          gap: 6px;
        }
      }
    `,
  ],
})
export class AppComponent {}

