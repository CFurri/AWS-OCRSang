import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment.development';
import { Analysis, ApiResponse } from '../models/analysis.interface';

/**
 * Service for managing API communication with the backend
 * Handles all HTTP requests to the API Gateway
 */
@Injectable({
    providedIn: 'root'
})
export class ApiService {
    // TODO: Update this URL in src/environments/environment.development.ts
    private readonly apiUrl = environment.apiGatewayUrl;

    constructor(private http: HttpClient) { }

    /**
     * Fetch all analyses from the backend
     * GET /analyses
     */
    getAnalyses(): Observable<ApiResponse<Analysis[]>> {
        return this.http.get<ApiResponse<Analysis[]>>(`${this.apiUrl}/analyses`)
            .pipe(
                retry(2), // Retry failed requests twice
                catchError(this.handleError)
            );
    }

    /**
     * Fetch a single analysis by ID
     * GET /analyses/:id
     */
    getAnalysisById(id: string): Observable<ApiResponse<Analysis>> {
        return this.http.get<ApiResponse<Analysis>>(`${this.apiUrl}/analyses/${id}`)
            .pipe(
                retry(2),
                catchError(this.handleError)
            );
    }

    /**
     * Create a new analysis entry
     * POST /analyses
     */
    createAnalysis(data: Partial<Analysis>): Observable<ApiResponse<Analysis>> {
        return this.http.post<ApiResponse<Analysis>>(`${this.apiUrl}/analyses`, data)
            .pipe(
                catchError(this.handleError)
            );
    }

    /**
     * Get a presigned URL for S3 upload (alternative to direct S3 upload)
     * POST /presigned-url
     */
    getPresignedUrl(fileName: string, fileType: string): Observable<ApiResponse<{ url: string; key: string }>> {
        return this.http.post<ApiResponse<{ url: string; key: string }>>(`${this.apiUrl}/presigned-url`, {
            fileName,
            fileType
        }).pipe(
            catchError(this.handleError)
        );
    }

    /**
     * Handle HTTP errors
     */
    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'An error occurred';

        if (error.error instanceof ErrorEvent) {
            // Client-side or network error
            errorMessage = `Error: ${error.error.message}`;
        } else {
            // Backend returned an unsuccessful response code
            errorMessage = `Server error ${error.status}: ${error.message}`;
        }

        console.error('API Error:', errorMessage);
        return throwError(() => new Error(errorMessage));
    }
}
