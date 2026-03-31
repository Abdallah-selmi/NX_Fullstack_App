// Module TVA: assemble contrôleur, service et schéma Mongoose
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TvaController } from '../controllers/tva.controller';
import { TvaService } from '../services/tva.service';
import { Tva, TvaSchema } from '../models/tva.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Tva.name, schema: TvaSchema }
    ])
  ],
  controllers: [TvaController],
  providers: [TvaService],
  exports: [TvaService]
})
export class TvaModule {} 