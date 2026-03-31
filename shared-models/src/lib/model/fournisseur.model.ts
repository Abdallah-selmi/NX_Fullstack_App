// ✅ Déclaration d’une interface représentant les données d’un fournisseur
export interface IFournisseur {
  _id?: string;           // Identifiant unique du fournisseur (optionnel car parfois absent côté client)
  id?: string;            // Alias for _id for compatibility

  nom: string;            // Nom du fournisseur (obligatoire)
  prenom: string;         // Prénom du fournisseur (obligatoire)

  email: string;          // Email du fournisseur (obligatoire)

  telephone: string;      // Numéro de téléphone du fournisseur (obligatoire)

  adresse?: string;       // Adresse complète (rue, etc.) — champ optionnel
  ville?: string;         // Ville du fournisseur — optionnel
  codePostal?: string;    // Code postal — optionnel
  pays?: string;          // Pays — optionnel

  statut: 'Actif' | 'Inactif' | 'Bloqué';  // Statut du fournisseur avec valeurs spécifiques

  notes?: string;         // Remarques ou informations supplémentaires — optionnel
  matriculeFiscal?: string; // Matricule fiscal du fournisseur
  registreCommerce?: string; // Registre de commerce du fournisseur

  dateCreation: Date;     // Date de création du fournisseur dans le système
  dateModification: Date; // Dernière date de modification des informations
}

export interface IFournisseurStats {
  total: number;
  actifs: number;
  inactifs: number;
} 