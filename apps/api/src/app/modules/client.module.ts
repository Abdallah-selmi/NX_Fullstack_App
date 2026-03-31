// Module Client: assemble contrôleur, service et schéma Mongoose
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientController } from '../controllers/client.controller';
import { ClientService } from '../services/client.service';
import { Client, ClientSchema } from '../models/client.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Client.name, schema: ClientSchema }
    ])
  ],
  controllers: [ClientController],
  providers: [ClientService],
  exports: [ClientService]
})
export class ClientModule {} 