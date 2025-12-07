export interface Analysis {
    id: string;
    date: Date | string;
    status: AnalysisStatus;
    fileName?: string;
    fileSize?: number;
    summary?: string;
    extractedText?: string;
    aiConclusions?: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}

export enum AnalysisStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    COMPLETED = 'completed',
    FAILED = 'failed'
}

export interface UploadProgress {
    fileName: string;
    progress: number;
    status: 'uploading' | 'success' | 'error';
    message?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
