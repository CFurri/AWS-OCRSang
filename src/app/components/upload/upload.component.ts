import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { S3Service } from '../../services/s3.service';
import { ApiService } from '../../services/api.service';
import { UploadProgress, AnalysisStatus } from '../../models/analysis.interface';

@Component({
    selector: 'app-upload',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './upload.component.html',
    styleUrls: ['./upload.component.css']
})
export class UploadComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    selectedFile: File | null = null;
    previewUrl: string | null = null;
    uploadProgress: UploadProgress | null = null;
    isDragOver = false;
    errorMessage = '';
    successMessage = '';

    // Allowed file types
    private readonly allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    private readonly maxFileSize = 10 * 1024 * 1024; // 10MB

    constructor(
        private s3Service: S3Service,
        private apiService: ApiService,
        private router: Router
    ) { }

    ngOnInit(): void {
        // Subscribe to upload progress
        this.s3Service.getUploadProgress()
            .pipe(takeUntil(this.destroy$))
            .subscribe(progress => {
                this.uploadProgress = progress;

                if (progress.status === 'success') {
                    this.successMessage = 'Fitxer pujat amb èxit! Processant anàlisi...';
                    setTimeout(() => {
                        this.router.navigate(['/results']);
                    }, 2000);
                } else if (progress.status === 'error') {
                    this.errorMessage = progress.message || 'Error en la pujada del fitxer';
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    /**
     * Handle drag over event
     */
    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = true;
    }

    /**
     * Handle drag leave event
     */
    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = false;
    }

    /**
     * Handle file drop
     */
    onDrop(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver = false;

        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            this.handleFile(files[0]);
        }
    }

    /**
     * Handle file selection from input
     */
    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            this.handleFile(input.files[0]);
        }
    }

    /**
     * Validate and handle the selected file
     */
    private handleFile(file: File): void {
        this.errorMessage = '';
        this.successMessage = '';
        this.uploadProgress = null;

        // Validate file type
        if (!this.allowedTypes.includes(file.type)) {
            this.errorMessage = 'Només es permeten arxius JPG o PNG';
            return;
        }

        // Validate file size
        if (file.size > this.maxFileSize) {
            this.errorMessage = 'L\'arxiu és massa gran (màxim 10MB)';
            return;
        }

        this.selectedFile = file;
        this.createPreview(file);
    }

    /**
     * Create image preview
     */
    private createPreview(file: File): void {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
            this.previewUrl = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    }

    /**
     * Upload the selected file
     */
    async uploadFile(): Promise<void> {
        if (!this.selectedFile) {
            this.errorMessage = 'Selecciona un fitxer primer';
            return;
        }

        console.log('🚀 INICIANT PROCÉS DE PUJADA...');

        this.uploadProgress = {
            fileName: this.selectedFile.name,
            progress: 0,
            status: 'uploading',
            message: 'Iniciant...'
        };

        this.errorMessage = '';
        this.successMessage = '';

        this.apiService.getPresignedUrl(this.selectedFile.name, this.selectedFile.type)
            .subscribe({
                next: async (response: any) => { // Posem 'any' per veure què arriba realment

                    console.log('📥 RESPOSTA API REBUDA (Raw):', response);
                    console.log('Typof response:', typeof response);

                    // DIAGNÒSTIC: Comprovem si és un string (el problema del Proxy)
                    let cleanResponse = response;
                    if (typeof response === 'string') {
                        console.warn('⚠️ ALERTA: La resposta és un text, intentant parsejar...');
                        try {
                            cleanResponse = JSON.parse(response);
                        } catch (e) {
                            console.error('Error parsejant JSON:', e);
                        }
                    } else if (response.body && typeof response.body === 'string') {
                        console.warn('⚠️ ALERTA: La resposta està dins de "body" com a string...');
                        try {
                            cleanResponse = JSON.parse(response.body);
                        } catch (e) {
                            console.error('Error parsejant Body:', e);
                        }
                    }

                    console.log('🔍 Dades processades:', cleanResponse);

                    // VERIFICACIÓ DE CAMPS
                    const hasSuccess = cleanResponse.success === true;
                    const hasUrl = cleanResponse.data && cleanResponse.data.url;

                    console.log(`✅ Success: ${hasSuccess}, 🔗 Té URL: ${!!hasUrl}`);

                    if (hasSuccess && hasUrl) {
                        try {
                            console.log('🚀 Cridant al servei S3...');
                            await this.s3Service.uploadWithPresignedUrl(this.selectedFile!, cleanResponse.data.url);

                            this.successMessage = 'Imatge pujada correctament a S3!';
                            setTimeout(() => {
                                this.router.navigate(['/results']);
                            }, 2000);
                        } catch (err) {
                            console.error('❌ Error al catch del component:', err);
                            this.errorMessage = 'Error en enviar el fitxer al bucket';
                            this.uploadProgress = null;
                        }
                    } else {
                        console.error('⛔ ATURADA: La resposta no té el format esperat.');
                        this.errorMessage = 'Error: No s\'ha rebut permís de pujada.';
                        this.uploadProgress = null;
                    }
                },
                error: (error) => {
                    console.error('❌ Error API Gateway:', error);
                    this.uploadProgress = null;
                    this.errorMessage = 'Error connectant amb l\'API Gateway.';
                }
            });
    }

    /**
     * Clear the selected file
     */
    clearFile(): void {
        this.selectedFile = null;
        this.previewUrl = null;
        this.uploadProgress = null;
        this.errorMessage = '';
        this.successMessage = '';
    }
}
