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

// Import du service TVA qui contient la logique métier
import { TvaService } from '../services/tva.service';

// Import des interfaces et DTOs partagés entre le back-end et le front-end
import {
  CreateTvaDto,
  UpdateTvaDto,
  ITva,
  ApiResponse,
  ITvaStats
} from '@mag-admin-fullstack-app/shared-models';

// Tag Swagger pour regrouper les routes TVA
@ApiTags('TVA')
// Route racine du contrôleur: /tva
@Controller('tva')
export class TvaController {
  // Injection du service via le constructeur (DI NestJS)
  constructor(private readonly tvaService: TvaService) {}

  /**
   * Créer une nouvelle TVA
   * Méthode HTTP : POST /tva
   * Corps de requête : CreateTvaDto (nom, taux, description, etc.)
   * Réponse : ApiResponse contenant la TVA créée
   */
  // Route: POST /tva — créer une TVA
  @Post()
  @HttpCode(HttpStatus.CREATED) // Code 201 Created
  @ApiOperation({ summary: 'Créer une TVA' })
  async create(@Body() createTvaDto: CreateTvaDto): Promise<ApiResponse<ITva>> {
    const tva = await this.tvaService.create(createTvaDto); // Appel du service pour créer
    return {
      success: true,
      data: tva,
      message: 'TVA créée avec succès'
    };
  }

  /**
   * Initialiser les TVA par défaut (7%, 13%, 19%, 0%)
   * Méthode HTTP : POST /tva/init
   * Réponse : ApiResponse contenant les TVA créées
   */
  // Route: POST /tva/init — insérer les TVA par défaut
  @Post('init')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Initialiser les TVA par défaut' })
  async initializeDefaultTva(): Promise<ApiResponse<ITva[]>> {
    const defaultTva = [
      { taux: 7 },
      { taux: 13 },
      { taux: 19 },
      { taux: 0 }
    ];

    const createdTva = [];
    for (const tvaData of defaultTva) {
      try {
        const tva = await this.tvaService.create(tvaData);
        createdTva.push(tva);
      } catch (error) {
        // Si la TVA existe déjà, on continue
        console.log(`TVA ${tvaData.taux}% existe déjà`);
      }
    }

    return {
      success: true,
      data: createdTva,
      message: `${createdTva.length} TVA(s) initialisée(s) avec succès`
    };
  }

  /**
   * Récupérer toutes les TVA
   * Méthode HTTP : GET /tva
   * Réponse : ApiResponse contenant la liste des TVA
   */
  @Get()
  @ApiOperation({ summary: 'Lister toutes les TVA' })
  async findAll(): Promise<ApiResponse<ITva[]>> {
    const tvaList = await this.tvaService.findAll();
    return {
      success: true,
      data: tvaList
    };
  }

  /**
   * Récupérer les statistiques globales sur les TVA
   * Méthode HTTP : GET /tva/stats
   * Réponse : total, nombre de TVA actives/inactives
   */
  @Get('stats')
  @ApiOperation({ summary: 'Statistiques des TVA' })
  async getStats(): Promise<ApiResponse<ITvaStats>> {
    const stats = await this.tvaService.getStats();
    return {
      success: true,
      data: stats
    };
  }

  /**
   * Récupérer une seule TVA par son ID
   * Méthode HTTP : GET /tva/:id
   * Réponse : une TVA
   */
  @Get(':id')
  @ApiOperation({ summary: 'Obtenir une TVA par ID' })
  @ApiParam({ name: 'id', description: 'ID de la TVA' })
  async findOne(@Param('id') id: string): Promise<ApiResponse<ITva>> {
    const tva = await this.tvaService.findOne(id);
    return {
      success: true,
      data: tva
    };
  }

  /**
   * Récupérer une TVA via son taux
   * Méthode HTTP : GET /tva/taux/:taux
   */
  @Get('taux/:taux')
  @ApiOperation({ summary: 'Obtenir une TVA par taux' })
  @ApiParam({ name: 'taux', description: 'Taux de TVA' })
  async findByTaux(@Param('taux') taux: string): Promise<ApiResponse<ITva>> {
    const tva = await this.tvaService.findByTaux(parseFloat(taux));
    return {
      success: true,
      data: tva
    };
  }

  /**
   * Mettre à jour les informations d'une TVA
   * Méthode HTTP : PATCH /tva/:id
   * Corps : UpdateTvaDto (tous les champs optionnels)
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour une TVA' })
  @ApiParam({ name: 'id', description: 'ID de la TVA' })
  async update(
    @Param('id') id: string,
    @Body() updateTvaDto: UpdateTvaDto
  ): Promise<ApiResponse<ITva>> {
    const tva = await this.tvaService.update(id, updateTvaDto);
    return {
      success: true,
      data: tva,
      message: 'TVA mise à jour avec succès'
    };
  }

  /**
   * Supprimer une TVA
   * Méthode HTTP : DELETE /tva/:id
   * Réponse : null + message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK) // Code 200
  @ApiOperation({ summary: 'Supprimer une TVA' })
  @ApiParam({ name: 'id', description: 'ID de la TVA' })
  async remove(@Param('id') id: string): Promise<ApiResponse<null>> {
    await this.tvaService.remove(id);
    return {
      success: true,
      data: null,
      message: 'TVA supprimée avec succès'
    };
  }
} 