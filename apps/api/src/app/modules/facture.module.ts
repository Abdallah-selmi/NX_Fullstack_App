// Module Facture: assemble contrôleur, service et schéma Mongoose
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FactureController } from '../controllers/facture.controller';
import { FactureService } from '../services/facture.service';
import { Facture, FactureSchema } from '../models/facture.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Facture.name, schema: FactureSchema },
    ]),
  ],
  controllers: [FactureController],
  providers: [FactureService],
  exports: [FactureService],
})
export class FactureModule {} 