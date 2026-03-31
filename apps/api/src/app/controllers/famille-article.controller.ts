// Import des décorateurs NestJS pour définir les routes, les paramètres, les statuts HTTP, etc.
// Désactive la règle Nx pour permettre les imports trans-projets si nécessaire
/* eslint-disable @nx/enforce-module-boundaries */
// Import des décorateurs NestJS pour les routes et utilitaires HTTP
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
// Décorateurs Swagger pour documenter les endpoints
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';

// Import du service Famille d'article qui contient la logique métier
import { FamilleArticleService } from '../services/famille-article.service';

// Import des interfaces et DTOs partagés entre le back-end et le front-end
import {
  CreateFamilleArticleDto,
  UpdateFamilleArticleDto,
  IFamilleArticle,
  ApiResponse,
  IFamilleArticleStats
} from '@mag-admin-fullstack-app/shared-models';

// Tag Swagger pour regrouper les routes Familles d'articles
@ApiTags('Familles d\'articles')
// Route racine du contrôleur: /famille-article
@Controller('famille-article')
export class FamilleArticleController {
  // Injection du service via le constructeur (DI NestJS)
  constructor(private readonly familleArticleService: FamilleArticleService) {}

  /**
   * Créer une nouvelle famille d'article
   * Méthode HTTP : POST /famille-article
   * Corps de requête : CreateFamilleArticleDto (nom)
   * Réponse : ApiResponse contenant la famille d'article créée
   */
  // Route: POST /famille-article — créer une famille d'article
  @Post()
  @HttpCode(HttpStatus.CREATED) // Code 201 Created
  @ApiOperation({ summary: "Créer une famille d'article" })
  async create(@Body() createFamilleArticleDto: CreateFamilleArticleDto): Promise<ApiResponse<IFamilleArticle>> {
    const familleArticle = await this.familleArticleService.create(createFamilleArticleDto);
    return {
      success: true,
      data: familleArticle,
      message: 'Famille d\'article créée avec succès'
    };
  }

  /**
   * Initialiser les familles d'articles par défaut
   * Méthode HTTP : POST /famille-article/init
   * Réponse : ApiResponse contenant les familles d'articles créées
   */
  // Route: POST /famille-article/init — insérer des familles par défaut
  @Post('init')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Initialiser des familles d'article par défaut" })
  async initializeDefaultFamilleArticle(): Promise<ApiResponse<IFamilleArticle[]>> {
    const defaultFamilles = [
      { nom: 'Électronique' },
      { nom: 'Vêtements' },
      { nom: 'Alimentation' },
      { nom: 'Livres' },
      { nom: 'Sport' },
      { nom: 'Maison' }
    ];

    const createdFamilles = [];
    for (const familleData of defaultFamilles) {
      try {
        const famille = await this.familleArticleService.create(familleData);
        createdFamilles.push(famille);
      } catch (error) {
        // Si la famille existe déjà, on continue
        console.log(`Famille ${familleData.nom} existe déjà`);
      }
    }

    return {
      success: true,
      data: createdFamilles,
      message: `${createdFamilles.length} famille(s) d'article(s) initialisée(s) avec succès`
    };
  }

  /**
   * Récupérer toutes les familles d'articles
   * Méthode HTTP : GET /famille-article
   * Réponse : ApiResponse contenant la liste des familles d'articles
   */
  // Route: GET /famille-article — lister
  @Get()
  @ApiOperation({ summary: "Lister toutes les familles d'article" })
  async findAll(): Promise<ApiResponse<IFamilleArticle[]>> {
    const familleArticleList = await this.familleArticleService.findAll();
    return {
      success: true,
      data: familleArticleList
    };
  }

