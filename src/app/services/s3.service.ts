import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // <--- Important: Usem HttpClient
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from '../../environments/environment'; // <--- Assegura't que és aquest import
import { UploadProgress } from '../models/analysis.interface';

@Injectable({
    providedIn: 'root'
})
export class S3Service {
    private uploadProgress$ = new Subject<UploadProgress>();

    // Injectem HttpClient
    constructor(private http: HttpClient) {}

    /**
     * Upload using a presigned URL using Angular HttpClient
     */
    async uploadWithPresignedUrl(file: File, presignedUrl: string): Promise<void> {
        const fileName = file.name;

        this.uploadProgress$.next({
            fileName,
            progress: 10,
            status: 'uploading',
            message: 'Iniciant connexió segura...'
        });

        try {
            console.log('➡️ Intentant pujar fitxer a:', presignedUrl);
            
            // FEM SERVIR ANGULAR HTTP EN LLOC DE FETCH
            // Això assegura que la petició es vegi a la consola de Network d'Angular
            await lastValueFrom(this.http.put(presignedUrl, file, {
                headers: {
                    'Content-Type': file.type
                },
                reportProgress: true,
                observe: 'events' 
            }));

            console.log('✅ Pujada completada amb èxit!');

            this.uploadProgress$.next({
                fileName,
                progress: 100,
                status: 'success',
                message: 'Pujada completada!'
            });

        } catch (error) {
            console.error('❌ Error CRÍTIC pujant a S3:', error);
            
            this.uploadProgress$.next({
                fileName,
                progress: 0,
                status: 'error',
                message: 'Error de connexió amb el servidor d\'imatges'
            });
            throw error;
        }
    }

    getUploadProgress(): Observable<UploadProgress> {
        return this.uploadProgress$.asObservable();
    }
}