// ✅ Déclaration d'une interface représentant les données d'une Famille d'article
export interface IFamilleArticle {
  _id?: string;           // Identifiant unique de la famille d'article (optionnel car parfois absent côté client)

  nom: string;            // Nom de la famille d'article (ex: "Électronique", "Vêtements", "Alimentation")

  dateCreation: Date;     // Date de création de la famille d'article dans le système
  dateModification: Date; // Dernière date de modification des informations
}

export interface IFamilleArticleStats {
  total: number;
} 