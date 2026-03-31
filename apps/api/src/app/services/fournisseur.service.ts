// Service Fournisseur: logique métier + accès données via Mongoose
// 📦 Import des décorateurs et classes nécessaires depuis NestJS
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// 🧩 Injection du modèle Mongoose dans le service via NestJS
import { InjectModel } from '@nestjs/mongoose';
// 🧬 Type générique pour les modèles Mongoose
import { Model } from 'mongoose';

// 📁 Modèle Fournisseur et type Document (entrée MongoDB)
import { Fournisseur, FournisseurDocument } from '../models/fournisseur.model';
// 📋 DTO pour créer/mettre à jour un fournisseur
import { CreateFournisseurDto, UpdateFournisseurDto } from '@mag-admin-fullstack-app/shared-models';

@Injectable() // 🎯 Classe injectable (DI)
export class FournisseurService {
  constructor(
    // 🧬 Modèle Mongoose du fournisseur injecté
    @InjectModel(Fournisseur.name) private fournisseurModel: Model<FournisseurDocument>,
  ) {}

  /** ✅ Crée un nouveau fournisseur. Gère doublon email (code 11000) */
  async create(createFournisseurDto: CreateFournisseurDto): Promise<Fournisseur> {
    try {
      // 🏗️ Instanciation d’un nouveau client avec les données du DTO
      const createdFournisseur = new this.fournisseurModel({
        ...createFournisseurDto,
        dateCreation: new Date(),
        dateModification: new Date(),
      });

      // 💾 Enregistrement dans MongoDB
      return await createdFournisseur.save();
    } catch (error) {
      // ⚠️ Gestion d’erreur : si l’email existe déjà, conflit
      if (error.code === 11000) {
        throw new ConflictException('Un fournisseur avec cet email existe déjà');
      }
      throw error;
    }
  }

  /** 📋 Récupère tous les fournisseurs (tri du plus récent) */
  async findAll(): Promise<Fournisseur[]> {
    // 🔽 Tri du plus récent au plus ancien
    return await this.fournisseurModel.find().sort({ dateCreation: -1 }).exec();
  }

  /** 🔍 Récupère un fournisseur par ID. NotFound si absent */
  async findOne(id: string): Promise<Fournisseur> {
    const fournisseur = await this.fournisseurModel.findById(id).exec();

    // ❌ Si aucun fournisseur n'est trouvé, on lève une exception
    if (!fournisseur) {
      throw new NotFoundException(`Fournisseur avec l'ID ${id} non trouvé`);
    }

    return fournisseur;
  }

  /** 🔎 Recherche d’un fournisseur par email. NotFound si absent */
  async findByEmail(email: string): Promise<Fournisseur> {
    const fournisseur = await this.fournisseurModel.findOne({ email }).exec();

    if (!fournisseur) {
      throw new NotFoundException(`Fournisseur avec l'email ${email} non trouvé`);
    }

    return fournisseur;
  }

  /** ✏️ Met à jour un fournisseur, met à jour la date de modification, gère conflits */
  async update(id: string, updateFournisseurDto: UpdateFournisseurDto): Promise<Fournisseur> {
    try {
      const updatedFournisseur = await this.fournisseurModel
        .findByIdAndUpdate(
          id,
          {
            ...updateFournisseurDto,
            dateModification: new Date(), // ⏱️ Mise à jour automatique de la date
          },
          { new: true, runValidators: true } // ✅ Retourne l'objet mis à jour et valide les champs
        )
        .exec();

      // ❌ Si aucun fournisseur n’est trouvé avec l’ID
      if (!updatedFournisseur) {
        throw new NotFoundException(`Fournisseur avec l'ID ${id} non trouvé`);
      }
      return updatedFournisseur;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Un fournisseur avec cet email existe déjà');
      }
      throw error;
    }
  }

  /** ❌ Supprime un fournisseur. NotFound si absent */
  async remove(id: string): Promise<{ message: string }> {
    const deletedFournisseur = await this.fournisseurModel.findByIdAndDelete(id).exec();

    if (!deletedFournisseur) {
      throw new NotFoundException(`Fournisseur avec l'ID ${id} non trouvé`);
    }

    return { message: 'Fournisseur supprimé avec succès' };
  }

  /** 🔎 Recherche multi-champs (nom, prenom, email, telephone, ville) */
  async search(query: string): Promise<Fournisseur[]> {
    const regex = new RegExp(query, 'i'); // 🧠 Expression insensible à la casse

    return await this.fournisseurModel
      .find({
        $or: [
          { nom: regex },
          { prenom: regex },
          { email: regex },
          { telephone: regex },
          { ville: regex },
        ],
      })
      .sort({ dateCreation: -1 }) // 🕒 Résultats triés du plus récent au plus ancien
      .exec();
  }

  /** 📊 Statistiques globales: total/actifs/inactifs */
  async getStats(): Promise<{
    total: number;
    actifs: number;
    inactifs: number;
  }> {
    const total = await this.fournisseurModel.countDocuments().exec(); // 🔢 Nombre total de fournisseurs
    const actifs = await this.fournisseurModel.countDocuments({ statut: 'Actif' }).exec(); // ✅ Fournisseurs actifs
    const inactifs = await this.fournisseurModel.countDocuments({ statut: 'Inactif' }).exec(); // ❌ Fournisseurs inactifs

    return {
      total,
      actifs,
      inactifs,
    };
  }
}
