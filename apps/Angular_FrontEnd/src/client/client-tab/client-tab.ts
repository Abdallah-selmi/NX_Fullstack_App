// 🔽 Importation des modules nécessaires depuis Angular
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';             // Fournit les directives Angular de base comme *ngIf, *ngFor
import { FormsModule } from '@angular/forms';               // Permet l'utilisation de [(ngModel)] pour les formulaires
import { ActivatedRoute } from '@angular/router';

// 🔽 Importation du composant enfant pour créer/modifier un client
import { CreatClient } from '../Creat-client/creat-client';

// 🔽 Service pour interagir avec l'API des clients
import { ClientService } from '../../app/services/client.service';

// 🔽 Interfaces et modèles partagés
import { IClient, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-client-tab',                               // 🏷️ Sélecteur utilisé dans le HTML
  imports: [CommonModule, FormsModule, CreatClient],        // 📦 Modules importés dans ce composant
  templateUrl: './client-tab.html',                         // 🔗 Fichier HTML lié à ce composant
  styleUrl: './client-tab.css',                             // 🎨 Fichier CSS lié à ce composant
})
export class ClientTab implements OnInit {
  // 🔢 Liste des clients
  clients: IClient[] = [];

  // ⏳ Indicateur de chargement
  loading = false;

  // 📋 Contrôle de l'affichage du formulaire modal
  showForm = false;

  // ✏️ Client sélectionné pour modification
  selectedClient?: IClient;

  // 🔍 Texte de recherche
  searchQuery = '';

  // ⚠️ Message d'erreur éventuel
  errorMessage = '';

  // 💉 Injection du service client avec la nouvelle méthode `inject()`
  clientService = inject(ClientService);
  private route = inject(ActivatedRoute);

  // 🔁 Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit() {
    this.loadClients(); // 📦 Charger les clients depuis l'API
    
    // Vérifier si on doit ouvrir directement le formulaire de création
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.onAddClient();
      }
    });
  }

  /**
   * 🔄 Méthode utilitaire pour centraliser le traitement des réponses API
   * @param response - Réponse retournée par l'API
   * @param onSuccess - Fonction callback à appeler si succès
   */
  private handleApiResponse<T>(response: ApiResponse<T>, onSuccess: (data: T) => void) {
    if (response && response.success) {
      onSuccess(response.data as T);          // ✅ Succès → exécuter la fonction avec les données
      this.errorMessage = '';                 // 🔄 Réinitialiser le message d'erreur
    } else {
      this.errorMessage = response?.message || 'Erreur inconnue';  // ❌ Afficher l'erreur retournée
    }
    this.loading = false;                     // ⏳ Fin du chargement
  }

  /**
   * 📥 Charger la liste des clients depuis le serveur
   */
  loadClients() {
    this.loading = true;                      // ✅ Affiche le spinner
    this.errorMessage = '';                   // 🔄 Réinitialise les erreurs
    this.clientService.getClients().subscribe({
      next: (response: ApiResponse<IClient[]>) => {
        // 📬 Réponse reçue → traitée avec handleApiResponse
        this.handleApiResponse(response, (data) => (this.clients = data ?? []));
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des clients'; // ⚠️ Erreur API
        this.loading = false;
        console.error('Erreur chargement clients:', error); // 🐞 Log console
      }
    });
  }

  /**
   * ➕ Afficher le formulaire de création de client
   */
  onAddClient() {
    this.selectedClient = undefined;  // Aucune édition, donc création
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✏️ Modifier un client existant
   * @param client - client à modifier
   */
  onEditClient(client: IClient) {
    this.selectedClient = client;     // Définir le client à modifier
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✅ Callback après enregistrement du client (création ou édition)
   */
  onClientSaved() {
    this.showForm = false;            // Fermer la modale
    this.loadClients();               // Recharger les clients à jour
  }

  /**
   * ❌ Annuler la création/modification
   */
  onCancelForm() {
    this.showForm = false;
    this.selectedClient = undefined;
  }

  /**
   * 🗑️ Supprimer un client
   * @param client - client à supprimer
   */
  onDeleteClient(client: IClient) {
    if (!client._id) return;          // 🛑 Sécurité : pas d'ID = on ne fait rien
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${client.nom} ${client.prenom} ?`)) {
      this.clientService.deleteClient(client._id).subscribe({
        next: (response: ApiResponse<null>) => {
          this.handleApiResponse(response, () => this.loadClients()); // Recharger après suppression
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la suppression du client';
          console.error('Erreur suppression client:', error);
        }
      });
    }
  }

  /**
   * 🔍 Lancer la recherche de clients
   */
  onSearch() {
    if (this.searchQuery.trim()) {
      this.loading = true;
      this.clientService.searchClients(this.searchQuery).subscribe({
        next: (response: ApiResponse<IClient[]>) => {
          this.handleApiResponse(response, (data) => (this.clients = data ?? []));
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la recherche';
          this.loading = false;
          console.error('Erreur recherche:', error);
        }
      });
    } else {
      this.loadClients(); // Si rien dans le champ → on recharge tout
    }
  }

  /**
   * 🧹 Réinitialiser la recherche
   */
  onClearSearch() {
    this.searchQuery = '';
    this.loadClients(); // Recharger tous les clients
  }
}
