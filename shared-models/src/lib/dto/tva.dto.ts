// ✅ Importation des décorateurs de validation de la bibliothèque 'class-validator'
import {
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

// ✅ Classe pour la création d'une TVA
export class CreateTvaDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(100)
  taux!: number;    // Taux de TVA en pourcentage (0-100)
}

// ✅ Classe pour la mise à jour d'une TVA
export class UpdateTvaDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taux?: number;
} 