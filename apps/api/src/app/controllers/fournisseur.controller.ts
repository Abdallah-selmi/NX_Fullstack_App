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

// Import du service fournisseur qui contient la logique métier
import { FournisseurService } from '../services/fournisseur.service';

// Import des interfaces et DTOs partagés entre le back-end et le front-end
import {
  CreateFournisseurDto,
  UpdateFournisseurDto,
  IFournisseur,
  ApiResponse,
  IFournisseurStats
} from '@mag-admin-fullstack-app/shared-models';

// Tag Swagger pour regrouper les routes Fournisseurs
@ApiTags('Fournisseurs')
// Route racine du contrôleur: /fournisseurs
@Controller('fournisseurs')
export class FournisseurController {
  // Injection du service via le constructeur
  constructor(private readonly fournisseurService: FournisseurService) {}

  /**
   * Créer un nouveau fournisseur
   * Méthode HTTP : POST /fournisseurs
   * Corps de requête : CreateFournisseurDto (nom, prénom, email, etc.)
   * Réponse : ApiResponse contenant le fournisseur créé
   */
  // Route: POST /fournisseurs — créer un fournisseur
  @Post()
  @HttpCode(HttpStatus.CREATED) // Code 201 Created
  @ApiOperation({ summary: 'Créer un fournisseur' })
  async create(@Body() createFournisseurDto: CreateFournisseurDto): Promise<ApiResponse<IFournisseur>> {
    // Appel du service pour créer
    const fournisseur = await this.fournisseurService.create(createFournisseurDto);
    return {
      success: true,
      data: fournisseur,
      message: 'Fournisseur créé avec succès'
    };
  }

  /**
   * Récupérer tous les fournisseurs
   * Méthode HTTP : GET /fournisseurs
   * Réponse : ApiResponse contenant la liste des fournisseurs
   */
  // Route: GET /fournisseurs — lister
  @Get()
  @ApiOperation({ summary: 'Lister tous les fournisseurs' })
  async findAll(): Promise<ApiResponse<IFournisseur[]>> {
    const fournisseurs = await this.fournisseurService.findAll();
    return {
      success: true,
      data: fournisseurs
    };
  }

  /**
   * Récupérer les statistiques globales sur les fournisseurs
   * Méthode HTTP : GET /fournisseurs/stats
   * Réponse : total, nombre de fournisseurs actifs/inactifs
   */
  // Route: GET /fournisseurs/stats — statistiques
  @Get('stats')
  @ApiOperation({ summary: 'Statistiques des fournisseurs' })
  async getStats(): Promise<ApiResponse<IFournisseurStats>> {
    const stats = await this.fournisseurService.getStats();
    return {
      success: true,
      data: stats
    };
  }

  /**
   * Rechercher des fournisseurs par mot-clé
   * Méthode HTTP : GET /fournisseurs/search?q=...
   * Réponse : liste des fournisseurs correspondant au critère
   */
  // Route: GET /fournisseurs/search?q=... — recherche multi-champs
  @Get('search')
  @ApiOperation({ summary: 'Rechercher des fournisseurs par mot-clé' })
  @ApiQuery({ name: 'q', required: false, description: 'Mot-clé' })
  async search(@Query('q') query: string): Promise<ApiResponse<IFournisseur[]>> {
    let fournisseurs;
    if (!query) {
      // Si aucune requête, on retourne tous les fournisseurs
      fournisseurs = await this.fournisseurService.findAll();
    } else {
      // Sinon, on effectue une recherche
      fournisseurs = await this.fournisseurService.search(query);
    }
    return {
      success: true,
      data: fournisseurs
    };
  }

  /**
   * Récupérer un seul fournisseur par son ID
   * Méthode HTTP : GET /fournisseurs/:id
   * Réponse : un fournisseur
   */
  // Route: GET /fournisseurs/:id — détail
  @Get(':id')
  @ApiOperation({ summary: 'Obtenir un fournisseur par ID' })
  @ApiParam({ name: 'id', description: 'ID du fournisseur' })
  async findOne(@Param('id') id: string): Promise<ApiResponse<IFournisseur>> {
    const fournisseur = await this.fournisseurService.findOne(id);
    return {
      success: true,
      data: fournisseur
    };
  }

  /**
   * Récupérer un fournisseur via son adresse email
   * Méthode HTTP : GET /fournisseurs/email/:email
   */
  // Route: GET /fournisseurs/email/:email — par email
  @Get('email/:email')
  @ApiOperation({ summary: 'Obtenir un fournisseur par email' })
  @ApiParam({ name: 'email', description: 'Email' })
  async findByEmail(@Param('email') email: string): Promise<ApiResponse<IFournisseur>> {
    const fournisseur = await this.fournisseurService.findByEmail(email);
    return {
      success: true,
      data: fournisseur
    };
  }

  /**
   * Mettre à jour les informations d'un fournisseur
   * Méthode HTTP : PATCH /fournisseurs/:id
   * Corps : UpdateFournisseurDto (tous les champs optionnels)
   */
  // Route: PATCH /fournisseurs/:id — mise à jour
  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un fournisseur' })
  @ApiParam({ name: 'id', description: 'ID du fournisseur' })
  async update(
  // 🔑 Récupère l'identifiant du fournisseur depuis l'URL : /fournisseurs/123
  @Param('id') id: string,

  // 📦 Récupère le corps de la requête HTTP (ex: { nom: 'Ali', ville: 'Tunis' })
  @Body() updateFournisseurDto: UpdateFournisseurDto
  ): Promise<ApiResponse<IFournisseur>> {
  // 🔁 Appelle le service pour effectuer la mise à jour dans la base de données
  const fournisseur = await this.fournisseurService.update(id, updateFournisseurDto);

  // ✅ Retourne la réponse au format standardisé
  return {
    success: true, // indique que l’opération a réussi
    data: fournisseur, // retourne le fournisseur mis à jour
    message: 'Fournisseur mis à jour avec succès' // message utile pour l’utilisateur
  };
}


  /**
   * Supprimer un fournisseur
   * Méthode HTTP : DELETE /fournisseurs/:id
   * Réponse : null + message
   */
  // Route: DELETE /fournisseurs/:id — suppression
  @Delete(':id')
  @HttpCode(HttpStatus.OK) // Code 200
  @ApiOperation({ summary: 'Supprimer un fournisseur' })
  @ApiParam({ name: 'id', description: 'ID du fournisseur' })
  async remove(@Param('id') id: string): Promise<ApiResponse<null>> {
    await this.fournisseurService.remove(id);
    return {
      success: true,
      data: null,
      message: 'Fournisseur supprimé avec succès'
    };
  }
}
