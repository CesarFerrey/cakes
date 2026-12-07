import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';
import { AdminComponent } from './features/admin/admin.component';
import { AuthComponent } from './features/auth/auth.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { CoursePlayerComponent } from './features/course-player/course-player.component';
import { HomeComponent } from './features/home/home.component';
import { MyCoursesComponent } from './features/my-courses/my-courses.component';
import { OrdersComponent } from './features/orders/orders.component';
import { ProductDetailComponent } from './features/product-detail/product-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogo', component: CatalogComponent },
  { path: 'producto/:slug', component: ProductDetailComponent },
  { path: 'acceso', component: AuthComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  {
    path: 'mis-cursos',
    component: MyCoursesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'aula/:slug',
    component: CoursePlayerComponent,
    canActivate: [authGuard],
  },
  { path: 'mis-pedidos', component: OrdersComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' },
];

