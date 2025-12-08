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
                    // CORRECCIÓ: Mapegem (traduïm) les dades del Backend al Frontend
                    this.analyses = (response.data as any[]).map(item => ({
                        ...item,
                        // El backend envia 'analysisId', nosaltres volem 'id'
                        id: item.analysisId || item.id,
                        // El backend envia 'timestamp' (número), nosaltres volem 'date' (Date object)
                        date: item.timestamp ? new Date(item.timestamp) : (item.date ? new Date(item.date) : new Date()),
                        // Assegurem que l'estat sigui compatible
                        status: item.status || AnalysisStatus.COMPLETED
                    }));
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
                fileName: 'demo-analisis.jpg',
                summary: 'Dades de demostració (API no connectada)'
            }
        ];
        this.isLoading = false;
    }

    viewDetail(id: string): void {
        this.router.navigate(['/results', id]);
    }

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
            default: // Per si arriba "COMPLETED" en majúscules o un altre string
                if (status === 'COMPLETED') return 'bg-success-light text-success-dark border-success-DEFAULT';
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    }

    getStatusText(status: AnalysisStatus): string {
        switch (status) {
            case AnalysisStatus.COMPLETED: return 'Completat';
            case AnalysisStatus.PROCESSING: return 'Processant';
            case AnalysisStatus.PENDING: return 'Pendent';
            case AnalysisStatus.FAILED: return 'Error';
            default: return status || 'Desconegut';
        }
    }

    formatDate(date: Date | string | number): string {
        if (!date) return 'Data desconeguda';
        // Assegurem que sigui un objecte Date vàlid
        const d = new Date(date);
        // Comprovem si la data és vàlida
        if (isNaN(d.getTime())) return 'Data invàlida';
        
        return d.toLocaleDateString('ca-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    refresh(): void {
        this.loadAnalyses();
    }
}