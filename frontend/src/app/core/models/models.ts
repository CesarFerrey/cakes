export type UserRole = 'USER' | 'ADMIN';
export type ProductType = 'COURSE' | 'CAKE' | 'SUPPLY';
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PREPARING'
  | 'DELIVERED'
  | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarColor: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface IngredientItem {
  name: string;
  amount: string;
  optional?: boolean;
}

export interface LessonProgressState {
  completed: boolean;
  checkedSteps: number[];
  notes: string;
  updatedAt?: string | null;
}

export interface Lesson {
  id: string;
  productId: string;
  title: string;
  summary: string;
  content: string;
  orderIndex: number;
  durationMinutes: number;
  bakingTimerMinutes?: number | null;
  videoPreviewLabel?: string | null;
  checklist: string[];
  chefTip?: string | null;
  progress?: LessonProgressState;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
  authorColor: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  type: ProductType;
  category: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  featured: boolean;
  active: boolean;
  level?: CourseLevel | null;
  durationMinutes?: number | null;
  instructorName?: string | null;
  servings?: number | null;
  tags: string[];
  dietaryTags: string[];
  ingredients: IngredientItem[];
  recommendedSupplySlugs?: string[];
  recommendedSupplies?: Product[];
  lessons?: Lesson[];
  lessonsCount?: number;
  reviews?: ProductReview[];
  enrolled?: boolean;
  createdAt?: string;
}

export interface CatalogResponse {
  total: number;
  items: Product[];
}

export interface CatalogFacets {
  typeCounts: Record<string, number>;
  categories: { name: string; count: number }[];
  dietaryTags: string[];
  priceRange: { min: number; max: number };
}

export interface CatalogFilter {
  type: 'ALL' | ProductType;
  category: string;
  level: '' | CourseLevel;
  dietary: string;
  search: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStockOnly: boolean;
  sort: 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
}

export interface CartItem {
  id?: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface CartState {
  items: CartItem[];
  itemCount: number;
  hasPhysicalItems: boolean;
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  total: number;
}

export interface OrderItem {
  id: string;
  productId?: string | null;
  productTitle: string;
  productType: ProductType;
  productImage: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod: string;
  customerName: string;
  shippingAddress?: string | null;
  deliveryNotes?: string | null;
  items: OrderItem[];
  user?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
}

export interface EnrolledCourseSummary {
  enrollmentId: string;
  enrolledAt: string;
  completedAt?: string | null;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  course: Product;
}

export type ClassroomLesson = Lesson & {
  progress: LessonProgressState;
};

export interface ClassroomResponse extends Omit<EnrolledCourseSummary, 'course'> {
  course: Omit<Product, 'lessons'> & {
    lessons: ClassroomLesson[];
    recommendedSupplies: Product[];
  };
}

export interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalLessons?: number;
  totalOrders: number;
  totalEnrollments: number;
  pendingOrders: number;
  totalRevenue: number;
}

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  COURSE: 'Curso Interactivo',
  CAKE: 'Pastel Finalizado',
  SUPPLY: 'Insumo / Kit',
};

export const LEVEL_LABELS: Record<CourseLevel, string> = {
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagado',
  PREPARING: 'En preparación',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};
