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
     * Load all analyses from the API with Robust Error Handling
     */
    loadAnalyses(): void {
        this.isLoading = true;
        this.errorMessage = '';

        console.log('🔄 Carregant llista d\'anàlisis...');

        this.apiService.getAnalyses().subscribe({
            next: (response: any) => {
                console.log('📥 Resposta rebuda (Raw):', response);

                // 1. INTENTAR PARSEJAR SI ÉS UN STRING (Problema API Gateway Proxy)
                let dataToProcess = response;
                if (typeof response === 'string') {
                    try {
                        dataToProcess = JSON.parse(response);
                        console.log('Hz JSON parsejat:', dataToProcess);
                    } catch (e) {
                        console.error('Error parsejant JSON:', e);
                    }
                } else if (response.body && typeof response.body === 'string') {
                    try {
                        dataToProcess = JSON.parse(response.body);
                        console.log('Hz Body parsejat:', dataToProcess);
                    } catch (e) {
                        console.error('Error parsejant Body:', e);
                    }
                }

                // 2. VERIFICAR QUE TENIM DADES
                if (dataToProcess && (dataToProcess.success || Array.isArray(dataToProcess.data) || Array.isArray(dataToProcess))) {
                    
                    const rawList = Array.isArray(dataToProcess) ? dataToProcess : (dataToProcess.data || []);
                    
                    console.log('📋 Processant llista de', rawList.length, 'elements');

                    // 3. MAPEGEM (TRADUÏM) LES DADES
                    this.analyses = rawList.map((item: any) => {
                        // Protecció contra dates invàlides
                        let finalDate = new Date();
                        if (item.timestamp) finalDate = new Date(Number(item.timestamp));
                        else if (item.date) finalDate = new Date(item.date);

                        return {
                            ...item,
                            // El backend envia 'analysisId', nosaltres volem 'id'
                            id: item.analysisId || item.id || 'sense-id',
                            // Data convertida
                            date: finalDate,
                            // Estat compatible
                            status: item.status || AnalysisStatus.COMPLETED,
                            // Assegurem que fileName existeix
                            fileName: item.fileName || 'Document sense nom'
                        };
                    });
                    
                    // Ordenem per data (més recent primer)
                    this.analyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                } else {
                    console.error('⚠️ Format de resposta inesperat:', dataToProcess);
                    this.errorMessage = 'Format de dades incorrecte rebut del servidor.';
                }
                
                this.isLoading = false;
            },
            error: (error) => {
                console.error('❌ Error carregant anàlisis:', error);
                this.errorMessage = 'Error connectant amb el servidor. Revisa la consola.';
                this.isLoading = false;
            }
        });
    }

    /**
     * Load mock data (for demonstration when API is not available)
     */
    private loadMockData(): void {
        this.analyses = [
            {
                id: 'mock-1',
                date: new Date(),
                status: AnalysisStatus.COMPLETED,
                fileName: 'demo.jpg',
                summary: 'Dades de demostració (Error de connexió)'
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
            default:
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

    formatDate(date: any): string {
        if (!date) return '-';
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'Data invàlida';
            return d.toLocaleDateString('ca-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return 'Error data';
        }
    }

    refresh(): void {
        this.loadAnalyses();
    }
}