import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, of } from 'rxjs';

interface User {
    id: number;
    username: string;
    email: string;
}

interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = 'http://localhost:3000/api';

    private userSignal = signal<User | null>(this.getStoredUser());
    currentUser = computed(() => this.userSignal());
    isAuthenticated = computed(() => !!this.userSignal());

    register(username: string, email: string, password: string) {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { username, email, password }).pipe(
            tap(res => this.handleSuccess(res))
        );
    }

    login(email: string, password: string) {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
            tap(res => this.handleSuccess(res))
        );
    }

    logout() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        this.userSignal.set(null);
        this.router.navigate(['/login']);
    }

    refreshToken() {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
            this.logout();
            return of(null);
        }
        return this.http.post<{ accessToken: string, refreshToken: string }>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
            tap(res => {
                localStorage.setItem('accessToken', res.accessToken);
                localStorage.setItem('refreshToken', res.refreshToken);
            }),
            catchError(() => {
                this.logout();
                return of(null);
            })
        );
    }

    private handleSuccess(res: AuthResponse) {
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.userSignal.set(res.user);
    }

    private getStoredUser(): User | null {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    getAccessToken() {
        return localStorage.getItem('accessToken');
    }
}
