// 📦 Import des décorateurs et fonctions d'injection Angular
import { Injectable, inject } from '@angular/core';

// 📦 Import du module HTTP d'Angular pour faire des appels à une API
import { HttpClient, HttpParams } from '@angular/common/http';

// 📦 Import d'Observable pour gérer les réponses asynchrones
import { Observable } from 'rxjs';

// 📦 Import du format standard de réponse API
import { ApiResponse } from '@mag-admin-fullstack-app/shared-models';

// 📌 Marque cette classe comme injectable partout dans l'app (singleton)
@Injectable({
  providedIn: 'root'
})
export class ApiHttpService {
  // 🌐 URL de base pour accéder à l'API
  private baseUrl = 'http://localhost:3000/api';

  // 💉 Injection du service HttpClient (nouvelle méthode inject() de Angular)
  private httpClient = inject(HttpClient);

  // 📥 Méthode générique pour les requêtes GET
  get<T>(endpoint: string, params?: Record<string, string>): Observable<ApiResponse<T>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.httpClient.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, { params: httpParams });
  }

  // ➕ Méthode générique pour les requêtes POST
  post<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.httpClient.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data);
  }

  // 🔁 Méthode générique pour les requêtes PATCH
  patch<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.httpClient.patch<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data);
  }

  // ❌ Méthode générique pour les requêtes DELETE
  delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.httpClient.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`);
  }

  // 🔍 Méthode générique pour les requêtes PUT
  put<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.httpClient.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data);
  }

  // 📊 Méthode pour obtenir des statistiques
  getStats<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.get<T>(`${endpoint}/stats`);
  }

  // 🔍 Méthode pour rechercher
  search<T>(endpoint: string, query: string): Observable<ApiResponse<T>> {
    return this.get<T>(`${endpoint}/search`, { q: query });
  }
} 