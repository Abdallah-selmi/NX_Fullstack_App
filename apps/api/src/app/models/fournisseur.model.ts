// 📦 Importation des décorateurs et types utiles de NestJS pour la définition du schéma Mongoose
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// 📄 Importation du type Document de Mongoose pour typer le document MongoDB
import { Document } from 'mongoose';

// 🧾 Création d'un alias de type : un document Fournisseur est une instance de la classe Fournisseur + les propriétés Mongoose
export type FournisseurDocument = Fournisseur & Document;

// 🏷️ Décorateur qui transforme la classe en schéma Mongoose avec ajout automatique des timestamps (date de création / modification)
@Schema({ timestamps: true })
export class Fournisseur {
  // 👤 Nom du fournisseur — requis et sans espaces superflus
  @Prop({ required: true, trim: true })
  nom: string;

  // 👤 Prénom du fournisseur — requis et sans espaces superflus
  @Prop({ required: true, trim: true })
  prenom: string;

  // 📧 Email unique du fournisseur — requis, sans espaces, et doit être unique dans la base
  @Prop({ required: true, unique: true, trim: true })
  email: string;

  // ☎️ Numéro de téléphone du fournisseur — requis
  @Prop({ required: true, trim: true })
  telephone: string;

  // 🏠 Adresse postale (facultative)
  @Prop({ trim: true })
  adresse?: string;

  // 🌆 Ville du fournisseur (facultative)
  @Prop({ trim: true })
  ville?: string;

  // 📨 Code postal (facultatif)
  @Prop({ trim: true })
  codePostal?: string;

  // 🌍 Pays (facultatif)
  @Prop({ trim: true })
  pays?: string;

  // 🟢 Statut du fournisseur : actif par défaut (utile pour gestion d'activation/suppression logique)
  @Prop({ default: 'Actif', enum: ['Actif', 'Inactif', 'Bloqué'] })
  statut: 'Actif' | 'Inactif' | 'Bloqué';

  // 🗒️ Notes internes sur le fournisseur (facultatif)
  @Prop({ trim: true })
  notes?: string;

  // 🕒 Date de création du fournisseur — par défaut, maintenant (option redondante avec timestamps: true)
  @Prop({ default: Date.now })
  dateCreation: Date;

  // 🕒 Date de dernière modification du fournisseur — par défaut, maintenant (option redondante avec timestamps: true)
  @Prop({ default: Date.now })
  dateModification: Date;
}

// 🧬 Génération automatique du schéma Mongoose à partir de la classe Fournisseur
export const FournisseurSchema = SchemaFactory.createForClass(Fournisseur);
