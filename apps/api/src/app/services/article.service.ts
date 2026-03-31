// Service Article: contient la logique métier et l'accès aux données (Mongoose)
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// Injection du modèle Mongoose via NestJS
import { InjectModel } from '@nestjs/mongoose';
// Type générique pour manipuler les documents Mongoose
import { Model } from 'mongoose';
// Modèle Article et type de document
import { Article, ArticleDocument } from '../models/article.model';
// DTO partagés pour créer/mettre à jour un article
import { CreateArticleDto, UpdateArticleDto } from '@mag-admin-fullstack-app/shared-models';

// Marque la classe injectable (DI)
@Injectable()
export class ArticleService {
  constructor(
    // Modèle injecté pour interagir avec la collection "articles"
    @InjectModel(Article.name) private articleModel: Model<ArticleDocument>,
  ) {}

  // Crée un article, gère le conflit d'unicité (code 11000)
  async create(createArticleDto: CreateArticleDto): Promise<Article> {
    try {
      const createdArticle = new this.articleModel({
        ...createArticleDto,
        dateCreation: new Date(),
        dateModification: new Date(),
      });
      return await createdArticle.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Un article avec ce nom existe déjà');
      }
      throw error;
    }
  }

  // Liste tous les articles avec populate et tri descendant par date de création
  async findAll(): Promise<Article[]> {
    return await this.articleModel.find()
      .populate('fournisseurId', 'nom')
      .populate('familleId', 'nom')
      .populate('tvaId', 'taux')
      .sort({ dateCreation: -1 })
      .exec();
  }

  // Récupère un article par ID, NotFound si inexistant
  async findOne(id: string): Promise<Article> {
    const article = await this.articleModel.findById(id)
      .populate('fournisseurId', 'nom')
      .populate('familleId', 'nom')
      .populate('tvaId', 'taux')
      .exec();
    if (!article) {
      throw new NotFoundException(`Article avec l'ID ${id} non trouvé`);
    }
    return article;
  }

  // Met à jour un article avec validation, met à jour la date de modification
  async update(id: string, updateArticleDto: UpdateArticleDto): Promise<Article> {
    try {
      const updatedArticle = await this.articleModel.findByIdAndUpdate(
        id,
        { ...updateArticleDto, dateModification: new Date() },
        { new: true, runValidators: true }
      )
      .populate('fournisseurId', 'nom')
      .populate('familleId', 'nom')
      .populate('tvaId', 'taux')
      .exec();
      if (!updatedArticle) {
        throw new NotFoundException(`Article avec l'ID ${id} non trouvé`);
      }
      return updatedArticle;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Un article avec ce nom existe déjà');
      }
      throw error;
    }
  }

  // Supprime un article, NotFound si inexistant
  async remove(id: string): Promise<{ message: string }> {
    const deletedArticle = await this.articleModel.findByIdAndDelete(id).exec();
    if (!deletedArticle) {
      throw new NotFoundException(`Article avec l'ID ${id} non trouvé`);
    }
    return { message: "Article supprimé avec succès" };
  }

  // Recherche par désignation (nom) avec regex insensible à la casse
  async search(query: string): Promise<Article[]> {
    const regex = new RegExp(query, 'i');
    return await this.articleModel.find({ nom: regex })
      .populate('fournisseurId', 'nom')
      .populate('familleId', 'nom')
      .populate('tvaId', 'taux')
      .sort({ dateCreation: -1 })
      .exec();
  }

  // Filtre basé sur type/valeur: fournisseur|famille|tva|designation
  async filter(filterType: string, filterValue: string): Promise<Article[]> {
    const filterQuery: any = {};

    switch (filterType) {
      case 'fournisseur':
        filterQuery.fournisseurId = filterValue;
        break;
      case 'famille':
        filterQuery.familleId = filterValue;
        break;
      case 'tva':
        filterQuery.tvaId = filterValue;
        break;
      case 'designation':
        filterQuery.nom = { $regex: filterValue, $options: 'i' };
        break;
      default:
        return await this.findAll();
    }

    return await this.articleModel.find(filterQuery)
      .populate('fournisseurId', 'nom')
      .populate('familleId', 'nom')
      .populate('tvaId', 'taux')
      .sort({ dateCreation: -1 })
      .exec();
  }

  // Données d'exemple pour alimenter des filtres (à remplacer par vraies sources)
  async getFiltersData(): Promise<any> {
    // Récupérer les données pour les filtres depuis les autres collections
    // Note: Ces données devraient être récupérées depuis les services appropriés
    // Pour l'instant, on retourne des données fictives
    return {
      fournisseurs: [
        { _id: '1', nom: 'Fournisseur A' },
        { _id: '2', nom: 'Fournisseur B' },
        { _id: '3', nom: 'Fournisseur C' }
      ],
      familles: [
        { _id: '1', nom: 'Famille A' },
        { _id: '2', nom: 'Famille B' },
        { _id: '3', nom: 'Famille C' }
      ],
      tvas: [
        { _id: '1', taux: 19 },
        { _id: '2', taux: 7 },
        { _id: '3', taux: 0 }
      ]
    };
  }

  // Statistiques simples: total d'articles
  async getStats(): Promise<{ total: number }> {
    const total = await this.articleModel.countDocuments().exec();
    return { total };
  }
} 