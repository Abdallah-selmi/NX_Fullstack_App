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

// Import du service client qui contient la logique métier
import { ClientService } from '../services/client.service';

// Import des interfaces et DTOs partagés entre le back-end et le front-end
import {
  CreateClientDto,
  UpdateClientDto,
  IClient,
  ApiResponse,
  IClientStats
} from '@mag-admin-fullstack-app/shared-models';

// Tag Swagger pour regrouper les routes Clients
@ApiTags('Clients')
// Route racine du contrôleur: /clients
@Controller('clients')
export class ClientController {
  // Injection du service via le constructeur (DI NestJS)
  constructor(private readonly clientService: ClientService) {}

  /**
   * Créer un nouveau client
   * Méthode HTTP : POST /clients
   * Corps de requête : CreateClientDto (nom, prénom, email, etc.)
   * Réponse : ApiResponse contenant le client créé
   */
  // Route: POST /clients — créer un client
  @Post()
  @HttpCode(HttpStatus.CREATED) // Code 201 Created
  @ApiOperation({ summary: 'Créer un client' })
  async create(@Body() createClientDto: CreateClientDto): Promise<ApiResponse<IClient>> {
    // Appel du service pour créer
    const client = await this.clientService.create(createClientDto);
    return {
      success: true,
      data: client,
      message: 'Client créé avec succès'
    };
  }

  /**
   * Récupérer tous les clients
   * Méthode HTTP : GET /clients
   * Réponse : ApiResponse contenant la liste des clients
   */
  // Route: GET /clients — lister les clients
  @Get()
  @ApiOperation({ summary: 'Lister tous les clients' })
  async findAll(): Promise<ApiResponse<IClient[]>> {
    const clients = await this.clientService.findAll();
    return {
      success: true,
      data: clients
    };
  }

  /**
   * Récupérer les statistiques globales sur les clients
   * Méthode HTTP : GET /clients/stats
   * Réponse : total, nombre de clients actifs/inactifs
   */
  // Route: GET /clients/stats — statistiques
  @Get('stats')
  @ApiOperation({ summary: 'Statistiques des clients' })
  async getStats(): Promise<ApiResponse<IClientStats>> {
    const stats = await this.clientService.getStats();
    return {
      success: true,
      data: stats
    };
  }

  /**
   * Rechercher des clients par mot-clé
   * Méthode HTTP : GET /clients/search?q=...
   * Réponse : liste des clients correspondant au critère
   */
  // Route: GET /clients/search?q=... — recherche multi-champs
  @Get('search')
  @ApiOperation({ summary: 'Rechercher des clients par mot-clé' })
  @ApiQuery({ name: 'q', required: false, description: 'Mot-clé' })
  async search(@Query('q') query: string): Promise<ApiResponse<IClient[]>> {
    let clients;
    if (!query) {
      // Si aucune requête, on retourne tous les clients
      clients = await this.clientService.findAll();
    } else {
      // Sinon, on effectue une recherche
      clients = await this.clientService.search(query);
    }
    return {
      success: true,
      data: clients
    };
  }

  /**
   * Récupérer un seul client par son ID
   * Méthode HTTP : GET /clients/:id
   * Réponse : un client
   */
  // Route: GET /clients/:id — détail
  @Get(':id')
  @ApiOperation({ summary: 'Obtenir un client par ID' })
  @ApiParam({ name: 'id', description: 'ID du client' })
  async findOne(@Param('id') id: string): Promise<ApiResponse<IClient>> {
    const client = await this.clientService.findOne(id);
    return {
      success: true,
      data: client
    };
  }

  /**
   * Récupérer un client via son adresse email
   * Méthode HTTP : GET /clients/email/:email
   */
  // Route: GET /clients/email/:email — recherche par email
  @Get('email/:email')
  @ApiOperation({ summary: 'Obtenir un client par email' })
  @ApiParam({ name: 'email', description: 'Email' })
  async findByEmail(@Param('email') email: string): Promise<ApiResponse<IClient>> {
    const client = await this.clientService.findByEmail(email);
    return {
      success: true,
      data: client
    };
  }

  /**
   * Mettre à jour les informations d'un client
   * Méthode HTTP : PATCH /clients/:id
   * Corps : UpdateClientDto (tous les champs optionnels)
   */
  // Route: PATCH /clients/:id — mise à jour
  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un client' })
  @ApiParam({ name: 'id', description: 'ID du client' })
  async update(
    @Param('id') id: string,
    @Body() updateClientDto: UpdateClientDto
  ): Promise<ApiResponse<IClient>> {
    const client = await this.clientService.update(id, updateClientDto);
    return {
      success: true,
      data: client,
      message: 'Client mis à jour avec succès'
    };
  }

  /**
   * Supprimer un client
   * Méthode HTTP : DELETE /clients/:id
   * Réponse : null + message
   */
  // Route: DELETE /clients/:id — suppression
  @Delete(':id')
  @HttpCode(HttpStatus.OK) // Code 200
  @ApiOperation({ summary: 'Supprimer un client' })
  @ApiParam({ name: 'id', description: 'ID du client' })
  async remove(@Param('id') id: string): Promise<ApiResponse<null>> {
    await this.clientService.remove(id);
    return {
      success: true,
      data: null,
      message: 'Client supprimé avec succès'
    };
  }
}
