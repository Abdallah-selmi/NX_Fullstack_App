// 🔽 Importation des modules nécessaires depuis Angular
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';             // Fournit les directives Angular de base comme *ngIf, *ngFor
import { FormsModule } from '@angular/forms';               // Permet l'utilisation de [(ngModel)] pour les formulaires
import { ActivatedRoute } from '@angular/router';

// 🔽 Importation du composant enfant pour créer/modifier une TVA
import { CreatTva } from '../Creat-tva/creat-tva';

// 🔽 Service pour interagir avec l'API des TVA
import { TvaService } from '../../app/services/tva.service';

// 🔽 Interfaces et modèles partagés
import { ITva, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-tva-tab',                               // 🏷️ Sélecteur utilisé dans le HTML
  imports: [CommonModule, FormsModule, CreatTva],        // 📦 Modules importés dans ce composant
  templateUrl: './tva-tab.html',                         // 🔗 Fichier HTML lié à ce composant
  styleUrl: './tva-tab.css',                             // 🎨 Fichier CSS lié à ce composant
})
export class TvaTab implements OnInit {
  // 🔢 Liste des TVA
  tvaList: ITva[] = [];

  // ⏳ Indicateur de chargement
  loading = false;

  // 📋 Contrôle de l'affichage du formulaire modal
  showForm = false;

  // ✏️ TVA sélectionnée pour modification
  selectedTva?: ITva;

  // 🔍 Texte de recherche
  searchQuery = '';

  // ⚠️ Message d'erreur éventuel
  errorMessage = '';

  // 💉 Injection du service TVA avec la nouvelle méthode `inject()`
  tvaService = inject(TvaService);
  private route = inject(ActivatedRoute);

  // 🔁 Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit() {
    this.loadTvaList(); // 📦 Charger les TVA depuis l'API
    
    // Vérifier si on doit ouvrir directement le formulaire de création
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.onAddTva();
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
   * 📥 Charger la liste des TVA depuis le serveur
   */
  loadTvaList() {
    this.loading = true;                      // ✅ Affiche le spinner
    this.errorMessage = '';                   // 🔄 Réinitialise les erreurs
    this.tvaService.getTvaList().subscribe({
      next: (response: ApiResponse<ITva[]>) => {
        // 📬 Réponse reçue → traitée avec handleApiResponse
        this.handleApiResponse(response, (data) => (this.tvaList = data ?? []));
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des TVA'; // ⚠️ Erreur API
        this.loading = false;
        console.error('Erreur chargement TVA:', error); // 🐞 Log console
      }
    });
  }

  /**
   * ➕ Afficher le formulaire de création de TVA
   */
  onAddTva() {
    this.selectedTva = undefined;  // Aucune édition, donc création
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✏️ Modifier une TVA existante
   * @param tva - TVA à modifier
   */
  onEditTva(tva: ITva) {
    this.selectedTva = tva;     // Définir la TVA à modifier
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✅ Callback après enregistrement de la TVA (création ou édition)
   */
  onTvaSaved() {
    this.showForm = false;            // Fermer la modale
    this.loadTvaList();               // Recharger les TVA à jour
  }

  /**
   * ❌ Annuler la création/modification
   */
  onCancelForm() {
    this.showForm = false;
    this.selectedTva = undefined;
  }

  /**
   * 🗑️ Supprimer une TVA
   * @param tva - TVA à supprimer
   */
  onDeleteTva(tva: ITva) {
    if (!tva._id) return;          // 🛑 Sécurité : pas d'ID = on ne fait rien
    if (confirm(`Êtes-vous sûr de vouloir supprimer la TVA ${tva.taux}% ?`)) {
      this.tvaService.deleteTva(tva._id).subscribe({
        next: (response: ApiResponse<null>) => {
          this.handleApiResponse(response, () => this.loadTvaList()); // Recharger après suppression
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la suppression de la TVA';
          console.error('Erreur suppression TVA:', error);
        }
      });
    }
  }

  /**
   * 🔧 Initialiser les TVA par défaut (7%, 13%, 19%, 0%)
   */
  onInitDefaultTva() {
    if (confirm('Voulez-vous initialiser les TVA par défaut (7%, 13%, 19%, 0%) ?')) {
      this.loading = true;
      this.errorMessage = '';
      
      // Appel direct à l'API pour initialiser les TVA
      fetch('http://localhost:3000/api/tva/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => response.json())
      .then((response: ApiResponse<ITva[]>) => {
        this.loading = false;
        if (response.success) {
          this.loadTvaList(); // Recharger la liste
        } else {
          this.errorMessage = response.message || 'Erreur lors de l\'initialisation';
        }
      })
      .catch(error => {
        this.loading = false;
        this.errorMessage = 'Erreur lors de l\'initialisation des TVA';
        console.error('Erreur initialisation TVA:', error);
      });
    }
  }
} 