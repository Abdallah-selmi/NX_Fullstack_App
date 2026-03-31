import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './modules/client.module';
import { FournisseurModule } from './modules/fournisseur.module';
import { TvaModule } from './modules/tva.module';
import { FamilleArticleModule } from './modules/famille-article.module';
import { ArticleModule } from './modules/article.module';
import { FactureModule } from './modules/facture.module';
import { databaseConfig } from '../config/database.config';

@Module({
  imports: [
    MongooseModule.forRoot(databaseConfig.uri),
    ClientModule,
    FournisseurModule,
    TvaModule,
    FamilleArticleModule,
    ArticleModule,
    FactureModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
