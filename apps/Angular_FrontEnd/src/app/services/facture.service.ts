import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiHttpService } from './api-http.service';
import { 
  ApiResponse, 
  IFacture, 
  ILigneFacture, 
  CreateFactureDto, 
  UpdateFactureDto,
  IFactureStats 
} from '@mag-admin-fullstack-app/shared-models';

@Injectable({
  providedIn: 'root'
})
export class FactureService {
  private endpoint = '/factures';
  private apiHttp = inject(ApiHttpService);

  // Obtenir toutes les factures
  getFactures(): Observable<ApiResponse<IFacture[]>> {
    return this.apiHttp.get<IFacture[]>(this.endpoint);
  }

  // Obtenir les statistiques des factures
  getFactureStats(): Observable<ApiResponse<IFactureStats>> {
    return this.apiHttp.get<IFactureStats>(`${this.endpoint}/stats`);
  }

  // Obtenir une facture par ID
  getFacture(id: string): Observable<ApiResponse<IFacture>> {
    return this.apiHttp.get<IFacture>(`${this.endpoint}/${id}`);
  }

  // Créer une nouvelle facture
  createFacture(facture: CreateFactureDto): Observable<ApiResponse<IFacture>> {
    return this.apiHttp.post<IFacture>(this.endpoint, facture);
  }

  // Mettre à jour une facture
  updateFacture(id: string, facture: UpdateFactureDto): Observable<ApiResponse<IFacture>> {
    return this.apiHttp.patch<IFacture>(`${this.endpoint}/${id}`, facture);
  }

  // Supprimer une facture
  deleteFacture(id: string): Observable<ApiResponse<null>> {
    return this.apiHttp.delete<null>(`${this.endpoint}/${id}`);
  }

  // Rechercher des factures
  searchFactures(query: string): Observable<ApiResponse<IFacture[]>> {
    return this.apiHttp.search<IFacture[]>(this.endpoint, query);
  }

  // Filtrer les factures par statut
  filterFacturesByStatus(status: string): Observable<ApiResponse<IFacture[]>> {
    return this.apiHttp.get<IFacture[]>(`${this.endpoint}/filter?status=${status}`);
  }

  // Filtrer les factures par période
  filterFacturesByPeriod(period: string): Observable<ApiResponse<IFacture[]>> {
    return this.apiHttp.get<IFacture[]>(`${this.endpoint}/filter?period=${period}`);
  }

  // Obtenir les statistiques des factures
  getStats(): Observable<ApiResponse<IFactureStats>> {
    return this.apiHttp.getStats<IFactureStats>(this.endpoint);
  }

  // Changer le statut d'une facture
  changeStatus(id: string, status: string): Observable<ApiResponse<IFacture>> {
    return this.apiHttp.patch<IFacture>(`${this.endpoint}/${id}/status`, { status });
  }

  // Générer un numéro de facture automatique
  generateNumeroFacture(): Observable<ApiResponse<{ numero: string }>> {
    return this.apiHttp.get<{ numero: string }>(`${this.endpoint}/generate-numero`);
  }

  // Exporter les factures en PDF
  exportToPdf(id: string): Observable<ApiResponse<{ url: string }>> {
    return this.apiHttp.get<{ url: string }>(`${this.endpoint}/${id}/pdf`);
  }

  // Exporter les factures en Excel
  exportToExcel(filters?: any): Observable<ApiResponse<{ url: string }>> {
    const params = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return this.apiHttp.get<{ url: string }>(`${this.endpoint}/export-excel${params}`);
  }
} 