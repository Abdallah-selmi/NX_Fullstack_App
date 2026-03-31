// Désactive la règle Nx pour permettre les imports inter-projets si nécessaire
/* eslint-disable @nx/enforce-module-boundaries */
// Import des décorateurs de contrôleur et des utilitaires HTTP de NestJS
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpStatus, HttpCode } from '@nestjs/common';
// Import des décorateurs Swagger pour la documentation OpenAPI
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
// Import du service métier des articles
import { ArticleService } from '../services/article.service';
// Import des types partagés (DTO, modèles et enveloppe de réponse)
import { CreateArticleDto, UpdateArticleDto, IArticle, ApiResponse, IArticleStats } from '@mag-admin-fullstack-app/shared-models';

// Groupe Swagger: toutes les routes de ce contrôleur seront sous l'étiquette "Articles"
@ApiTags('Articles')
// Route racine du contrôleur: /article
@Controller('article')
export class ArticleController {
  // Injection du service Article via le constructeur (DI NestJS)
  constructor(private readonly articleService: ArticleService) {}

  // Route: POST /article — création d'un article
  @Post()
  // Force le code HTTP 201 Created
  @HttpCode(HttpStatus.CREATED)
  // Description Swagger de l'opération
  @ApiOperation({ summary: 'Créer un article' })
  // Corps de requête: CreateArticleDto — Retour: ApiResponse<IArticle>
  async create(@Body() createArticleDto: CreateArticleDto): Promise<ApiResponse<IArticle>> {
    // Délègue la création au service
    const article = await this.articleService.create(createArticleDto);
    // Enveloppe de réponse standardisée
    return {
      success: true,
      data: article,
      message: "Article créé avec succès"
    };
  }

  // Route: GET /article — liste des articles
  @Get()
  @ApiOperation({ summary: 'Lister tous les articles' })
  async findAll(): Promise<ApiResponse<IArticle[]>> {
    // Récupération via le service
    const articles = await this.articleService.findAll();
    return {
      success: true,
      data: articles
    };
  }

  // Route: GET /article/stats — statistiques globales
  @Get('stats')
  @ApiOperation({ summary: 'Statistiques des articles' })
  async getStats(): Promise<ApiResponse<IArticleStats>> {
    // Récupération des stats via le service
    const stats = await this.articleService.getStats();
    return {
      success: true,
      data: stats
    };
  }

  // Route: GET /article/search?q=... — recherche par mot-clé
  @Get('search')
  @ApiOperation({ summary: 'Rechercher des articles par mot-clé' })
  @ApiQuery({ name: 'q', required: false, description: 'Mot-clé à rechercher' })
  async search(@Query('q') query: string): Promise<ApiResponse<IArticle[]>> {
    // Si aucun mot-clé, retourne tout; sinon effectue la recherche
    let articles;
    if (!query) {
      articles = await this.articleService.findAll();
    } else {
      articles = await this.articleService.search(query);
    }
    return {
      success: true,
      data: articles
    };
  }

  // Route: GET /article/filter?type=&value= — filtrage
  @Get('filter')
  @ApiOperation({ summary: 'Filtrer les articles' })
  @ApiQuery({ name: 'type', required: true, description: 'Type de filtre (fournisseur|famille|tva|designation)' })
  @ApiQuery({ name: 'value', required: true, description: 'Valeur du filtre' })
  async filter(
    // Type de filtre: fournisseur|famille|tva|designation
    @Query('type') filterType: string,
    // Valeur du filtre: ID ou chaîne
    @Query('value') filterValue: string
  ): Promise<ApiResponse<IArticle[]>> {
    // Délègue le filtrage au service
    const articles = await this.articleService.filter(filterType, filterValue);
    return {
      success: true,
      data: articles
    };
  }

  // Route: GET /article/filters-data — données d'exemple pour alimenter des filtres
  @Get('filters-data')
  @ApiOperation({ summary: 'Obtenir les données pour les filtres (exemple)' })
  async getFiltersData(): Promise<ApiResponse<any>> {
    // Appelle une méthode de service (actuellement renvoie des données fictives)
    const filtersData = await this.articleService.getFiltersData();
    return {
      success: true,
      data: filtersData
    };
  }

  // Route: GET /article/:id — détail d'un article
  @Get(':id')
  @ApiOperation({ summary: "Obtenir un article par ID" })
  @ApiParam({ name: 'id', description: "ID de l'article" })
  async findOne(@Param('id') id: string): Promise<ApiResponse<IArticle>> {
    // Récupère l'article via le service (NotFound si inexistant)
    const article = await this.articleService.findOne(id);
    return {
      success: true,
      data: article
    };
  }

  // Route: PATCH /article/:id — mise à jour d'un article
  @Patch(':id')
  @ApiOperation({ summary: "Mettre à jour un article" })
  @ApiParam({ name: 'id', description: "ID de l'article" })
  async update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto): Promise<ApiResponse<IArticle>> {
    // Met à jour via le service (validation + gestion des conflits)
    const article = await this.articleService.update(id, updateArticleDto);
    return {
      success: true,
      data: article,
      message: "Article mis à jour avec succès"
    };
  }

  // Route: DELETE /article/:id — suppression d'un article
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Supprimer un article" })
  @ApiParam({ name: 'id', description: "ID de l'article" })
  async remove(@Param('id') id: string): Promise<ApiResponse<null>> {
    // Supprime via le service (NotFound si inexistant)
    await this.articleService.remove(id);
    return {
      success: true,
      data: null,
      message: "Article supprimé avec succès"
    };
  }
} 