// 🔽 Importation des modules nécessaires depuis Angular
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';             // Fournit les directives Angular de base comme *ngIf, *ngFor
import { FormsModule } from '@angular/forms';               // Permet l'utilisation de [(ngModel)] pour les formulaires
import { ActivatedRoute } from '@angular/router';

// 🔽 Importation du composant enfant pour créer/modifier une famille d'article
import { CreatFamilleArticle } from '../Creat-famille-article/creat-famille-article';

// 🔽 Service pour interagir avec l'API des familles d'articles
import { FamilleArticleService } from '../../app/services/famille-article.service';

// 🔽 Interfaces et modèles partagés
import { IFamilleArticle, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-famille-article-tab',                               // 🏷️ Sélecteur utilisé dans le HTML
  imports: [CommonModule, FormsModule, CreatFamilleArticle],        // 📦 Modules importés dans ce composant
  templateUrl: './famille-article-tab.html',                         // 🔗 Fichier HTML lié à ce composant
  styleUrl: './famille-article-tab.css',                             // 🎨 Fichier CSS lié à ce composant
})
export class FamilleArticleTab implements OnInit {
  // 🔢 Liste des familles d'articles
  familleArticleList: IFamilleArticle[] = [];

  // ⏳ Indicateur de chargement
  loading = false;

  // 📋 Contrôle de l'affichage du formulaire modal
  showForm = false;

  // ✏️ Famille d'article sélectionnée pour modification
  selectedFamilleArticle?: IFamilleArticle;

  // 🔍 Texte de recherche
  searchQuery = '';

  // ⚠️ Message d'erreur éventuel
  errorMessage = '';

  // 💉 Injection du service Famille d'article avec la nouvelle méthode `inject()`
  familleArticleService = inject(FamilleArticleService);
  private route = inject(ActivatedRoute);

  // 🔁 Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit() {
    this.loadFamilleArticleList(); // 📦 Charger les familles d'articles depuis l'API
    
    // Vérifier si on doit ouvrir directement le formulaire de création
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.onAddFamilleArticle();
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
   * 📥 Charger la liste des familles d'articles depuis le serveur
   */
  loadFamilleArticleList() {
    this.loading = true;                      // ✅ Affiche le spinner
    this.errorMessage = '';                   // 🔄 Réinitialise les erreurs
    this.familleArticleService.getFamilleArticleList().subscribe({
      next: (response: ApiResponse<IFamilleArticle[]>) => {
        // 📬 Réponse reçue → traitée avec handleApiResponse
        this.handleApiResponse(response, (data) => (this.familleArticleList = data ?? []));
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des familles d\'articles'; // ⚠️ Erreur API
        this.loading = false;
        console.error('Erreur chargement familles d\'articles:', error); // 🐞 Log console
      }
    });
  }

  /**
   * ➕ Afficher le formulaire de création de famille d'article
   */
  onAddFamilleArticle() {
    this.selectedFamilleArticle = undefined;  // Aucune édition, donc création
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✏️ Modifier une famille d'article existante
   * @param familleArticle - Famille d'article à modifier
   */
  onEditFamilleArticle(familleArticle: IFamilleArticle) {
    this.selectedFamilleArticle = familleArticle;     // Définir la famille d'article à modifier
    this.showForm = true;             // Afficher la modale
  }

  /**
   * ✅ Callback après enregistrement de la famille d'article (création ou édition)
   */
  onFamilleArticleSaved() {
    this.showForm = false;            // Fermer la modale
    this.loadFamilleArticleList();               // Recharger les familles d'articles à jour
  }

  /**
   * ❌ Annuler la création/modification
   */
  onCancelForm() {
    this.showForm = false;
    this.selectedFamilleArticle = undefined;
  }

  /**
   * 🗑️ Supprimer une famille d'article
   * @param familleArticle - Famille d'article à supprimer
   */
  onDeleteFamilleArticle(familleArticle: IFamilleArticle) {
    if (!familleArticle._id) return;          // 🛑 Sécurité : pas d'ID = on ne fait rien
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${familleArticle.nom} ?`)) {
      this.familleArticleService.deleteFamilleArticle(familleArticle._id).subscribe({
        next: (response: ApiResponse<null>) => {
          this.handleApiResponse(response, () => this.loadFamilleArticleList()); // Recharger après suppression
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la suppression de la famille d\'article';
          console.error('Erreur suppression famille d\'article:', error);
        }
      });
    }
  }

  /**
   * 🔍 Lancer la recherche de familles d'articles
   */
  onSearch() {
    if (this.searchQuery.trim()) {
      this.loading = true;
      this.familleArticleService.searchFamilleArticle(this.searchQuery).subscribe({
        next: (response: ApiResponse<IFamilleArticle[]>) => {
          this.handleApiResponse(response, (data) => (this.familleArticleList = data ?? []));
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la recherche';
          this.loading = false;
          console.error('Erreur recherche:', error);
        }
      });
    } else {
      this.loadFamilleArticleList(); // Si rien dans le champ → on recharge tout
    }
  }

  /**
   * 🧹 Réinitialiser la recherche
   */
  onClearSearch() {
    this.searchQuery = '';
    this.loadFamilleArticleList(); // Recharger toutes les familles d'articles
  }

  /**
   * 🔧 Initialiser les familles d'articles par défaut
   */
  onInitDefaultFamilleArticle() {
    if (confirm('Voulez-vous initialiser les familles d\'articles par défaut ?')) {
      this.loading = true;
      this.errorMessage = '';
      
      // Appel direct à l'API pour initialiser les familles d'articles
      fetch('http://localhost:3000/api/famille-article/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => response.json())
      .then((response: ApiResponse<IFamilleArticle[]>) => {
        this.loading = false;
        if (response.success) {
          this.loadFamilleArticleList(); // Recharger la liste
        } else {
          this.errorMessage = response.message || 'Erreur lors de l\'initialisation';
        }
      })
      .catch(error => {
        this.loading = false;
        this.errorMessage = 'Erreur lors de l\'initialisation des familles d\'articles';
        console.error('Erreur initialisation familles d\'articles:', error);
      });
    }
  }
} 