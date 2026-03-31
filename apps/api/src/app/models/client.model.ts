// 📦 Importation des décorateurs et types utiles de NestJS pour la définition du schéma Mongoose
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// 📄 Importation du type Document de Mongoose pour typer le document MongoDB
import { Document } from 'mongoose';

// 🧾 Création d’un alias de type : un document Client est une instance de la classe Client + les propriétés Mongoose
export type ClientDocument = Client & Document;

// 🏷️ Décorateur qui transforme la classe en schéma Mongoose avec ajout automatique des timestamps (date de création / modification)
@Schema({ timestamps: true })
export class Client {
  // 👤 Nom du client — requis et sans espaces superflus
  @Prop({ required: true, trim: true })
  nom: string;

  // 👤 Prénom du client — requis et sans espaces superflus
  @Prop({ required: true, trim: true })
  prenom: string;

  // 📧 Email unique du client — requis, sans espaces, et doit être unique dans la base
  @Prop({ required: true, unique: true, trim: true })
  email: string;

  // ☎️ Numéro de téléphone du client — requis
  @Prop({ required: true, trim: true, unique: true })
  telephone: string;

  // 🏠 Adresse postale (facultative)
  @Prop({ trim: true })
  adresse?: string;

  // 🌆 Ville du client (facultative)
  @Prop({ trim: true })
  ville?: string;

  // 📨 Code postal (facultatif)
  @Prop({ trim: true })
  codePostal?: string;

  // 🌍 Pays (facultatif)
  @Prop({ trim: true })
  pays?: string;

  // 🟢 Statut du client : actif par défaut (utile pour gestion d’activation/suppression logique)
  @Prop({ default: 'Actif' })
  statut: string;

  // 🗒️ Notes internes sur le client (facultatif)
  @Prop({ trim: true })
  notes?: string;

  // 🕒 Date de création du client — par défaut, maintenant (option redondante avec timestamps: true)
  @Prop({ default: Date.now })
  dateCreation: Date;

  // 🕒 Date de dernière modification du client — par défaut, maintenant (option redondante avec timestamps: true)
  @Prop({ default: Date.now })
  dateModification: Date;
}

// 🧬 Génération automatique du schéma Mongoose à partir de la classe Client
export const ClientSchema = SchemaFactory.createForClass(Client);
