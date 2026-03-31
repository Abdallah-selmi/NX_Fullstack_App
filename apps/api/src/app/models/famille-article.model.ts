// 📦 Importation des décorateurs et types utiles de NestJS pour la définition du schéma Mongoose
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// 📄 Importation du type Document de Mongoose pour typer le document MongoDB
import { Document } from 'mongoose';

// 🧾 Création d'un alias de type : un document FamilleArticle est une instance de la classe FamilleArticle + les propriétés Mongoose
export type FamilleArticleDocument = FamilleArticle & Document;

// 🏷️ Décorateur qui transforme la classe en schéma Mongoose avec ajout automatique des timestamps
@Schema({ timestamps: true })
export class FamilleArticle {
  // 📝 Nom de la famille d'article — requis et sans espaces superflus
  @Prop({ required: true, trim: true, unique: true })
  nom: string;

  // 🕒 Date de création de la famille d'article — par défaut, maintenant
  @Prop({ default: Date.now })
  dateCreation: Date;

  // 🕒 Date de dernière modification de la famille d'article — par défaut, maintenant
  @Prop({ default: Date.now })
  dateModification: Date;
}

// 🧬 Génération automatique du schéma Mongoose à partir de la classe FamilleArticle
export const FamilleArticleSchema = SchemaFactory.createForClass(FamilleArticle); 