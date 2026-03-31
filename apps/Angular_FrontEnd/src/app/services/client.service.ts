// 📦 Import des décorateurs et fonctions d'injection Angular
import { Injectable, inject } from '@angular/core';

// 📦 Import d'Observable pour gérer les réponses asynchrones
import { Observable } from 'rxjs';

// 📦 Import des modèles partagés (interface + DTO + réponse API)
import {
  IClient,              // Interface d'un client (forme d'un objet client)
  CreateClientDto,      // DTO pour créer un client (nom, email, etc.)
  UpdateClientDto,      // DTO pour mettre à jour un client
  IClientStats,         // Interface des statistiques des clients
  ApiResponse           // Format standard de réponse API (succès, message, data)
} from '@mag-admin-fullstack-app/shared-models';

// 📦 Import du service HTTP commun
import { ApiHttpService } from './api-http.service';

// 📌 Marque cette classe comme injectable partout dans l'app (singleton)
@Injectable({
  providedIn: 'root'
})
export class ClientService {
  // 🌐 Endpoint pour les clients
  private endpoint = '/clients';

  // 💉 Injection du service HTTP commun
  private apiHttp = inject(ApiHttpService);

  // 📥 Obtenir la liste complète des clients (GET /api/clients)
  getClients(): Observable<ApiResponse<IClient[]>> {
    return this.apiHttp.get<IClient[]>(this.endpoint);
  }

  // 📥 Obtenir un seul client par son ID (GET /api/clients/:id)
  getClient(id: string): Observable<ApiResponse<IClient>> {
    return this.apiHttp.get<IClient>(`${this.endpoint}/${id}`);
  }

  // ➕ Créer un nouveau client (POST /api/clients)
  createClient(client: CreateClientDto): Observable<ApiResponse<IClient>> {
    return this.apiHttp.post<IClient>(this.endpoint, client);
  }

  // 🔁 Mettre à jour un client existant (PATCH /api/clients/:id)
  updateClient(id: string, client: UpdateClientDto): Observable<ApiResponse<IClient>> {
    return this.apiHttp.patch<IClient>(`${this.endpoint}/${id}`, client);
  }

  // ❌ Supprimer un client (DELETE /api/clients/:id)
  deleteClient(id: string): Observable<ApiResponse<null>> {
    return this.apiHttp.delete<null>(`${this.endpoint}/${id}`);
  }

  // 🔍 Rechercher des clients via une requête (GET /api/clients/search?q=...)
  searchClients(query: string): Observable<ApiResponse<IClient[]>> {
    return this.apiHttp.search<IClient[]>(this.endpoint, query);
  }

  // 📊 Obtenir des statistiques (GET /api/clients/stats)
  getStats(): Observable<ApiResponse<IClientStats>> {
    return this.apiHttp.getStats<IClientStats>(this.endpoint);
  }
}
