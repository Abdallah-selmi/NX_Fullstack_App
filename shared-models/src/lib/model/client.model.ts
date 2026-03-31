export interface IClient {
  _id?: string;
  id?: string; // Alias for _id for compatibility
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse?: string;
  ville?: string;
  codePostal?: string;
  pays?: string;
  statut: string;
  notes?: string;
  matriculeFiscal?: string;
  registreCommerce?: string;
  dateCreation: Date;
  dateModification: Date;
}

export interface IClientStats {
  total: number;
  actifs: number;
  inactifs: number;
} 