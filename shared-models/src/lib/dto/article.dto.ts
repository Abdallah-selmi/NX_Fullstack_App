import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max, IsMongoId, IsEnum } from 'class-validator';

export class CreateArticleDto {
  @IsNotEmpty()
  @IsString()
  nom!: string;

  @IsNotEmpty()
  @IsMongoId()
  fournisseurId!: string;

  @IsNotEmpty()
  @IsMongoId()
  tvaId!: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(999999.999) // Limite pour 3 décimales
  prix!: number;

  @IsNotEmpty()
  @IsMongoId()
  familleId!: string;
}

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  nom?: string;

  @IsOptional()
  @IsMongoId()
  fournisseurId?: string;

  @IsOptional()
  @IsMongoId()
  tvaId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.999) // Limite pour 3 décimales
  prix?: number;

  @IsOptional()
  @IsMongoId()
  familleId?: string;
}

// Enum pour les types de filtres
export enum FilterType {
  FOURNISSEUR = 'fournisseur',
  FAMILLE = 'famille',
  TVA = 'tva',
  DESIGNATION = 'designation'
}

// DTO pour les filtres
export class ArticleFilterDto {
  @IsNotEmpty()
  @IsEnum(FilterType)
  type!: FilterType;

  @IsNotEmpty()
  @IsString()
  value!: string;
}

// DTO pour les données de filtres
export class FiltersDataDto {
  fournisseurs: Array<{ _id: string; nom: string }> = [];
  familles: Array<{ _id: string; nom: string }> = [];
  tvas: Array<{ _id: string; taux: number }> = [];
} 