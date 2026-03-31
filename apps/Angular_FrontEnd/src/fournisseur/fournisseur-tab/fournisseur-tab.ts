// 🔽 Importation des modules nécessaires depuis Angular
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';             // Fournit les directives Angular de base comme *ngIf, *ngFor
import { FormsModule } from '@angular/forms';               // Permet l'utilisation de [(ngModel)] pour les formulaires
import { ActivatedRoute } from '@angular/router';

// 🔽 Importation du composant enfant pour créer/modifier un fournisseur
import { CreatFournisseur } from '../Creat-fournisseur/creat-fournisseur';

// 🔽 Service pour interagir avec l'API des fournisseurs
import { FournisseurService } from '../../app/services/fournisseur.service';

// 🔽 Interfaces et modèles partagés
import { IFournisseur, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-fournisseur-tab',                               // 🏷️ Sélecteur utilisé dans le HTML
  imports: [CommonModule, FormsModule, CreatFournisseur],        // 📦 Modules importés dans ce composant
  templateUrl: './fournisseur-tab.html',                         // 🔗 Fichier HTML lié à ce composant
  styleUrl: './fournisseur-tab.css',                             // 🎨 Fichier CSS lié à ce composant
})
export class FournisseurTab implements OnInit {
  // 🔢 Liste des fournisseurs
  fournisseurs: IFournisseur[] = [];

  // ⏳ Indicateur de chargement
  loading = false;

  // 📋 Contrôle de l'affichage du formulaire modal
  showForm = false;

  // ✏️ Fournisseur sélectionné pour modification
  selectedFournisseur?: IFournisseur;

  // 🔍 Texte de recherche
  searchQuery = '';

  // ⚠️ Message d'erreur éventuel
  errorMessage = '';

  // 💉 Injection du service fournisseur avec la nouvelle méthode `inject()`
  fournisseurService = inject(FournisseurService);
  private route = inject(ActivatedRoute);

  // 🔁 Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit() {
    this.loadFournisseurs(); // 📦 Charger les fournisseurs depuis l'API
    
    // Vérifier si on doit ouvrir directement le formulaire de création
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.onAddFournisseur();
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
   * 📥 Charger la liste des fournisseurs depuis le serveur
   */
  loadFournisseurs() {
    this.loading = true;                      // ✅ Affiche le spinner
    this.errorMessage = '';                   // 🔄 Réinitialise les erreurs
    this.fournisseurService.getFournisseurs().subscribe({
      next: (response: ApiResponse<IFournisseur[]>) => {
        // 📬 Réponse reçue → traitée avec handleApiResponse
        this.handleApiResponse(response, (data) => (this.fournisseurs = data ?? []));
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des fournisseurs'; // ⚠️ Erreur API
        this.loading = false;
        console.error('Erreur chargement fournisseurs:', error); // 🐞 Log console
      }
    });
  }

  /**
   * ➕ Afficher le formulaire de création de fournisseur
   */
  onAddFournisseur() {
    this.selectedFournisseur = undefined;  // Aucune édition, donc création
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✏️ Modifier un fournisseur existant
   * @param fournisseur - fournisseur à modifier
   */
  onEditFournisseur(fournisseur: IFournisseur) {
    this.selectedFournisseur = fournisseur;     // Définir le fournisseur à modifier
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✅ Callback après enregistrement du fournisseur (création ou édition)
   */
  onFournisseurSaved() {
    this.showForm = false;            // Fermer la modale
    this.loadFournisseurs();               // Recharger les fournisseurs à jour
  }

  /**
   * ❌ Annuler la création/modification
   */
  onCancelForm() {
    this.showForm = false;
    this.selectedFournisseur = undefined;
  }

  /**
   * 🗑️ Supprimer un fournisseur
   * @param fournisseur - fournisseur à supprimer
   */
  onDeleteFournisseur(fournisseur: IFournisseur) {
    if (!fournisseur._id) return;          // 🛑 Sécurité : pas d'ID = on ne fait rien
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${fournisseur.nom} ${fournisseur.prenom} ?`)) {
      this.fournisseurService.deleteFournisseur(fournisseur._id).subscribe({
        next: (response: ApiResponse<null>) => {
          this.handleApiResponse(response, () => this.loadFournisseurs()); // Recharger après suppression
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la suppression du fournisseur';
          console.error('Erreur suppression fournisseur:', error);
        }
      });
    }
  }

  /**
   * 🔍 Lancer la recherche de fournisseurs
   */
  onSearch() {
    if (this.searchQuery.trim()) {
      this.loading = true;
      this.fournisseurService.searchFournisseurs(this.searchQuery).subscribe({
        next: (response: ApiResponse<IFournisseur[]>) => {
          this.handleApiResponse(response, (data) => (this.fournisseurs = data ?? []));
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la recherche';
          this.loading = false;
          console.error('Erreur recherche:', error);
        }
      });
    } else {
      this.loadFournisseurs(); // Si rien dans le champ → on recharge tout
    }
  }

  /**
   * 🧹 Réinitialiser la recherche
   */
  onClearSearch() {
    this.searchQuery = '';
    this.loadFournisseurs(); // Recharger tous les fournisseurs
  }
} 
