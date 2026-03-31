// 📦 Import des décorateurs et fonctions d'injection Angular
import { Injectable, inject } from '@angular/core';

// 📦 Import du module HTTP d'Angular pour faire des appels à une API
import { HttpClient } from '@angular/common/http';

// 📦 Import d'Observable pour gérer les réponses asynchrones
import { Observable } from 'rxjs';

// 📦 Import des modèles partagés (interface + DTO + réponse API)
import {
  IFamilleArticle,                    // Interface d'une famille d'article
  CreateFamilleArticleDto,            // DTO pour créer une famille d'article
  UpdateFamilleArticleDto,            // DTO pour mettre à jour une famille d'article
  IFamilleArticleStats,               // Interface des statistiques des familles d'articles
  ApiResponse                         // Format standard de réponse API (succès, message, data)
} from '@mag-admin-fullstack-app/shared-models';

// 📌 Marque cette classe comme injectable partout dans l'app (singleton)
@Injectable({
  providedIn: 'root'
})
export class FamilleArticleService {
  // 🌐 URL de base pour accéder à l'API des familles d'articles
  private apiUrl = 'http://localhost:3000/api/famille-article';

  // 💉 Injection du service HttpClient (nouvelle méthode inject() de Angular)
  private http = inject(HttpClient);

  // 📥 Obtenir la liste complète des familles d'articles (GET /api/famille-article)
  getFamilleArticleList(): Observable<ApiResponse<IFamilleArticle[]>> {
    return this.http.get<ApiResponse<IFamilleArticle[]>>(this.apiUrl);
  }

  // 📥 Obtenir une seule famille d'article par son ID (GET /api/famille-article/:id)
  getFamilleArticle(id: string): Observable<ApiResponse<IFamilleArticle>> {
    return this.http.get<ApiResponse<IFamilleArticle>>(`${this.apiUrl}/${id}`);
  }

  // ➕ Créer une nouvelle famille d'article (POST /api/famille-article)
  createFamilleArticle(familleArticle: CreateFamilleArticleDto): Observable<ApiResponse<IFamilleArticle>> {
    return this.http.post<ApiResponse<IFamilleArticle>>(this.apiUrl, familleArticle);
  }

  // 🔁 Mettre à jour une famille d'article existante (PATCH /api/famille-article/:id)
  updateFamilleArticle(id: string, familleArticle: UpdateFamilleArticleDto): Observable<ApiResponse<IFamilleArticle>> {
    return this.http.patch<ApiResponse<IFamilleArticle>>(`${this.apiUrl}/${id}`, familleArticle);
  }

  // ❌ Supprimer une famille d'article (DELETE /api/famille-article/:id)
  deleteFamilleArticle(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  // 🔍 Rechercher des familles d'articles via une requête (GET /api/famille-article/search?q=...)
  searchFamilleArticle(query: string): Observable<ApiResponse<IFamilleArticle[]>> {
    return this.http.get<ApiResponse<IFamilleArticle[]>>(`${this.apiUrl}/search?q=${query}`);
  }

  // 📊 Obtenir des statistiques (GET /api/famille-article/stats)
  getStats(): Observable<ApiResponse<IFamilleArticleStats>> {
    return this.http.get<ApiResponse<IFamilleArticleStats>>(`${this.apiUrl}/stats`);
  }
} 