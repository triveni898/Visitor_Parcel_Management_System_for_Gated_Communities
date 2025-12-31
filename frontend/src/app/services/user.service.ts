import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ErrorHandler } from '../utils/error-handler';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private handleError = (error: HttpErrorResponse) => {
    const errorInfo = ErrorHandler.handleApiError(error);
    return throwError(() => ({ ...errorInfo, originalError: error }));
  };

  getCurrentUser(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users/me`).pipe(
      catchError(this.handleError)
    );
  }

  getAllUsers(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users`).pipe(
      catchError(this.handleError)
    );
  }

  getUsersByRole(role: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users/role/${role}`).pipe(
      catchError(this.handleError)
    );
  }
}


