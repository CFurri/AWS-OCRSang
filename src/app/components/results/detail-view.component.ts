import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router'; // <--- Assegura't que Router està importat
import { ApiService } from '../../services/api.service';
import { Analysis, AnalysisStatus } from '../../models/analysis.interface';

@Component({
    selector: 'app-detail-view',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './detail-view.component.html',
    styleUrls: ['./detail-view.component.css']
})
export class DetailViewComponent implements OnInit {
    analysis: Analysis | null = null;
    isLoading = true;
    errorMessage = '';
    
    AnalysisStatus = AnalysisStatus;

    constructor(
        private route: ActivatedRoute,
        private router: Router, // <--- HEM AFEGIT EL ROUTER AQUÍ
        private apiService: ApiService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadAnalysisDetails(id);
        } else {
            this.errorMessage = 'Identificador d\'anàlisi no trobat.';
            this.isLoading = false;
        }
    }

    loadAnalysisDetails(id: string): void {
        this.isLoading = true;
        this.errorMessage = '';
        console.log('🔄 Carregant detalls per ID:', id);

        this.apiService.getAnalysisById(id).subscribe({
            next: (response: any) => {
                console.log('📥 DETALL REBUT (Raw):', response);

                // 1. Detecció i correcció automàtica de JSON String
                let dataToProcess = response;
                if (typeof response === 'string') {
                    try {
                        dataToProcess = JSON.parse(response);
                        console.log('✅ JSON detall parsejat:', dataToProcess);
                    } catch (e) {
                        console.error('❌ Error parsejant detall:', e);
                    }
                } else if (response.body && typeof response.body === 'string') {
                    try {
                        dataToProcess = JSON.parse(response.body);
                    } catch (e) { console.error('Error body:', e); }
                }

                // 2. Extreure l'objecte de dades
                let item: any = null;
                
                if (dataToProcess && dataToProcess.analysisId) {
                    item = dataToProcess;
                } else if (dataToProcess && dataToProcess.data) {
                    item = Array.isArray(dataToProcess.data) ? dataToProcess.data[0] : dataToProcess.data;
                } else if (Array.isArray(dataToProcess) && dataToProcess.length > 0) {
                    item = dataToProcess[0];
                }

                if (item) {
                    // 3. Mapeig de dades
                    this.analysis = {
                        ...item,
                        id: item.analysisId || item.id || id,
                        date: item.timestamp ? new Date(item.timestamp) : (item.date ? new Date(item.date) : new Date()),
                        status: item.status || AnalysisStatus.COMPLETED,
                        fileName: item.fileName || 'Sense nom',
                        summary: item.summary || 'Resum no disponible.',
                        aiConclusions: item.aiConclusions || item.summary || 'Anàlisi completada.'
                    };
                    console.log('✅ Detall processat:', this.analysis);
                } else {
                    console.error('⚠️ Dades buides o format desconegut:', dataToProcess);
                    this.errorMessage = 'No s\'ha trobat la informació d\'aquesta anàlisi.';
                }

                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('❌ Error carregant detall:', error);
                this.errorMessage = 'Error connectant amb el servidor.';
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    // --- FUNCIONS QUE FALTAVEN I DONAVEN ERROR ---

    goBack(): void {
        this.router.navigate(['/results']);
    }

    print(): void {
        window.print();
    }

    // ---------------------------------------------

    formatDate(date: any): string {
        try { return new Date(date).toLocaleString('ca-ES'); } catch { return '-'; }
    }

    getStatusClass(status: string): string {
        return (status === 'COMPLETED' || status === 'completed') 
            ? 'bg-success-light text-success-dark border-success-DEFAULT' 
            : 'bg-gray-100 text-gray-700 border-gray-300';
    }

    getStatusText(status: string): string { return status; }
}