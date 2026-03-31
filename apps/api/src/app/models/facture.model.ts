import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FactureDocument = Facture & Document;

@Schema({ timestamps: true })
export class LigneFacture {
  @Prop({ type: String, required: true })
  articleId: string;

  @Prop({ required: true })
  designation: string;

  @Prop({ required: true, min: 1 })
  quantite: number;

  @Prop({ required: true, min: 0 })
  prixUnitaire: number;

  @Prop({ default: 0, min: 0, max: 100 })
  remise: number;

  @Prop({ type: String, required: true })
  tvaId: string;

  @Prop({ required: true, min: 0 })
  prixTotal: number;
}

export const LigneFactureSchema = SchemaFactory.createForClass(LigneFacture);

export enum StatutFacture {
  BROUILLON = 'brouillon',
  EN_ATTENTE = 'en attente',
  ENREGISTREE = 'enregistrée',
  PAYEE = 'payée',
  ANNULEE = 'annulée'
}

@Schema({ timestamps: true })
export class Facture {
  @Prop({ required: true, unique: true })
  numero: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true, enum: ['client', 'fournisseur'] })
  typeDestinataire: 'client' | 'fournisseur';

  @Prop({ required: true })
  destinataireId: string;

  @Prop()
  destinataireNom: string;

  @Prop()
  adresse: string;

  @Prop()
  matriculeFiscal: string;

  @Prop()
  registreCommerce: string;

  @Prop({ type: [LigneFactureSchema], default: [] })
  lignesFacture: LigneFacture[];

  @Prop({ default: 0 })
  sousTotalHT: number;

  @Prop({ default: 0 })
  totalRemise: number;

  @Prop({ default: 0 })
  totalHT: number;

  @Prop({ default: 0 })
  totalTVA: number;

  @Prop({ default: 1 })
  timbreFiscal: number;

  @Prop({ default: 0 })
  totalTTC: number;

  @Prop()
  observations: string;

  @Prop({ 
    default: StatutFacture.BROUILLON, 
    enum: Object.values(StatutFacture)
  })
  status: StatutFacture;
}

export const FactureSchema = SchemaFactory.createForClass(Facture);

// Index pour améliorer les performances
FactureSchema.index({ numero: 1 });
FactureSchema.index({ date: 1 });
FactureSchema.index({ typeDestinataire: 1 });
FactureSchema.index({ status: 1 });
FactureSchema.index({ destinataireId: 1 }); 