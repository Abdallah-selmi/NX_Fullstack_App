// Service Facture: logique métier (calculs) + accès données via Mongoose
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
// Injection du modèle Mongoose via NestJS
import { InjectModel } from '@nestjs/mongoose';
// Type générique pour manipuler les documents Mongoose
import { Model } from 'mongoose';
// Modèle Facture et enum Statut
import { Facture, FactureDocument, StatutFacture } from '../models/facture.model';
// DTO partagés pour créer/mettre à jour une facture
import { CreateFactureDto, UpdateFactureDto, StatutFacture as SharedStatutFacture } from '@mag-admin-fullstack-app/shared-models';

export interface FactureStats {
  totalFactures: number;
  totalMontant: number;
  facturesEnregistrees: number;
  facturesEnAttente: number;
  facturesPayees: number;
  facturesAnnulees: number;
  montantMoyen: number;
}

@Injectable()
export class FactureService {
  constructor(
    @InjectModel(Facture.name) private factureModel: Model<FactureDocument>,
  ) {}

  // Créer une nouvelle facture (vérifie numéro unique, valide lignes, calcule totaux)
  async create(createFactureDto: CreateFactureDto): Promise<Facture> {
    // Vérifier si le numéro de facture existe déjà
    const existingFacture = await this.factureModel.findOne({
      numero: createFactureDto.numero,
    });
    if (existingFacture) {
      throw new BadRequestException('Le numéro de facture existe déjà');
    }

    // Validation des données
    if (!createFactureDto.lignesFacture || createFactureDto.lignesFacture.length === 0) {
      throw new BadRequestException('La facture doit contenir au moins une ligne');
    }

    // Calculer les totaux
    const { sousTotalHT, totalRemise, totalHT, totalTVA, totalTTC } = 
      this.calculerTotaux(createFactureDto.lignesFacture);

    const facture = new this.factureModel({
      ...createFactureDto,
      date: new Date(createFactureDto.date),
      sousTotalHT,
      totalRemise,
      totalHT,
      totalTVA,
      totalTTC,
      // Utiliser le statut fourni ou 'en attente' par défaut
      status: createFactureDto.status || StatutFacture.EN_ATTENTE,
    });

    return facture.save();
  }

  // Récupérer toutes les factures (tri par createdAt desc)
  async findAll(): Promise<Facture[]> {
    return this.factureModel.find().sort({ createdAt: -1 }).exec();
  }

