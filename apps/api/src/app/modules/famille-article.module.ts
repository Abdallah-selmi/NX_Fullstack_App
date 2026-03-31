// Module FamilleArticle: assemble contrôleur, service et schéma Mongoose
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FamilleArticleController } from '../controllers/famille-article.controller';
import { FamilleArticleService } from '../services/famille-article.service';
import { FamilleArticle, FamilleArticleSchema } from '../models/famille-article.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FamilleArticle.name, schema: FamilleArticleSchema }
    ])
  ],
  controllers: [FamilleArticleController],
  providers: [FamilleArticleService],
  exports: [FamilleArticleService]
})
export class FamilleArticleModule {} 