export interface IFacture {
  _id?: string;
  id?: string; // Alias for _id for compatibility
  numero: string;
  date: Date;
  typeDestinataire: 'client' | 'fournisseur';
  destinataireId: string;
  destinataireNom?: string;
  destinataire?: IClient | IFournisseur;
  adresse?: string;
  matriculeFiscal?: string;
  registreCommerce?: string;
  lignesFacture: ILigneFacture[];
  sousTotalHT: number;
  totalRemise: number;
  totalHT: number;
  totalTVA: number;
  timbreFiscal: number;
  totalTTC: number;
  observations?: string;
  notes?: string; // Alias for observations
  status: StatutFacture;
  dateCreation?: Date;
  dateModification?: Date;
}

export interface ILigneFacture {
  _id?: string;
  articleId: string;
  article?: IArticle;
  designation: string;
  quantite: number;
  prixUnitaire: number;
  remise: number;
  tvaId: string;
  tva?: ITva;
  prixTotal: number;
}

export enum StatutFacture {
  BROUILLON = 'brouillon',
  EN_ATTENTE = 'en attente',
  ENREGISTREE = 'enregistrée',
  PAYEE = 'payée',
  ANNULEE = 'annulée'
}

export interface IFactureStats {
  total: number;
  enAttente: number;
  enregistrees: number;
  payees: number;
  annulees: number;
  totalMontant: number;
}

// Import the interfaces we're referencing
import { IClient } from './client.model';
import { IFournisseur } from './fournisseur.model';
import { IArticle } from './article.model';
import { ITva } from './tva.model'; 