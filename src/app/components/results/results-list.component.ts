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

    AnalysisStatus = AnalysisStatus;

    constructor(
        private apiService: ApiService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadAnalyses();
    }

    loadAnalyses(): void {
        this.isLoading = true;
        this.errorMessage = '';

        console.log('🔄 Carregant llista d\'anàlisis (Versió Robusta)...');

        this.apiService.getAnalyses().subscribe({
            next: (response: any) => {
                console.log('📥 RESPOSTA REBUDA:', response);

                // 1. Detecció i correcció automàtica de JSON String (el problema principal)
                let dataToProcess = response;
                if (typeof response === 'string') {
                    try {
                        dataToProcess = JSON.parse(response);
                        console.log('✅ JSON string parsejat correctament');
                    } catch (e) {
                        console.error('❌ Error parsejant JSON:', e);
                    }
                } else if (response.body && typeof response.body === 'string') {
                    try {
                        dataToProcess = JSON.parse(response.body);
                        console.log('✅ Body string parsejat correctament');
                    } catch (e) {
                        console.error('❌ Error parsejant Body:', e);
                    }
                }

                // 2. Extracció de la llista (sigui on sigui)
                let rawList = [];
                if (Array.isArray(dataToProcess)) {
                    rawList = dataToProcess;
                } else if (dataToProcess && Array.isArray(dataToProcess.data)) {
                    rawList = dataToProcess.data;
                } else if (dataToProcess && dataToProcess.success && dataToProcess.data) {
                     // Cas estrany on data no és array però existeix
                     rawList = [dataToProcess.data];
                }

                console.log(`📋 Processant ${rawList.length} elements...`);

                if (rawList.length > 0) {
                    // 3. Mapeig segur de dades
                    this.analyses = rawList.map((item: any) => {
                        return {
                            ...item,
                            id: item.analysisId || item.id || 'sense-id',
                            date: item.timestamp ? new Date(item.timestamp) : (item.date ? new Date(item.date) : new Date()),
                            status: item.status || AnalysisStatus.COMPLETED,
                            fileName: item.fileName || 'Document sense nom'
                        };
                    });
                    
                    // Ordenar per data
                    this.analyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                } else {
                    console.log('⚠️ La llista està buida (o no s\'ha trobat l\'array)');
                }
                
                // IMPORTANT: Sempre treiem el loading, passi el que passi
                this.isLoading = false;
            },
            error: (error) => {
                console.error('❌ Error fatal carregant:', error);
                this.errorMessage = 'Error connectant amb el servidor.';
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