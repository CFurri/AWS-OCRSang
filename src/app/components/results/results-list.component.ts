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

    constructor(private apiService: ApiService, private router: Router) { }

    ngOnInit(): void { this.loadAnalyses(); }

    loadAnalyses(): void {
        this.isLoading = true;
        this.errorMessage = '';
        console.log('🔄 Carregant llista (Versió Robusta)...');

        this.apiService.getAnalyses().subscribe({
            next: (response: any) => {
                console.log('📥 RESPOSTA REBUDA:', response);

                // 1. Detecció i correcció automàtica de JSON String
                let dataToProcess = response;
                if (typeof response === 'string') {
                    try { dataToProcess = JSON.parse(response); } 
                    catch (e) { console.error('❌ Error parsejant JSON:', e); }
                } else if (response.body && typeof response.body === 'string') {
                    try { dataToProcess = JSON.parse(response.body); } 
                    catch (e) { console.error('❌ Error parsejant Body:', e); }
                }

                // 2. Extracció de la llista
                let rawList = [];
                if (Array.isArray(dataToProcess)) rawList = dataToProcess;
                else if (dataToProcess?.data && Array.isArray(dataToProcess.data)) rawList = dataToProcess.data;
                else if (dataToProcess?.success && dataToProcess.data) rawList = [dataToProcess.data];

                console.log(`📋 Processant ${rawList.length} elements...`);

                if (rawList.length > 0) {
                    this.analyses = rawList.map((item: any) => ({
                        ...item,
                        id: item.analysisId || item.id || 'sense-id',
                        date: item.timestamp ? new Date(item.timestamp) : (item.date ? new Date(item.date) : new Date()),
                        status: item.status || AnalysisStatus.COMPLETED,
                        fileName: item.fileName || 'Document sense nom'
                    }));
                    this.analyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                }
                this.isLoading = false;
            },
            error: (error) => {
                console.error('❌ Error fatal:', error);
                this.errorMessage = 'Error connectant amb el servidor.';
                this.isLoading = false;
            }
        });
    }

    // Mètodes auxiliars
    viewDetail(id: string): void { this.router.navigate(['/results', id]); }
    getStatusClass(status: string): string {
        return (status === 'COMPLETED' || status === 'completed') 
            ? 'bg-success-light text-success-dark border-success-DEFAULT' 
            : 'bg-gray-100 text-gray-700 border-gray-300';
    }
    getStatusText(status: string): string { return status; }
    formatDate(date: any): string {
        try { return new Date(date).toLocaleDateString(); } catch { return '-'; }
    }
    refresh(): void { this.loadAnalyses(); }
}