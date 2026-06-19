import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'accessToken';
  private usernameKey = 'username';
  private rolesKey = 'roles';

  constructor(private http: HttpClient, private router: Router) { }

  public login(credentials: any): Observable<any> {
    return this.http.post<any>(environment.backendHost + '/auth/login', credentials).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.accessToken);
        localStorage.setItem(this.usernameKey, response.username);
        localStorage.setItem(this.rolesKey, JSON.stringify(response.roles));
      })
    );
  }

  public logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.usernameKey);
    localStorage.removeItem(this.rolesKey);
    this.router.navigateByUrl('/login');
  }

  public getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  public getUsername(): string | null {
    return localStorage.getItem(this.usernameKey);
  }

  public getRoles(): string[] {
    const roles = localStorage.getItem(this.rolesKey);
    return roles ? JSON.parse(roles) : [];
  }

  public isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  public isAdmin(): boolean {
    return this.getRoles().includes('ADMIN');
  }

  public loadProfile(): Observable<any> {
    return this.http.get<any>(environment.backendHost + '/auth/profile');
  }

  public changePassword(passwordData: any): Observable<any> {
    return this.http.post<any>(environment.backendHost + '/auth/change-password', passwordData);
  }
}
