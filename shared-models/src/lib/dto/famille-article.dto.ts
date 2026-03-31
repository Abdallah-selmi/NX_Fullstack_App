// ✅ Importation des décorateurs de validation de la bibliothèque 'class-validator'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength
} from 'class-validator';

// ✅ Classe pour la création d'une famille d'article
export class CreateFamilleArticleDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  nom!: string;    // Nom de la famille d'article (obligatoire, 2-50 caractères)
}

// ✅ Classe pour la mise à jour d'une famille d'article
export class UpdateFamilleArticleDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  nom?: string;
} 