  /**
   * Récupérer les statistiques globales sur les familles d'articles
   * Méthode HTTP : GET /famille-article/stats
   * Réponse : total, nombre de familles d'articles
   */
  // Route: GET /famille-article/stats — statistiques
  @Get('stats')
  @ApiOperation({ summary: "Statistiques des familles d'article" })
  async getStats(): Promise<ApiResponse<IFamilleArticleStats>> {
    const stats = await this.familleArticleService.getStats();
    return {
      success: true,
      data: stats
    };
  }

  /**
   * Rechercher des familles d'articles par mot-clé
   * Méthode HTTP : GET /famille-article/search?q=...
   * Réponse : liste des familles d'articles correspondant au critère
   */
  // Route: GET /famille-article/search?q=... — recherche
  @Get('search')
  @ApiOperation({ summary: "Rechercher des familles d'article" })
  @ApiQuery({ name: 'q', required: false, description: 'Mot-clé' })
  async search(@Query('q') query: string): Promise<ApiResponse<IFamilleArticle[]>> {
    let familleArticleList;
    if (!query) {
      // Si aucune requête, on retourne toutes les familles d'articles
      familleArticleList = await this.familleArticleService.findAll();
    } else {
      // Sinon, on effectue une recherche
      familleArticleList = await this.familleArticleService.search(query);
    }
    return {
      success: true,
      data: familleArticleList
    };
  }

  /**
   * Récupérer une seule famille d'article par son ID
   * Méthode HTTP : GET /famille-article/:id
   * Réponse : une famille d'article
   */
  // Route: GET /famille-article/:id — détail
  @Get(':id')
  @ApiOperation({ summary: "Obtenir une famille d'article par ID" })
  @ApiParam({ name: 'id', description: "ID de la famille d'article" })
  async findOne(@Param('id') id: string): Promise<ApiResponse<IFamilleArticle>> {
    const familleArticle = await this.familleArticleService.findOne(id);
    return {
      success: true,
      data: familleArticle
    };
  }

  /**
   * Récupérer une famille d'article via son nom
   * Méthode HTTP : GET /famille-article/nom/:nom
   */
  // Route: GET /famille-article/nom/:nom — par nom
  @Get('nom/:nom')
  @ApiOperation({ summary: "Obtenir une famille d'article par nom" })
  @ApiParam({ name: 'nom', description: 'Nom' })
  async findByName(@Param('nom') nom: string): Promise<ApiResponse<IFamilleArticle>> {
    const familleArticle = await this.familleArticleService.findByName(nom);
    return {
      success: true,
      data: familleArticle
    };
  }

  /**
   * Mettre à jour les informations d'une famille d'article
   * Méthode HTTP : PATCH /famille-article/:id
   * Corps : UpdateFamilleArticleDto (tous les champs optionnels)
   */
  // Route: PATCH /famille-article/:id — mise à jour
  @Patch(':id')
  @ApiOperation({ summary: "Mettre à jour une famille d'article" })
  @ApiParam({ name: 'id', description: "ID de la famille d'article" })
  async update(
    @Param('id') id: string,
    @Body() updateFamilleArticleDto: UpdateFamilleArticleDto
  ): Promise<ApiResponse<IFamilleArticle>> {
    const familleArticle = await this.familleArticleService.update(id, updateFamilleArticleDto);
    return {
      success: true,
      data: familleArticle,
      message: 'Famille d\'article mise à jour avec succès'
    };
  }

  /**
   * Supprimer une famille d'article
   * Méthode HTTP : DELETE /famille-article/:id
   * Réponse : null + message
   */
  // Route: DELETE /famille-article/:id — suppression
  @Delete(':id')
  @HttpCode(HttpStatus.OK) // Code 200
  @ApiOperation({ summary: "Supprimer une famille d'article" })
  @ApiParam({ name: 'id', description: "ID de la famille d'article" })
  async remove(@Param('id') id: string): Promise<ApiResponse<null>> {
    await this.familleArticleService.remove(id);
    return {
      success: true,
      data: null,
      message: 'Famille d\'article supprimée avec succès'
    };
  }
} 