// ✅ Déclaration d'une interface représentant les données d'un Article
export interface IArticle {
  _id?: string;
  id?: string; // Alias for _id for compatibility
  nom: string; // Nom de l'article
  designation?: string; // Alias for nom for compatibility
  fournisseurId: string | IFournisseurRef; // Référence au fournisseur (id ou objet)
  tvaId: string | ITvaRef; // Référence à la TVA (id ou objet)
  prix: number; // Prix de l'article (avec 3 décimales)
  familleId: string | IFamilleArticleRef; // Référence à la famille d'article (id ou objet)
  dateCreation: Date;
  dateModification: Date;
}

export interface IArticleStats {
  total: number;
}

// Interfaces pour les relations (renommées pour éviter les conflits)
export interface IFournisseurRef {
  _id: string;
  nom: string;
  prenom?: string;
}

export interface IFamilleArticleRef {
  _id: string;
  nom: string;
}

export interface ITvaRef {
  _id: string;
  taux: number;
}

// Interface pour les filtres
export interface IArticleFilter {
  type: 'fournisseur' | 'famille' | 'tva' | 'designation';
  value: string;
}

// Interface pour les données de filtres
export interface IFiltersData {
  fournisseurs: Array<{ _id: string; nom: string }>;
  familles: Array<{ _id: string; nom: string }>;
  tvas: Array<{ _id: string; taux: number }>;
} 