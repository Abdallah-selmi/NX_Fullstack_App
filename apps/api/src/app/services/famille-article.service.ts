// Service FamilleArticle: logique métier + accès données via Mongoose
// 📦 Import des décorateurs et classes nécessaires depuis NestJS
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// 🧩 Injection du modèle Mongoose dans le service via NestJS
import { InjectModel } from '@nestjs/mongoose';
// 🧬 Type générique pour les modèles Mongoose
import { Model } from 'mongoose';

// 📁 Modèle FamilleArticle et type Document
import { FamilleArticle, FamilleArticleDocument } from '../models/famille-article.model';
// 📋 DTO pour créer/mettre à jour une famille d'article
import { CreateFamilleArticleDto, UpdateFamilleArticleDto } from '@mag-admin-fullstack-app/shared-models';

@Injectable() // 🎯 Classe injectable (DI)
export class FamilleArticleService {
  constructor(
    // 🧬 Modèle Mongoose de la famille d'article injecté
    @InjectModel(FamilleArticle.name) private familleArticleModel: Model<FamilleArticleDocument>,
  ) {}

  /** ✅ Crée une nouvelle famille d'article. Gère le doublon nom (code 11000) */
  async create(createFamilleArticleDto: CreateFamilleArticleDto): Promise<FamilleArticle> {
    try {
      // 🏗️ Instanciation d'une nouvelle famille d'article avec les données du DTO
      const createdFamilleArticle = new this.familleArticleModel({
        ...createFamilleArticleDto,
        dateCreation: new Date(),
        dateModification: new Date(),
      });

      // 💾 Enregistrement dans MongoDB
      return await createdFamilleArticle.save();
    } catch (error) {
      // ⚠️ Gestion d'erreur : si le nom existe déjà, conflit
      if (error.code === 11000) {
        throw new ConflictException('Une famille d\'article avec ce nom existe déjà');
      }
      throw error;
    }
  }

  /** 📋 Récupère toutes les familles (tri du plus récent) */
  async findAll(): Promise<FamilleArticle[]> {
    // 🔽 Tri du plus récent au plus ancien
    return await this.familleArticleModel.find().sort({ dateCreation: -1 }).exec();
  }

  /** 🔍 Récupère une famille par ID. NotFound si absente */
  async findOne(id: string): Promise<FamilleArticle> {
    const familleArticle = await this.familleArticleModel.findById(id).exec();

    // ❌ Si aucune famille d'article n'est trouvée, on lève une exception
    if (!familleArticle) {
      throw new NotFoundException(`Famille d'article avec l'ID ${id} non trouvée`);
    }

    return familleArticle;
  }

  /** 🔎 Recherche d'une famille d'article par nom. NotFound si absente */
  async findByName(nom: string): Promise<FamilleArticle> {
    const familleArticle = await this.familleArticleModel.findOne({ nom }).exec();

    if (!familleArticle) {
      throw new NotFoundException(`Famille d'article avec le nom ${nom} non trouvée`);
    }

    return familleArticle;
  }

  /** ✏️ Met à jour une famille d'article, met à jour dateModification, gère conflits */
  async update(id: string, updateFamilleArticleDto: UpdateFamilleArticleDto): Promise<FamilleArticle> {
    try {
      const updatedFamilleArticle = await this.familleArticleModel
        .findByIdAndUpdate(
          id,
          {
            ...updateFamilleArticleDto,
            dateModification: new Date(), // ⏱️ Mise à jour automatique de la date
          },
          { new: true, runValidators: true } // ✅ Retourne l'objet mis à jour et valide les champs
        )
        .exec();

      // ❌ Si aucune famille d'article n'est trouvée avec l'ID
      if (!updatedFamilleArticle) {
        throw new NotFoundException(`Famille d'article avec l'ID ${id} non trouvée`);
      }
      return updatedFamilleArticle;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Une famille d\'article avec ce nom existe déjà');
      }
      throw error;
    }
  }

  /** ❌ Supprime une famille d'article. NotFound si absente */
  async remove(id: string): Promise<{ message: string }> {
    const deletedFamilleArticle = await this.familleArticleModel.findByIdAndDelete(id).exec();

    if (!deletedFamilleArticle) {
      throw new NotFoundException(`Famille d'article avec l'ID ${id} non trouvée`);
    }

    return { message: 'Famille d\'article supprimée avec succès' };
  }

  /** 🔎 Recherche par nom (regex insensible à la casse) */
  async search(query: string): Promise<FamilleArticle[]> {
    const regex = new RegExp(query, 'i'); // 🧠 Expression insensible à la casse

    return await this.familleArticleModel
      .find({
        nom: regex,
      })
      .sort({ dateCreation: -1 }) // 🕒 Résultats triés du plus récent au plus ancien
      .exec();
  }

  /** 📊 Statistiques: total de familles d'articles */
  async getStats(): Promise<{
    total: number;
  }> {
    const total = await this.familleArticleModel.countDocuments().exec(); // 🔢 Nombre total de familles d'articles

    return {
      total,
    };
  }
} 