  // Récupérer une facture par ID, NotFound si absente
  async findOne(id: string): Promise<Facture> {
    const facture = await this.factureModel.findById(id).exec();
    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }
    return facture;
  }

  // Mettre à jour une facture; recalcule les totaux si lignes changent et normalise date
  async update(id: string, updateFactureDto: UpdateFactureDto): Promise<Facture> {
    const facture = await this.factureModel.findById(id);
    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    // Si les lignes de facture sont mises à jour, recalculer les totaux
    if (updateFactureDto.lignesFacture) {
      const { sousTotalHT, totalRemise, totalHT, totalTVA, totalTTC } = 
        this.calculerTotaux(updateFactureDto.lignesFacture);
      
      updateFactureDto = {
        ...updateFactureDto,
        sousTotalHT,
        totalRemise,
        totalHT,
        totalTVA,
        totalTTC,
      };
    }

    // Si la date est fournie, s'assurer qu'elle est au bon format
    if (updateFactureDto.date && typeof updateFactureDto.date === 'string') {
      updateFactureDto.date = new Date(updateFactureDto.date);
    }

    const updatedFacture = await this.factureModel
      .findByIdAndUpdate(id, updateFactureDto, { new: true })
      .exec();

    if (!updatedFacture) {
      throw new NotFoundException('Facture non trouvée');
    }

    return updatedFacture;
  }

  // Supprimer une facture; NotFound si absente
  async remove(id: string): Promise<void> {
    const result = await this.factureModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Facture non trouvée');
    }
  }

  // Rechercher des factures (par numéro et destinataireNom)
  async search(query: string): Promise<Facture[]> {
    return this.factureModel.find({
      $or: [
        { numero: { $regex: query, $options: 'i' } },
        { destinataireNom: { $regex: query, $options: 'i' } },
      ],
    }).exec();
  }

  // Filtrer les factures par statut
  async filterByStatus(status: string): Promise<Facture[]> {
    return this.factureModel.find({ status }).exec();
  }

  // Filtrer les factures par période (today|week|month|year)
  async filterByPeriod(period: string): Promise<Facture[]> {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        return this.findAll();
    }

    return this.factureModel.find({
      date: { $gte: startDate, $lte: now },
    }).exec();
  }

  // Obtenir les statistiques des factures (counts + somme + moyenne)
  async getStats(): Promise<FactureStats> {
    const [
      totalFactures,
      facturesEnregistrees,
      facturesEnAttente,
      facturesPayees,
      facturesAnnulees,
      totalMontant,
    ] = await Promise.all([
      this.factureModel.countDocuments(),
      this.factureModel.countDocuments({ status: StatutFacture.ENREGISTREE }),
      this.factureModel.countDocuments({ status: StatutFacture.EN_ATTENTE }),
      this.factureModel.countDocuments({ status: StatutFacture.PAYEE }),
      this.factureModel.countDocuments({ status: StatutFacture.ANNULEE }),
      this.factureModel.aggregate([
        { $group: { _id: null, total: { $sum: '$totalTTC' } } },
      ]),
    ]);

    const montantMoyen = totalFactures > 0 ? (totalMontant[0]?.total || 0) / totalFactures : 0;

    return {
      totalFactures,
      totalMontant: totalMontant[0]?.total || 0,
      facturesEnregistrees,
      facturesEnAttente,
      facturesPayees,
      facturesAnnulees,
      montantMoyen,
    };
  }

  // Changer le statut d'une facture
  async changeStatus(id: string, status: string): Promise<Facture> {
    const facture = await this.factureModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).exec();

    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    return facture;
  }

  // Générer un numéro de facture automatique de type FAC-000001
  async generateNumero(): Promise<{ numero: string }> {
    const lastFacture = await this.factureModel
      .findOne()
      .sort({ numero: -1 })
      .exec();

    let nextNumber = 1;
    if (lastFacture) {
      const match = lastFacture.numero.match(/FAC-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    const numero = `FAC-${nextNumber.toString().padStart(6, '0')}`;
    return { numero };
  }

  // Calculer les totaux d'une facture (HT, Remise, TVA, TTC)
  private calculerTotaux(lignesFacture: any[]) {
    let sousTotalHT = 0;
    let totalRemise = 0;
    let totalHT = 0;
    let totalTVA = 0;
    let totalTTC = 0;

    lignesFacture.forEach((ligne) => {
      const prixLigne = ligne.prixUnitaire * ligne.quantite;
      const remiseLigne = (prixLigne * ligne.remise) / 100;
      const prixHTLigne = prixLigne - remiseLigne;
      
      sousTotalHT += prixLigne;
      totalRemise += remiseLigne;
      totalHT += prixHTLigne;
      
      // Calculer la TVA (taux fixe de 19% pour l'instant)
      const tauxTVA = 19; // TODO: Récupérer depuis la base de données
      const tvaLigne = (prixHTLigne * tauxTVA) / 100;
      totalTVA += tvaLigne;
    });

    const timbreFiscal = 1;
    totalTTC = totalHT + totalTVA + timbreFiscal;

    return {
      sousTotalHT,
      totalRemise,
      totalHT,
      totalTVA,
      totalTTC,
    };
  }

  // Générer un PDF (simulation) et retourner une URL
  async generatePdf(id: string): Promise<{ url: string }> {
    const facture = await this.findOne(id);
    if (!facture) {
      throw new NotFoundException('Facture non trouvée');
    }

    // Simulation de génération PDF
    const url = `https://api.example.com/factures/${id}/pdf`;
    return { url };
  }
} 