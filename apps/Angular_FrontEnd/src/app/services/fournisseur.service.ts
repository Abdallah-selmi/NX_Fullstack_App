// 📦 Import des décorateurs et fonctions d'injection Angular
import { Injectable, inject } from '@angular/core';

// 📦 Import du module HTTP d'Angular pour faire des appels à une API
import { HttpClient } from '@angular/common/http';

// 📦 Import d'Observable pour gérer les réponses asynchrones
import { Observable } from 'rxjs';

// 📦 Import des modèles partagés (interface + DTO + réponse API)
import {
  IFournisseur,              // Interface d’un fournisseur (forme d’un objet fournisseur)
  CreateFournisseurDto,      // DTO pour créer un fournisseur (nom, email, etc.)
  UpdateFournisseurDto,      // DTO pour mettre à jour un fournisseur
  IFournisseurStats,         // Interface des statistiques des fournisseurs
  ApiResponse           // Format standard de réponse API (succès, message, data)
} from '@mag-admin-fullstack-app/shared-models';

// 📌 Marque cette classe comme injectable partout dans l'app (singleton)
@Injectable({
  providedIn: 'root'
})
export class FournisseurService {
  // 🌐 URL de base pour accéder à l’API des fournisseurs
  private apiUrl = 'http://localhost:3000/api/fournisseurs';

  // 💉 Injection du service HttpClient (nouvelle méthode inject() de Angular)
  private http = inject(HttpClient);

  // 📥 Obtenir la liste complète des fournisseurs (GET /api/fournisseurs)
  getFournisseurs(): Observable<ApiResponse<IFournisseur[]>> {
    return this.http.get<ApiResponse<IFournisseur[]>>(this.apiUrl);
  }

  // 📥 Obtenir un seul fournisseur par son ID (GET /api/fournisseurs/:id)
  getFournisseur(id: string): Observable<ApiResponse<IFournisseur>> {
    return this.http.get<ApiResponse<IFournisseur>>(`${this.apiUrl}/${id}`);
  }

  // ➕ Créer un nouveau fournisseur (POST /api/fournisseurs)
  createFournisseur(fournisseur: CreateFournisseurDto): Observable<ApiResponse<IFournisseur>> {
    return this.http.post<ApiResponse<IFournisseur>>(this.apiUrl, fournisseur);
  }

  // 🔁 Mettre à jour un fournisseur existant (PATCH /api/fournisseurs/:id)
  updateFournisseur(id: string, fournisseur: UpdateFournisseurDto): Observable<ApiResponse<IFournisseur>> {
    return this.http.patch<ApiResponse<IFournisseur>>(`${this.apiUrl}/${id}`, fournisseur);
  }

  // ❌ Supprimer un fournisseur (DELETE /api/fournisseurs/:id)
  deleteFournisseur(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  // 🔍 Rechercher des fournisseurs via une requête (GET /api/fournisseurs/search?q=...)
  searchFournisseurs(query: string): Observable<ApiResponse<IFournisseur[]>> {
    return this.http.get<ApiResponse<IFournisseur[]>>(`${this.apiUrl}/search?q=${query}`);
  }

  // 📊 Obtenir des statistiques (GET /api/fournisseurs/stats)
  getStats(): Observable<ApiResponse<IFournisseurStats>> {
    return this.http.get<ApiResponse<IFournisseurStats>>(`${this.apiUrl}/stats`);
  }
}
