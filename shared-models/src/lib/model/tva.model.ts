// ✅ Déclaration d'une interface représentant les données d'une TVA
export interface ITva {
  _id?: string;
  id?: string; // Alias for _id for compatibility
  taux: number;
  dateCreation: Date;
  dateModification: Date;
}

export interface ITvaStats {
  total: number;
} 