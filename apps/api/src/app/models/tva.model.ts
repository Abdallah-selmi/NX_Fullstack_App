// 📦 Importation des décorateurs et types utiles de NestJS pour la définition du schéma Mongoose
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// 📄 Importation du type Document de Mongoose pour typer le document MongoDB
import { Document } from 'mongoose';

// 🧾 Création d'un alias de type : un document Tva est une instance de la classe Tva + les propriétés Mongoose
export type TvaDocument = Tva & Document;

// 🏷️ Décorateur qui transforme la classe en schéma Mongoose avec ajout automatique des timestamps
@Schema({ timestamps: true })
export class Tva {
  // 📊 Taux de TVA en pourcentage — requis, entre 0 et 100
  @Prop({ required: true, min: 0, max: 100 })
  taux: number;

  // 🕒 Date de création de la TVA — par défaut, maintenant
  @Prop({ default: Date.now })
  dateCreation: Date;

  // 🕒 Date de dernière modification de la TVA — par défaut, maintenant
  @Prop({ default: Date.now })
  dateModification: Date;
}

// 🧬 Génération automatique du schéma Mongoose à partir de la classe Tva
export const TvaSchema = SchemaFactory.createForClass(Tva); 