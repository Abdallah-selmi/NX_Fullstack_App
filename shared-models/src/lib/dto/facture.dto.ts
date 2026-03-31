import { StatutFacture } from '../model/facture.model';

export interface CreateFactureDto {
  numero: string;
  date: Date;
  typeDestinataire: 'client' | 'fournisseur';
  destinataireId: string;
  destinataireNom?: string;
  adresse?: string;
  matriculeFiscal?: string;
  registreCommerce?: string;
  lignesFacture: CreateLigneFactureDto[];
  sousTotalHT?: number;
  totalRemise?: number;
  totalHT?: number;
  totalTVA?: number;
  timbreFiscal?: number;
  totalTTC?: number;
  observations?: string;
  status?: StatutFacture;
}

export interface UpdateFactureDto {
  numero?: string;
  date?: Date;
  typeDestinataire?: 'client' | 'fournisseur';
  destinataireId?: string;
  destinataireNom?: string;
  adresse?: string;
  matriculeFiscal?: string;
  registreCommerce?: string;
  lignesFacture?: CreateLigneFactureDto[];
  sousTotalHT?: number;
  totalRemise?: number;
  totalHT?: number;
  totalTVA?: number;
  timbreFiscal?: number;
  totalTTC?: number;
  observations?: string;
  status?: StatutFacture;
}

export interface CreateLigneFactureDto {
  articleId: string;
  designation: string;
  quantite: number;
  prixUnitaire: number;
  remise: number;
  tvaId: string;
  prixTotal: number;
}

export interface FactureResponseDto {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
} 