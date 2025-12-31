import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ErrorHandler } from '../utils/error-handler';

@Injectable({
  providedIn: 'root'
})
export class ParcelService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private handleError = (error: HttpErrorResponse) => {
    const errorInfo = ErrorHandler.handleApiError(error);
    return throwError(() => ({ ...errorInfo, originalError: error }));
  };

  getParcels(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/parcels`).pipe(
      catchError(this.handleError)
    );
  }

  getParcelById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/parcels/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createParcel(parcelData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/parcels`, parcelData).pipe(
      catchError(this.handleError)
    );
  }

  updateParcelStatus(id: number, status: string, notes?: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/parcels/${id}/status`, { status, notes }).pipe(
      catchError(this.handleError)
    );
  }

  updateParcel(id: number, parcelData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/parcels/${id}`, parcelData).pipe(
      catchError(this.handleError)
    );
  }
}


