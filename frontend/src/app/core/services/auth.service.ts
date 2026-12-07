import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User } from '../models/models';

const TOKEN_KEY = 'atelier_token';
const USER_KEY = 'atelier_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly user = signal<User | null>(this.loadStoredUser());
  readonly isAuthenticated = computed(() => Boolean(this.user()));
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  constructor() {
    if (localStorage.getItem(TOKEN_KEY)) {
      this.refreshProfile().subscribe({
        error: () => this.clearSession(),
      });
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(
    fullName: string,
    email: string,
    password: string,
  ): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', { fullName, email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  refreshProfile(): Observable<User> {
    return this.http.get<User>('/api/auth/me').pipe(
      tap((u) => {
        this.user.set(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      }),
    );
  }

  logout() {
    this.clearSession();
  }

  private persistSession(res: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.user.set(res.user);
  }

  private clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}

