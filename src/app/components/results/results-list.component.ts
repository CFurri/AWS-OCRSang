import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Analysis, AnalysisStatus } from '../../models/analysis.interface';

@Component({
    selector: 'app-results-list',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './results-list.component.html',
    styleUrls: ['./results-list.component.css']
})
export class ResultsListComponent implements OnInit {
    analyses: Analysis[] = [];
    isLoading = true;
    errorMessage = '';

    // Make enum available in template
    AnalysisStatus = AnalysisStatus;

    constructor(
        private apiService: ApiService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadAnalyses();
    }

    /**
     * Load all analyses from the API
     */
    loadAnalyses(): void {
        this.isLoading = true;
        this.errorMessage = '';

        this.apiService.getAnalyses().subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.analyses = response.data;
                } else {
                    this.errorMessage = response.error || 'Error carregant les anàlisis';
                }
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading analyses:', error);
                this.errorMessage = 'Error connecting with the server';
                this.isLoading = false;

                // Load mock data for demonstration
                this.loadMockData();
            }
        });
    }

    /**
     * Load mock data (for demonstration when API is not available)
     */
    private loadMockData(): void {
        this.analyses = [
            {
                id: '1',
                date: new Date('2024-12-01'),
                status: AnalysisStatus.COMPLETED,
                fileName: 'analisi-sang-01.jpg',
                summary: 'Anàlisi completa de sang'
            },
            {
                id: '2',
                date: new Date('2024-11-28'),
                status: AnalysisStatus.PROCESSING,
                fileName: 'analisi-sang-02.jpg',
                summary: 'Hemograma complet'
            },
            {
                id: '3',
                date: new Date('2024-11-20'),
                status: AnalysisStatus.COMPLETED,
                fileName: 'analisi-sang-03.jpg',
                summary: 'Perfil metabòlic'
            },
            {
                id: '4',
                date: new Date('2024-11-15'),
                status: AnalysisStatus.FAILED,
                fileName: 'analisi-sang-04.jpg',
                summary: 'Error en processar'
            }
        ];
        this.isLoading = false;
    }

    /**
     * Navigate to detail view
     */
    viewDetail(id: string): void {
        this.router.navigate(['/results', id]);
    }

    /**
     * Get status badge color class
     */
    getStatusClass(status: AnalysisStatus): string {
        switch (status) {
            case AnalysisStatus.COMPLETED:
                return 'bg-success-light text-success-dark border-success-DEFAULT';
            case AnalysisStatus.PROCESSING:
                return 'bg-warning-light text-warning-dark border-warning-DEFAULT';
            case AnalysisStatus.PENDING:
                return 'bg-gray-100 text-gray-700 border-gray-300';
            case AnalysisStatus.FAILED:
                return 'bg-danger-light text-danger-dark border-danger-DEFAULT';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    }

    /**
     * Get status text in Catalan
     */
    getStatusText(status: AnalysisStatus): string {
        switch (status) {
            case AnalysisStatus.COMPLETED:
                return 'Completat';
            case AnalysisStatus.PROCESSING:
                return 'Processant';
            case AnalysisStatus.PENDING:
                return 'Pendent';
            case AnalysisStatus.FAILED:
                return 'Error';
            default:
                return 'Desconegut';
        }
    }

    /**
     * Format date for display
     */
    formatDate(date: Date | string): string {
        const d = typeof date === 'string' ? new Date(date) : date;
        return d.toLocaleDateString('ca-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    /**
     * Refresh the list
     */
    refresh(): void {
        this.loadAnalyses();
    }
}
