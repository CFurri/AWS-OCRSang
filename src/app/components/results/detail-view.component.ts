import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
        private router: Router,
        private apiService: ApiService
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadAnalysis(id);
        } else {
            this.errorMessage = 'ID d\'anàlisi no vàlid';
            this.isLoading = false;
        }
    }

    /**
     * Load analysis details from API
     */
    loadAnalysis(id: string): void {
        this.isLoading = true;
        this.errorMessage = '';

        this.apiService.getAnalysisById(id).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.analysis = response.data;
                } else {
                    this.errorMessage = response.error || 'Error carregant l\'anàlisi';
                }
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading analysis:', error);
                this.errorMessage = 'Error connecting with the server';

                // Load mock data for demonstration
                this.loadMockData(id);
            }
        });
    }

    /**
     * Load mock data for demonstration
     */
    private loadMockData(id: string): void {
        this.analysis = {
            id: id,
            date: new Date('2024-12-01'),
            status: AnalysisStatus.COMPLETED,
            fileName: 'analisi-sang-01.jpg',
            summary: 'Anàlisi completa de sang - Desembre 2024',
            extractedText: `LABORATORI CLÍNIC
Pacient: [NOM DEL PACIENT]
Data: 01/12/2024

HEMOGRAMA COMPLET:
- Hemoglobina: 14.5 g/dL (Normal: 12-16)
- Hematòcrit: 42% (Normal: 36-46%)
- Leucòcits: 7,200/μL (Normal: 4,000-11,000)
- Plaquetes: 245,000/μL (Normal: 150,000-400,000)

BIOQUÍMICA:
- Glucosa: 92 mg/dL (Normal: 70-100)
- Colesterol total: 185 mg/dL (Desitjable: < 200)
- HDL: 58 mg/dL (Normal: > 40)
- LDL: 110 mg/dL (Òptim: < 100)
- Triglicèrids: 85 mg/dL (Normal: < 150)
- Creatinina: 0.9 mg/dL (Normal: 0.6-1.2)
- ALT (GPT): 28 U/L (Normal: < 40)
- AST (GOT): 24 U/L (Normal: < 40)`,
            aiConclusions: `CONCLUSIONS DE LA IA:

✅ RESULTATS GENERALS: Dins dels valors normals

ANÀLISI DETALLADA:

1. HEMOGRAMA:
   - Tots els paràmetres dins del rang normal
   - Bona funció de la medul·la òssia
   - No hi ha signes d'anèmia ni infecció

2. METABOLISME:
   - Glucosa en rangoptim (risc diabètic baix)
   - Funció renal normal (creatinina adequada)
   - Funció hepàtica excel·lent (enzims normals)

3. PERFIL LIPÍDIC:
   - Colesterol total adequat
   - HDL (colesterol bo) en nivell protector
   - LDL lleugerament elevat però acceptable
   - Triglicèrids excel·lents

RECOMANACIONS:
• Mantenir una dieta equilibrada
• Continuar amb l'activitat física regular
• Considerar augmentar el consum d'omega-3 per millorar els nivells d'LDL
• Repetir anàlisi en 6-12 mesos per seguiment rutinari

⚠️ NOTA: Aquesta anàlisi és generada per IA i no substitueix el diagnòstic mèdic professional. Consulta amb el teu metge per una interpretació completa.`
        };
        this.isLoading = false;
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
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Print the analysis
     */
    print(): void {
        window.print();
    }

    /**
     * Go back to results list
     */
    goBack(): void {
        this.router.navigate(['/results']);
    }
}
