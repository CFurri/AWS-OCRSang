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

        this.errorMessage = '';
        this.successMessage = '';

        try {
            // Option 1: Direct S3 upload
            const key = await this.s3Service.uploadFile(this.selectedFile);

            // Create analysis entry in backend
            this.apiService.createAnalysis({
                fileName: this.selectedFile.name,
                fileSize: this.selectedFile.size,
                date: new Date().toISOString(),
                status: AnalysisStatus.PENDING
            }).subscribe({
                next: (response) => {
                    console.log('Analysis created:', response);
                },
                error: (error) => {
                    console.error('Error creating analysis:', error);
                    this.errorMessage = 'Error al crear l\'anàlisi';
                }
            });

            // Option 2: Using presigned URL (uncomment if preferred)
            // this.apiService.getPresignedUrl(this.selectedFile.name, this.selectedFile.type)
            //   .subscribe({
            //     next: async (response) => {
            //       if (response.data?.url) {
            //         await this.s3Service.uploadWithPresignedUrl(this.selectedFile!, response.data.url);
            //       }
            //     },
            //     error: (error) => {
            //       this.errorMessage = 'Error obtenint URL de pujada';
            //     }
            //   });

        } catch (error) {
            console.error('Upload error:', error);
            this.errorMessage = 'Error en la pujada del fitxer';
        }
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
