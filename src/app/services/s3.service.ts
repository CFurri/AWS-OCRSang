import { Injectable } from '@angular/core';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { UploadProgress } from '../models/analysis.interface';

/**
 * Service for managing S3 file uploads
 * Handles direct uploads to S3 bucket with progress tracking
 * 
 * IMPORTANT: For production, you should use AWS Cognito Identity Pool
 * to provide temporary credentials, not hardcoded credentials!
 */
@Injectable({
    providedIn: 'root'
})
export class S3Service {
    private uploadProgress$ = new Subject<UploadProgress>();
    private s3Client!: S3Client;

    // TODO: Configure AWS credentials properly
    // In production, use AWS Cognito Identity Pool or IAM roles
    // Never hardcode credentials in the frontend!
    constructor() {
        // Initialize S3 client
        // You'll need to configure credentials here
        // Option 1: Use Cognito Identity Pool (recommended)
        // Option 2: Use temporary credentials from your backend

        this.s3Client = new S3Client({
            region: environment.aws.region,
            // credentials: {
            //   accessKeyId: 'YOUR_ACCESS_KEY', // DON'T HARDCODE!
            //   secretAccessKey: 'YOUR_SECRET_KEY', // DON'T HARDCODE!
            // }
        });
    }

    /**
     * Upload a file directly to S3
     * @param file The file to upload
     * @param customKey Optional custom S3 key (path)
     */
    async uploadFile(file: File, customKey?: string): Promise<string> {
        const fileName = file.name;
        const key = customKey || `uploads/${Date.now()}-${fileName}`;

        // Emit initial progress
        this.uploadProgress$.next({
            fileName,
            progress: 0,
            status: 'uploading',
            message: 'Starting upload...'
        });

        try {
            const command = new PutObjectCommand({
                Bucket: environment.aws.bucketName,
                Key: key,
                Body: file,
                ContentType: file.type,
            });

            // Note: The AWS SDK v3 doesn't provide built-in progress tracking
            // For real progress tracking, you'd need to implement chunked uploads
            // or use a third-party library

            await this.s3Client.send(command);

            // Emit success
            this.uploadProgress$.next({
                fileName,
                progress: 100,
                status: 'success',
                message: 'Upload completed!'
            });

            return key;
        } catch (error) {
            console.error('S3 Upload error:', error);

            // Emit error
            this.uploadProgress$.next({
                fileName,
                progress: 0,
                status: 'error',
                message: error instanceof Error ? error.message : 'Upload failed'
            });

            throw error;
        }
    }

    /**
     * Upload using a presigned URL (alternative method)
     * More secure as credentials stay on the backend
     */
    async uploadWithPresignedUrl(file: File, presignedUrl: string): Promise<void> {
        const fileName = file.name;

        this.uploadProgress$.next({
            fileName,
            progress: 0,
            status: 'uploading'
        });

        try {
            const response = await fetch(presignedUrl, {
                method: 'PUT',
                body: file,
                headers: {
                    'Content-Type': file.type,
                },
            });

            if (!response.ok) {
                throw new Error(`Upload failed: ${response.statusText}`);
            }

            this.uploadProgress$.next({
                fileName,
                progress: 100,
                status: 'success'
            });
        } catch (error) {
            this.uploadProgress$.next({
                fileName,
                progress: 0,
                status: 'error',
                message: error instanceof Error ? error.message : 'Upload failed'
            });
            throw error;
        }
    }

    /**
     * Observable for tracking upload progress
     */
    getUploadProgress(): Observable<UploadProgress> {
        return this.uploadProgress$.asObservable();
    }

    /**
     * Generate a public URL for an uploaded file
     */
    getFileUrl(key: string): string {
        return `https://${environment.aws.bucketName}.s3.${environment.aws.region}.amazonaws.com/${key}`;
    }
}
