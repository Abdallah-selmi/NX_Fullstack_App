import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ArticleDocument = Article & Document;

@Schema({ timestamps: true })
export class Article {
  @Prop({ required: true, trim: true, maxlength: 100 })
  nom: string;

  @Prop({ type: Types.ObjectId, ref: 'Fournisseur', required: true })
  fournisseurId: string;

  @Prop({ type: Types.ObjectId, ref: 'Tva', required: true })
  tvaId: string;

  @Prop({ required: true, min: 0, max: 999999.999 })
  prix: number;

  @Prop({ type: Types.ObjectId, ref: 'FamilleArticle', required: true })
  familleId: string;

  @Prop({ default: Date.now })
  dateCreation: Date;

  @Prop({ default: Date.now })
  dateModification: Date;
}

export const ArticleSchema = SchemaFactory.createForClass(Article); 