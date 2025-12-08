import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
        private router: Router,
        private cdr: ChangeDetectorRef 
    ) { }

    ngOnInit(): void {
        this.loadAnalyses();
    }

    loadAnalyses(): void {
        this.isLoading = true;
        this.errorMessage = '';

        console.log('🔄 Iniciant càrrega...');

        this.apiService.getAnalyses().subscribe({
            next: (response: any) => {
                console.log('📥 DADES CRUDES REBUDES:', response);

                let dataToProcess = response;
                if (typeof response === 'string') {
                    try {
                        dataToProcess = JSON.parse(response);
                        console.log('Yz JSON Parsejat:', dataToProcess);
                    } catch (e) {
                        console.error('Error parsejant:', e);
                    }
                }

                if (dataToProcess && (dataToProcess.success || dataToProcess.data)) {
                    
                    const rawList = Array.isArray(dataToProcess.data) ? dataToProcess.data : 
                                   (Array.isArray(dataToProcess) ? dataToProcess : []);

                    this.analyses = rawList.map((item: any) => ({
                        ...item,
                        id: item.analysisId || item.id || 'sense-id',
                        date: item.timestamp ? new Date(item.timestamp) : (item.date ? new Date(item.date) : new Date()),
                        status: item.status || AnalysisStatus.COMPLETED,
                        fileName: item.fileName || 'Document'
                    }));

                    // Ordenar
                    this.analyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                    
                    console.log('✅ Dades processades i assignades:', this.analyses);
                
                } else {
                    console.error('Format incorrecte:', dataToProcess);
                    this.errorMessage = 'Format de dades incorrecte';
                }
                
                this.isLoading = false;
                this.cdr.detectChanges(); // <--- FORCEM L'ACTUALITZACIÓ DE LA VISTA
            },
            error: (error) => {
                console.error('❌ Error API:', error);
                this.errorMessage = 'Error de connexió';
                this.isLoading = false;
                this.cdr.detectChanges(); // <--- També aquí per treure el spinner
            }
        });
    }

    // --- Helpers ---
    viewDetail(id: string): void { this.router.navigate(['/results', id]); }
    getStatusClass(status: string): string {
        return (status === 'COMPLETED' || status === 'completed') 
            ? 'bg-success-light text-success-dark border-success-DEFAULT' 
            : 'bg-gray-100 text-gray-700 border-gray-300';
    }
    getStatusText(status: string): string { return status; }
    formatDate(date: any): string {
        try { return new Date(date).toLocaleDateString('ca-ES'); } catch { return '-'; }
    }
    refresh(): void { this.loadAnalyses(); }
}