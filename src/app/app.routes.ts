import { Routes } from '@angular/router';
import { UploadComponent } from './components/upload/upload.component';
import { ResultsListComponent } from './components/results/results-list.component';
import { DetailViewComponent } from './components/results/detail-view.component';

export const routes: Routes = [
    { path: '', component: UploadComponent },
    { path: 'results', component: ResultsListComponent },
    { path: 'results/:id', component: DetailViewComponent },
    { path: '**', redirectTo: '' }
];
