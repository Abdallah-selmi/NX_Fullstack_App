// Module Fournisseur: assemble contrôleur, service et schéma Mongoose
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FournisseurController } from '../controllers/fournisseur.controller';
import { FournisseurService } from '../services/fournisseur.service';
import { Fournisseur, FournisseurSchema } from '../models/fournisseur.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Fournisseur.name, schema: FournisseurSchema }
    ])
  ],
  controllers: [FournisseurController],
  providers: [FournisseurService],
  exports: [FournisseurService]
})
export class FournisseurModule {} 