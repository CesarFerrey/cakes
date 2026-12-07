import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast"
          [ngClass]="toast.tone"
          (click)="toastService.dismiss(toast.id)"
        >
          <span>{{ toast.text }}</span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 80;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 360px;
      }

      .toast {
        padding: 13px 18px;
        border-radius: 12px;
        color: #fff;
        font-size: 0.88rem;
        font-weight: 500;
        box-shadow: var(--shadow-md);
        cursor: pointer;

        &.success {
          background: var(--bg-cacao);
          border-left: 4px solid var(--accent-gold);
        }

        &.info {
          background: #3d4e61;
        }

        &.error {
          background: var(--danger);
        }
      }
    `,
  ],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

