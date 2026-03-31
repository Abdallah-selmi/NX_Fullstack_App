// Service TVA: logique métier + accès données via Mongoose
// 📦 Import des décorateurs et classes nécessaires depuis NestJS
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// 🧩 Injection du modèle Mongoose via NestJS
import { InjectModel } from '@nestjs/mongoose';
// 🧬 Type générique pour les modèles Mongoose
import { Model } from 'mongoose';

// 📁 Modèle Tva et type Document
import { Tva, TvaDocument } from '../models/tva.model';
// 📋 DTO pour créer/mettre à jour une TVA
import { CreateTvaDto, UpdateTvaDto } from '@mag-admin-fullstack-app/shared-models';

@Injectable() // 🎯 Classe injectable (DI)
export class TvaService {
  constructor(
    // 🧬 Modèle Mongoose de la TVA injecté
    @InjectModel(Tva.name) private tvaModel: Model<TvaDocument>,
  ) {}

  /** ✅ Crée une nouvelle TVA. Gère doublon taux (code 11000) */
  async create(createTvaDto: CreateTvaDto): Promise<Tva> {
    try {
      // 🏗️ Instanciation d'une nouvelle TVA avec les données du DTO
      const createdTva = new this.tvaModel({
        ...createTvaDto,
        dateCreation: new Date(),
        dateModification: new Date(),
      });

      // 💾 Enregistrement dans MongoDB
      return await createdTva.save();
    } catch (error) {
      // ⚠️ Gestion d'erreur : si le taux existe déjà, conflit
      if (error.code === 11000) {
        throw new ConflictException('Une TVA avec ce taux existe déjà');
      }
      throw error;
    }
  }

  /** 📋 Récupère toutes les TVA (tri du plus récent) */
  async findAll(): Promise<Tva[]> {
    // 🔽 Tri du plus récent au plus ancien
    return await this.tvaModel.find().sort({ dateCreation: -1 }).exec();
  }

  /** 🔍 Récupère une TVA par ID. NotFound si absente */
  async findOne(id: string): Promise<Tva> {
    const tva = await this.tvaModel.findById(id).exec();

    // ❌ Si aucune TVA n'est trouvée, on lève une exception
    if (!tva) {
      throw new NotFoundException(`TVA avec l'ID ${id} non trouvée`);
    }

    return tva;
  }

  /** 🔎 Recherche d'une TVA par taux. NotFound si absente */
  async findByTaux(taux: number): Promise<Tva> {
    const tva = await this.tvaModel.findOne({ taux }).exec();

    if (!tva) {
      throw new NotFoundException(`TVA avec le taux ${taux}% non trouvée`);
    }

    return tva;
  }

  /** ✏️ Met à jour une TVA avec dateModification et validation; gère conflits */
  async update(id: string, updateTvaDto: UpdateTvaDto): Promise<Tva> {
    try {
      const updatedTva = await this.tvaModel
        .findByIdAndUpdate(
          id,
          {
            ...updateTvaDto,
            dateModification: new Date(), // ⏱️ Mise à jour automatique de la date
          },
          { new: true, runValidators: true } // ✅ Retourne l'objet mis à jour et valide les champs
        )
        .exec();

      // ❌ Si aucune TVA n'est trouvée avec l'ID
      if (!updatedTva) {
        throw new NotFoundException(`TVA avec l'ID ${id} non trouvée`);
      }
      return updatedTva;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Une TVA avec ce taux existe déjà');
      }
      throw error;
    }
  }

  /** ❌ Supprime une TVA. NotFound si absente */
  async remove(id: string): Promise<{ message: string }> {
    const deletedTva = await this.tvaModel.findByIdAndDelete(id).exec();

    if (!deletedTva) {
      throw new NotFoundException(`TVA avec l'ID ${id} non trouvée`);
    }

    return { message: 'TVA supprimée avec succès' };
  }

  /** 📊 Statistiques globales: total de TVA */
  async getStats(): Promise<{
    total: number;
  }> {
    const total = await this.tvaModel.countDocuments().exec(); // 🔢 Nombre total de TVA

    return {
      total,
    };
  }
} 