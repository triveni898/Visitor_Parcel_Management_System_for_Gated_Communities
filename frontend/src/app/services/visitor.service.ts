import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ErrorHandler } from '../utils/error-handler';

@Injectable({
  providedIn: 'root'
})
export class VisitorService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private handleError = (error: HttpErrorResponse) => {
    const errorInfo = ErrorHandler.handleApiError(error);
    return throwError(() => ({ ...errorInfo, originalError: error }));
  };

  getVisitors(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/visitors`).pipe(
      catchError(this.handleError)
    );
  }

  getVisitorById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/visitors/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createVisitor(visitorData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/visitors`, visitorData).pipe(
      catchError(this.handleError)
    );
  }

  updateVisitorStatus(id: number, status: string, notes?: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/visitors/${id}/status`, { status, notes }).pipe(
      catchError(this.handleError)
    );
  }

  updateVisitor(id: number, visitorData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/visitors/${id}`, visitorData).pipe(
      catchError(this.handleError)
    );
  }
}


