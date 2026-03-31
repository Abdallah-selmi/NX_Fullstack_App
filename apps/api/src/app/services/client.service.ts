// Service Client: logique métier + accès données via Mongoose
// 📦 Import des décorateurs et classes nécessaires depuis NestJS
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
// 🧩 Injection du modèle Mongoose dans le service via NestJS
import { InjectModel } from '@nestjs/mongoose';
// 🧬 Type générique pour les modèles Mongoose
import { Model } from 'mongoose';

// 📁 Modèle Client et type Document (représente une entrée MongoDB)
import { Client, ClientDocument } from '../models/client.model';
// 📋 DTO utilisés pour créer ou mettre à jour un client
import { CreateClientDto, UpdateClientDto } from '@mag-admin-fullstack-app/shared-models';

@Injectable() // 🎯 Indique que cette classe peut être injectée en tant que service (DI)
export class ClientService {
  constructor(
    // 🧬 Injection du modèle Mongoose du client
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
  ) {}

  /** ✅ Crée un nouveau client. Gère le conflit d'email (code 11000) */
  async create(createClientDto: CreateClientDto): Promise<Client> {
    try {
      // 🏗️ Instanciation d’un nouveau client avec les données du DTO
      const createdClient = new this.clientModel({
        ...createClientDto,
        dateCreation: new Date(),
        dateModification: new Date(),
      });

      // 💾 Enregistrement dans MongoDB
      return await createdClient.save();
    } catch (error) {
      // ⚠️ Gestion d’erreur : si l’email existe déjà, conflit
      if (error.code === 11000) {
        throw new ConflictException('Un client avec cet email existe déjà');
      }
      throw error;
    }
  }

  /** 📋 Récupère tous les clients dans la base (tri du plus récent) */
  async findAll(): Promise<Client[]> {
    // 🔽 Tri du plus récent au plus ancien
    return await this.clientModel.find().sort({ dateCreation: -1 }).exec();
  }

  /** 🔍 Récupère un client par son ID. NotFound si absent */
  async findOne(id: string): Promise<Client> {
    const client = await this.clientModel.findById(id).exec();

    // ❌ Si aucun client n'est trouvé, on lève une exception
    if (!client) {
      throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
    }

    return client;
  }

  /** 🔎 Recherche d’un client par email. NotFound si absent */
  async findByEmail(email: string): Promise<Client> {
    const client = await this.clientModel.findOne({ email }).exec();

    if (!client) {
      throw new NotFoundException(`Client avec l'email ${email} non trouvé`);
    }

    return client;
  }

  /** ✏️ Met à jour un client avec dateModification et validation; gère conflits */
  async update(id: string, updateClientDto: UpdateClientDto): Promise<Client> {
    try {
      const updatedClient = await this.clientModel
        .findByIdAndUpdate(
          id,
          {
            ...updateClientDto,
            dateModification: new Date(), // ⏱️ Mise à jour automatique de la date
          },
          { new: true, runValidators: true } // ✅ Retourne l'objet mis à jour et valide les champs
        )
        .exec();

      // ❌ Si aucun client n’est trouvé avec l’ID
      if (!updatedClient) {
        throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
      }

      return updatedClient;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Un client avec cet email existe déjà');
      }
      throw error;
    }
  }

  /** ❌ Supprime un client. NotFound si absent */
  async remove(id: string): Promise<{ message: string }> {
    const deletedClient = await this.clientModel.findByIdAndDelete(id).exec();

    if (!deletedClient) {
      throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
    }

    return { message: 'Client supprimé avec succès' };
  }

  /** 🔎 Recherche multi-champs (nom, prenom, email, telephone, ville) */
  async search(query: string): Promise<Client[]> {
    const regex = new RegExp(query, 'i'); // 🧠 Expression insensible à la casse

    return await this.clientModel
      .find({
        $or: [
          { nom: regex },
          { prenom: regex },
          { email: regex },
          { telephone: regex },
          { ville: regex },
        ],
      })
      .sort({ dateCreation: -1 }) // 🕒 Résultats triés du plus récent au plus ancien
      .exec();
  }

  /** 📊 Statistiques globales sur les clients (total/actifs/inactifs) */
  async getStats(): Promise<{
    total: number;
    actifs: number;
    inactifs: number;
  }> {
    const total = await this.clientModel.countDocuments().exec(); // 🔢 Nombre total de clients
    const actifs = await this.clientModel.countDocuments({ statut: 'Actif' }).exec(); // ✅ Clients actifs
    const inactifs = await this.clientModel.countDocuments({ statut: 'Inactif' }).exec(); // ❌ Clients inactifs

    return {
      total,
      actifs,
      inactifs,
    };
  }
}
