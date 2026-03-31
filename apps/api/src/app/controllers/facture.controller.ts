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
  HttpException,
  HttpStatus,
} from '@nestjs/common';
// Décorateurs Swagger pour documenter les endpoints
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { FactureService } from '../services/facture.service';
import { CreateFactureDto, UpdateFactureDto } from '@mag-admin-fullstack-app/shared-models';

// Tag Swagger pour regrouper les routes Factures
@ApiTags('Factures')
// Route racine du contrôleur: /factures
@Controller('factures')
export class FactureController {
  constructor(private readonly factureService: FactureService) {}

  // Route: POST /factures — créer une facture
  @Post()
  @ApiOperation({ summary: 'Créer une facture' })
  async create(@Body() createFactureDto: CreateFactureDto) {
    try {
      const facture = await this.factureService.create(createFactureDto);
      return {
        success: true,
        message: 'Facture créée avec succès',
        data: facture,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Erreur lors de la création de la facture',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Route: GET /factures — lister
  @Get()
  @ApiOperation({ summary: 'Lister toutes les factures' })
  async findAll() {
    try {
      const factures = await this.factureService.findAll();
      return {
        success: true,
        message: 'Factures récupérées avec succès',
        data: factures,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Erreur lors de la récupération des factures',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Route: GET /factures/search?q=... — recherche
  @Get('search')
  @ApiOperation({ summary: 'Rechercher des factures' })
  @ApiQuery({ name: 'q', required: false, description: 'Mot-clé' })
  async search(@Query('q') query: string) {
    try {
      const factures = await this.factureService.search(query);
      return {
        success: true,
        message: 'Recherche effectuée avec succès',
        data: factures,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Erreur lors de la recherche',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Route: GET /factures/filter?status=&period= — filtrage
  @Get('filter')
  @ApiOperation({ summary: 'Filtrer les factures' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'period', required: false, description: 'today|week|month|year' })
  async filter(
    @Query('status') status?: string,
    @Query('period') period?: string,
  ) {
    try {
      let factures;
      if (status && status !== 'all') {
        factures = await this.factureService.filterByStatus(status);
      } else if (period && period !== 'all') {
        factures = await this.factureService.filterByPeriod(period);
      } else {
        factures = await this.factureService.findAll();
      }

      return {
        success: true,
        message: 'Filtrage effectué avec succès',
        data: factures,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Erreur lors du filtrage',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Route: GET /factures/stats — statistiques
  @Get('stats')
  @ApiOperation({ summary: 'Statistiques des factures' })
  async getStats() {
    try {
      const stats = await this.factureService.getStats();
      return {
        success: true,
        message: 'Statistiques récupérées avec succès',
        data: stats,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Erreur lors de la récupération des statistiques',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Route: GET /factures/generate-numero — générer un numéro FAC-######
  @Get('generate-numero')
  @ApiOperation({ summary: 'Générer un numéro de facture' })
  async generateNumero() {
    try {
      const numero = await this.factureService.generateNumero();
      return {
        success: true,
        message: 'Numéro généré avec succès',
        data: numero,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Erreur lors de la génération du numéro',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Route: GET /factures/:id — détail
  @Get(':id')
  @ApiOperation({ summary: 'Obtenir une facture par ID' })
  @ApiParam({ name: 'id', description: 'ID de la facture' })
  async findOne(@Param('id') id: string) {
    try {
      const facture = await this.factureService.findOne(id);
      return {
        success: true,
        message: 'Facture récupérée avec succès',
        data: facture,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Facture non trouvée',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  // Route: PATCH /factures/:id — mise à jour
  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour une facture' })
  @ApiParam({ name: 'id', description: 'ID de la facture' })
  async update(@Param('id') id: string, @Body() updateFactureDto: UpdateFactureDto) {
    try {
      const facture = await this.factureService.update(id, updateFactureDto);
      return {
        success: true,
        message: 'Facture mise à jour avec succès',
        data: facture,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Erreur lors de la mise à jour',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Route: PATCH /factures/:id/status — changer le statut
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut de la facture' })
  @ApiParam({ name: 'id', description: 'ID de la facture' })
  async changeStatus(@Param('id') id: string, @Body() body: { status: string }) {
    try {
      const facture = await this.factureService.changeStatus(id, body.status);
      return {
        success: true,
        message: 'Statut mis à jour avec succès',
        data: facture,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Erreur lors du changement de statut',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Route: DELETE /factures/:id — suppression
  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une facture' })
  @ApiParam({ name: 'id', description: 'ID de la facture' })
  async remove(@Param('id') id: string) {
    try {
      await this.factureService.remove(id);
      return {
        success: true,
        message: 'Facture supprimée avec succès',
        data: null,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Erreur lors de la suppression',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Route: GET /factures/:id/pdf — générer PDF (simulation)
  @Get(':id/pdf')
  @ApiOperation({ summary: 'Générer le PDF de la facture (simulation)' })
  @ApiParam({ name: 'id', description: 'ID de la facture' })
  async generatePdf(@Param('id') id: string) {
    try {
      const pdfData = await this.factureService.generatePdf(id);
      return {
        success: true,
        message: 'PDF généré avec succès',
        data: pdfData,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Erreur lors de la génération du PDF',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
} 