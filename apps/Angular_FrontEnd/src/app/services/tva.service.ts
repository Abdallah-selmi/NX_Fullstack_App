// 📦 Import des décorateurs et fonctions d'injection Angular
import { Injectable, inject } from '@angular/core';

// 📦 Import du module HTTP d'Angular pour faire des appels à une API
import { HttpClient } from '@angular/common/http';

// 📦 Import d'Observable pour gérer les réponses asynchrones
import { Observable } from 'rxjs';

// 📦 Import des modèles partagés (interface + DTO + réponse API)
import {
  ITva,                    // Interface d'une TVA (forme d'un objet TVA)
  CreateTvaDto,            // DTO pour créer une TVA (nom, taux, etc.)
  UpdateTvaDto,            // DTO pour mettre à jour une TVA
  ITvaStats,               // Interface des statistiques des TVA
  ApiResponse               // Format standard de réponse API (succès, message, data)
} from '@mag-admin-fullstack-app/shared-models';

// 📌 Marque cette classe comme injectable partout dans l'app (singleton)
@Injectable({
  providedIn: 'root'
})
export class TvaService {
  // 🌐 URL de base pour accéder à l'API des TVA
  private apiUrl = 'http://localhost:3000/api/tva';

  // 💉 Injection du service HttpClient (nouvelle méthode inject() de Angular)
  private http = inject(HttpClient);

  // 📥 Obtenir la liste complète des TVA (GET /api/tva)
  getTvaList(): Observable<ApiResponse<ITva[]>> {
    return this.http.get<ApiResponse<ITva[]>>(this.apiUrl);
  }

  // 📥 Obtenir une seule TVA par son ID (GET /api/tva/:id)
  getTva(id: string): Observable<ApiResponse<ITva>> {
    return this.http.get<ApiResponse<ITva>>(`${this.apiUrl}/${id}`);
  }

  // ➕ Créer une nouvelle TVA (POST /api/tva)
  createTva(tva: CreateTvaDto): Observable<ApiResponse<ITva>> {
    return this.http.post<ApiResponse<ITva>>(this.apiUrl, tva);
  }

  // 🔁 Mettre à jour une TVA existante (PATCH /api/tva/:id)
  updateTva(id: string, tva: UpdateTvaDto): Observable<ApiResponse<ITva>> {
    return this.http.patch<ApiResponse<ITva>>(`${this.apiUrl}/${id}`, tva);
  }

  // ❌ Supprimer une TVA (DELETE /api/tva/:id)
  deleteTva(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  // 📊 Obtenir des statistiques (GET /api/tva/stats)
  getStats(): Observable<ApiResponse<ITvaStats>> {
    return this.http.get<ApiResponse<ITvaStats>>(`${this.apiUrl}/stats`);
  }
} 