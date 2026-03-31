import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ArticleService } from '../../app/services/article.service';
import { IArticle, ApiResponse, IFiltersData } from '@mag-admin-fullstack-app/shared-models';
import { CreatArticle } from '../creat-article/creat-article';

@Component({
  selector: 'app-article-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, CreatArticle],
  templateUrl: './article-tab.html',
  styleUrl: './article-tab.css',
})
export class ArticleTab implements OnInit {
  articleList: IArticle[] = [];
  filteredArticleList: IArticle[] = [];
  loading = false;
  showForm = false;
  selectedArticle?: IArticle;
  searchQuery = '';
  errorMessage = '';
  
  // Propriétés pour les filtres
  selectedFilter = '';
  selectedFilterValue = '';
  fournisseurs: Array<{ _id: string; nom: string }> = [];
  familles: Array<{ _id: string; nom: string }> = [];
  tvas: Array<{ _id: string; taux: number }> = [];

  articleService = inject(ArticleService);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    this.loadArticleList();
    
    // Vérifier si on doit ouvrir directement le formulaire de création
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.onAddArticle();
      }
    });
  }

  private handleApiResponse<T>(response: ApiResponse<T>, onSuccess: (data: T) => void) {
    if (response && response.success) {
      onSuccess(response.data as T);
      this.errorMessage = '';
    } else {
      this.errorMessage = response?.message || 'Erreur inconnue';
    }
    this.loading = false;
  }

  loadArticleList() {
    this.loading = true;
    this.errorMessage = '';
    this.articleService.getArticleList().subscribe({
      next: (response: ApiResponse<IArticle[]>) => {
        this.handleApiResponse(response, (data) => {
          this.articleList = data ?? [];
          this.extractFilterDataFromArticles(); // Extraire les données de filtres
          this.applyFilters();
        });
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des articles';
        this.loading = false;
        console.error('Erreur chargement articles:', error);
      }
    });
  }

  loadFilterData() {
    // Extraire les données réelles des articles chargés
    this.extractFilterDataFromArticles();
  }

  private extractFilterDataFromArticles() {
    // Extraire les fournisseurs uniques
    const fournisseursMap = new Map<string, { _id: string; nom: string }>();
    const famillesMap = new Map<string, { _id: string; nom: string }>();
    const tvasMap = new Map<string, { _id: string; taux: number }>();

    this.articleList.forEach(article => {
      // Extraire fournisseur
      if (article.fournisseurId) {
        if (typeof article.fournisseurId === 'string') {
          // Si c'est un ID, on ne peut pas extraire le nom
          // On garde l'ID pour le moment
        } else {
          // Si c'est un objet, on extrait les données
          const fournisseur = article.fournisseurId as any;
          if (fournisseur._id && fournisseur.nom) {
            fournisseursMap.set(fournisseur._id, {
              _id: fournisseur._id,
              nom: fournisseur.nom
            });
          }
        }
      }

      // Extraire famille
      if (article.familleId) {
        if (typeof article.familleId === 'string') {
          // Si c'est un ID, on ne peut pas extraire le nom
        } else {
          // Si c'est un objet, on extrait les données
          const famille = article.familleId as any;
          if (famille._id && famille.nom) {
            famillesMap.set(famille._id, {
              _id: famille._id,
              nom: famille.nom
            });
          }
        }
      }

      // Extraire TVA
      if (article.tvaId) {
        if (typeof article.tvaId === 'string') {
          // Si c'est un ID, on ne peut pas extraire le taux
        } else {
          // Si c'est un objet, on extrait les données
          const tva = article.tvaId as any;
          if (tva._id && tva.taux !== undefined) {
            tvasMap.set(tva._id, {
              _id: tva._id,
              taux: tva.taux
            });
          }
        }
      }
    });

    // Convertir les Maps en arrays
    this.fournisseurs = Array.from(fournisseursMap.values());
    this.familles = Array.from(famillesMap.values());
    this.tvas = Array.from(tvasMap.values());

    // Trier par nom/taux pour une meilleure UX
    this.fournisseurs.sort((a, b) => a.nom.localeCompare(b.nom));
    this.familles.sort((a, b) => a.nom.localeCompare(b.nom));
    this.tvas.sort((a, b) => a.taux - b.taux);
  }

  getSearchPlaceholder(): string {
    switch (this.selectedFilter) {
      case 'fournisseur':
        return 'Rechercher par fournisseur...';
      case 'famille':
        return 'Rechercher par famille...';
      case 'tva':
        return 'Rechercher par taux TVA...';
      case 'designation':
        return 'Rechercher par désignation...';
      default:
        return 'Rechercher dans toutes les colonnes...';
    }
  }

  onFilterChange() {
    this.searchQuery = '';
    this.selectedFilterValue = '';
    this.applyFilters();
  }

  onFilterValueChange() {
    this.searchQuery = '';
    this.applyFilters();
  }

  onSearchInput() {
    this.applyFilters();
  }

  onClearSearch() {
    this.searchQuery = '';
    this.selectedFilter = '';
    this.selectedFilterValue = '';
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.articleList];

    // Appliquer le filtre de recherche textuelle ou de sélection
    if (this.selectedFilter && this.selectedFilter !== 'designation') {
      // Filtre par sélection (fournisseur, famille, tva)
      if (this.selectedFilterValue) {
        switch (this.selectedFilter) {
          case 'fournisseur':
            filtered = filtered.filter(article => {
              const fournisseurId = typeof article.fournisseurId === 'string' ? article.fournisseurId : article.fournisseurId?._id;
              return fournisseurId === this.selectedFilterValue;
            });
            break;
          case 'famille':
            filtered = filtered.filter(article => {
              const familleId = typeof article.familleId === 'string' ? article.familleId : article.familleId?._id;
              return familleId === this.selectedFilterValue;
            });
            break;
          case 'tva':
            filtered = filtered.filter(article => {
              const tvaId = typeof article.tvaId === 'string' ? article.tvaId : article.tvaId?._id;
              return tvaId === this.selectedFilterValue;
            });
            break;
        }
      }
    } else if (this.searchQuery.trim()) {
      // Filtre par recherche textuelle (designation ou tous)
      const query = this.searchQuery.toLowerCase();
      
      switch (this.selectedFilter) {
        case 'fournisseur':
          filtered = filtered.filter(article => {
            const fournisseur = typeof article.fournisseurId === 'string' ? null : article.fournisseurId;
            return fournisseur?.nom?.toLowerCase().includes(query);
          });
          break;
        case 'famille':
          filtered = filtered.filter(article => {
            const famille = typeof article.familleId === 'string' ? null : article.familleId;
            return famille?.nom?.toLowerCase().includes(query);
          });
          break;
        case 'tva':
          filtered = filtered.filter(article => {
            const tva = typeof article.tvaId === 'string' ? null : article.tvaId;
            return tva?.taux?.toString().includes(query);
          });
          break;
        case 'designation':
        default: // Default to designation if no filter or designation selected
          filtered = filtered.filter(article =>
            article.nom.toLowerCase().includes(query)
          );
          break;
      }
    }

    this.filteredArticleList = filtered;
  }

  onAddArticle() {
    this.selectedArticle = undefined;
    this.showForm = true;
  }

  onEditArticle(article: IArticle) {
    this.selectedArticle = article;
    this.showForm = true;
  }

  onArticleSaved() {
    this.showForm = false;
    this.loadArticleList(); // Cela va aussi recharger les données de filtres
  }

  onCancelForm() {
    this.showForm = false;
    this.selectedArticle = undefined;
  }

  onDeleteArticle(article: IArticle) {
    if (!article._id) return;
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'article "${article.nom}" ?`)) {
      this.articleService.deleteArticle(article._id).subscribe({
        next: (response: ApiResponse<null>) => {
          this.handleApiResponse(response, () => this.loadArticleList());
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors de la suppression de l\'article';
          console.error('Erreur suppression article:', error);
        }
      });
    }
  }

  onSearch() {
    this.applyFilters();
  }
} 