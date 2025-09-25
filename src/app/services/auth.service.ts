import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'jwt';
  private http = inject(HttpClient);
  private router = inject(Router);

  // Signals para manejo de estado
  private currentUserSignal = signal<User | null>(null);
  private loadingSignal = signal<boolean>(false);

  // Computed properties
  currentUser = computed(() => this.currentUserSignal());
  isAuthenticated = computed(() => this.currentUserSignal() !== null);
  loading = computed(() => this.loadingSignal());

  constructor() {
    this.loadCurrentUser();
  }

login(credentials: LoginRequest): Observable<AuthResponse> {
  this.loadingSignal.set(true);
  return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
    .pipe(
      tap(response => {
        this.handleAuthSuccess(response);
        this.loadCurrentUser();
      }),
      catchError(error => {
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
}

register(userData: RegisterRequest): Observable<AuthResponse> {
  this.loadingSignal.set(true);
  return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, userData)
    .pipe(
      tap(response => {
        this.handleAuthSuccess(response);
        this.loadCurrentUser();
      }),
      catchError(error => {
        this.loadingSignal.set(false);
        return throwError(() => error);
      })
    );
}


private handleAuthSuccess(response: any): void {
  const token = response.accessToken || response.token;
  if (!token) return;

  this.setToken(token);

  if (response.refreshToken) {
    localStorage.setItem('refreshToken', response.refreshToken);
  }
}


refreshToken(): Observable<any> {
  const refresh = localStorage.getItem('refreshToken');
  if (!refresh) {
    return throwError(() => new Error('No refresh token'));
  }

  return this.http.post<any>(`${environment.apiUrl}/auth/refresh`, { refreshToken: refresh })
    .pipe(
      tap(res => {
        if (res.accessToken) {
          this.setToken(res.accessToken);
        }
        if (res.refreshToken) {
          localStorage.setItem('refreshToken', res.refreshToken);
        }
      })
    );
}


  loginWithGoogle(): void {
    // Llamar al endpoint de OAuth2 del backend
    window.location.href = `${environment.apiUrl}/oauth2/authorization/google`;
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/auth/me`);
  }

  public loadCurrentUser(): void {
    const token = this.getToken();
    if (!token || !this.isTokenValid()) return;

    this.getCurrentUser().subscribe({
      next: user => this.currentUserSignal.set(user),
      error: () => {
      console.warn("No se pudo cargar el usuario");
      this.currentUserSignal.set(null);
      }

    });
  }
  
  handleGoogleCallback(): void {
    if (typeof window === 'undefined') return; // evita error en SSR

    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (token) {
      this.setToken(token);
      this.loadCurrentUser();
      window.history.replaceState({}, document.title, window.location.pathname);
      this.router.navigate(['/dashboard']);
    }
  }

}